import type { AvatarFeature, AvatarFrame, AvatarPalette } from "../avatar";
import { hashAvatarSeed } from "../seed";
import {
	clamp,
	countChoices,
	createStyleId,
	decodeChoices,
	definedOptions,
	describeChoices,
	escapeXml,
	FRAME_RADII,
	formatCoordinate,
	integerRange,
	isTransparentBackground,
	keysOf,
	mix,
	requireBackground,
	requireColor,
	type TraitValues,
	toHex,
	toRgb,
	validateOptions,
} from "./shared";

export const YARNZ_PALETTES = {
	Berry: ["#fdf2f8", "#e879b7"],
	Bubblegum: ["#fff0f6", "#f52b96"],
	Citrus: ["#fff6e8", "#ff8a00"],
	Cocoa: ["#f7f1eb", "#a06d3d"],
	Coral: ["#fff1f2", "#fb7185"],
	Fern: ["#f0fdf4", "#4ade80"],
	Grape: ["#f2f1f4", "#7c6cf2"],
	Indigo: ["#eef2ff", "#818cf8"],
	Lake: ["#ecfeff", "#22d3ee"],
	Lemon: ["#fffbeb", "#fbbf24"],
	Mango: ["#fff7ed", "#fb923c"],
	Mint: ["#ecfdf5", "#34d399"],
	Peach: ["#fff7ed", "#fd8a6a"],
	Plum: ["#faf5ff", "#c084fc"],

	Sky: ["#eef9ff", "#38bdf8"],
	Violet: ["#f5f3ff", "#a78bfa"],
} as const;
const YARNZ_PALETTE_NAMES = [
	"Sky",
	"Mango",
	"Fern",
	"Plum",
	"Coral",
	"Lake",
	"Lemon",
	"Indigo",
	"Peach",
	"Mint",
	"Berry",
	"Violet",
	"Grape",
	"Bubblegum",
	"Citrus",
	"Cocoa",
] as const;

const YARNZ_WRAPS = {
	arc: ["M83 12 C19 65 31 116 87 151", "M8 89 Q64 108 151 113"],
	cradle: ["M62 14 Q19 96 79 153", "M8 78 C45 115 106 128 150 101"],
	crossed: ["M74 14 Q19 79 64 151", "M8 60 C35 95 91 117 150 111"],
	diagonal: ["M83 14 Q46 74 29 145", "M8 64 Q68 113 152 116"],
	looped: ["M55 14 C18 84 44 125 87 150", "M9 68 C37 94 88 110 153 112"],
	ribbon: ["M42 16 C72 60 80 98 28 129", "M6 84 Q66 125 146 105"],
	swept: ["M49 14 Q42 90 75 148", "M7 55 Q61 126 149 106"],
	tucked: ["M64 12 C82 44 18 68 44 147", "M7 67 C65 90 99 134 149 108"],
} as const;
const YARNZ_CURLS = {
	coil: "M0 0 C18 -3 18 -25 6 -25 C-7 -25 -9 -7 4 -9 C12 -10 10 -20 4 -18",
	"double loop":
		"M0 0 C14 -1 21 -17 11 -23 C2 -28 -4 -17 3 -13 C14 -7 26 -20 23 -31",
	flick: "M0 0 Q17 -6 12 -24",
	loop: "M0 0 C15 -1 21 -15 14 -22 C7 -30 -6 -22 1 -13",
	none: "",
	sprout: "M0 0 Q11 -11 5 -25 M6 -12 Q16 -13 19 -22",
	tuft: "M0 0 Q-5 -11 -14 -15 M0 0 Q2 -17 10 -22 M0 0 Q13 -8 20 -6",
} as const;
export const YARNZ_TRAITS = {
	crossing: ["joined", "side over", "lower over"],
	curl: ["none", "flick", "sprout", "loop", "double loop", "coil", "tuft"],
	expression: [
		"smile",
		"wide smile",
		"oh",
		"smirk",
		"tongue out",
		"open",
		"uwu",
		"sleepy",
		"wink",
		"happy",
	],
	faceSize: [90, 100, 110],
	faceTilt: [-8, -4, 0, 4, 8],
	lobes: [16, 18, 20, 22, 24],
	lowerCount: [2, 3, 4],
	palette: YARNZ_PALETTE_NAMES,
	phase: [0, 20, 40, 60, 80],
	side: ["left", "right"],
	sideCount: [2, 3, 4],
	strandShade: [6, 8, 10, 12],
	strandWidth: [2.4, 3, 3.6],
	theme: ["classic", "pastel"],
	tilt: [-8, -4, 0, 4, 8],
	winding: keysOf(YARNZ_WRAPS),
} as const;
export const YARNZ_COMBINATIONS = countChoices(YARNZ_TRAITS);
// Preserve the original seed slots so removing options doesn't reshuffle other traits.
const YARNZ_SEED_TRAITS = {
	...YARNZ_TRAITS,
	expression: ["smile", ...YARNZ_TRAITS.expression],
	theme: [...YARNZ_TRAITS.theme, "classic"],
} as const;

