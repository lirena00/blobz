import "@/test/dom";
import { expect, test } from "bun:test";
import { createAvatar } from "@blobz/avatar-core";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { HeroStickerField } from "@/components/landing/hero-sticker-field";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";
import { SiteAvatar, SiteVariantProvider } from "./site-variant";

test("one variant choice updates direct avatars and shadcn fallbacks", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);

	try {
		await act(() => {
			root.render(
				<SiteVariantProvider>
					<SiteAvatar name="Janaki" />
					<SiteAvatar name="Sticker" palette={["transparent", "#a98cf2"]} />
					<Avatar>
						<AvatarFallback name="Vikram" palette={["#f0fdf4", "#4ade80"]} />
					</Avatar>
				</SiteVariantProvider>
			);
		});

		const blobz = container.querySelector<HTMLInputElement>(
			'input[value="blobz"]'
		);
		expect(blobz?.checked).toBe(true);
		const generated = container.querySelector<HTMLImageElement>(
			'img[alt="Blob avatar for janaki"]'
		);
		expect(generated).not.toBeNull();
		const initialSource = generated?.src;

		const concentrix = container.querySelector<HTMLInputElement>(
			'input[value="concentrix"]'
		);
		expect(concentrix).not.toBeNull();
		await act(() => concentrix?.click());
		expect(concentrix?.checked).toBe(true);
		expect(
			container.querySelector('img[alt="Concentrix avatar for janaki"]')
		).not.toBeNull();
		expect(
			container.querySelector('img[alt="Concentrix avatar for vikram"]')
		).not.toBeNull();
		expect(
			container
				.querySelector('img[alt="Concentrix avatar for vikram"]')
				?.getAttribute("src")
		).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(createAvatar({ name: "Vikram", variant: "concentrix" }).svg)}`
		);
		expect(
			container.querySelector('img[alt="Concentrix avatar for sticker"]')
		).not.toBeNull();

		const yarnz = container.querySelector<HTMLInputElement>(
			'input[value="yarnz"]'
		);
		await act(() => yarnz?.click());
		expect(yarnz?.checked).toBe(true);
		expect(
			container.querySelector('img[alt="Yarnz avatar for janaki"]')
		).not.toBeNull();
		expect(
			container.querySelector('img[alt="Yarnz avatar for sticker"]')
		).not.toBeNull();

		const orbes = container.querySelector<HTMLInputElement>(
			'input[value="orbes"]'
		);
		await act(() => orbes?.click());
		expect(orbes?.checked).toBe(true);
		expect(
			container.querySelector('img[alt="Orbes avatar for janaki"]')
		).not.toBeNull();
		expect(
			container
				.querySelector('img[alt="Orbes avatar for vikram"]')
				?.getAttribute("src")
		).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(createAvatar({ name: "Vikram", variant: "orbes" }).svg)}`
		);
		expect(
			container
				.querySelector('img[alt="Orbes avatar for sticker"]')
				?.getAttribute("src")
		).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(createAvatar({ name: "Sticker", variant: "orbes" }).svg)}`
		);
		expect(container.querySelector('[data-site-variant="orbes"]')).toBeTruthy();
		await act(() => blobz?.click());
		expect(blobz?.checked).toBe(true);
		expect(
			container.querySelector<HTMLImageElement>(
				'img[alt="Blob avatar for janaki"]'
			)?.src
		).toBe(initialSource);
	} finally {
		await act(() => root.unmount());
		container.remove();
	}
});

test("Concentrix hero stickers use the original seeded three-color palettes", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	try {
		await act(() =>
			root.render(
				<SiteVariantProvider>
					<HeroStickerField />
				</SiteVariantProvider>
			)
		);
		const sticker = container.querySelector<HTMLImageElement>(
			"div[data-mobile] img"
		);
		const blobzSource = sticker?.getAttribute("src");
		const concentrix = container.querySelector<HTMLInputElement>(
			'input[value="concentrix"]'
		);
		await act(() => concentrix?.click());
		const expected = createAvatar({
			frame: "square",
			name: getFirstName(DEMO_PEOPLE.pingala),
			options: { surface: "transparent" },
			variant: "concentrix",
		});
		expect(expected.choices.palette).not.toBe("Custom");
		expect(sticker?.getAttribute("src")).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(expected.svg)}`
		);
		await act(() =>
			container.querySelector<HTMLInputElement>('input[value="orbes"]')?.click()
		);
		expect(
			sticker?.closest("[data-variant]")?.getAttribute("data-variant")
		).toBe("orbes");
		expect(sticker?.getAttribute("src")).toBe(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(createAvatar({ name: getFirstName(DEMO_PEOPLE.pingala), variant: "orbes" }).svg)}`
		);
		await act(() =>
			container.querySelector<HTMLInputElement>('input[value="blobz"]')?.click()
		);
		expect(sticker?.getAttribute("src")).toBe(blobzSource);
	} finally {
		await act(() => root.unmount());
		container.remove();
	}
});
