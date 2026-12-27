import { clamp, toHex, toRgb } from "./shared";

interface Oklch {
	readonly chroma: number;
	readonly hue: number;
	readonly lightness: number;
}

type Channels = readonly [number, number, number];

const toLinear = (channel: number): number => {
	const srgb = channel / 255;
	return srgb <= 0.040_45 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};

const toSrgb = (channel: number): number => {
	const linear = clamp(channel);
	return (
		255 *
		(linear <= 0.003_130_8
			? 12.92 * linear
			: 1.055 * linear ** (1 / 2.4) - 0.055)
	);
};

// OKLab separates perceptual lightness from hue and chroma, unlike RGB tinting.
export const hexToOklch = (hex: string): Oklch => {
	const [red, green, blue] = toRgb(hex);
	const r = toLinear(red);
	const g = toLinear(green);
	const b = toLinear(blue);
	const l = Math.cbrt(
		0.412_221_470_8 * r + 0.536_332_536_3 * g + 0.051_445_992_9 * b
	);
	const m = Math.cbrt(
		0.211_903_498_2 * r + 0.680_699_545_1 * g + 0.107_396_956_6 * b
	);
	const s = Math.cbrt(
		0.088_302_461_9 * r + 0.281_718_837_6 * g + 0.629_978_700_5 * b
	);
	const a = 1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s;
	const axisB = 0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s;
	return {
		chroma: Math.hypot(a, axisB),
		hue: ((Math.atan2(axisB, a) * 180) / Math.PI + 360) % 360,
		lightness: 0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s,
	};
};

const toLinearRgb = (
	lightness: number,
	chroma: number,
	hue: number
): Channels => {
	const radians = (hue * Math.PI) / 180;
	const a = chroma * Math.cos(radians);
	const b = chroma * Math.sin(radians);
	const l = (lightness + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
	const m = (lightness - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
	const s = (lightness - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;
	return [
		4.076_741_662_1 * l - 3.307_711_591_3 * m + 0.230_969_929_2 * s,
		-1.268_438_004_6 * l + 2.609_757_401_1 * m - 0.341_319_396_5 * s,
		-0.004_196_086_3 * l - 0.703_418_614_7 * m + 1.707_614_701 * s,
	];
};

const inGamut = (channels: Channels): boolean =>
	channels.every((channel) => channel >= -0.000_001 && channel <= 1.000_001);

// Reduce chroma only as much as the sRGB gamut requires; channel clipping
// would otherwise distort the hue and lose the intended contrast.
export const oklchToHex = (
	lightness: number,
	chroma: number,
	hue: number
): string => {
	let low = 0;
	let high = chroma;
	if (inGamut(toLinearRgb(lightness, chroma, hue))) {
		low = chroma;
	} else {
		for (let index = 0; index < 16; index += 1) {
			const middle = (low + high) / 2;
			if (inGamut(toLinearRgb(lightness, middle, hue))) {
				low = middle;
			} else {
				high = middle;
			}
		}
	}
	return toHex(toLinearRgb(lightness, low, hue).map(toSrgb));
};

const lightnessStops = (
	base: number
): readonly [middle: number, core: number] => {
	if (base <= 0.64) {
		const middle = Math.max(0.62, base + 0.16);
		return [middle, Math.min(0.94, Math.max(0.83, middle + 0.15))];
	}
	if (base < 0.82) {
		return [Math.max(0.52, base - 0.16), Math.min(0.94, base + 0.15)];
	}
	// Light brand colors need darker middle bands, not two more white tints.
	return [Math.max(0.55, base - 0.28), Math.max(0.72, base - 0.12)];
};

export function deriveConcentrixColors(body: string): {
	readonly core: string;
	readonly middle: string;
	readonly outer: string;
} {
	const { chroma, hue, lightness } = hexToOklch(body);
	const [middleLightness, coreLightness] = lightnessStops(lightness);
	const neutral = chroma < 0.012;
	// Shift toward neighboring warm hues, as the original presets do. Grays stay neutral.
	const direction = hue > 100 && hue < 300 ? -1 : 1;
	return {
		core: oklchToHex(
			coreLightness,
			neutral ? 0 : Math.max(0.085, chroma * 0.85),
			hue + direction * 55
		),
		middle: oklchToHex(
			middleLightness,
			neutral ? 0 : Math.max(0.1, chroma * 0.95),
			hue + direction * 25
		),
		outer: body,
	};
}
