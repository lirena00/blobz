// Adapted from https://uiarc.dev/r/color-picker.json for the Blobz theme and opaque avatar palettes.
// biome-ignore-all lint: Keep the upstream picker’s pointer, keyboard and animation logic together.
"use client";

import { Button } from "@blobz/ui/components/button";
import { Check, Pipette } from "lucide-react";
import type { TargetAndTransition, Transition } from "motion/react";
import {
	AnimatePresence,
	animate,
	motion,
	useMotionValue,
	useReducedMotion,
	useTransform,
} from "motion/react";
import type {
	CSSProperties,
	KeyboardEvent as ReactKeyboardEvent,
	PointerEvent as ReactPointerEvent,
} from "react";
import {
	useEffect,
	useEffectEvent,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import styles from "./color-picker.module.css";
import { motionTokensV2 as motionTokens } from "./motion-tokens";

export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";
/** UI Arc picker for opaque colors, with keyboard controls and a screen eyedropper. */
export interface ColorPickerProps {
	className?: string;
	defaultFormat?: ColorFormat;
	defaultValue?: string;
	id?: string;
	/** Name shown on the swatch, such as "Accent". */
	label?: string;
	/** Receives the color as an opaque hex value. */
	onValueChange?: (hex: string) => void;
	/** Any color the picker can read: hex, rgb(), hsl(), or oklch(). */
	value?: string;
}

export type Hsva = { h: number; s: number; v: number; a: number };
type Rgba = { r: number; g: number; b: number; a: number };

const { spring, duration, ease } = motionTokens;
const clamp = (value: number, min = 0, max = 1) =>
	Math.min(max, Math.max(min, value));
const round = (value: number, digits = 0) => {
	const f = 10 ** digits;
	return Math.round(value * f) / f;
};
const physical = (visualDuration: number, bounce: number): Transition => {
	const root = (2 * Math.PI) / (visualDuration * 1.2);
	return {
		damping: 2 * (1 - bounce) * root,
		mass: 1,
		restDelta: 0.0005,
		restSpeed: 0.005,
		stiffness: root * root,
		type: "spring",
	};
};
/** Thumbs chase the pointer on a quick spring with a little life, so a click lands with a soft settle and a drag trails by a hair. */
const thumbSpring = physical(spring.snappy.visualDuration, 0);
/** Under a finger or mouse drag the thumb stays glued to the pointer: a stiff spring with no bounce, so it never trails or wobbles. */
// motion: a drag follower, not a transition; it stays near-instant so the thumb never trails the pointer.
const dragSpring = physical(0.1, 0);
/** The panel grows out of the trigger on the enter curve and folds back faster than it opened, so there is no long spring tail. */
const openTween: Transition = {
	duration: spring.smooth.visualDuration,
	ease: [...ease.enter],
};
const closeTween: Transition = {
	duration: duration.fast,
	ease: [...ease.standard],
};
/** Closing fades the layer on an ease-in, so it is still solid while it folds and gone as it lands on the trigger: the shadow and border never vanish in one frame. */
const closeFade: Transition = { duration: duration.fast, ease: [...ease.exit] };
/** The panel's clip at open progress q: the trigger's box (w × h) at 0, the whole panel (W × H) at 1. */
const clipFor = (q: number, W: number, H: number, w: number, h: number) =>
	`inset(0px ${round((W - w) * (1 - q), 2)}px ${round((H - h) * (1 - q), 2)}px 0px round ${round(22 + 4 * q, 2)}px)`;

/* Color math. sRGB channels are 0 to 1. */
function hsvToRgb({ h, s, v, a }: Hsva): Rgba {
	const f = (n: number) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return { a, b: f(1), g: f(3), r: f(5) };
}
function rgbToHsv({ r, g, b, a }: Rgba, hue = 0): Hsva {
	const max = Math.max(r, g, b),
		min = Math.min(r, g, b),
		d = max - min;
	let h = hue;
	if (d > 1e-6) {
		if (max === r) h = 60 * (((g - b) / d) % 6);
		else if (max === g) h = 60 * ((b - r) / d + 2);
		else h = 60 * ((r - g) / d + 4);
		if (h < 0) h += 360;
	}
	return { a, h, s: max === 0 ? 0 : d / max, v: max };
}
function hslToRgb(h: number, s: number, l: number, a: number): Rgba {
	const k = (n: number) => (n + h / 30) % 12,
		c = s * Math.min(l, 1 - l);
	const f = (n: number) =>
		l - c * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
	return { a, b: f(4), g: f(8), r: f(0) };
}
function rgbToHsl({ r, g, b }: Rgba, hue: number) {
	const max = Math.max(r, g, b),
		min = Math.min(r, g, b),
		l = (max + min) / 2,
		d = max - min;
	const s = d < 1e-6 ? 0 : d / (1 - Math.abs(2 * l - 1));
	return { h: d < 1e-6 ? hue : rgbToHsv({ a: 1, b, g, r }).h, l, s };
}
const toLinear = (c: number) =>
	c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const fromLinear = (c: number) =>
	c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
function rgbToOklch({ r, g, b }: Rgba, hue: number) {
	const lr = toLinear(r),
		lg = toLinear(g),
		lb = toLinear(b);
	const l = Math.cbrt(
		0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
	);
	const m = Math.cbrt(
		0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
	);
	const s = Math.cbrt(
		0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
	);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	const C = Math.hypot(A, B);
	let H = (Math.atan2(B, A) * 180) / Math.PI;
	if (H < 0) H += 360;
	return { c: C, h: C < 0.0005 ? hue : H, l: L };
}
function oklchToRgb(L: number, C: number, H: number, a: number): Rgba {
	const A = C * Math.cos((H * Math.PI) / 180),
		B = C * Math.sin((H * Math.PI) / 180);
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	return {
		a,
		b: clamp(
			fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
		),
		g: clamp(
			fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
		),
		r: clamp(
			fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
		),
	};
}
const byte = (c: number) => Math.round(clamp(c) * 255);
const hex2 = (c: number) => byte(c).toString(16).padStart(2, "0").toUpperCase();

export function toHex(hsva: Hsva) {
	const { r, g, b, a } = hsvToRgb(hsva);
	return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 0.999 ? hex2(a) : ""}`;
}
function format(hsva: Hsva, kind: ColorFormat) {
	const rgb = hsvToRgb(hsva);
	const alpha = hsva.a < 0.999 ? ` / ${Math.round(hsva.a * 100)}%` : "";
	if (kind === "hex") return toHex(hsva);
	if (kind === "rgb")
		return `rgb(${byte(rgb.r)} ${byte(rgb.g)} ${byte(rgb.b)}${alpha})`;
	if (kind === "hsl") {
		const { h, s, l } = rgbToHsl(rgb, hsva.h);
		return `hsl(${Math.round(h) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${alpha})`;
	}
	const { l, c, h } = rgbToOklch(rgb, hsva.h);
	return `oklch(${round(l * 100, 1)}% ${round(c, 3)} ${round(h, 1) % 360}${alpha})`;
}
const readAlpha = (text?: string) =>
	text === undefined
		? 1
		: text.endsWith("%")
			? clamp(parseFloat(text) / 100)
			: clamp(parseFloat(text));

/** Reads hex, rgb(), hsl(), and oklch() in modern or comma syntax. Returns null for anything else. */
export function parseColor(input: string, hue = 0): Hsva | null {
	const text = input.trim().toLowerCase();
	let match = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
	if (match) {
		let digits = match[1]!;
		if (digits.length <= 4)
			digits = digits
				.split("")
				.map((d) => d + d)
				.join("");
		const n = (i: number) => parseInt(digits.slice(i, i + 2), 16) / 255;
		return rgbToHsv(
			{ a: digits.length === 8 ? n(6) : 1, b: n(4), g: n(2), r: n(0) },
			hue
		);
	}
	match =
		/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/.exec(
			text
		);
	if (match)
		return rgbToHsv(
			{
				a: readAlpha(match[4]),
				b: clamp(+match[3]! / 255),
				g: clamp(+match[2]! / 255),
				r: clamp(+match[1]! / 255),
			},
			hue
		);
	match =
		/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/.exec(
			text
		);
	if (match) {
		const h = +match[1]! % 360;
		const next = rgbToHsv(
			hslToRgb(
				h,
				clamp(+match[2]! / 100),
				clamp(+match[3]! / 100),
				readAlpha(match[4])
			),
			h
		);
		return { ...next, h };
	}
	match =
		/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*([\d.]+%?))?\s*\)$/.exec(
			text
		);
	if (match) {
		const L = match[2] ? +match[1]! / 100 : +match[1]!;
		return rgbToHsv(
			oklchToRgb(clamp(L), +match[3]!, +match[4]!, readAlpha(match[5])),
			hue
		);
	}
	return null;
}

const formats: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];
const formatNames: Record<ColorFormat, string> = {
	hex: "Hex",
	hsl: "HSL",
	oklch: "OKLCH",
	rgb: "RGB",
};

/** Text swaps as one word: the old one fades out fast, the new one fades in through a 2px blur, never letter by letter. */
const swapIn: TargetAndTransition = {
	filter: `blur(${motionTokens.blur.subtle}px)`,
	opacity: 0,
};
const swapOut: TargetAndTransition = {
	...swapIn,
	transition: {
		duration: motionTokens.duration.instant,
		ease: [...motionTokens.ease.standard],
	},
};
const swapEnter: Transition = {
	duration: motionTokens.duration.fast,
	ease: [...motionTokens.ease.enter],
};
function SwapText({ text, reduced }: { text: string; reduced: boolean }) {
	return (
		<AnimatePresence initial={false} mode="popLayout">
			<motion.span
				animate={{ filter: "blur(0px)", opacity: 1 }}
				className={styles.swap}
				exit={
					reduced
						? {
								opacity: 0,
								transition: { duration: motionTokens.duration.instant },
							}
						: swapOut
				}
				initial={reduced ? { opacity: 0 } : swapIn}
				key={text}
				transition={
					reduced ? { duration: motionTokens.duration.instant } : swapEnter
				}
			>
				{text}
			</motion.span>
		</AnimatePresence>
	);
}

const subscribe = () => () => {};
function useHydrated() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false
	);
}
function useEyeDropper() {
	return useSyncExternalStore(
		subscribe,
		() => "EyeDropper" in window,
		() => false
	);
}
type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

/** Springs a motion value to a new target, or jumps under reduced motion. Retargeting keeps the current velocity. */
function useFollow(target: number, reduced: boolean, dragging = false) {
	const value = useMotionValue(target);
	useEffect(() => {
		if (reduced) {
			value.jump(target);
			return;
		}
		const controls = animate(
			value,
			target,
			dragging ? dragSpring : thumbSpring
		);
		return () => controls.stop();
	}, [dragging, reduced, target, value]);
	return value;
}

/** Tracks a pointer drag over an element and reports its position as fractions of the element's box. */
function usePad(
	onMove: (x: number, y: number) => void,
	onActive: (active: boolean) => void
) {
	const pointer = useRef<number | null>(null);
	const read = (event: ReactPointerEvent<HTMLElement>) => {
		const box = event.currentTarget.getBoundingClientRect();
		onMove(
			clamp((event.clientX - box.left) / box.width),
			clamp((event.clientY - box.top) / box.height)
		);
	};
	return {
		onPointerCancel(event: ReactPointerEvent<HTMLElement>) {
			if (event.pointerId !== pointer.current) return;
			pointer.current = null;
			onActive(false);
		},
		onPointerDown(event: ReactPointerEvent<HTMLElement>) {
			if (event.button !== 0 || pointer.current !== null) return;
			pointer.current = event.pointerId;
			event.currentTarget.setPointerCapture(event.pointerId);
			onActive(true);
			read(event);
		},
		onPointerMove(event: ReactPointerEvent<HTMLElement>) {
			if (event.pointerId === pointer.current) read(event);
		},
		onPointerUp(event: ReactPointerEvent<HTMLElement>) {
			if (event.pointerId !== pointer.current) return;
			pointer.current = null;
			onActive(false);
		},
	};
}

/** Arrow keys step by a small amount, Shift by ten, Page keys by ten, Home and End to the ends. */
function stepFor(event: ReactKeyboardEvent, axis: "x" | "y" | "both") {
	const big = event.shiftKey || event.key.startsWith("Page");
	const size = big ? 10 : 1;
	const map: Record<string, [number, number]> = {
		ArrowDown: axis === "both" ? [0, -size] : [-size, 0],
		ArrowLeft: [-size, 0],
		ArrowRight: [size, 0],
		ArrowUp: axis === "both" ? [0, size] : [size, 0],
		PageDown: [-10, 0],
		PageUp: [10, 0],
	};
	return map[event.key] ?? null;
}

interface SliderProps {
	active: boolean;
	className?: string;
	fill: string;
	label: string;
	max: number;
	onActive: (active: boolean) => void;
	onChange: (value: number) => void;
	reduced: boolean;
	style?: CSSProperties;
	unit: number;
	value: number;
	valueText: string;
}
function Slider({
	label,
	value,
	valueText,
	max,
	unit,
	onChange,
	className,
	style,
	reduced,
	fill,
	onActive,
	active,
}: SliderProps) {
	const x = useFollow(value / max, reduced, active);
	const left = useTransform(x, (v) => `${v * 100}%`);
	const pad = usePad((fx) => onChange(fx * max), onActive);
	return (
		<div className={`${styles.slider} ${className}`} style={style} {...pad}>
			<motion.div
				aria-label={label}
				aria-valuemax={max}
				aria-valuemin={0}
				aria-valuenow={Math.round(value)}
				aria-valuetext={valueText}
				className={styles.sliderThumb}
				data-active={active || undefined}
				onKeyDown={(event) => {
					if (event.key === "Home" || event.key === "End") {
						event.preventDefault();
						onChange(event.key === "Home" ? 0 : max);
						return;
					}
					const step = stepFor(event, "x");
					if (!step) return;
					event.preventDefault();
					onChange(clamp(value + step[0] * unit, 0, max));
				}}
				role="slider"
				style={{ "--thumb-fill": fill, left } as unknown as CSSProperties}
				tabIndex={0}
			/>
		</div>
	);
}

function Chip({ color }: { color: string }) {
	return (
		<span className={styles.chip}>
			<span style={{ background: color }} />
		</span>
	);
}

export function ColorPicker({
	value,
	defaultValue = "#2F6BFF",
	onValueChange,
	label = "Color",
	defaultFormat = "hex",
	className,
	id,
}: ColorPickerProps) {
	const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
	const hydrated = useHydrated();
	const reduced = !!useReducedMotion() && hydrated;
	const canPick = useEyeDropper();

	const [hsva, setHsva] = useState<Hsva>(
		() => parseColor(value ?? defaultValue) ?? { a: 1, h: 220, s: 0.8, v: 1 }
	);
	const [synced, setSynced] = useState(value);
	if (value !== undefined && value !== synced) {
		setSynced(value);
		if (value.toUpperCase() !== toHex(hsva)) {
			const next = parseColor(value, hsva.h);
			if (next) setHsva(next);
		}
	}
	const [open, setOpen] = useState(false);
	const [shown, setShown] = useState(false);
	const [kind, setKind] = useState<ColorFormat>(defaultFormat);
	const [draft, setDraft] = useState<string | null>(null);
	const [invalid, setInvalid] = useState(false);
	const [morph, setMorph] = useState<{
		id: number;
		from: string;
		to: string;
		phase: 0 | 1;
	} | null>(null);
	const [active, setActive] = useState<"area" | "hue" | null>(null);

	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const areaThumb = useRef<HTMLDivElement>(null);
	/** Whether the panel is meant to be open right now, read when a closing animation finishes. */
	const openNow = useRef(false);

	const hex = toHex(hsva);
	const rgb = hsvToRgb(hsva);
	const css = `rgb(${byte(rgb.r)} ${byte(rgb.g)} ${byte(rgb.b)} / ${round(hsva.a, 3)})`;
	const opaque = `rgb(${byte(rgb.r)} ${byte(rgb.g)} ${byte(rgb.b)})`;
	const pure = `hsl(${hsva.h} 100% 50%)`;
	const text = format(hsva, kind);

	function commit(next: Hsva) {
		setHsva(next);
		const nextHex = toHex(next);
		if (nextHex !== hex) onValueChange?.(nextHex);
	}
	// The surface: one progress value grows the swatch's box into the panel's box; the content fades in behind the leading edge.
	const progress = useMotionValue(0),
		fade = useMotionValue(0);
	const size = {
		H: useMotionValue(420),
		h: useMotionValue(44),
		W: useMotionValue(300),
		w: useMotionValue(160),
	};
	const clipPath = useTransform(() =>
		clipFor(
			clamp(progress.get()),
			size.W.get(),
			size.H.get(),
			size.w.get(),
			size.h.get()
		)
	);
	const contentOpacity = useTransform(progress, [0.35, 0.9], [0, 1]);
	const contentY = useTransform(progress, [0, 1], [-4, 0]);

	useLayoutEffect(() => {
		if (!shown) return;
		const panel = panelRef.current,
			trigger = triggerRef.current;
		if (!panel || !trigger) return;
		const measure = () => {
			size.W.set(panel.offsetWidth);
			size.H.set(panel.offsetHeight);
			size.w.set(trigger.offsetWidth);
			size.h.set(trigger.offsetHeight);
		};
		measure();
		// Motion writes styles on its next frame; the first paint must already clip to the trigger, not to the default sizes.
		panel.style.clipPath = clipFor(
			clamp(progress.get()),
			size.W.get(),
			size.H.get(),
			size.w.get(),
			size.h.get()
		);
		const observer = new ResizeObserver(measure);
		observer.observe(panel);
		return () => observer.disconnect();
	}, [shown, progress, size.W, size.H, size.w, size.h]);

	useEffect(() => {
		if (!shown) return;
		if (reduced) {
			progress.jump(open ? 1 : progress.get());
			const controls = animate(fade, open ? 1 : 0, { duration: 0 });
			controls.then(() => {
				if (!openNow.current) {
					progress.jump(0);
					setShown(false);
				}
			});
			return () => controls.stop();
		}
		const fading = animate(
			fade,
			open ? 1 : 0,
			open
				? { duration: duration.instant, ease: [...ease.standard] }
				: closeFade
		);
		const controls = animate(
			progress,
			open ? 1 : 0,
			open ? openTween : closeTween
		);
		if (!open)
			Promise.all([controls, fading]).then(() => {
				if (!openNow.current) setShown(false);
			});
		return () => {
			controls.stop();
			fading.stop();
		};
	}, [fade, open, progress, reduced, shown]);

	useEffect(() => {
		if (!open) return;
		const frame = requestAnimationFrame(() => {
			panelRef.current?.scrollIntoView({
				behavior: "instant",
				block: "nearest",
			});
			areaThumb.current?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [open]);

	function show() {
		openNow.current = true;
		setShown(true);
		setOpen(true);
	}
	function hide(returnFocus = true) {
		openNow.current = false;
		setOpen(false);
		setDraft(null);
		setInvalid(false);
		if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
	}

	const dismiss = useEffectEvent((event: Event) => {
		if (event instanceof KeyboardEvent) {
			if (event.key !== "Escape") return;
			hide(!!rootRef.current?.contains(document.activeElement));
			return;
		}
		if (!rootRef.current?.contains(event.target as Node)) hide(false);
	});
	useEffect(() => {
		if (!open) return;
		const listener = (event: Event) => dismiss(event);
		document.addEventListener("pointerdown", listener, true);
		document.addEventListener("keydown", listener);
		return () => {
			document.removeEventListener("pointerdown", listener, true);
			document.removeEventListener("keydown", listener);
		};
	}, [open]);

	// The saturation and brightness area.
	const areaX = useFollow(hsva.s, reduced, active === "area"),
		areaY = useFollow(1 - hsva.v, reduced, active === "area");
	const areaLeft = useTransform(areaX, (v) => `${v * 100}%`),
		areaTop = useTransform(areaY, (v) => `${v * 100}%`);
	const areaPad = usePad(
		(x, y) => commit({ ...hsva, s: x, v: 1 - y }),
		(on) => setActive(on ? "area" : null)
	);

	// Format swap: the overlay mounts showing the old string, then crossfades to the new one, and the live field returns once it settles.
	useEffect(() => {
		if (!morph || morph.phase === 1) return;
		const frame = requestAnimationFrame(() =>
			setMorph((current) =>
				current && current.id === morph.id ? { ...current, phase: 1 } : current
			)
		);
		return () => cancelAnimationFrame(frame);
	}, [morph]);
	useEffect(() => {
		if (!morph || morph.phase === 0) return;
		const timer = window.setTimeout(
			() => setMorph((current) => (current?.id === morph.id ? null : current)),
			(motionTokens.duration.fast + motionTokens.duration.instant) * 1000 + 50
		);
		return () => window.clearTimeout(timer);
	}, [morph]);

	function cycleFormat() {
		const next = formats[(formats.indexOf(kind) + 1) % formats.length]!;
		setKind(next);
		setDraft(null);
		setInvalid(false);
		if (!reduced)
			setMorph({
				from: text,
				id: Date.now(),
				phase: 0,
				to: format(hsva, next),
			});
	}

	function submitDraft() {
		if (draft === null) return true;
		const next = parseColor(draft, hsva.h);
		if (!next || next.a !== 1) {
			setInvalid(true);
			return false;
		}
		commit(next);
		setDraft(null);
		setInvalid(false);
		return true;
	}

	function pickFromScreen() {
		if (!canPick) return;
		const Ctor = (window as unknown as { EyeDropper: EyeDropperCtor })
			.EyeDropper;
		new Ctor()
			.open()
			.then((result) => {
				const next = parseColor(result.sRGBHex, hsva.h);
				if (next) commit({ ...next, a: hsva.a });
			})
			.catch(() => {});
	}

	const style = {
		"--picker-hue": pure,
		"--picker-opaque": opaque,
	} as CSSProperties;

	return (
		<div
			className={[styles.root, className].filter(Boolean).join(" ")}
			ref={rootRef}
			style={style}
		>
			<Button
				aria-controls={open ? `${uid}-panel` : undefined}
				aria-expanded={open}
				aria-haspopup="dialog"
				className={styles.trigger}
				id={id}
				onClick={() => (open ? hide() : show())}
				ref={triggerRef}
				type="button"
				variant="secondary"
			>
				<Chip color={css} />
				<span className={styles.triggerText}>
					<span className={styles.name}>{label}</span>
					<span className={styles.hex}>{hex}</span>
				</span>
			</Button>

			{shown && (
				<div className={styles.float} data-open={open || undefined}>
					<motion.div
						aria-label={`${label} color`}
						className={styles.panel}
						id={`${uid}-panel`}
						inert={!open}
						ref={panelRef}
						role="dialog"
						style={{ clipPath, opacity: fade }}
					>
						<div className={styles.head}>
							<Chip color={css} />
							<span className={styles.triggerText}>
								<span className={styles.name}>{label}</span>
								<span className={styles.hex}>{hex}</span>
							</span>
							<motion.span
								className={styles.headActions}
								style={{ opacity: contentOpacity }}
							>
								{canPick && (
									<Button
										aria-label="Pick a color from the screen"
										className={styles.iconButton}
										onClick={pickFromScreen}
										size="icon-sm"
										type="button"
										variant="ghost"
									>
										<Pipette aria-hidden="true" />
									</Button>
								)}
								<Button
									aria-label="Done"
									className={styles.iconButton}
									onClick={() => hide()}
									size="icon-sm"
									type="button"
									variant="ghost"
								>
									<Check aria-hidden="true" />
								</Button>
							</motion.span>
						</div>

						<motion.div
							className={styles.body}
							style={{ opacity: contentOpacity, y: contentY }}
						>
							<div
								className={styles.area}
								data-active={active === "area" || undefined}
								{...areaPad}
							>
								<motion.div
									aria-label="Saturation and brightness"
									aria-roledescription="2D slider"
									aria-valuemax={100}
									aria-valuemin={0}
									aria-valuenow={Math.round(hsva.s * 100)}
									aria-valuetext={`Saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
									className={styles.areaThumb}
									onKeyDown={(event) => {
										const step = stepFor(event, "both");
										if (!step) return;
										event.preventDefault();
										commit({
											...hsva,
											s: clamp(hsva.s + step[0] / 100),
											v: clamp(hsva.v + step[1] / 100),
										});
									}}
									ref={areaThumb}
									role="slider"
									style={{ left: areaLeft, top: areaTop }}
									tabIndex={0}
								/>
							</div>

							<Slider
								active={active === "hue"}
								className={styles.hue}
								fill={pure}
								label="Hue"
								max={360}
								onActive={(on) => setActive(on ? "hue" : null)}
								onChange={(h) => commit({ ...hsva, h: clamp(h, 0, 359.9) })}
								reduced={reduced}
								unit={1}
								value={hsva.h}
								valueText={`${Math.round(hsva.h)} degrees`}
							/>

							<motion.div
								className={styles.field}
								data-invalid={invalid || undefined}
							>
								<Button
									aria-label={`Format: ${formatNames[kind]}. Switch format`}
									className={styles.format}
									onClick={cycleFormat}
									size="sm"
									type="button"
									variant="ghost"
								>
									<span aria-hidden="true" className={styles.formatLabel}>
										{formats.map((name) => (
											<span className={styles.formatSizer} key={name}>
												{formatNames[name]}
											</span>
										))}
										<SwapText reduced={reduced} text={formatNames[kind]} />
									</span>
								</Button>
								<span className={styles.inputWrap}>
									<input
										aria-describedby={invalid ? `${uid}-error` : undefined}
										aria-invalid={invalid || undefined}
										aria-label={`${label} in ${formatNames[kind]}`}
										autoComplete="off"
										className={styles.input}
										data-morphing={morph ? "" : undefined}
										onBlur={() => {
											if (!submitDraft()) {
												setDraft(null);
												setInvalid(false);
											}
										}}
										onChange={(event) => {
											setDraft(event.target.value);
											setInvalid(false);
										}}
										onKeyDown={(event) => {
											if (event.key === "Enter") {
												event.preventDefault();
												if (submitDraft()) event.currentTarget.select();
											}
											if (event.key === "Escape" && draft !== null) {
												event.stopPropagation();
												event.nativeEvent.stopImmediatePropagation();
												setDraft(null);
												setInvalid(false);
											}
										}}
										spellCheck={false}
										value={draft ?? text}
									/>
									{morph && (
										<span aria-hidden="true" className={styles.morph}>
											<SwapText
												reduced={reduced}
												text={morph.phase === 0 ? morph.from : morph.to}
											/>
										</span>
									)}
								</span>
							</motion.div>
							<p
								aria-live="polite"
								className={styles.error}
								id={`${uid}-error`}
							>
								{invalid ? "Enter an opaque hex, RGB, HSL, or OKLCH color" : ""}
							</p>
						</motion.div>
					</motion.div>
				</div>
			)}
		</div>
	);
}
