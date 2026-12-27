// biome-ignore-all lint/performance/noJsxPropsBind: Test callbacks are scoped to a single render and collect emitted values.
import "@/test/dom";
import { afterEach, describe, expect, test } from "bun:test";
import { setTimeout as delay } from "node:timers/promises";
import { createAvatar } from "@blobz/avatar-core";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { AvatarBuilder, type AvatarBuilderValue } from "./avatar-builder";
import { AvatarPalettePicker } from "./avatar-palette-picker";

const mountedRoots: Root[] = [];

const click = (element: Element | null): void => {
	if (!(element instanceof HTMLButtonElement)) {
		throw new Error("Expected an avatar-builder button.");
	}
	act(() => {
		element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
	});
};

afterEach(() => {
	for (const root of mountedRoots.splice(0)) {
		act(() => root.unmount());
	}
	document.body.textContent = "";
});

describe("AvatarBuilder", () => {
	test("renders preview actions and applies a named palette", () => {
		const changes: AvatarBuilderValue[] = [];
		const recordChange = (value: AvatarBuilderValue) => {
			changes.push(value);
		};
		const container = document.createElement("div");
		document.body.append(container);
		const root = createRoot(container);
		mountedRoots.push(root);

		act(() => {
			root.render(
				<AvatarBuilder onValueChange={recordChange}>
					<button type="button">Export avatar</button>
				</AvatarBuilder>
			);
		});

		expect(
			container.querySelector(".blobz-builder__preview-actions")?.textContent
		).toContain("Export avatar");
		const paletteButton = container.querySelector(
			"button[aria-label='Use Coral palette']"
		);
		click(paletteButton);

		const updated = changes.at(-1);
		expect(updated?.palette).toEqual(["#fff1f2", "#fb7185"]);
		expect(paletteButton?.getAttribute("aria-pressed")).toBe("true");
	});

	test("switches to custom mode and emits semantic options", () => {
		const changes: AvatarBuilderValue[] = [];
		const recordChange = (value: AvatarBuilderValue) => {
			changes.push(value);
		};
		const container = document.createElement("div");
		document.body.append(container);
		const root = createRoot(container);
		mountedRoots.push(root);

		act(() => {
			root.render(<AvatarBuilder onValueChange={recordChange} />);
		});

		expect(container.querySelector("[data-mode='generated']")).not.toBeNull();
		const modeButtons = container.querySelectorAll(
			".blobz-builder__mode-switch button"
		);
		const generatedPreview = container
			.querySelector(".blobz-builder__preview img")
			?.getAttribute("src");
		click(modeButtons.item(1));
		expect(
			container
				.querySelector(".blobz-builder__preview img")
				?.getAttribute("src")
		).toBe(generatedPreview);

		const customValue = changes.at(-1);
		expect(customValue?.variant).toBe("blobz");
		expect(customValue?.options).toBeDefined();
		if (!customValue) {
			throw new Error("Expected a studio configuration.");
		}
		expect(
			container
				.querySelector(".blobz-builder__preview img")
				?.getAttribute("src")
		).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(createAvatar(customValue).svg)}`
		);
		expect(container.querySelector("[data-mode='custom']")).not.toBeNull();
		expect(
			container.querySelector(
				".blobz-builder__preview img[data-blobz-source='generated']"
			)
		).not.toBeNull();
	});

	test("updates the live face immediately and recolors samples after the last edit", async () => {
		const container = document.createElement("div");
		document.body.append(container);
		const root = createRoot(container);
		mountedRoots.push(root);
		act(() => {
			root.render(<AvatarBuilder />);
		});
		click(
			container.querySelector(
				".blobz-builder__mode-switch button[value='custom']"
			)
		);
		const preview = container.querySelector(".blobz-builder__preview img");
		const original = preview?.getAttribute("src");
		const samples = Array.from(
			container.querySelectorAll(".blobz-builder__choice img"),
			(image) => image.getAttribute("src")
		);
		expect(samples.length).toBeGreaterThan(0);
		click(container.querySelector("button[aria-label='Use Coral palette']"));
		click(container.querySelector("button[aria-label='Use Mint palette']"));
		expect(preview?.getAttribute("src")).not.toBe(original);
		expect(
			Array.from(
				container.querySelectorAll(".blobz-builder__choice img"),
				(image) => image.getAttribute("src")
			)
		).toEqual(samples);

		await act(async () => {
			await delay(260);
		});
		const selected = container.querySelector(
			".blobz-builder__choice[aria-pressed='true'] img"
		);
		expect(selected?.getAttribute("src")).toBe(preview?.getAttribute("src"));

		const eyesTab = Array.from(
			container.querySelectorAll("button[role='tab']")
		).find((tab) => tab.textContent === "Eyes");
		click(eyesTab ?? null);
		const eyeSample = container.querySelector(
			"button[aria-label='Use eyes: dots'] img"
		);
		const beforeShapeChange = eyeSample?.getAttribute("src");
		const shapeTab = Array.from(
			container.querySelectorAll("button[role='tab']")
		).find((tab) => tab.textContent === "Shape");
		click(shapeTab ?? null);
		click(container.querySelector("button[aria-label='Use blob shape: leaf']"));
		click(eyesTab ?? null);
		expect(
			container
				.querySelector("button[aria-label='Use eyes: dots'] img")
				?.getAttribute("src")
		).not.toBe(beforeShapeChange);
		const selectedEyes = container.querySelector(
			".blobz-builder__choice[aria-pressed='true'] img"
		);
		expect(selectedEyes?.getAttribute("src")).toBe(
			preview?.getAttribute("src")
		);
	});

	test("preserves a manual draft while switching modes", () => {
		const changes: AvatarBuilderValue[] = [];
		const recordChange = (value: AvatarBuilderValue) => {
			changes.push(value);
		};
		const container = document.createElement("div");
		document.body.append(container);
		const root = createRoot(container);
		mountedRoots.push(root);

		act(() => {
			root.render(<AvatarBuilder onValueChange={recordChange} />);
		});

		let modeButtons = container.querySelectorAll(
			".blobz-builder__mode-switch button"
		);
		click(modeButtons.item(1));
		click(container.querySelector("button[aria-label='Use blob shape: leaf']"));

		const edited = changes.at(-1);
		expect(edited?.options).toBeDefined();
		if (!edited?.options) {
			throw new Error("Expected a custom avatar definition.");
		}
		expect(edited.options.shape).toBe("leaf");

		modeButtons = container.querySelectorAll(
			".blobz-builder__mode-switch button"
		);
		click(modeButtons.item(0));
		modeButtons = container.querySelectorAll(
			".blobz-builder__mode-switch button"
		);
		click(modeButtons.item(1));

		const restored = changes.at(-1);
		if (!restored?.options) {
			throw new Error("Expected the custom avatar draft to be restored.");
		}
		expect(restored.options.shape).toBe("leaf");
	});
});

test("standalone palette picker renders presets and custom color picker triggers", () => {
	const changes: [string, string][] = [];
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	mountedRoots.push(root);

	const renderPicker = (palette: [string, string]) => {
		act(() => {
			root.render(
				<AvatarPalettePicker
					idPrefix="test-palette"
					onPaletteChange={(nextPalette) => changes.push([...nextPalette])}
					palette={palette}
				/>
			);
		});
	};
	renderPicker(["#eef9ff", "#38bdf8"]);
	click(container.querySelector("button[aria-label='Use Coral palette']"));
	expect(changes.at(-1)).toEqual(["#fff1f2", "#fb7185"]);
	renderPicker(["#fff1f2", "#fb7185"]);

	const background = container.querySelector("#test-palette-background");
	const body = container.querySelector("#test-palette-body");
	expect(background).toBeInstanceOf(HTMLButtonElement);
	expect(body).toBeInstanceOf(HTMLButtonElement);
	expect(background?.textContent).toContain("#FFF1F2");
	expect(body?.textContent).toContain("#FB7185");
});
