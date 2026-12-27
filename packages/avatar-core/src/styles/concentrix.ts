import type { AvatarFeature, AvatarFrame, AvatarPalette } from "../avatar";
import { createSeededRandom, hashAvatarSeed } from "../seed";
import { deriveConcentrixColors } from "./concentrix-colors";
import {
	countChoices,
	createStyleId,
	decodeChoices,
	definedOptions,
	describeChoices,
	escapeXml,
	FRAME_RADII,
	formatCoordinate,
	integerRange,
	keysOf,
	lerp,
	mix,
	range,
	requireBackground,
	requireColor,
	sample,
	type TraitValues,
	toRgb,
	validateOptions,
} from "./shared";

export const CONCENTRIX_PALETTES = {
	Apricot: { core: "#ffe76e", middle: "#ff9f45", outer: "#f46a62" },
	Berry: { core: "#ffddc6", middle: "#f898b7", outer: "#dd5792" },
	Citrus: { core: "#ffda4b", middle: "#d6e841", outer: "#8ac738" },
	Glacier: { core: "#cbf8ee", middle: "#7ac0d9", outer: "#576acb" },
	Lagoon: { core: "#98ebdd", middle: "#78b9ef", outer: "#527ee3" },
	Lilac: { core: "#ffd0e2", middle: "#bb91ed", outer: "#8b69df" },
	Mint: { core: "#f2f5b4", middle: "#80d8b9", outer: "#2aaca3" },
	Orchid: { core: "#ffdb8e", middle: "#ef91bb", outer: "#b962cf" },
	Peach: { core: "#ffedbd", middle: "#ffb389", outer: "#ff8478" },
	Periwinkle: { core: "#e2c8ed", middle: "#929fea", outer: "#4179e8" },
	Seafoam: { core: "#d5ed98", middle: "#64cfde", outer: "#4f81d4" },
	Sky: { core: "#dce9ff", middle: "#88b7f9", outer: "#639dec" },
	Sunrise: { core: "#ff5363", middle: "#ffb34d", outer: "#ffef72" },
	Violet: { core: "#e7d4ff", middle: "#b991fc", outer: "#9a62f2" },
} as const;
export const CONCENTRIX_SURFACES = {
	ink: "#181625",
	paper: "#f7f5f1",
	transparent: "none",
	white: "#ffffff",
} as const;
const CONCENTRIX_MOUTHS = {
	grin: "M-10 13 H10 Q9 25 0 25 Q-9 25 -10 13Z",
	kiss: "M-5 12 C6 7 9 17 -1 18 C9 18 6 29 -5 24",
	oh: "M0 12 C-6 12 -6 25 0 25 S6 12 0 12Z",
	smile: "M-10 14 Q0 25 10 14",
	"tongue out": "M-10 13 Q0 23 10 13 M-1 18 V22 Q-1 29 6 25 Q8 24 8 16",
	uwu: "M-11 13 C-11 22 -2 22 0 14 C2 22 11 22 11 13",
} as const;
const CONCENTRIX_EYES = {
	cheeky: ["lid", "circle"],
	"half moon": ["half", "half"],
	peek: ["dome", "dome"],
	playful: ["box", "circle"],
	round: ["circle", "circle"],
} as const;
const CONCENTRIX_GAZES = {
	center: [0, 0],
	down: [0, 3.6],
	"down left": [-3.2, 3.2],
	"down right": [3.2, 3.2],
	inward: [3.5, 0],
	left: [-3.6, 0],
	right: [3.6, 0],
	up: [0, -3.6],
	"up left": [-2.7, -2.7],
	"up right": [2.7, -2.7],
} as const;

