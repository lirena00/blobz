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
const APPEARANCE_QUERY = z.strictObject({
	frame: z.enum(["circle", "rounded", "square"]).optional(),
	options: z.string().optional(),
	palette: z
		.string()
		.transform((value) => value.split(","))
		.pipe(z.tuple([BACKGROUND_COLOR, HEX_COLOR]))
		.optional(),
	variant: z.enum(AVATAR_VARIANTS).optional(),
});
const AVATAR_QUERY = APPEARANCE_QUERY.extend({
	name: z.string().trim().min(1).max(256),
	size: z
		.string()
		.regex(/^\d{1,4}$/)
		.transform(Number)
		.pipe(z.number().int().min(16).max(1024))
		.optional(),
});

const PLAYGROUND_QUERY = APPEARANCE_QUERY.extend({
	mode: z.enum(["generated", "custom"]),
	name: z.string(),
	seed: z.string().optional(),
	variant: z.enum(AVATAR_VARIANTS),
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

function parseAppearance(query: AvatarQuery): EmbedAvatarOptions | null {
	try {
		return resolveEmbedQuery(query);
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

export function parseEmbedAvatarQuery(
	searchParams: URLSearchParams
): EmbedAvatarOptions | null {
	const entries = Object.fromEntries(searchParams);
	if (Object.keys(entries).length !== searchParams.size) {
		return null;
	}
	const parsed = AVATAR_QUERY.safeParse(entries);
	return parsed.success ? parseAppearance(parsed.data) : null;
}

export function parsePlaygroundQuery(params: Record<string, unknown>) {
	const parsed = PLAYGROUND_QUERY.safeParse(params);
	if (!parsed.success) {
		return null;
	}
	const { mode, seed, ...query } = parsed.data;
	const avatar = parseAppearance(query);
	if (!avatar || (mode === "custom" && !avatar.options)) {
		return null;
	}
	return { avatar, mode, name: seed ?? avatar.name };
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
