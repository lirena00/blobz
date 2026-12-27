import {
	type AvatarChoiceOverrides,
	type AvatarFrame,
	type AvatarPalette,
	type AvatarVariant,
	type AvatarVariantOptions,
	createAvatar,
} from "@blobz/avatar-core";
import {
	type ComponentPropsWithRef,
	type CSSProperties,
	forwardRef,
} from "react";
import { AvatarImage } from "./avatar-image";

// biome-ignore lint/performance/noBarrelFile: Expose variant types and the picker catalogue from the public React entry.
export {
	AVATAR_VARIANTS,
	type AvatarVariant,
	type AvatarVariantOptions,
	type BlobzOptions,
	type ConcentrixOptions,
	type OrbesOptions,
	type YarnzOptions,
} from "@blobz/avatar-core";

export type AvatarSize = CSSProperties["width"];

export const createAvatarDataUri = (svg: string): string =>
	`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

interface AvatarBaseProps
	extends Omit<
		ComponentPropsWithRef<"img">,
		"alt" | "children" | "height" | "src" | "width"
	> {
	/** Accessible image description. Pass an empty string for a decorative avatar. */
	readonly alt?: string;
	/** Shape of the avatar's outer crop. */
	readonly frame?: AvatarFrame;
	/** Stable value used to deterministically generate the face. */
	readonly name: string | number;
	/** Background and body colours, in that order. */
	readonly palette?: AvatarPalette;
	/** Square rendered size. Defaults to 80 pixels. */
	readonly size?: AvatarSize;
}

export type AvatarProps<Variant extends AvatarVariant = "blobz"> =
	Variant extends AvatarVariant
		? AvatarBaseProps & {
				/** Legacy zero-based selections. Prefer semantic options for new integrations. */
				readonly choices?: Variant extends "blobz"
					? AvatarChoiceOverrides | null
					: null;
				/** Optional semantic overrides specific to the selected variant. */
				readonly options?: AvatarVariantOptions[Variant];
			} & (Variant extends "blobz"
					? { readonly variant?: "blobz" }
					: { readonly variant: Variant })
		: never;

type DynamicAvatarProps = AvatarBaseProps & {
	readonly choices?: null;
	readonly options?: never;
	readonly variant: AvatarVariant;
};

export type AvatarComponentProps =
	| AvatarProps<AvatarVariant>
	| DynamicAvatarProps;

// biome-ignore lint/suspicious/noReactForwardRef: React 18 needs forwardRef to retain the existing public ref prop.
export const Avatar = forwardRef<HTMLImageElement, AvatarComponentProps>(
	function AvatarRender(props, ref) {
		const avatar = createAvatar(props);
		const { choices, frame, name, options, palette, variant, ...imageProps } =
			props;
		let label = "Blob";
		if (variant === "concentrix") {
			label = "Concentrix";
		}
		if (variant === "yarnz") {
			label = "Yarnz";
		}
		if (variant === "orbes") {
			label = "Orbes";
		}
		return (
			<AvatarImage
				{...imageProps}
				fallbackAlt={`${label} avatar for ${avatar.key}`}
				imageRef={ref}
				source="generated"
				svg={avatar.svg}
			/>
		);
	}
);
Avatar.displayName = "Avatar";
