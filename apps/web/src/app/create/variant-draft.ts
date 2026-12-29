import {
	type AvatarFrame,
	type AvatarPalette,
	type ConcentrixOptions,
	createAvatar,
	type OrbesOptions,
	type YarnzOptions,
} from "@blobz/avatar-core";

import { useCallback, useState } from "react";
import type { NativePaletteState } from "./native-palette-picker";

export type CreationMode = "generated" | "custom";

interface Appearance {
	readonly frame: AvatarFrame;
	readonly name: string;
	readonly palette?: AvatarPalette;
}

export interface ManualDraft<Options> {
	readonly name: string;
	readonly options: Options;
}

export interface VariantDraft<Options> {
	readonly manual: ManualDraft<Options> | null;
	readonly mode: CreationMode;
}

export const createConcentrixDraft = (
	appearance: Appearance
): ManualDraft<ConcentrixOptions> => {
	const {
		angle,
		bands,
		expression,
		eyes,
		faceSize,
		faceTilt,
		faceX,
		faceY,
		focus,
		gaze,
		pattern,
		phase,
		rays,
	} = createAvatar({ ...appearance, variant: "concentrix" }).options;
	return {
		name: appearance.name,
		options: {
			angle,
			bands,
			expression,
			eyes,
			faceSize,
			faceTilt,
			faceX,
			faceY,
			focus,
			gaze,
			pattern,
			phase,
			rays,
		},
	};
};

export const createYarnzDraft = (
	appearance: Appearance
): ManualDraft<YarnzOptions> => {
	const {
		crossing,
		curl,
		expression,
		faceSize,
		faceTilt,
		lobes,
		lowerCount,
		phase,
		side,
		sideCount,
		strandShade,
		strandWidth,
		theme,
		tilt,
		winding,
	} = createAvatar({ ...appearance, variant: "yarnz" }).options;
	return {
		name: appearance.name,
		options: {
			crossing,
			curl,
			expression,
			faceSize,
			faceTilt,
			lobes,
			lowerCount,
			phase,
			side,
			sideCount,
			strandShade,
			strandWidth,
			theme,
			tilt,
			winding,
		},
	};
};

export const createOrbesDraft = (
	appearance: Appearance
): ManualDraft<OrbesOptions> => {
	const {
		angle,
		brightness,
		darkness,
		glow,
		grain,
		lighting,
		offset,
		phase,
		radius,
		rimWidth,
	} = createAvatar({ ...appearance, variant: "orbes" }).options;
	return {
		name: appearance.name,
		options: {
			angle,
			brightness,
			darkness,
			glow,
			grain,
			lighting,
			offset,
			phase,
			radius,
			rimWidth,
		},
	};
};

export function useVariantDraft<Options>(
	createDraft: (appearance: Appearance) => ManualDraft<Options>,
	appearance: Appearance,
	initial?: ManualDraft<Options>
) {
	const [draft, setDraft] = useState<VariantDraft<Options>>({
		manual: initial ?? null,
		mode: initial ? "custom" : "generated",
	});
	const changeMode = useCallback(
		(mode: CreationMode) => {
			setDraft((current) => ({
				manual:
					current.manual ??
					(mode === "custom" ? createDraft(appearance) : null),
				mode,
			}));
		},
		[createDraft, appearance]
	);
	const changeOptions = useCallback((options: Options) => {
		setDraft((current) =>
			current.manual
				? { ...current, manual: { ...current.manual, options } }
				: current
		);
	}, []);
	const replaceDraft = useCallback(
		(name: string) => {
			setDraft({
				manual: createDraft({ ...appearance, name }),
				mode: "custom",
			});
		},
		[createDraft, appearance]
	);
	return { changeMode, changeOptions, draft, replaceDraft };
}
export function nativeAppearanceOptions<
	Preset extends string,
	Options extends {
		readonly palette?: Preset | "Custom";
		readonly background?: string;
	},
>(
	draft: VariantDraft<Options>,
	palette: NativePaletteState<Preset>,
	appearance: Appearance
) {
	const manual = draft.mode === "custom" ? draft.manual : null;
	const preset =
		palette.selection === "automatic" || palette.selection === "custom"
			? undefined
			: palette.selection;
	return {
		...appearance,
		name: manual?.name ?? appearance.name,
		options:
			manual || preset || palette.background !== undefined
				? {
						...manual?.options,
						background: palette.background,
						palette: preset,
					}
				: undefined,
	};
}
