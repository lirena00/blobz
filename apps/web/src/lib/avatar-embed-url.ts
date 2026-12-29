import type { CreatorDefinition } from "./avatar-export";

type UrlAppearance = Pick<
	CreatorDefinition,
	"name" | "frame" | "variant" | "options" | "palette"
>;

export function avatarSearchParams(appearance: UrlAppearance): URLSearchParams {
	const { frame, name, options, palette, variant } = appearance;
	const url = new URLSearchParams();
	url.set("name", name);
	url.set("variant", variant);
	if (variant !== "orbes") {
		url.set("frame", frame);
	}
	if (palette) {
		url.set("palette", palette.join(","));
	}
	if (options) {
		url.set("options", JSON.stringify(options));
	}
	return url;
}

/** Build the public image URL from the same inputs as the local preview. */
export function createEmbedAvatarUrl(
	apiBaseUrl: string,
	appearance: UrlAppearance & { readonly size: number }
): URL {
	const url = new URL("/api/v1/avatars", apiBaseUrl);
	url.search = avatarSearchParams(appearance).toString();
	url.searchParams.set("size", String(appearance.size));
	return url;
}
