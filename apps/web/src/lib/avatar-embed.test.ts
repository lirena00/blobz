import { describe, expect, it } from "bun:test";
import {
	AVATAR_VARIANTS,
	type AvatarGenerationOptions,
	createAvatar,
} from "@blobz/avatar-core";
import { parseEmbedAvatarQuery, renderEmbeddedAvatar } from "./avatar-embed";
import { createEmbedAvatarUrl } from "./avatar-embed-url";

describe("avatar image URLs", () => {
	it("uses the same deterministic face and defaults as the React package", () => {
		const options = parseEmbedAvatarQuery(new URLSearchParams("name=Janaki"));
		expect(options).not.toBeNull();
		if (!options) {
			throw new Error("Expected a valid avatar URL.");
		}
		expect(renderEmbeddedAvatar(options)).toBe(
			createAvatar({ name: "Janaki" }).svg
		);
	});

	it("supports Blobz frame, two-color palette, and size", () => {
		const options = parseEmbedAvatarQuery(
			new URLSearchParams({
				frame: "circle",
				name: "Janaki",
				palette: "#EEF9FF,#38BDF8",
				size: "160",
			})
		);
		expect(options).toEqual({
			frame: "circle",
			name: "Janaki",
			palette: ["#eef9ff", "#38bdf8"],
			size: 160,
		});
		if (!options) {
			throw new Error("Expected a valid avatar URL.");
		}
		expect(renderEmbeddedAvatar(options)).toContain('width="160" height="160"');
		expect(renderEmbeddedAvatar(options)).toContain('viewBox="0 0 80 80"');
	});

	it("rejects unknown, repeated, and malformed parameters", () => {
		for (const query of [
			"name=Janaki&variant=beam",
			"name=Janaki&__proto__=polluted",
			"name=Janaki&name=Other",
			"name=Janaki&palette=red,blue",
			"name=Janaki&palette=%23ffffff",
			"name=Janaki&frame=triangle",
			"name=Janaki&size=0",
			"name=Janaki&size=5000",
			"name=%20",
			"size=80",
		]) {
			expect(parseEmbedAvatarQuery(new URLSearchParams(query))).toBeNull();
		}
	});
});

function parseValid(query: URLSearchParams) {
	const options = parseEmbedAvatarQuery(query);
	if (!options) {
		throw new Error("Expected a valid avatar URL.");
	}
	return options;
}

it("matches core native palettes and dimensions for all four explicit variants", () => {
	for (const variant of AVATAR_VARIANTS) {
		const options = parseValid(
			new URLSearchParams({ name: "Janaki", size: "256", variant })
		);
		expect(options.palette).toBeUndefined();
		const expected = createAvatar({ name: "Janaki", variant }).svg;
		expect(renderEmbeddedAvatar(options)).toBe(
			expected.replace('width="80" height="80"', 'width="256" height="256"')
		);
		expect(renderEmbeddedAvatar(options)).toContain(
			variant === "blobz" ? 'viewBox="0 0 80 80"' : 'viewBox="0 0 160 160"'
		);
	}
});

it("supports every variant's semantic options and explicit palettes", () => {
	const definitions = [
		{
			name: "Janaki",
			options: { eyes: "sleepy", facePosition: { x: 1 }, mirrored: false },
			palette: ["#e8f7ff", "#38bdf8"],
			variant: "blobz",
		},
		{
			name: "Janaki",
			options: { palette: "Berry", pattern: "burst", rays: 9 },
			variant: "concentrix",
		},
		{
			name: "Janaki",
			options: { curl: "loop", winding: "crossed" },
			palette: ["transparent", "#a98cf2"],
			variant: "yarnz",
		},
		{
			name: "Janaki",
			options: { glow: 100, lighting: "aurora", palette: "Nebula" },
			variant: "orbes",
		},
	] as const satisfies readonly AvatarGenerationOptions[];
	for (const definition of definitions) {
		const query = new URLSearchParams({
			frame: "square",
			name: definition.name,
			options: JSON.stringify(definition.options),
			variant: definition.variant,
		});
		if ("palette" in definition) {
			query.set("palette", definition.palette.join(","));
		}
		const options = parseValid(query);
		expect(renderEmbeddedAvatar(options)).toBe(
			createAvatar({ ...definition, frame: "square" }).svg
		);
	}
});

it("preserves the legacy Blobz palette when options are supplied without a variant", () => {
	const options = { mouth: "uwu" } as const;
	const parsed = parseValid(
		new URLSearchParams({ name: "Janaki", options: JSON.stringify(options) })
	);
	expect(parsed.variant).toBeUndefined();
	expect(renderEmbeddedAvatar(parsed)).toBe(
		createAvatar({ name: "Janaki", options }).svg
	);
});

it("rejects invalid JSON, non-object values, and unsafe or mismatched overrides", () => {
	for (const [variant, options] of [
		["blobz", "null"],
		["blobz", "[]"],
		["blobz", '"smile"'],
		["blobz", "{invalid}"],
		["blobz", '{"facePosition":[]}'],
		["blobz", '{"facePosition":{"z":2}}'],
		["blobz", '{"mirrored":"true"}'],
		["blobz", '{"facePosition":{"x":99}}'],
		["blobz", '{"bodyTilt":3}'],
		["blobz", '{"__proto__":{"polluted":true}}'],
		["concentrix", '{"layers":2}'],
		["concentrix", '{"rays":999}'],
		["concentrix", '{"pattern":"loop"}'],
		["yarnz", '{"winding":"rings"}'],
		["yarnz", '{"thread":"url(https://example.com)"}'],
		["orbes", '{"surface":"light"}'],
		["orbes", '{"radius":100}'],
		["orbes", '{"glow":1e999}'],
		["orbes", '{"lighting":"static"}'],
	] as const) {
		expect(
			parseEmbedAvatarQuery(
				new URLSearchParams({ name: "Janaki", options, variant })
			)
		).toBeNull();
	}
	for (const query of [
		"name=Janaki&variant=blobz&variant=orbes",
		"name=Janaki&options=%7B%7D&options=%7B%7D",
		"name=Janaki&variant=",
		"name=Janaki&options=",
		"name=Janaki&palette=%23abcd12,transparent",
	]) {
		expect(parseEmbedAvatarQuery(new URLSearchParams(query))).toBeNull();
	}
});

it("playground URLs match the selected variant preview", () => {
	const name = "Janaki & friends";
	for (const variant of AVATAR_VARIANTS) {
		const url = createEmbedAvatarUrl("https://blobz.lirena.in", {
			frame: "circle",
			name,
			size: 80,
			variant,
		});
		expect(url.pathname).toBe("/api/v1/avatars");
		expect(url.searchParams.get("variant")).toBe(variant);
		expect(url.searchParams.has("palette")).toBe(false);
		expect(url.searchParams.has("frame")).toBe(variant !== "orbes");
		const parsed = parseValid(url.searchParams);
		expect(renderEmbeddedAvatar(parsed)).toBe(
			createAvatar({ frame: "circle", name, variant }).svg
		);
	}
	const customUrl = createEmbedAvatarUrl("https://blobz.lirena.in", {
		frame: "rounded",
		name,
		options: { pattern: "sparkle" },
		palette: ["#eef9ff", "#38bdf8"],
		size: 80,
		variant: "concentrix",
	});
	expect(parseValid(customUrl.searchParams).palette).toEqual([
		"#eef9ff",
		"#38bdf8",
	]);
	expect(parseValid(customUrl.searchParams).options).toEqual({
		pattern: "sparkle",
	});
});
