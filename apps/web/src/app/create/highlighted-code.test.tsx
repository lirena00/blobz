import "@/test/dom";
import { expect, test } from "bun:test";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { AvatarCode } from "./highlighted-code";

test("playground code dialog switches between React, shadcn, JSON and SVG", async () => {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	try {
		await act(() =>
			root.render(
				<AvatarCode
					definition={{
						frame: "circle",
						name: "Janaki",
						options: { lighting: "aurora" },
						variant: "orbes",
					}}
				/>
			)
		);
		const trigger = container.querySelector<HTMLButtonElement>(
			'[data-slot="dialog-trigger"]'
		);
		expect(trigger).not.toBeNull();
		await act(() => {
			trigger?.dispatchEvent(
				new PointerEvent("pointerdown", {
					bubbles: true,
					button: 0,
					pointerType: "mouse",
				})
			);
			trigger?.dispatchEvent(
				new MouseEvent("click", { bubbles: true, button: 0 })
			);
		});
		const tabs = Array.from(
			document.querySelectorAll<HTMLButtonElement>('[role="tab"]')
		);
		expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
			"React",
			"shadcn",
			"JSON",
			"SVG",
		]);
		expect(tabs[0]?.getAttribute("aria-selected")).toBe("true");
		await act(() =>
			tabs[1]?.dispatchEvent(
				new MouseEvent("mousedown", { bubbles: true, button: 0 })
			)
		);
		expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
	} finally {
		await act(() => root.unmount());
		container.remove();
	}
});
