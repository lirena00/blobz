import type { AvatarFeature, AvatarFrame, AvatarPalette } from "../avatar";
import { createSeededRandom, hashAvatarSeed } from "../seed";
import { hexToOklch, oklchToHex } from "./concentrix-colors";
import {
	clamp,
	countChoices,
	createStyleId,
	definedOptions,
	describeChoices,
	escapeXml,
	formatCoordinate,
	integerRange,
	lerp,
	mix,
	range,
	requireBackground,
	requireColor,
	sample,
	toHex,
	toRgb,
	validateOptions,
} from "./shared";

export const ORBES_PALETTES = {
	Aurora: {
		band: "#42e4ba",
		blush: "#b9e6cb",
		deep: "#125c85",
		rim: "#65c8fc",
	},
	Lime: { band: "#9ed968", blush: "#f5edb3", deep: "#427e3a", rim: "#ffb049" },
	Mirage: {
		band: "#f47e9b",
		blush: "#e6d1f1",
		deep: "#a72e89",
		rim: "#ff9051",
	},
	Nebula: {
		band: "#9f72f3",
		blush: "#f0addd",
		deep: "#4b38b1",
		rim: "#fc6faf",
	},
	Prism: { band: "#49b8e8", blush: "#f0bceb", deep: "#1653c0", rim: "#ff5832" },
	Solar: { band: "#ffb648", blush: "#f8d2ac", deep: "#b63a28", rim: "#fe5328" },
	Tide: { band: "#4da1fe", blush: "#b0d7f5", deep: "#273dad", rim: "#5df1e7" },
	Ultraviolet: {
		band: "#7963ed",
		blush: "#b6c5fa",
		deep: "#3432a4",
		rim: "#fd8ebf",
	},
} as const;

const LIGHTING = {
	aurora: (u: number, v: number, phase: number) =>
		v * 0.54 + 0.48 * Math.sin(4.4 * u + 2.1 * v + phase),
	classic: (u: number, v: number, phase: number) =>
		v + 0.09 * u * u + 0.028 * Math.sin(u * 3.7 + phase),
	dawn: (u: number, v: number) => v + 0.78 * u * u + 0.24,
	eclipse: (u: number, v: number) =>
		Math.hypot(u * 1.08, v + 0.34) * 1.4 - 1.05,
	halo: (u: number, v: number) => 0.77 - 1.54 * Math.hypot(u, v - 0.2),
	prism: (u: number, v: number) => 0.74 - 1.56 * Math.abs(v + 0.45 * u + 0.17),
	tide: (u: number, v: number, phase: number) =>
		v + 0.35 * Math.sin(3.6 * u + phase),
};
export const ORBES_TRAITS = {
	lighting: ["aurora", "classic", "dawn", "eclipse", "halo", "prism", "tide"],
	palette: [
		"Prism",
		"Aurora",
		"Nebula",
		"Solar",
		"Tide",
		"Mirage",
		"Lime",
		"Ultraviolet",
	],
	surface: ["dark"],
} as const;
export const ORBES_COMBINATIONS = countChoices(ORBES_TRAITS);
export interface OrbesChoices {
	readonly angle: number;
	readonly background: string;
	readonly band: string;
	readonly blush: string;
	readonly brightness: number;
	readonly darkness: number;
	readonly deep: string;
	readonly glow: number;
	readonly grain: number;
	readonly lighting: keyof typeof LIGHTING;
	readonly offset: number;
	readonly palette: keyof typeof ORBES_PALETTES | "Custom";
	readonly phase: number;
	readonly radius: number;
	readonly rim: string;
	readonly rimWidth: number;
	readonly surface: "dark";
}
export type OrbesOptions = Partial<OrbesChoices>;
export interface OrbesAvatarResult {
	readonly choices: OrbesChoices;
	readonly combos: number;
	readonly features: readonly AvatarFeature[];
	readonly hash: number;
	readonly key: string;
	readonly options: OrbesChoices;
	readonly svg: string;
	readonly variant: "orbes";
}

const numberRange =
	(min: number, max: number) => (value: unknown, label: string) => {
		if (
			typeof value !== "number" ||
			!Number.isFinite(value) ||
			value < min ||
			value > max
		) {
			throw new RangeError(`${label} must be between ${min} and ${max}.`);
		}
	};
const VALIDATORS = {
	angle: integerRange(-180, 180),
	background: requireBackground,
	band: requireColor,
	blush: requireColor,
	brightness: integerRange(60, 140),
	darkness: integerRange(0, 100),
	deep: requireColor,
	glow: integerRange(0, 160),
	grain: integerRange(0, 160),
	offset: numberRange(-0.15, 0.15),
	palette: (value: unknown, label: string) => {
		if (
			value !== "Custom" &&
			!ORBES_TRAITS.palette.some((name) => name === value)
		) {
			throw new RangeError(`Invalid ${label}.`);
		}
	},
	phase: numberRange(0, Math.PI * 2),
	radius: numberRange(0.25, 0.5),
	rim: requireColor,
	rimWidth: integerRange(30, 180),
};

