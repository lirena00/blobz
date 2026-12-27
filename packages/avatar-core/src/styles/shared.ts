import type { AvatarFeature, AvatarFrame, AvatarPalette } from "../avatar";
import { hashAvatarSeed } from "../seed";

export const FRAME_RADII: Readonly<Record<AvatarFrame, number>> = {
	circle: 80,
	rounded: 36,
	square: 0,
};

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const CAMEL_CASE = /([A-Z])/g;
const INITIAL_LETTER = /^./;
const XML_ENTITIES: Readonly<Record<string, string>> = {
	'"': "&quot;",
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
};

export const escapeXml = (value: string): string =>
	value.replace(/[&<>"]/g, (character) => XML_ENTITIES[character] ?? character);

export const requireColor = (value: unknown, label: string): string => {
	if (typeof value !== "string" || !HEX_COLOR.test(value)) {
		throw new RangeError(`${label} must be a six-digit hex color.`);
	}
	return value;
};

export const isTransparentBackground = (
	value: unknown
): value is "none" | "transparent" =>
	value === "transparent" || value === "none";

// A background can be omitted from the SVG; body and accent colors still
// require hex values because their channels are used for color mixing.
export const requireBackground = (value: unknown, label: string): string =>
	isTransparentBackground(value) ? value : requireColor(value, label);

export const validatePalette = (palette: AvatarPalette): void => {
	if (!Array.isArray(palette) || palette.length !== 2) {
		throw new RangeError("An avatar palette must contain two colors.");
	}
	requireBackground(palette[0], "Background color");
	requireColor(palette[1], "Body color");
};

export const clamp = (value: number, min = 0, max = 1): number =>
	Math.max(min, Math.min(max, value));
export const lerp = (a: number, b: number, amount: number): number =>
	a + (b - a) * amount;
export const range = (random: () => number, min: number, max: number): number =>
	lerp(min, max, random());

// Keep trigonometric geometry stable between JavaScript engines. Four decimal
// places are far below a visible pixel in the 160-unit artwork viewBox.
export const formatCoordinate = (value: number): string =>
	Math.abs(value) < 0.000_05 ? "0.0000" : value.toFixed(4);

export const createStyleId = (
	variant: string,
	key: string,
	frame: AvatarFrame,
	choices: Readonly<Record<string, TraitValue>>
): string => {
	// Equivalent options written in different property orders share the same ID.
	const entries = Object.entries(choices).sort(([a], [b]) =>
		a < b ? -1 : Number(a > b)
	);
	return `${variant}-${hashAvatarSeed(JSON.stringify([key, frame, entries])).toString(36)}`;
};

export const toRgb = (hex: string): readonly [number, number, number] => [
	Number.parseInt(hex.slice(1, 3), 16),
	Number.parseInt(hex.slice(3, 5), 16),
	Number.parseInt(hex.slice(5, 7), 16),
];
export const toHex = (rgb: readonly number[]): string =>
	`#${rgb
		.map((channel) =>
			Math.round(clamp(channel, 0, 255))
				.toString(16)
				.padStart(2, "0")
		)
		.join("")}`;
export const mix = (first: string, second: string, amount: number): string => {
	const [r, g, b] = toRgb(first);
	const [r2, g2, b2] = toRgb(second);
	return toHex([lerp(r, r2, amount), lerp(g, g2, amount), lerp(b, b2, amount)]);
};

export const itemAt = <Item>(items: readonly Item[], index: number): Item => {
	const item = items[index];
	if (item === undefined) {
		throw new RangeError("Avatar trait index is outside its catalogue.");
	}
	return item;
};
export const sample = <Item>(
	random: () => number,
	items: readonly Item[]
): Item => itemAt(items, Math.floor(random() * items.length));

export const keysOf = <Key extends string>(
	value: Record<Key, unknown>
): Key[] => Object.keys(value) as Key[];

type TraitValue = string | number;
export type TraitCatalogue = Readonly<Record<string, readonly TraitValue[]>>;
export type TraitValues<Traits extends TraitCatalogue> = {
	readonly [Key in keyof Traits]: Traits[Key][number];
};

// Mixed-radix decoding follows catalogue insertion order, including duplicate
// seed slots retained by the playground to avoid reshuffling existing names.
export const decodeChoices = <Traits extends TraitCatalogue>(
	traits: Traits,
	seed: number
): TraitValues<Traits> => {
	let remaining = seed;
	const entries = Object.entries(traits).map(([key, values]) => {
		const value = itemAt(values, remaining % values.length);
		remaining = Math.floor(remaining / values.length);
		return [key, value] as const;
	});
	return Object.fromEntries(entries) as TraitValues<Traits>;
};

export const countChoices = (traits: TraitCatalogue): number =>
	Object.values(traits).reduce((total, values) => total * values.length, 1);

export const describeChoices = (
	traits: TraitCatalogue,
	choices: Readonly<Record<string, TraitValue>>
): readonly AvatarFeature[] =>
	Object.entries(traits).map(([key, values]) => {
		const value = choices[key];
		return {
			at: value === undefined ? 0 : values.indexOf(value) + 1,
			label: key
				.replace(CAMEL_CASE, " $1")
				.replace(INITIAL_LETTER, (letter) => letter.toUpperCase()),
			of: values.length,
			value: String(value),
		};
	});

export const definedOptions = <Options extends object>(
	options: Options | undefined
): Partial<Options> =>
	Object.fromEntries(
		Object.entries(options ?? {}).filter(([, value]) => value !== undefined)
	) as Partial<Options>;

type Validator = (value: unknown, label: string) => unknown;

export const integerRange =
	(min: number, max: number): Validator =>
	(value, label) => {
		if (
			typeof value !== "number" ||
			!Number.isInteger(value) ||
			value < min ||
			value > max
		) {
			throw new RangeError(
				`${label} must be an integer from ${min} to ${max}.`
			);
		}
	};

export const validateOptions = (
	options: object,
	traits: TraitCatalogue,
	validators: Readonly<Record<string, Validator>>
): void => {
	for (const [key, value] of Object.entries(options)) {
		if (Object.hasOwn(validators, key)) {
			validators[key]?.(value, key);
			continue;
		}
		const values = Object.hasOwn(traits, key) ? traits[key] : undefined;
		if (!values?.some((candidate) => candidate === value)) {
			throw new RangeError(`Unknown or invalid avatar option: ${key}.`);
		}
	}
};