export const CONCENTRIX_TRAITS = {
	angle: [0, 15, 30, 45, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330],
	bands: [4, 5, 6],
	expression: keysOf(CONCENTRIX_MOUTHS),
	eyes: keysOf(CONCENTRIX_EYES),
	faceSize: [95, 105, 115, 125],
	faceTilt: [-12, -6, 0, 6, 12],
	faceX: [-13, -6, 0, 6, 13],
	faceY: [-21, -14, -8, -3, 3],
	focus: [12, 20, 28, 36],
	// Seed order comes from the playground's original Scribble gaze catalogue,
	// not the alphabetical order of the lookup table above.
	gaze: [
		"center",
		"inward",
		"left",
		"right",
		"up",
		"up left",
		"up right",
		"down",
		"down left",
		"down right",
	],
	palette: keysOf(CONCENTRIX_PALETTES),
	pattern: [
		"rings",
		"sunrise",
		"waves",
		"petals",
		"ripple",
		"halo",
		"star",
		"pebble",
		"sparkle",
		"clover",
		"orbit",
		"pinwheel",
		"burst",
	],
	phase: [0, 1, 2, 3, 4, 5],
	rays: [7, 8, 9, 10, 11],
} as const;
// Keep the fourth seed slot so reducing the band count preserves the face and colors.
const CONCENTRIX_SEED_TRAITS = {
	...CONCENTRIX_TRAITS,
	bands: [...CONCENTRIX_TRAITS.bands, 6],
	// Collapse the original expression slots without changing the pattern or palette.
	expression: [
		"smile",
		"smile",
		"oh",
		"smile",
		"tongue out",
		"grin",
		"uwu",
		"smile",
		"smile",
		"grin",
		"smile",
		"kiss",
		"smile",
		"smile",
		"smile",
		"smile",
		"oh",
	],
	eyes: ["round"],
	gaze: ["center"],
	// Redirect the retired pattern's seed slot without reshuffling other avatars.
	pattern: [
		...CONCENTRIX_TRAITS.pattern.slice(0, 3),
		"sparkle",
		...CONCENTRIX_TRAITS.pattern.slice(3),
	],
} as const;

export const CONCENTRIX_COMBINATIONS = countChoices(CONCENTRIX_TRAITS);
type SeededConcentrixChoices = TraitValues<typeof CONCENTRIX_TRAITS>;
export type ConcentrixChoices = Omit<
	SeededConcentrixChoices,
	"angle" | "faceTilt" | "faceX" | "faceY" | "focus" | "palette"
> & {
	readonly angle: number;
	readonly faceTilt: number;
	readonly faceX: number;
	readonly faceY: number;
	readonly focus: number;
	readonly background: string;
	readonly outer: string;
	readonly middle: string;
	readonly core: string;
	readonly palette: keyof typeof CONCENTRIX_PALETTES | "Custom";
	readonly surface: keyof typeof CONCENTRIX_SURFACES | "auto";
};
export type ConcentrixOptions = Partial<ConcentrixChoices>;

export interface ConcentrixAvatarResult {
	readonly choices: ConcentrixChoices;
	readonly combos: number;
	readonly features: readonly AvatarFeature[];
	readonly hash: number;
	readonly key: string;
	readonly options: ConcentrixChoices;
	readonly svg: string;
	readonly variant: "concentrix";
}

const CONCENTRIX_VALIDATORS = {
	angle: integerRange(0, 359),
	background: requireBackground,
	core: requireColor,
	faceTilt: integerRange(-20, 20),
	faceX: integerRange(-24, 24),
	faceY: integerRange(-30, 24),
	focus: integerRange(10, 40),
	middle: requireColor,
	outer: requireColor,
	palette: (value: unknown, label: string) => {
		if (
			typeof value !== "string" ||
			(value !== "Custom" && !Object.hasOwn(CONCENTRIX_PALETTES, value))
		) {
			throw new RangeError(`Invalid ${label}.`);
		}
	},
	surface: (value: unknown, label: string) => {
		if (
			typeof value !== "string" ||
			(value !== "auto" && !Object.hasOwn(CONCENTRIX_SURFACES, value))
		) {
			throw new RangeError(`Invalid ${label}.`);
		}
	},
};