const customColors = (body: string) => {
	const { chroma, hue } = hexToOklch(body);
	const amount = chroma < 0.012 ? 0 : Math.max(0.1, chroma);
	return {
		band: body,
		blush: oklchToHex(0.84, amount * 0.65, hue + 25),
		deep: oklchToHex(0.43, amount, hue - 15),
		rim: oklchToHex(0.72, amount * 1.1, hue + 55),
	};
};

const integer = (random: () => number, min: number, max: number) =>
	Math.round(range(random, min, max));
const DEFAULT_SHADOW = "#0b0a0b";
const MAX_SHADOW_LIGHTNESS = 0.34;

const resolveOrbes = (
	seed: number,
	palette: AvatarPalette | undefined,
	options: OrbesOptions
): OrbesChoices => {
	const random = createSeededRandom(seed);
	const automaticPalette = sample(random, ORBES_TRAITS.palette);
	const paletteName =
		options.palette === "Custom"
			? automaticPalette
			: (options.palette ?? automaticPalette);
	const colors = palette
		? customColors(palette[1])
		: ORBES_PALETTES[paletteName];
	const originalAngle = integer(random, -28, 28);
	const darkness = integer(random, 38, 56);
	const glow = integer(random, 70, 110);
	const rimWidth = integer(random, 72, 125);
	const grain = integer(random, 55, 105);
	const brightness = integer(random, 97, 111);
	const radius = range(random, 0.46, 0.485);
	const offset = range(random, -0.045, 0.045);
	const phase = range(random, 0, Math.PI * 2);
	const lighting = options.lighting ?? sample(random, ORBES_TRAITS.lighting);
	const angle =
		lighting === "classic" ? originalAngle : integer(random, -180, 180);
	const background = options.background ?? palette?.[0] ?? DEFAULT_SHADOW;
	const matchesNativePalette =
		options.palette !== undefined &&
		options.palette !== "Custom" &&
		(options.band ?? colors.band) === colors.band &&
		(options.blush ?? colors.blush) === colors.blush &&
		(options.deep ?? colors.deep) === colors.deep &&
		(options.rim ?? colors.rim) === colors.rim;
	return {
		...colors,
		angle,
		brightness,
		darkness,
		glow,
		grain,
		lighting,
		offset,
		phase,
		radius,
		rimWidth,
		...options,
		background,
		palette:
			palette ||
			options.palette === "Custom" ||
			(!matchesNativePalette &&
				(options.band || options.blush || options.deep || options.rim))
				? "Custom"
				: paletteName,
		surface: "dark",
	};
};

type SpectrumStop = readonly [position: number, color: string];

// Keep the shadow dark even when a shared two-color palette uses a pale background.
const darkShadowColor = (color: string): string => {
	if (!color.startsWith("#")) {
		return DEFAULT_SHADOW;
	}
	const { lightness, chroma, hue } = hexToOklch(color);
	return lightness > MAX_SHADOW_LIGHTNESS
		? oklchToHex(MAX_SHADOW_LIGHTNESS, chroma, hue)
		: color;
};

const makeSpectrum = ({
	background,
	band,
	blush,
	deep,
	rim,
}: OrbesChoices): readonly SpectrumStop[] => {
	const upper = mix(darkShadowColor(background), rim, 0.025);
	const shadow = mix(upper, deep, 0.1);
	return [
		[-1.12, mix(upper, rim, 0.05)],
		[-0.78, upper],
		[-0.51, shadow],
		[-0.3, deep],
		[-0.13, mix(deep, band, 0.76)],
		[0.07, mix(band, "#e0f1ff", 0.2)],
		[0.25, mix(band, blush, 0.59)],
		[0.47, blush],
		[0.86, mix(blush, "#fff0e9", 0.12)],
		[1.18, mix(blush, rim, 0.17)],
	];
};
const spectrumColor = (
	stops: readonly SpectrumStop[],
	position: number,
	exposure: number
): string => {
	const bounded = clamp(position, -1.12, 1.18);
	for (let index = 1; index < stops.length; index += 1) {
		const first = stops[index - 1];
		const second = stops[index];
		if (first && second && bounded <= second[0]) {
			const color = mix(
				first[1],
				second[1],
				(bounded - first[0]) / (second[0] - first[0])
			);
			return toHex(toRgb(color).map((channel) => channel * exposure));
		}
	}
	return stops.at(-1)?.[1] ?? "#000000";
};