type SeededYarnzChoices = TraitValues<typeof YARNZ_TRAITS>;
export type YarnzChoices = Omit<
	SeededYarnzChoices,
	"faceTilt" | "palette" | "tilt"
> & {
	readonly faceTilt: number;
	readonly tilt: number;
	readonly background: string;
	readonly body: string;
	readonly palette: keyof typeof YARNZ_PALETTES | "Custom";
	readonly thread: string;
};
export type YarnzOptions = Partial<YarnzChoices>;

export interface YarnzAvatarResult {
	readonly choices: YarnzChoices;
	readonly combos: number;
	readonly features: readonly AvatarFeature[];
	readonly hash: number;
	readonly key: string;
	readonly options: YarnzChoices;
	readonly svg: string;
	readonly variant: "yarnz";
}

const YARNZ_VALIDATORS = {
	background: requireBackground,
	body: requireColor,
	faceTilt: integerRange(-12, 12),
	palette: (value: unknown, label: string) => {
		if (
			typeof value !== "string" ||
			(value !== "Custom" && !Object.hasOwn(YARNZ_PALETTES, value))
		) {
			throw new RangeError(`Invalid ${label}.`);
		}
	},
	thread: requireColor,
	tilt: integerRange(-12, 12),
};

const shadeColor = (
	hex: string,
	lightnessOffset: number,
	saturationMultiplier: number
) => {
	const rgb = toRgb(hex).map((channel) => channel / 255);
	const minimum = Math.min(...rgb);
	const maximum = Math.max(...rgb);
	const chroma = maximum - minimum;
	const lightness = (minimum + maximum) / 2;
	const adjustedLightness = clamp(lightness + lightnessOffset, 0.025, 0.975);
	const saturation =
		chroma === 0 ? 0 : chroma / (1 - Math.abs(2 * lightness - 1));
	const adjustedChroma =
		(1 - Math.abs(2 * adjustedLightness - 1)) *
		clamp(saturation * saturationMultiplier);
	const adjustedMinimum = adjustedLightness - adjustedChroma / 2;
	return toHex(
		rgb.map(
			(channel) =>
				(adjustedMinimum +
					(chroma === 0 ? 0 : (channel - minimum) / chroma) * adjustedChroma) *
				255
		)
	);
};

// A single closed contour keeps the scallops and both sets of strands aligned.
const yarnOutline = ({ lobes, phase }: YarnzChoices) => {
	const step = (Math.PI * 2) / lobes;
	const start = (phase / 100) * step;
	const point = (angle: number, radius: number) => {
		const ripple =
			0.9 * Math.sin(3 * angle + start) + 0.6 * Math.cos(5 * angle);
		const distance = radius + ripple;
		return [
			formatCoordinate(80 + Math.cos(angle) * distance),
			formatCoordinate(84 + Math.sin(angle) * distance * 0.98),
		];
	};
	const path = [`M${point(start, 52)}`];
	for (let i = 0; i < lobes; i += 1) {
		const angle = start + i * step;
		const peak = point(angle + step / 2, 62);
		const end = point(angle + step, 52);
		path.push(`Q${peak} ${end}`);
	}
	return `${path.join(" ")} Z`;
};

const yarnStrands = (
	{
		winding,
		body,
		crossing,
		sideCount,
		lowerCount,
		thread,
		strandWidth,
	}: YarnzChoices,
	id: string
) => {
	const [side, lower] = YARNZ_WRAPS[winding];
	const bands = (path: string, count: number, dx: number, dy: number) =>
		Array.from({ length: count }, (_, i) => {
			const offset = (i - (count - 1) / 2) * 6.2;
			return `<path transform="translate(${offset * dx} ${offset * dy})" d="${path}"/>`;
		}).join("");
	const vertical = bands(side, sideCount, 1, 0);
	const horizontal = bands(lower, lowerCount, 0, 1);
	const front = crossing === "side over" ? vertical : horizontal;
	const back = crossing === "side over" ? horizontal : vertical;
	const separation =
		crossing === "joined"
			? ""
			: `<g stroke="${body}" stroke-width="${strandWidth + 2.8}">${front}</g>`;
	return `<g clip-path="url(#${id}-skein)" stroke="${thread}" stroke-width="${strandWidth}" fill="none">${back}${separation}${front}</g>`;
};

