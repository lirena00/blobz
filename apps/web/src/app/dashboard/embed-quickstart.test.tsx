import "@/test/dom";
import { expect, test } from "bun:test";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { SiteVariantProvider } from "@/components/site-variant";
import EmbedQuickstart from "./embed-quickstart";

test("dashboard embed preview and URL follow the site variant and optional palette", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	try {
		await act(() =>
			root.render(
				<SiteVariantProvider>
					<EmbedQuickstart
						apiBaseUrl="https://blobz.lirena.in"
						endpoint={{ id: "endpoint" }}
						hasApprovedOrigin
					/>
				</SiteVariantProvider>
			)
		);
		const snippet = () => container.querySelector("pre code")?.textContent;
		expect(snippet()).toContain("variant=blobz");
		expect(snippet()).not.toContain("palette=");
		await act(() =>
			container.querySelector<HTMLInputElement>('input[value="orbes"]')?.click()
		);
		expect(snippet()).toContain("variant=orbes");
		expect(snippet()).not.toContain("frame=");
		expect(container.querySelector("#embed-frame")).toBeNull();
		expect(
			container.querySelector(
				'img[alt="Preview of the generated Orbes avatar"]'
			)
		).toBeTruthy();

		await act(() =>
			container.querySelector<HTMLElement>("#embed-custom-palette")?.click()
		);
		expect(snippet()).toContain("palette=");
		expect(
			container.querySelector("#embed-palette-background")?.textContent
		).toContain("Shadow");

		await act(() =>
			container
				.querySelector<HTMLInputElement>('input[value="concentrix"]')
				?.click()
		);
		expect(snippet()).toContain("variant=concentrix");
		expect(snippet()).toContain("frame=rounded");
		expect(container.querySelector("#embed-frame")).toBeTruthy();
	} finally {
		await act(() => root.unmount());
		container.remove();
	}
});