const concentrixEyes = ({ eyes, gaze }: ConcentrixChoices, prefix: string) => {
	const [dx, dy] = CONCENTRIX_GAZES[gaze];
	const marks = {
		box: '<rect x="-11.7" y="-7" width="23.4" height="14" rx="1.5"/>',
		circle: '<circle r="11.7"/>',
		dome: '<path d="M-11.7 5 A11.7 11.7 0 0 1 11.7 5Z"/>',
		half: '<path d="M-11.7 -5 A11.7 11.7 0 0 0 11.7 -5Z"/>',
		lid: '<path d="M-11.5 -4 Q-2 1 11.5 -2 A11.7 11.7 0 1 1 -11.5 -4Z"/>',
	};
	return CONCENTRIX_EYES[eyes]
		.map((shape, index) => {
			const side = index === 0 ? -1 : 1;
			const id = `${prefix}-eye-${index}`;
			const x = gaze === "inward" ? -side * dx : dx;
			const y = shape === "lid" ? Math.max(1, dy) : dy;
			const tilt = shape === "box" ? -7 : 0;
			return `<g transform="translate(${side * 10.9} -4) rotate(${tilt})" stroke="none">
			<clipPath id="${id}">${marks[shape]}</clipPath>
			<g fill="#fff">${marks[shape]}</g>
			<circle cx="${x}" cy="${y}" r="7.5" fill="#16141d" clip-path="url(#${id})"/>
		</g>`;
		})
		.join("");
};
const concentrixFace = (parameters: ConcentrixChoices, id: string) =>
	`${concentrixEyes(parameters, id)}<path d="${CONCENTRIX_MOUTHS[parameters.expression]}"/>`;

const BURST_LAYER_COUNT = 3;

const burstShape = (
	{ rays, angle, outer, middle, core }: ConcentrixChoices,
	seed: number,
	id: string
) => {
	const random = createSeededRandom(seed);
	const polar = (degrees: number, radius: number) => {
		const radians = (degrees * Math.PI) / 180;
		return [
			formatCoordinate(Math.cos(radians) * radius),
			formatCoordinate(Math.sin(radians) * radius),
		];
	};
	const step = 360 / rays;
	const path = [`M${polar(0, 44)}`];
	for (let i = 0; i < rays; i += 1) {
		const start = i * step;
		const end = start + step;
		const length = range(random, 76, 96);
		const gap = range(random, 0.07, 0.16) * step;
		const depth = range(random, 44, 55);
		path.push(
			`Q${polar(start + gap, 44)} ${polar(start + gap, depth + 5)}`,
			`L${polar(start + gap, length - 10)}`,
			`Q${polar(start + gap, length)} ${polar(start + gap + 7, length)}`,
			`Q${polar(start + step / 2, length + 4)} ${polar(end - gap - 7, length)}`,
			`Q${polar(end - gap, length)} ${polar(end - gap, length - 10)}`,
			`L${polar(end - gap, depth + 5)}`,
			`Q${polar(end - gap, 44)} ${polar(end, 44)}`
		);
	}
	// Keep a single soft field behind the face. The extra layers sit near the ray tips.
	const rings: string[] = [];
	for (let i = 0; i < BURST_LAYER_COUNT; i += 1) {
		const scale = 1 - 0.17 * i;
		const fill =
			i === BURST_LAYER_COUNT - 1
				? `url(#${id}-burstLight)`
				: mix(outer, middle, i * 0.4);
		rings.push(
			`<use href="#${id}-burstRays" transform="scale(${scale})" fill="${fill}"/>`
		);
	}
	return `<defs>
		<path id="${id}-burstRays" d="${path.join(" ")}Z"/>
		<radialGradient id="${id}-burstLight"><stop stop-color="${middle}"/><stop offset=".52" stop-color="${middle}"/><stop offset="1" stop-color="${mix(middle, outer, 0.55)}"/></radialGradient>
		<radialGradient id="${id}-burstShade"><stop stop-color="${core}" stop-opacity="0"/><stop offset=".72" stop-color="${core}" stop-opacity=".06"/><stop offset="1" stop-color="${core}" stop-opacity=".68"/></radialGradient>
	</defs>
	<rect width="160" height="160" fill="${mix(core, "#ffffff", 0.48)}"/>
	<g transform="translate(80 88) rotate(${angle})">${rings.join("")}</g>
	<rect width="160" height="160" fill="url(#${id}-burstShade)"/>`;
};

const concentrixColor = (
	{ outer, middle, core }: ConcentrixChoices,
	position: number
) =>
	position <= 0.5
		? mix(outer, middle, position * 2)
		: mix(middle, core, position * 2 - 1);

