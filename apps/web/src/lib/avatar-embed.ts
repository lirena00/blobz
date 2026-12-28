import {
	AVATAR_VARIANTS,
	type AvatarGenerationOptions,
	type AvatarVariant,
	assertAvatarOptions,
	createAvatar,
	DEFAULT_AVATAR_PALETTE,
} from "@blobz/avatar-core";
import { z } from "zod";

export const MAX_AVATAR_URL_LENGTH = 4096;

const HEX_COLOR = z
	.string()
	.regex(/^#?[0-9a-fA-F]{6}$/)
	.transform((color) => `#${color.replace("#", "").toLowerCase()}`);
const BACKGROUND_COLOR = z.union([HEX_COLOR, z.enum(["transparent", "none"])]);
const AVATAR_QUERY = z.strictObject({
	frame: z.enum(["circle", "rounded", "square"]).optional(),
	name: z.string().trim().min(1).max(256),
	options: z.string().optional(),
	palette: z
		.string()
		.transform((value) => value.split(","))
		.pipe(z.tuple([BACKGROUND_COLOR, HEX_COLOR]))
		.optional(),
	size: z
		.string()
		.regex(/^\d{1,4}$/)
		.transform(Number)
		.pipe(z.number().int().min(16).max(1024))
		.optional(),
	variant: z.enum(AVATAR_VARIANTS).optional(),
});

export type EmbedAvatarOptions = AvatarGenerationOptions & {
	readonly name: string;
	readonly size: number;
};

type AvatarQuery = z.infer<typeof AVATAR_QUERY>;
type EmbedAppearance = Pick<
	EmbedAvatarOptions,
	"frame" | "name" | "palette" | "size"
>;

function withSemanticOptions(
	appearance: EmbedAppearance,
	variant: AvatarVariant | undefined,
	options: unknown
): EmbedAvatarOptions {
	switch (variant) {
		case "concentrix":
			assertAvatarOptions(variant, options);
			return { ...appearance, options, variant };
		case "yarnz":
			assertAvatarOptions(variant, options);
			return { ...appearance, options, variant };
		case "orbes":
			assertAvatarOptions(variant, options);
			return { ...appearance, options, variant };
		default:
			assertAvatarOptions("blobz", options);
			return variant
				? { ...appearance, options, variant }
				: { ...appearance, options };
	}
}

function resolveEmbedQuery(query: AvatarQuery): EmbedAvatarOptions {
	const { frame, name, options, palette, size, variant } = query;
	const appearance: EmbedAppearance = {
		frame: frame ?? "rounded",
		name,
		// Omitted variant keeps exactly the original hosted API palette.
		palette:
			palette ?? (variant === undefined ? DEFAULT_AVATAR_PALETTE : undefined),
		size: size ?? 80,
	};

	if (options === undefined) {
		return variant ? { ...appearance, variant } : appearance;
	}

	const overrides: unknown = JSON.parse(options);
	return withSemanticOptions(appearance, variant, overrides);
}

export function parseEmbedAvatarQuery(
	searchParams: URLSearchParams
): EmbedAvatarOptions | null {
	const seen = new Set<string>();
	for (const name of searchParams.keys()) {
		if (seen.has(name)) {
			return null;
		}
		seen.add(name);
	}
	const parsed = AVATAR_QUERY.safeParse(Object.fromEntries(searchParams));
	if (!parsed.success) {
		return null;
	}

	try {
		return resolveEmbedQuery(parsed.data);
	} catch (error) {
		if (
			error instanceof SyntaxError ||
			error instanceof RangeError ||
			error instanceof TypeError
		) {
			return null;
		}
		throw error;
	}
}

export function renderEmbeddedAvatar(options: EmbedAvatarOptions): string {
	const { size, ...avatar } = options;
	const { svg } = createAvatar(avatar);
	// All variants use an intrinsic 80px SVG but may use different viewBoxes.
	return svg.replace(
		'width="80" height="80"',
		`width="${size}" height="${size}"`
	);
}