const yarnFace = (expression: YarnzChoices["expression"]) => {
	const dot = (cx: number) =>
		`<circle cx="${cx}" cy="0" r="2.8" fill="currentColor" stroke="none"/>`;
	const eyes: Partial<Record<YarnzChoices["expression"], string>> = {
		happy: '<path d="M-16 -4 L-8 0 L-16 3 M16 -4 L8 0 L16 3"/>',
		sleepy: '<path d="M-16 -1 Q-12 5 -8 -1 M8 -1 Q12 5 16 -1"/>',
		uwu: '<path d="M-16 1 Q-12 -6 -8 1 M8 1 Q12 -6 16 1"/>',
		wink: `${dot(-12)}<path d="M8 1 Q12 -5 16 1"/>`,
	};
	const mouths = {
		happy: "M-5 8 Q0 16 5 8",
		oh: "M0 6 C-4 6 -4 14 0 14 S4 6 0 6Z",
		open: "M-4.5 7 Q0 6 4.5 7 C4.5 17 -4.5 17 -4.5 7Z",
		sleepy: "M-4 8 Q0 13 4 8",
		smile: "M-4 8 Q0 14 4 8",
		smirk: "M-4 10 Q1 13 5 6",
		"tongue out": "M-5 7 Q0 13 5 7 M0 10 V13 Q2 17 4 13 V9",
		uwu: "M-7 7 C-7 13 -1 13 0 8 C1 13 7 13 7 7",
		"wide smile": "M-7 7 Q0 17 7 7",
		wink: "M-5 8 Q0 16 5 8",
	};
	return `${eyes[expression] ?? dot(-12) + dot(12)}<path d="${mouths[expression]}"/>`;
};

const YARNZ_ARTWORK_SCALE = 1.1;

const makeYarnSvg = (
	parameters: YarnzChoices,
	frame: AvatarFrame,
	id: string,
	key: string
) => {
	const { background, body, curl, expression, faceSize, faceTilt, side, tilt } =
		parameters;
	const direction = side === "left" ? 1 : -1;
	const outline = yarnOutline(parameters);
	const faceX = 80 + direction * 18;
	const [red, green, blue] = toRgb(body);
	const ink =
		red * 0.299 + green * 0.587 + blue * 0.114 < 85 ? "#fff" : "#19151e";
	const hair = YARNZ_CURLS[curl];
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="80" height="80" role="img" aria-label="Yarnz avatar for ${escapeXml(key)}">
		<defs>
			<clipPath id="${id}-frame"><rect width="160" height="160" rx="${FRAME_RADII[frame]}"/></clipPath>
			<clipPath id="${id}-skein"><path d="${outline}"/></clipPath>
		</defs>
		<g clip-path="url(#${id}-frame)">
			<rect width="160" height="160" fill="${background}"/>
			<g transform="translate(80 84) scale(${YARNZ_ARTWORK_SCALE}) rotate(${tilt}) translate(-80 -84)">
				<g transform="translate(80 0) scale(${direction} 1) translate(-80 0)">
					<path d="${outline}" fill="${body}"/>
					${yarnStrands(parameters, id)}
					<path transform="translate(94 47)" d="${hair}" fill="none" stroke="#19151e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
				</g>
				<g transform="translate(${faceX} 73) rotate(${faceTilt}) scale(${faceSize / 100})" color="${ink}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
					${yarnFace(expression)}
				</g>
			</g>
		</g>
	</svg>`;
};

export const validateYarnzOptions = (options: object): void => {
	validateOptions(options, YARNZ_TRAITS, YARNZ_VALIDATORS);
};

export const renderYarnz = (
	key: string,
	frame: AvatarFrame,
	palette: AvatarPalette | undefined,
	options: YarnzOptions | undefined
): YarnzAvatarResult => {
	// Retain the playground's historical seed namespace and generation 1.
	const hash = hashAvatarSeed(`yarnsz:2:${key}:1`);
	const seeded = decodeChoices(YARNZ_SEED_TRAITS, hash);
	const overrides = definedOptions(options);
	validateYarnzOptions(overrides);
	const paletteName =
		overrides.palette === "Custom"
			? seeded.palette
			: (overrides.palette ?? seeded.palette);
	const customPalette = Boolean(
		palette ||
			overrides.palette === "Custom" ||
			overrides.background ||
			overrides.body ||
			overrides.thread
	);
	const [defaultBackground, base] = palette ?? YARNZ_PALETTES[paletteName];
	const theme = overrides.theme ?? (customPalette ? "classic" : seeded.theme);
	const background = overrides.background ?? defaultBackground;
	// Transparent stickers still need a real color when creating pastel yarn.
	const pastelBackground = isTransparentBackground(background)
		? "#ffffff"
		: background;
	const nativeBody =
		theme === "pastel" ? mix(base, pastelBackground, 0.38) : base;
	const body = overrides.body ?? nativeBody;
	const strandShade = overrides.strandShade ?? seeded.strandShade;
	const nativeThread = shadeColor(body, -strandShade / 100, 0.86);
	const thread = overrides.thread ?? nativeThread;
	const matchesNativePalette =
		!palette &&
		overrides.palette !== undefined &&
		overrides.palette !== "Custom" &&
		background === defaultBackground &&
		body === nativeBody &&
		thread === nativeThread;
	const choices: YarnzChoices = {
		...seeded,
		...overrides,
		background,
		body,
		palette: customPalette && !matchesNativePalette ? "Custom" : paletteName,
		strandShade,
		theme,
		thread,
	};
	const id = createStyleId("yarnz", key, frame, choices);
	return {
		choices,
		combos: YARNZ_COMBINATIONS,
		features: describeChoices(YARNZ_TRAITS, choices),
		hash,
		key,
		options: choices,
		svg: makeYarnSvg(choices, frame, id, key),
		variant: "yarnz",
	};
};