// Reuse each contour at progressively smaller scales to keep the bands nested.
const concentrixContours: Partial<
	Record<ConcentrixChoices["pattern"], (angle: number) => number>
> = {
	clover: (t) => 0.85 - 0.15 * Math.cos(4 * t),
	pebble: (t) =>
		1 / (Math.abs(Math.cos(t)) ** 3 + Math.abs(Math.sin(t)) ** 3) ** (1 / 3),
	petals: (t) => 0.91 + 0.09 * Math.cos(6 * t),
	pinwheel: (t) => 0.86 + 0.14 * Math.cos(3 * t),
	ripple: (t) => 0.91 + 0.06 * Math.sin(3 * t) + 0.03 * Math.cos(5 * t),
	star: (t) => 0.83 + 0.17 * Math.cos(5 * t),
};
const concentrixContour = (pattern: ConcentrixChoices["pattern"]) => {
	// Quadratic curves meet at four tips, with a rounded recess between them.
	if (pattern === "sparkle") {
		return "M0 -1 Q0.14 -0.14 1 0 Q0.14 0.14 0 1 Q-0.14 0.14 -1 0 Q-0.14 -0.14 0 -1Z";
	}
	const radius = concentrixContours[pattern];
	if (!radius) {
		return "";
	}
	const points: string[] = [];
	const segments = 120;
	for (let index = 0; index < segments; index += 1) {
		const t = (index * 2 * Math.PI) / segments;
		const r = radius(t);
		points.push(
			`${formatCoordinate(r * Math.cos(t))} ${formatCoordinate(r * Math.sin(t))}`
		);
	}
	return `M${points.join("L")}Z`;
};
const concentrixBands = (parameters: ConcentrixChoices, id: string) => {
	const { pattern, bands, angle, focus, phase } = parameters;
	const contour = concentrixContour(pattern);
	const layers: string[] = [];
	for (let index = 1; index < bands; index += 1) {
		const position = index / (bands - 1);
		const color = concentrixColor(parameters, position);
		const radius = lerp(80, focus, position);
		if (pattern === "waves") {
			const y = lerp(63, -63, (index - 1) / (bands - 2));
			const wave = 12 + phase * 2;
			layers.push(
				`<path fill="${color}" d="M-100 ${y} C-65 ${y - wave * 2} -36 ${y + wave} 0 ${y} S63 ${y - wave * 2} 100 ${y} V-100 H-100Z"/>`
			);
		} else if (pattern === "sunrise") {
			const arc = lerp(135, focus + 7, position);
			layers.push(`<circle cy="78" r="${arc}" fill="${color}"/>`);
		} else if (pattern === "orbit") {
			// The centers travel along a curved path while the circles shrink.
			const drift = (80 - focus) * position * 0.56;
			const direction = position * 1.3;
			const x = formatCoordinate(drift * Math.cos(direction));
			const y = formatCoordinate(drift * Math.sin(direction));
			layers.push(
				`<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`
			);
		} else if (contour) {
			const scale = radius * (pattern === "pebble" ? 0.94 : 1.1);
			const twist = pattern === "pinwheel" ? position * 55 : 0;
			layers.push(
				`<use href="#${id}-bandContour" transform="rotate(${twist}) scale(${scale})" fill="${color}"/>`
			);
		} else {
			const offset = pattern === "halo" ? -focus : 0;
			layers.push(`<circle cy="${offset}" r="${radius}" fill="${color}"/>`);
		}
	}
	const definition = contour
		? `<defs><path id="${id}-bandContour" d="${contour}"/></defs>`
		: "";
	return `${definition}<g transform="translate(80 80) rotate(${angle})">${layers.join("")}</g>`;
};