// Approximate the original continuous two-dimensional lighting field with
// narrow vector gradients, then smooth their seams. No embedded raster image.
const FIELD_COLUMNS = 28;
const FIELD_STOPS = 24;
const makeField = (choices: OrbesChoices, id: string): string => {
	const spectrum = makeSpectrum(choices);
	const field = LIGHTING[choices.lighting];
	const gradients: string[] = [];
	const strips: string[] = [];
	const width = 2.24 / FIELD_COLUMNS;
	for (let column = 0; column < FIELD_COLUMNS; column += 1) {
		const x = -1.12 + column * width;
		const u = x + width / 2;
		const stops: string[] = [];
		for (let row = 0; row <= FIELD_STOPS; row += 1) {
			const ratio = row / FIELD_STOPS;
			const v = lerp(-1.12, 1.12, ratio);
			const position =
				field(u, v, choices.phase) -
				(choices.darkness - 47) / 110 +
				choices.offset;
			const color = spectrumColor(spectrum, position, choices.brightness / 100);
			stops.push(`<stop offset="${ratio.toFixed(4)}" stop-color="${color}"/>`);
		}
		const gradientId = `${id}-f${column}`;
		gradients.push(
			`<linearGradient id="${gradientId}" x1="0" x2="0" y1="0" y2="1">${stops.join("")}</linearGradient>`
		);
		strips.push(
			`<rect x="${formatCoordinate(x)}" y="-1.12" width="${formatCoordinate(width + 0.003)}" height="2.24" fill="url(#${gradientId})"/>`
		);
	}
	return `<defs>${gradients.join("")}<filter id="${id}-smooth" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".044"/></filter><clipPath id="${id}-disc"><circle r="1"/></clipPath></defs><g clip-path="url(#${id}-disc)"><g filter="url(#${id}-smooth)">${strips.join("")}</g></g>`;
};

const makeOrbSvg = (
	choices: OrbesChoices,
	seed: number,
	id: string,
	key: string
): string => {
	const { angle, glow, grain, radius, rim, rimWidth } = choices;
	const bloom = glow / 100;
	const rimScale = rimWidth / 100;
	const radiusUnits = radius * 160;
	const edge = mix(rim, "#fff7db", 0.52);
	const innerEdge = clamp(0.98 - 0.1 * rimScale);
	const outerEdge = clamp(1 - 0.025 * rimScale);
	const opacity = 0.75;
	const noiseSeed = Math.abs(seed % 65_535) + 1;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="80" height="80" role="img" aria-label="Orbes avatar for ${escapeXml(key)}">
	<defs>
	<clipPath id="${id}-orb"><circle cx="80" cy="80" r="${formatCoordinate(radiusUnits)}"/></clipPath>
	<radialGradient id="${id}-halo"><stop offset="0.65" stop-color="${rim}" stop-opacity="0"/><stop offset="0.85" stop-color="${rim}" stop-opacity="${clamp(0.12 * bloom)}"/><stop offset="1" stop-color="${rim}" stop-opacity="${clamp(0.34 * bloom)}"/></radialGradient>
	<radialGradient id="${id}-edge"><stop offset="${innerEdge}" stop-color="${edge}" stop-opacity="0"/><stop offset="${outerEdge}" stop-color="${edge}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${rim}" stop-opacity=".6"/></radialGradient>
	<radialGradient id="${id}-flare" cx=".5" cy=".06" r=".58" gradientTransform="translate(0 .015) scale(1 .32)"><stop stop-color="#fff7db" stop-opacity="${clamp(0.52 * bloom)}"/><stop offset="1" stop-color="#fff7db" stop-opacity="0"/></radialGradient>
	<filter id="${id}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" seed="${noiseSeed}"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
	</defs>
	<g clip-path="url(#${id}-orb)">
	<g transform="translate(80 80) rotate(${angle}) scale(${formatCoordinate(radiusUnits)})">
	${makeField(choices, id)}
	<circle r="1" fill="url(#${id}-halo)"/>
	<circle r="1" fill="url(#${id}-edge)"/>
	<circle r="1" fill="url(#${id}-flare)"/>
	</g>
	<circle cx="80" cy="80" r="${formatCoordinate(radiusUnits)}" fill="#888" filter="url(#${id}-grain)" opacity="${clamp((grain / 100) * 0.19)}" style="mix-blend-mode:soft-light"/>
	</g></svg>`;
};

export const validateOrbesOptions = (options: object): void => {
	validateOptions(options, ORBES_TRAITS, VALIDATORS);
};

export const renderOrbes = (
	key: string,
	_frame: AvatarFrame,
	palette: AvatarPalette | undefined,
	options: OrbesOptions | undefined
): OrbesAvatarResult => {
	const hash = hashAvatarSeed(`orbes:1:${key}:1`);
	// biome-ignore lint/suspicious/noBitwiseOperators: Match the original playground's folded 32-bit seed.
	const seed = (hash % 4_294_967_296) ^ Math.floor(hash / 4_294_967_296);
	const overrides = definedOptions(options);
	validateOrbesOptions(overrides);
	const choices = resolveOrbes(seed, palette, overrides);
	const id = createStyleId("orbes", key, "circle", { ...choices });
	return {
		choices,
		combos: ORBES_COMBINATIONS,
		features: describeChoices(ORBES_TRAITS, { ...choices }),
		hash,
		key,
		options: choices,
		svg: makeOrbSvg(choices, seed, id, key),
		variant: "orbes",
	};
};
