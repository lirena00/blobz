import "@/test/dom";
import { expect, test } from "bun:test";
import { setTimeout as delay } from "node:timers/promises";
import { createAvatar } from "@blobz/avatar-core";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { DEFAULT_HOME_NAME } from "@/components/landing/landing-name";
import { SiteVariantProvider } from "@/components/site-variant";
import { parsePlaygroundQuery } from "@/lib/avatar-embed";
import { BlobzCreator } from "./blobz-creator";

const HEX_COLOR = /#[0-9a-f]{6}/i;

test("Share copies the current Playground URL and restores the editable preview", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const originalUrl = window.location.href;
	const root = createRoot(container);
	const render = async (initial?: ReturnType<typeof parsePlaygroundQuery>) => {
		await act(() =>
			root.render(
				<PathnameContext.Provider value="/create">
					<SiteVariantProvider>
						<BlobzCreator initial={initial} key={window.location.search} />
					</SiteVariantProvider>
				</PathnameContext.Provider>
			)
		);
	};
	const click = async (label: string) => {
		const button = Array.from(container.querySelectorAll("button")).find(
			(item) => !item.closest("[hidden]") && item.textContent?.trim() === label
		);
		expect(button).toBeDefined();
		await act(() => button?.click());
	};
	const preview = () =>
		container
			.querySelector(".blobz-builder:not([hidden]) .blobz-builder__preview img")
			?.getAttribute("src");
	try {
		window.history.replaceState(null, "", "/create");
		await render();
		const verifyVariant = async (variant: string) => {
			const radio = container.querySelector<HTMLInputElement>(
				`input[value="${variant}"]`
			);
			await act(() => radio?.click());
			if (variant === "concentrix") {
				await act(() =>
					container
						.querySelector<HTMLButtonElement>(
							'[aria-label="Use Orchid palette"]'
						)
						?.click()
				);
			}
			await click("Build my own");
			const beforeRandomize = window.location.href;
			await click("Randomize");
			expect(window.location.href).not.toBe(beforeRandomize);
			const before = preview();
			expect(before).toBeTruthy();
			const params = new URLSearchParams(window.location.search);
			expect(params.get("variant")).toBe(variant);
			expect(params.get("mode")).toBe("custom");
			await click("Share");
			expect(await navigator.clipboard.readText()).toBe(window.location.href);
			await render(parsePlaygroundQuery(Object.fromEntries(params)));
			expect(preview()).toBe(before);
			expect(
				container
					.querySelector(".blobz-builder[data-mode='custom']")
					?.closest("[hidden]")
			).toBeNull();
			await click("From name");
		};
		await verifyVariant("blobz");
		await verifyVariant("concentrix");
		await verifyVariant("orbes");
		await verifyVariant("yarnz");
	} finally {
		await act(() => root.unmount());
		window.history.replaceState(null, "", originalUrl);
		container.remove();
	}
}, 15_000);

