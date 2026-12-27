import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import {
	AVATAR_VARIANTS,
	type AvatarFrame,
	CONCENTRIX_PALETTES,
	CONCENTRIX_TRAITS,
	createAvatar,
	DEFAULT_AVATAR_PALETTE,
	type GeneratedAvatarResult,
	makeAvatar,
	ORBES_PALETTES,
	ORBES_TRAITS,
	toCustomAvatarChoices,
	YARNZ_TRAITS,
} from "../src/avatar";

import { hexToOklch, oklchToHex } from "../src/styles/concentrix-colors";

const frames = [
	"circle",
	"rounded",
	"square",
] as const satisfies readonly AvatarFrame[];
const palette = ["#fff0f6", "#f52b96"] as const;
const ID_PATTERN = /\bid="([^"]+)"/g;
const REFERENCE_PATTERN = /(?:url\(#|href="#)([^)")]+)/g;
const INVALID_SVG_VALUE = /NaN|undefined|Infinity/;
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
const ORBES_COLOR_STOPS = /stop-color="#[0-9a-f]{6}"/g;
const BURST_LAYER_REFERENCE = /href="#[^"]+-burstRays"/g;

test("Concentrix bursts always render exactly three layers", () => {
	for (const rays of CONCENTRIX_TRAITS.rays) {
		const avatar = createAvatar({
			name: "Nova",
			options: { pattern: "burst", rays },
			variant: "concentrix",
		});
		expect(Array.from(avatar.svg.matchAll(BURST_LAYER_REFERENCE))).toHaveLength(
			3
		);
		expect(avatar.choices).not.toHaveProperty("layers");
	}

	for (const layers of [1, 2, 3]) {
		const oldOptions = { layers, pattern: "burst" } as const;
		expect(() =>
			createAvatar({
				name: "Nova",
				options: oldOptions,
				variant: "concentrix",
			})
		).toThrow("Unknown or invalid avatar option: layers.");
	}
});

test("keeps the legacy default palette and existing result fields", () => {
	const legacy = createAvatar({ name: "Nova" });
	expect(legacy).toEqual(makeAvatar("Nova", DEFAULT_AVATAR_PALETTE));
	expect(createAvatar({ name: "Nova", palette, variant: "blobz" })).toEqual(
		makeAvatar("Nova", palette)
	);
	const explicit = createAvatar({ name: "Nova", variant: "blobz" });
	expect(explicit.svg).not.toBe(legacy.svg);
	expect(explicit.choices).toEqual(legacy.choices);
	expect(explicit).toEqual(createAvatar({ name: "  NOVA ", variant: "blobz" }));
});

test("semantic Blobz options preserve unspecified and legacy choices", () => {
	const legacy = createAvatar({
		choices: { eyeI: 2, mouthI: 1 },
		name: "Nova",
		palette,
	});
	const avatar = createAvatar({
		choices: { eyeI: 2, mouthI: 1 },
		name: "Nova",
		options: { facePosition: { x: 2 }, mirrored: false, mouth: "uwu" },
		palette,
		variant: "blobz",
	});
	expect(toCustomAvatarChoices(avatar.choices)).toEqual({
		...toCustomAvatarChoices(legacy.choices),
		facePosition: { x: 2, y: legacy.choices.dyI - 1 },
		mirrored: false,
		mouth: "uwu",
	});
	expect(() =>
		createAvatar({ name: "Nova", options: { bodyTilt: 3 } })
	).toThrow("Body tilt must use two-degree increments.");
});

test("resolved semantic options can be replayed for every variant", () => {
	for (const name of ["Nova", "Janaki", "Saksham", "Lirena"]) {
		for (const colors of [undefined, palette]) {
			const appearance = { frame: "circle", name, palette: colors } as const;
			const blobz = createAvatar({ ...appearance, variant: "blobz" });
			const concentrix = createAvatar({ ...appearance, variant: "concentrix" });
			const yarnz = createAvatar({
				...appearance,
				options: { theme: "pastel" },
				variant: "yarnz",
			});
			const orbes = createAvatar({ ...appearance, variant: "orbes" });
			expect(blobz.options).toEqual(toCustomAvatarChoices(blobz.choices));
			expect(blobz.variant).toBe("blobz");
			expect(
				createAvatar({
					...appearance,
					options: blobz.options,
					variant: blobz.variant,
				})
			).toEqual(blobz);
			expect(
				createAvatar({
					...appearance,
					options: concentrix.options,
					variant: concentrix.variant,
				})
			).toEqual(concentrix);
			expect(
				createAvatar({
					...appearance,
					options: yarnz.options,
					variant: yarnz.variant,
				})
			).toEqual(yarnz);
			expect(
				createAvatar({
					...appearance,
					options: orbes.options,
					variant: orbes.variant,
				})
			).toEqual(orbes);
		}
	}
});

test("resolved options include manual overrides without changing legacy choices", () => {
	const blobz = createAvatar({
		choices: { shapeI: 3 },
		name: "Nova",
		options: { mouth: "uwu" },
		variant: "blobz",
	});
	expect(blobz.choices.shapeI).toBe(3);
	expect(blobz.options.mouth).toBe("uwu");
	const concentrix = createAvatar({
		name: "Nova",
		options: { core: "#123456", palette: "Orchid", pattern: "burst" },
		variant: "concentrix",
	});
	expect(concentrix.options.palette).toBe("Custom");
	expect(concentrix.options.core).toBe("#123456");
	expect(
		createAvatar({
			name: "Nova",
			options: concentrix.options,
			variant: "concentrix",
		}).svg
	).toBe(concentrix.svg);
});

test("all variants can be switched using only name and variant", () => {
	const avatars = AVATAR_VARIANTS.map((variant) =>
		createAvatar({ name: "Nova", variant })
	);
	expect(new Set(avatars.map(({ svg }) => svg)).size).toBe(
		AVATAR_VARIANTS.length
	);
	for (const variant of AVATAR_VARIANTS) {
		expect(createAvatar({ name: "  NOVA ", variant })).toEqual(
			createAvatar({ name: "Nova", variant })
		);
	}
});

test("all variants support the transparent background of landing stickers", () => {
	for (const background of ["transparent", "none"] as const) {
		for (const variant of AVATAR_VARIANTS) {
			const { svg } = createAvatar({
				name: "Nova",
				palette: [background, "#a98cf2"],
				variant,
			});
			if (variant === "orbes") {
				expect(svg).not.toContain('<rect width="160" height="160"');
			} else {
				expect(svg).toContain(`fill="${background}"`);
			}
			expect(svg).not.toMatch(INVALID_SVG_VALUE);
		}
		const yarnz = createAvatar({
			name: "Nova",
			options: { background, theme: "pastel" },
			palette: [background, "#a98cf2"],
			variant: "yarnz",
		});
		expect(yarnz.choices.body).toMatch(HEX_COLOR_PATTERN);
		expect(yarnz.svg).not.toMatch(INVALID_SVG_VALUE);
	}
	expect(() =>
		createAvatar({
			name: "Nova",
			palette: ["#123456", "transparent"],
			variant: "yarnz",
		})
	).toThrow("Body color");
});

test("uses the supplied two-color palette and variant-specific customization", () => {
	const concentrix = createAvatar({
		name: "Nova",
		options: { bands: 5, expression: "oh", pattern: "waves" },
		palette,
		variant: "concentrix",
	});
	expect(concentrix.choices).toMatchObject({
		background: palette[0],
		bands: 5,
		expression: "oh",
		outer: palette[1],
		palette: "Custom",
		pattern: "waves",
	});
	const yarnz = createAvatar({
		name: "Nova",
		options: { curl: "loop", lobes: 20, thread: "#123456", winding: "crossed" },
		palette,
		variant: "yarnz",
	});
	expect(yarnz.choices).toMatchObject({
		background: palette[0],
		body: palette[1],
		curl: "loop",
		lobes: 20,
		palette: "Custom",
		thread: "#123456",
		winding: "crossed",
	});
	expect(yarnz.svg).toContain('stroke="#123456"');
});

test("new styles use the playground's namespaced seeds", () => {
	const concentrix = createAvatar({ name: "Nova", variant: "concentrix" });
	expect(concentrix.choices).toMatchObject({
		bands: 6,
		expression: "tongue out",
		eyes: "peek",
		gaze: "left",
		palette: "Lilac",
		pattern: "star",
		surface: "auto",
	});
	const yarnz = createAvatar({ name: "Nova", variant: "yarnz" });
	expect(yarnz.choices).toMatchObject({
		curl: "tuft",
		expression: "oh",
		lobes: 18,
		palette: "Violet",
		theme: "pastel",
		winding: "tucked",
	});
	expect(yarnz.choices).toEqual(
		createAvatar({ name: "  NOVA ", variant: "yarnz" }).choices
	);
});

test("new SVGs have valid dimensions and isolated references across patterns", () => {
	const matrix = createHash("sha256");
	const avatars: GeneratedAvatarResult[] = [];
	for (const frame of frames) {
		for (const pattern of CONCENTRIX_TRAITS.pattern) {
			avatars.push(
				createAvatar({
					frame,
					name: "Nova",
					options: { pattern },
					variant: "concentrix",
				})
			);
		}
		for (const winding of YARNZ_TRAITS.winding) {
			avatars.push(
				createAvatar({
					frame,
					name: "Nova",
					options: { winding },
					variant: "yarnz",
				})
			);
		}
	}
	for (const { svg } of avatars) {
		matrix.update(svg);
		expect(svg).toContain('viewBox="0 0 160 160" width="80" height="80"');
		expect(svg).not.toMatch(INVALID_SVG_VALUE);
		const ids = Array.from(svg.matchAll(ID_PATTERN), ([, id]) => id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const [, id] of svg.matchAll(REFERENCE_PATTERN)) {
			expect(ids).toContain(id);
		}
	}
	const allIds = avatars.flatMap(({ svg }) =>
		Array.from(svg.matchAll(ID_PATTERN), ([, id]) => id)
	);
	expect(new Set(allIds).size).toBe(allIds.length);
	expect(matrix.digest("hex")).toBe(
		"b6acb59e2d1561e683d662d51ac5792001a7d0625e178e487dfea0a660f12c65"
	);
});

test("validates new colors, bounds and escaped avatar names", () => {
	expect(() =>
		createAvatar({
			name: "Nova",
			options: { thread: 'red" onload="evil' },
			variant: "yarnz",
		})
	).toThrow("hex color");
	expect(() =>
		createAvatar({
			name: "Nova",
			options: { focus: -1 },
			variant: "concentrix",
		})
	).toThrow("focus");
	expect(() =>
		createAvatar({
			name: "Nova",
			palette: ["#fff", "#123456"],
			variant: "yarnz",
		})
	).toThrow("hex color");
	expect(
		createAvatar({ name: '<Admin "test">', variant: "concentrix" }).svg
	).toContain("&lt;admin &quot;test&quot;&gt;");
});

test("Concentrix retains native presets and derives visibly distinct custom bands", () => {
	for (const name of CONCENTRIX_TRAITS.palette) {
		const result = createAvatar({
			name: "Nova",
			options: { palette: name },
			variant: "concentrix",
		});
		expect(result.choices).toMatchObject({
			...CONCENTRIX_PALETTES[name],
			palette: name,
		});
	}
	for (const body of [
		"#38bdf8",
		"#f52b96",
		"#e8f7ff",
		"#ffef72",
		"#10224b",
		"#ff0000",
		"#00ff00",
		"#0000ff",
		"#000000",
		"#808080",
		"#ffffff",
	]) {
		const { choices } = createAvatar({
			name: "Nova",
			palette: ["#fafafa", body],
			variant: "concentrix",
		});
		expect(choices.outer).toBe(body);
		expect(choices.background).toBe("#fafafa");
		const [outer, middle, core] = [
			choices.outer,
			choices.middle,
			choices.core,
		].map(hexToOklch);
		if (!(outer && middle && core)) {
			throw new Error("Missing derived color.");
		}
		expect(Math.abs(outer.lightness - middle.lightness)).toBeGreaterThan(0.1);
		expect(Math.abs(middle.lightness - core.lightness)).toBeGreaterThan(0.1);
		if (outer.chroma > 0.012) {
			expect(middle.chroma).toBeGreaterThan(0.04);
			expect(core.chroma).toBeGreaterThan(0.04);
		} else {
			expect(middle.chroma).toBeLessThan(0.012);
			expect(core.chroma).toBeLessThan(0.012);
		}
	}
});

test("Orbes uses original spectra and a deterministic pure SVG lighting field", () => {
	for (const paletteName of ORBES_TRAITS.palette) {
		const result = createAvatar({
			name: "Nova",
			options: { palette: paletteName },
			variant: "orbes",
		});
		expect(result.choices).toMatchObject({
			...ORBES_PALETTES[paletteName],
			palette: paletteName,
		});
	}
	const sources = new Set<string>();
	for (const lighting of ORBES_TRAITS.lighting) {
		const result = createAvatar({
			name: "Nova",
			options: { angle: 28, lighting, palette: "Prism" },
			variant: "orbes",
		});
		expect(result.choices.lighting).toBe(lighting);
		expect(result.svg).toContain("linearGradient");
		expect(result.svg).toContain("feTurbulence");
		expect(result.svg).not.toContain("<image");
		expect(result.svg).not.toMatch(INVALID_SVG_VALUE);
		const ids = Array.from(result.svg.matchAll(ID_PATTERN), ([, id]) => id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const [, id] of result.svg.matchAll(REFERENCE_PATTERN)) {
			expect(ids).toContain(id);
		}
		sources.add(result.svg);
	}
	expect(sources.size).toBe(ORBES_TRAITS.lighting.length);
	const custom = createAvatar({
		name: "Nova",
		options: { glow: 0, grain: 0, surface: "dark" },
		palette: ["#fafafa", "#38bdf8"],
		variant: "orbes",
	});
	expect(custom.choices).toMatchObject({
		background: "#fafafa",
		band: "#38bdf8",
		glow: 0,
		grain: 0,
		palette: "Custom",
		surface: "dark",
	});
	expect(() =>
		createAvatar({ name: "Nova", options: { radius: 2 }, variant: "orbes" })
	).toThrow("radius");
});

test("Concentrix keeps the same seed-derived palette across patterns and uses a filled frame", () => {
	const name = "Saksham";
	const { choices } = createAvatar({ name, variant: "concentrix" });
	expect(choices.background).toMatch(HEX_COLOR_PATTERN);
	for (const pattern of CONCENTRIX_TRAITS.pattern) {
		const avatar = createAvatar({
			name,
			options: { pattern },
			variant: "concentrix",
		});
		expect(avatar.choices).toMatchObject({
			background: choices.background,
			core: choices.core,
			middle: choices.middle,
			outer: choices.outer,
			palette: choices.palette,
		});
	}
	for (const [frame, radius] of [
		["square", 0],
		["rounded", 36],
		["circle", 80],
	] as const) {
		const { svg } = createAvatar({ frame, name, variant: "concentrix" });
		expect(svg).toContain(
			`<rect width="160" height="160" rx="${radius}" fill="${choices.background}"/>`
		);
	}
	expect(
		createAvatar({
			name,
			options: { surface: "transparent" },
			variant: "concentrix",
		}).choices.background
	).toBe("none");
});

test("Orbes clips all artwork to the sphere and changes only its shadow color", () => {
	const name = "Saksham";
	const base = createAvatar({ name, variant: "orbes" });
	for (const frame of frames) {
		expect(createAvatar({ frame, name, variant: "orbes" }).svg).toBe(base.svg);
	}
	expect(base.svg).not.toContain('<rect width="160" height="160"');
	expect(base.svg).toContain('-orb"><circle cx="80" cy="80"');
	expect(base.svg).toContain('-orb)">');
	expect(base.choices.radius).toBeGreaterThan(0.45);
	const customShadow = createAvatar({
		name,
		options: { background: "#622e56" },
		variant: "orbes",
	});
	expect(customShadow.choices).toEqual({
		...base.choices,
		background: "#622e56",
	});
	expect(customShadow.svg).not.toBe(base.svg);
	expect(customShadow.svg).not.toContain('<rect width="160" height="160"');
});

test("Orbes has one dark tone, including when custom palettes provide a light background", () => {
	expect(ORBES_TRAITS.surface).toEqual(["dark"]);
	const baseline = createAvatar({ name: "Saksham", variant: "orbes" });
	expect(baseline.choices).toMatchObject({
		background: "#0b0a0b",
		surface: "dark",
	});
	const lightColor = "#fafafa";
	const dark = oklchToHex(0.34, 0, 0);
	const lightShadow = createAvatar({
		name: "Saksham",
		options: { background: lightColor },
		variant: "orbes",
	});
	const darkShadow = createAvatar({
		name: "Saksham",
		options: { background: dark },
		variant: "orbes",
	});
	// Ignore definition IDs: the two shades must produce equivalent lighting stops.
	const stops = (svg: string) => svg.match(ORBES_COLOR_STOPS);
	expect(stops(lightShadow.svg)).toEqual(stops(darkShadow.svg));
	expect(lightShadow.choices.surface).toBe("dark");
});

test("Yarnz fills more of the existing frame without changing its dimensions", () => {
	for (const frame of frames) {
		const avatar = createAvatar({ frame, name: "Nova", variant: "yarnz" });
		expect(avatar.svg).toContain(
			'viewBox="0 0 160 160" width="80" height="80"'
		);
		expect(avatar.svg).toContain("translate(80 84) scale(1.1)");
	}
});
