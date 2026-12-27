import { describe, expect, test } from "bun:test";
import {
	AVATAR_VARIANTS,
	createAvatar,
	createCustomAvatar,
	DEFAULT_CUSTOM_AVATAR_CHOICES,
	makeAvatar,
} from "@blobz/avatar-core";
import { renderToStaticMarkup } from "react-dom/server";
import { Avatar, createAvatarDataUri } from "../src/avatar";
import { CustomAvatar } from "../src/custom-avatar";

describe("Avatar", () => {
	test("renders the avatar-core result as an image", () => {
		const coreAvatar = makeAvatar("Janaki", ["#f2f1f4", "#7c6cf2"], "rounded");
		const markup = renderToStaticMarkup(
			<Avatar
				className="profile-avatar"
				name="Janaki"
				palette={["#f2f1f4", "#7c6cf2"]}
				size={48}
			/>
		);

		expect(markup).toContain('class="profile-avatar"');
		expect(markup).toContain('alt="Blob avatar for janaki"');
		expect(markup).toContain('height="48"');
		expect(markup).toContain('width="48"');
		expect(markup).toContain(
			createAvatarDataUri(coreAvatar.svg).replaceAll("&", "&amp;")
		);
	});

	test("passes manual face choices to avatar-core", () => {
		const markup = renderToStaticMarkup(
			<Avatar
				choices={{ eyeI: 12, mouthI: 6, shapeI: 11 }}
				frame="circle"
				name="custom-face"
				palette={["#ffffff", "#12b76a"]}
			/>
		);
		const expected = makeAvatar(
			"custom-face",
			["#ffffff", "#12b76a"],
			"circle",
			{ eyeI: 12, mouthI: 6, shapeI: 11 }
		);

		expect(markup).toContain(
			createAvatarDataUri(expected.svg).replaceAll("&", "&amp;")
		);
	});

	test("supports decorative alt text and CSS sizes", () => {
		const markup = renderToStaticMarkup(
			<Avatar alt="" name="decorative" size="2.5rem" />
		);

		expect(markup).toContain('alt=""');
		expect(markup).toContain("height:2.5rem");
		expect(markup).toContain("width:2.5rem");
		expect(markup).not.toContain('height="');
	});

	test("is deterministic across React renders", () => {
		const first = renderToStaticMarkup(<Avatar name="same-user" />);
		const second = renderToStaticMarkup(<Avatar name="same-user" />);

		expect(first).toBe(second);
	});

	test("renders a complete custom definition as an image", () => {
		const definition = {
			choices: {
				...DEFAULT_CUSTOM_AVATAR_CHOICES,
				brows: "high",
				shape: "pillow",
			},
			frame: "circle",
			palette: ["#fff0f6", "#f52b96"],
			type: "custom",
			version: 1,
		} as const;
		const custom = createCustomAvatar(definition);
		const markup = renderToStaticMarkup(
			<CustomAvatar definition={definition} size={72} />
		);

		expect(markup).toContain('alt="Custom blob avatar"');
		expect(markup).toContain('data-blobz-source="custom"');
		expect(markup).toContain('height="72"');
		expect(markup).toContain(
			createAvatarDataUri(custom.svg).replaceAll("&", "&amp;")
		);
	});

	test("switches variants through the same public Avatar component", () => {
		for (const variant of AVATAR_VARIANTS) {
			const expected = createAvatar({ name: "Nova", variant });
			const markup = renderToStaticMarkup(
				<Avatar name="Nova" variant={variant} />
			);
			expect(markup).toContain(
				createAvatarDataUri(expected.svg).replaceAll("&", "&amp;")
			);
			expect(markup).not.toContain('variant="');
			expect(markup).not.toContain('name="Nova"');
		}
	});

	test("supports semantic options and preserves standard image styling", () => {
		const palette = ["#fff0f6", "#f52b96"] as const;
		const options = { expression: "uwu", pattern: "sparkle" } as const;
		const expected = createAvatar({
			name: "Nova",
			options,
			palette,
			variant: "concentrix",
		});
		const markup = renderToStaticMarkup(
			<Avatar
				alt="Nova"
				className="profile-avatar"
				name="Nova"
				options={options}
				palette={palette}
				size={48}
				style={{ borderRadius: "50%" }}
				variant="concentrix"
			/>
		);
		expect(markup).toContain(
			createAvatarDataUri(expected.svg).replaceAll("&", "&amp;")
		);
		expect(markup).toContain('alt="Nova"');
		expect(markup).toContain('class="profile-avatar"');
		expect(markup).toContain("border-radius:50%");
		expect(markup).not.toContain('options="');
	});

	test("legacy calls retain the original default colors", () => {
		const legacy = renderToStaticMarkup(<Avatar name="Nova" />);
		const explicit = renderToStaticMarkup(
			<Avatar name="Nova" variant="blobz" />
		);
		expect(legacy).toContain(
			createAvatarDataUri(
				makeAvatar("Nova", ["#f2f1f4", "#7c6cf2"]).svg
			).replaceAll("&", "&amp;")
		);
		expect(explicit).not.toBe(legacy);
	});
});