test("playground keeps one inline switcher and variant-specific drafts", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	try {
		await act(() =>
			root.render(
				<PathnameContext.Provider value="/create">
					<SiteVariantProvider>
						<BlobzCreator />
					</SiteVariantProvider>
				</PathnameContext.Provider>
			)
		);
		expect(container.querySelectorAll('input[value="blobz"]')).toHaveLength(1);
		const concentrix = container.querySelector<HTMLInputElement>(
			'input[value="concentrix"]'
		);
		await act(() => concentrix?.click());
		const preview = () =>
			container.querySelector(
				'.blobz-builder__preview img[alt^="Concentrix avatar"]'
			);
		expect(preview()).not.toBeNull();
		const visibleButton = (label: string) =>
			Array.from(container.querySelectorAll("button")).find(
				(button) =>
					!button.closest("[hidden]") && button.textContent?.trim() === label
			);
		const generatedSvg = preview()?.getAttribute("src");
		const native = createAvatar({
			frame: "rounded",
			name: DEFAULT_HOME_NAME,
			variant: "concentrix",
		});
		expect(generatedSvg).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(native.svg)}`
		);
		const paletteButton = (label: string) =>
			Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(
				(button) =>
					!button.closest("[hidden]") &&
					button.getAttribute("aria-label") === label
			);
		await act(() => paletteButton("Use Orchid palette")?.click());
		const orchid = createAvatar({
			frame: "rounded",
			name: DEFAULT_HOME_NAME,
			options: { palette: "Orchid" },
			variant: "concentrix",
		});
		expect(preview()?.getAttribute("src")).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(orchid.svg)}`
		);
		const activePalette = () =>
			Array.from(container.querySelectorAll(".blobz-builder__palette")).find(
				(element) => !element.closest("[hidden]")
			);
		expect(
			activePalette()?.querySelector('button[id$="-background"]')?.textContent
		).toContain(orchid.choices.background.toUpperCase());
		expect(
			activePalette()?.querySelector('button[id$="-body"]')?.textContent
		).toContain(orchid.choices.outer.toUpperCase());
		expect(visibleButton("Custom colors")).toBeUndefined();
		const changeColor = async (
			field: "background" | "body",
			key: "ArrowDown" | "ArrowUp"
		) => {
			const trigger = activePalette()?.querySelector<HTMLButtonElement>(
				`button[id$="-${field}"]`
			);
			expect(trigger).toBeTruthy();
			const previous = trigger?.textContent;
			await act(() => trigger?.click());
			const slider = trigger?.parentElement?.querySelector(
				'[aria-label="Saturation and brightness"]'
			);
			expect(slider).toBeTruthy();
			await act(() =>
				slider?.dispatchEvent(
					new KeyboardEvent("keydown", { bubbles: true, key, shiftKey: true })
				)
			);
			await act(() => trigger?.click());
			expect(trigger?.textContent).not.toBe(previous);
			const color = trigger?.textContent?.match(HEX_COLOR)?.[0]?.toLowerCase();
			if (!color) {
				throw new Error("Missing edited hex color.");
			}
			return color;
		};
		const editedBackground = await changeColor("background", "ArrowDown");
		const customBackground = createAvatar({
			frame: "rounded",
			name: DEFAULT_HOME_NAME,
			options: { background: editedBackground, palette: "Orchid" },
			variant: "concentrix",
		});
		expect(preview()?.getAttribute("src")).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(customBackground.svg)}`
		);
		const editedBody = await changeColor("body", "ArrowDown");
		const custom = createAvatar({
			frame: "rounded",
			name: DEFAULT_HOME_NAME,
			palette: [editedBackground, editedBody],
			variant: "concentrix",
		});
		expect(preview()?.getAttribute("src")).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(custom.svg)}`
		);
		await act(() => paletteButton("Use automatic palette")?.click());
		expect(preview()?.getAttribute("src")).toBe(generatedSvg);
		expect(visibleButton("star")).toBeUndefined();
		await act(() => visibleButton("Build my own")?.click());
		expect(visibleButton("Build my own")?.getAttribute("aria-pressed")).toBe(
			"true"
		);
		expect(preview()?.getAttribute("src")).toBe(generatedSvg);
		const activeBuilder = () =>
			Array.from(
				container.querySelectorAll(".blobz-builder[data-mode='custom']")
			).find((element) => !element.closest("[hidden]"));
		const tabs = () =>
			Array.from(
				activeBuilder()?.querySelectorAll('[role="tab"]') ?? [],
				(element) => element.textContent?.trim()
			);
		expect(tabs()).toEqual(["Pattern", "Eyes", "Mouth", "Looking", "Details"]);
		await act(() => visibleButton("burst")?.click());
		expect(
			activeBuilder()?.querySelector('button[aria-label="Use rays: 7"] img')
		).toBeTruthy();
		expect(
			activeBuilder()?.querySelector('button[aria-label^="Use layers:"]')
		).toBeNull();
		expect(visibleButton("star")).toBeDefined();
		expect(
			visibleButton("star")?.querySelector("img")?.getAttribute("src")
		).toBeTruthy();
		await act(() => visibleButton("star")?.click());
		expect(visibleButton("star")?.getAttribute("aria-pressed")).toBe("true");
		await act(() => visibleButton("Eyes")?.click());
		const eyeChoice = visibleButton("playful");
		expect(eyeChoice?.querySelector("img")).toBeTruthy();
		await act(() => eyeChoice?.click());
		expect(eyeChoice?.getAttribute("aria-pressed")).toBe("true");
		await act(() => visibleButton("Mouth")?.click());
		const mouthChoice = visibleButton("uwu");
		expect(mouthChoice?.querySelector("img")).toBeTruthy();
		await act(() => mouthChoice?.click());
		await act(() => visibleButton("Looking")?.click());
		expect(visibleButton("up left")?.querySelector("img")).toBeTruthy();
		await act(async () => {
			visibleButton("Details")?.click();
			await delay(40);
		});
		expect(activeBuilder()?.querySelector('[data-slot="slider"]')).toBeTruthy();
		const starSvg = preview()?.getAttribute("src");
		await act(() => visibleButton("From name")?.click());
		expect(preview()?.getAttribute("src")).toBe(generatedSvg);
		expect(visibleButton("star")).toBeUndefined();
		await act(() => visibleButton("Build my own")?.click());
		expect(preview()?.getAttribute("src")).toBe(starSvg);
		const yarnz = container.querySelector<HTMLInputElement>(
			'input[value="yarnz"]'
		);
		await act(() => yarnz?.click());
		expect(
			container.querySelector(
				'.blobz-builder__preview img[alt^="Yarnz avatar"]'
			)
		).not.toBeNull();
		expect(visibleButton("From name")?.getAttribute("aria-pressed")).toBe(
			"true"
		);
		await act(() => visibleButton("Build my own")?.click());
		expect(tabs()).toEqual(["Winding", "Curl", "Face", "Thread", "Details"]);
		expect(visibleButton("arc")).toBeDefined();
		await act(() => visibleButton("arc")?.click());
		await act(() => visibleButton("Curl")?.click());
		expect(visibleButton("double loop")?.querySelector("img")).toBeTruthy();
		await act(() => visibleButton("double loop")?.click());
		await act(() => visibleButton("Face")?.click());
		expect(visibleButton("wink")?.querySelector("img")).toBeTruthy();
		await act(() => visibleButton("wink")?.click());
		await act(() => visibleButton("Thread")?.click());
		expect(visibleButton("side over")?.querySelector("img")).toBeTruthy();
		await act(() => visibleButton("side over")?.click());
		await act(async () => {
			visibleButton("Details")?.click();
			await delay(40);
		});
		expect(activeBuilder()?.querySelector('[data-slot="slider"]')).toBeTruthy();
		const yarnSvg = container
			.querySelector('.blobz-builder__preview img[alt^="Yarnz avatar"]')
			?.getAttribute("src");
		await act(() => concentrix?.click());
		expect(preview()?.getAttribute("src")).toBe(starSvg);
		await act(() => visibleButton("Pattern")?.click());
		expect(visibleButton("star")?.getAttribute("aria-pressed")).toBe("true");
		await act(() => yarnz?.click());
		await act(() => visibleButton("Winding")?.click());
		expect(visibleButton("arc")?.getAttribute("aria-pressed")).toBe("true");
		expect(
			container
				.querySelector('.blobz-builder__preview img[alt^="Yarnz avatar"]')
				?.getAttribute("src")
		).toBe(yarnSvg);
		await act(() => visibleButton("Randomize")?.click());
		expect(
			container
				.querySelector('.blobz-builder__preview img[alt^="Yarnz avatar"]')
				?.getAttribute("src")
		).not.toBe(yarnSvg);
		await act(() => concentrix?.click());
		await act(() =>
			activeBuilder()
				?.querySelector<HTMLButtonElement>('button[aria-label="Reset face"]')
				?.click()
		);
		expect(preview()?.getAttribute("src")).toBe(generatedSvg);
		const orbes = container.querySelector<HTMLInputElement>(
			'input[value="orbes"]'
		);
		await act(() => orbes?.click());
		const orbPreview = () =>
			container
				.querySelector('.blobz-builder__preview img[alt^="Orbes avatar"]')
				?.getAttribute("src");
		const originalOrb = orbPreview();
		expect(originalOrb).toBeTruthy();
		await act(() => visibleButton("Build my own")?.click());
		expect(orbPreview()).toBe(originalOrb);
		expect(tabs()).toEqual(["Lighting", "Details"]);
		expect(activeBuilder()?.querySelector('input[value="rounded"]')).toBeNull();
		expect(
			activePalette()?.querySelector('button[id$="-background"]')?.textContent
		).toContain("Shadow");
		expect(visibleButton("aurora")?.querySelector("img")).toBeTruthy();
		await act(() => visibleButton("aurora")?.click());
		await act(() => paletteButton("Use Nebula palette")?.click());
		const oldShadow = orbPreview();
		const editedShadow = await changeColor("background", "ArrowUp");
		expect(
			activePalette()?.querySelector('button[id$="-background"]')?.textContent
		).toContain(editedShadow.toUpperCase());
		expect(orbPreview()).not.toBe(oldShadow);
		const editedOrb = orbPreview();
		expect(editedOrb).not.toBe(originalOrb);
		await act(() => concentrix?.click());
		await act(() => orbes?.click());
		expect(orbPreview()).toBe(editedOrb);
	} finally {
		await act(() => root.unmount());
		container.remove();
	}
}, 15_000);
