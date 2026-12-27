import {
	type CustomAvatarDefinition,
	type CustomAvatarResult,
	createCustomAvatar,
} from "@blobz/avatar-core";
import { type ComponentPropsWithRef, forwardRef } from "react";
import { AvatarImage, type AvatarSize } from "./avatar-image";

export type CustomAvatarValue = CustomAvatarDefinition;

export interface CustomAvatarProps
	extends Omit<
		ComponentPropsWithRef<"img">,
		"alt" | "children" | "height" | "src" | "width"
	> {
	/** Accessible image description. Pass an empty string for a decorative avatar. */
	readonly alt?: string;
	/** Complete, serializable face definition. */
	readonly definition: CustomAvatarDefinition;
	/** Square rendered size. Defaults to 80 pixels. */
	readonly size?: AvatarSize;
}

// biome-ignore lint/suspicious/noReactForwardRef: Preserve image refs on React 18 and 19.
export const CustomAvatar = forwardRef<HTMLImageElement, CustomAvatarProps>(
	function CustomAvatarRender({ definition, ...imageProps }, ref) {
		const avatar: CustomAvatarResult = createCustomAvatar(definition);

		return (
			<AvatarImage
				{...imageProps}
				fallbackAlt="Custom blob avatar"
				imageRef={ref}
				source="custom"
				svg={avatar.svg}
			/>
		);
	}
);
CustomAvatar.displayName = "CustomAvatar";