const makeConcentrixSvg = (
	parameters: ConcentrixChoices,
	frame: AvatarFrame,
	seed: number,
	id: string,
	key: string
) => {
	const { background, faceX, faceY, faceSize, faceTilt, outer } = parameters;
	const ink = [outer, parameters.middle, parameters.core].every((color) => {
		const [r, g, b] = toRgb(color);
		return r * 0.299 + g * 0.587 + b * 0.114 < 105;
	})
		? "#fff"
		: "#19151e";
	const burst = parameters.pattern === "burst";
	const radius = frame === "circle" ? 80 : 74;
	const scale = radius / 80;
	const artwork = burst
		? burstShape(parameters, seed, id)
		: `<circle cx="80" cy="80" r="80" fill="${outer}"/>${concentrixBands(parameters, id)}`;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="80" height="80" role="img" aria-label="Concentrix avatar for ${escapeXml(key)}">
		<rect width="160" height="160" rx="${FRAME_RADII[frame]}" fill="${background}"/>
		<g transform="translate(80 80) scale(${scale}) translate(-80 -80)">
			<clipPath id="${id}-disc"><circle cx="80" cy="80" r="80"/></clipPath>
			<g clip-path="url(#${id}-disc)">
				${artwork}
			</g>
			<g transform="translate(${80 + faceX} ${80 + faceY}) rotate(${faceTilt}) scale(${faceSize / 100})" color="${ink}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
				${concentrixFace(parameters, id)}
			</g>
		</g>
	</svg>`;
};

export const validateConcentrixOptions = (options: object): void => {
	validateOptions(options, CONCENTRIX_TRAITS, CONCENTRIX_VALIDATORS);
};

// A resolved native palette includes its exact colors; replaying it must keep its native label.
function usesCustomPalette(
	palette: AvatarPalette | undefined,
	overrides: ConcentrixOptions,
	colors: Pick<ConcentrixChoices, "core" | "middle" | "outer">
): boolean {
	if (palette || overrides.palette === "Custom") {
		return true;
	}
	const matchesNativePalette =
		overrides.palette !== undefined &&
		(overrides.core ?? colors.core) === colors.core &&
		(overrides.middle ?? colors.middle) === colors.middle &&
		(overrides.outer ?? colors.outer) === colors.outer;
	return (
		!matchesNativePalette &&
		Boolean(overrides.core || overrides.middle || overrides.outer)
	);
}

export const renderConcentrix = (
	key: string,
	frame: AvatarFrame,
	palette: AvatarPalette | undefined,
	options: ConcentrixOptions | undefined
): ConcentrixAvatarResult => {
	const hash = hashAvatarSeed(`concentrix:1:${key}:1`);
	const seeded = decodeChoices(CONCENTRIX_SEED_TRAITS, hash);
	const overrides = definedOptions(options);
	validateConcentrixOptions(overrides);
	const pattern = overrides.pattern ?? seeded.pattern;
	const burst = pattern === "burst";
	const faceRandom = createSeededRandom(hash);
	const eyes = sample(faceRandom, CONCENTRIX_TRAITS.eyes);
	const gaze = sample(faceRandom, CONCENTRIX_TRAITS.gaze);
	const defaultPalette = seeded.palette;
	const paletteName =
		overrides.palette === "Custom"
			? defaultPalette
			: (overrides.palette ?? defaultPalette);
	const colors = palette
		? deriveConcentrixColors(palette[1])
		: CONCENTRIX_PALETTES[paletteName];
	const customPalette = usesCustomPalette(palette, overrides, colors);
	const surface = overrides.surface ?? "auto";
	const background =
		overrides.background ??
		(surface === "auto"
			? (palette?.[0] ?? mix(overrides.outer ?? colors.outer, "#ffffff", 0.84))
			: CONCENTRIX_SURFACES[surface]);
	const choices: ConcentrixChoices = {
		...seeded,
		...colors,
		eyes,
		faceSize: burst ? 125 : seeded.faceSize,
		faceTilt: burst ? 0 : seeded.faceTilt,
		faceX: burst ? 0 : seeded.faceX,
		faceY: burst ? 9 : seeded.faceY,
		gaze,
		...overrides,
		background,
		bands: overrides.bands ?? (pattern === "ripple" ? 5 : seeded.bands),
		palette: customPalette ? "Custom" : paletteName,
		pattern,
		surface,
	};
	const id = createStyleId("concentrix", key, frame, choices);
	return {
		choices,
		combos: CONCENTRIX_COMBINATIONS,
		features: describeChoices(CONCENTRIX_TRAITS, choices),
		hash,
		key,
		options: choices,
		svg: makeConcentrixSvg(choices, frame, hash, id, key),
		variant: "concentrix",
	};
};
