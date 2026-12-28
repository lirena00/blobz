import type { CreatorDefinition } from "./avatar-export";

type EmbedUrlAppearance = Pick<
	CreatorDefinition,
	"name" | "frame" | "variant" | "options" | "palette"
> & {
	readonly size: number;
};

/** Build the public image URL from the same inputs as the local preview. */
export function createEmbedAvatarUrl(
	apiBaseUrl: string,
	appearance: EmbedUrlAppearance
): URL {
	const { frame, name, options, palette, size, variant } = appearance;
	const url = new URL("/api/v1/avatars", apiBaseUrl);
	url.searchParams.set("name", name);
	url.searchParams.set("variant", variant);
	if (variant !== "orbes") {
		url.searchParams.set("frame", frame);
	}
	if (palette) {
		url.searchParams.set("palette", palette.join(","));
	}
	if (options) {
		url.searchParams.set("options", JSON.stringify(options));
	}
	url.searchParams.set("size", String(size));
	return url;
}
