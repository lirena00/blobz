import { expect, test } from "bun:test";
import {
	createAvatar,
	DEFAULT_CUSTOM_AVATAR_CHOICES,
} from "@blobz/avatar-core";
import { Transpiler } from "bun";
import { createComponentCode, renderDefinition } from "./avatar-export";

const appearance = {
	frame: "circle",
	name: "Janaki",
	palette: ["#eef9ff", "#38bdf8"],
} as const;

test("creator exports match the selected variant and options", () => {
	const concentrix = {
		...appearance,
		options: { pattern: "star" },
		variant: "concentrix",
	} as const;
	const yarnz = {
		...appearance,
		options: { curl: "coil" },
		variant: "yarnz",
	} as const;
	expect(renderDefinition(concentrix).svg).toBe(createAvatar(concentrix).svg);
	expect(renderDefinition(yarnz).svg).toBe(createAvatar(yarnz).svg);
	expect(renderDefinition(concentrix).svg).not.toBe(
		renderDefinition(yarnz).svg
	);
});

test("Blobz studio configuration renders through the same options API", () => {
	const generated = { ...appearance, variant: "blobz" } as const;
	const manual = { ...generated, options: DEFAULT_CUSTOM_AVATAR_CHOICES };
	expect(renderDefinition(generated).svg).toBe(createAvatar(generated).svg);
	expect(renderDefinition(manual).svg).toBe(createAvatar(manual).svg);
});

test("native palettes and Orbes options survive config export", () => {
	const concentrix = {
		frame: "rounded",
		name: "Janaki",
		options: { palette: "Glacier" },
		variant: "concentrix",
	} as const;
	const orbes = {
		frame: "circle",
		name: "Janaki",
		options: { lighting: "aurora", palette: "Prism" },
		variant: "orbes",
	} as const;
	expect(renderDefinition(concentrix).svg).toBe(createAvatar(concentrix).svg);
	expect(renderDefinition(orbes).svg).toBe(createAvatar(orbes).svg);
});

test("component snippets preserve active seed, options, frame and palette", () => {
	const definition = {
		...appearance,
		name: 'Name with "quotes" and {braces}',
		options: { facePosition: { x: 1 }, mouth: "uwu" },
		variant: "blobz",
	} as const;
	const react = createComponentCode(definition, "react");
	const shadcn = createComponentCode(definition, "shadcn");
	const transpiler = new Transpiler({ loader: "tsx" });
	for (const code of [react, shadcn]) {
		expect(() => transpiler.transformSync(code)).not.toThrow();
		expect(code).toContain(`name={${JSON.stringify(definition.name)}}`);
		expect(code).toContain('variant="blobz"');
		expect(code).toContain('frame="circle"');
		expect(code).toContain('"#eef9ff"');
		expect(code).toContain('"mouth": "uwu"');
		expect(code).toContain('"x": 1');
	}
	expect(react).toContain('from "@blobz/react"');
	expect(shadcn).toContain('<Avatar frame="circle">');
	expect(shadcn).toContain("<AvatarFallback");
	expect(shadcn).toContain('from "@/components/ui/avatar"');
});

test("generated snippets omit unselected options and preserve native presets", () => {
	const definition = {
		frame: "circle",
		name: "Janaki",
		variant: "orbes",
	} as const;
	for (const format of ["react", "shadcn"] as const) {
		const generated = createComponentCode(definition, format);
		expect(generated).not.toContain("palette=");
		expect(generated).not.toContain("options=");
		const customized = createComponentCode(
			{ ...definition, options: { lighting: "aurora", palette: "Nebula" } },
			format
		);
		expect(customized).toContain('"palette": "Nebula"');
		expect(customized).toContain('"lighting": "aurora"');
	}
});
