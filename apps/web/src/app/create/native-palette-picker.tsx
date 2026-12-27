// biome-ignore-all lint/performance/noJsxPropsBind: Palette selections are controlled.
"use client";

import type { AvatarPalette } from "@blobz/avatar-core";
import { Sparkles } from "lucide-react";
import { type ReactNode, useId } from "react";
import {
	AvatarPaletteFields,
	AvatarPaletteSwatch,
} from "@/registry/blobz/avatar-palette-picker";

export type NativePaletteSelection<Preset extends string> =
	| "automatic"
	| "custom"
	| Preset;
export interface NativePaletteState<Preset extends string> {
	readonly background?: string;
	readonly custom: AvatarPalette;
	readonly selection: NativePaletteSelection<Preset>;
}

function NativePaletteFill({
	colors,
	children,
}: {
	readonly colors: readonly string[];
	readonly children?: ReactNode;
}) {
	return (
		<span
			aria-hidden="true"
			className="grid size-full place-items-center rounded-full"
			style={{
				background: `radial-gradient(circle closest-side, ${colors.map((color, index) => `${color} ${(index / colors.length) * 100}% ${((index + 1) / colors.length) * 100}%`).join(", ")})`,
			}}
		>
			{children}
		</span>
	);
}

export function NativePalettePicker<Preset extends string>({
	presets,
	state,
	onChange,
	currentPalette,
	automaticPalette,
	currentColors,
	backgroundLabel,
}: {
	readonly presets: readonly {
		readonly name: Preset;
		readonly colors: readonly string[];
	}[];
	readonly state: NativePaletteState<Preset>;
	readonly onChange: (state: NativePaletteState<Preset>) => void;
	readonly currentPalette: string;
	readonly automaticPalette: string;
	readonly currentColors: AvatarPalette;
	readonly backgroundLabel?: string;
}) {
	const id = useId();
	const autoColors =
		presets.find(({ name }) => name === automaticPalette)?.colors ??
		currentColors;
	let paletteLabel: string = state.selection;
	if (state.selection === "custom") {
		paletteLabel = "Custom";
	} else if (state.selection === "automatic") {
		paletteLabel = `Auto (${currentPalette})`;
	}
	const select = (selection: NativePaletteSelection<Preset>) =>
		onChange({ custom: state.custom, selection });
	const changeColors = (colors: AvatarPalette) => {
		if (state.selection !== "custom" && colors[1] === currentColors[1]) {
			onChange({ ...state, background: colors[0] });
			return;
		}
		onChange({ custom: colors, selection: "custom" });
	};
	return (
		<fieldset className="blobz-builder__palette blobz-palette-picker @container min-w-0 border-0 p-0">
			<legend className="sr-only">Avatar palette</legend>
			<div className="grid min-w-0 gap-3">
				<span className="font-medium text-muted-foreground text-sm">
					Palette: {paletteLabel}
				</span>
				<div className="grid @[32rem]:grid-cols-16 grid-cols-8 justify-items-center gap-x-1 gap-y-2">
					<AvatarPaletteSwatch
						name="automatic"
						onClick={() => select("automatic")}
						selected={
							state.selection === "automatic" && state.background === undefined
						}
					>
						<NativePaletteFill colors={autoColors}>
							<span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
								<Sparkles aria-hidden="true" className="size-3.5" />
							</span>
						</NativePaletteFill>
					</AvatarPaletteSwatch>
					{presets.map(({ name, colors }) => (
						<AvatarPaletteSwatch
							key={name}
							name={name}
							onClick={() => select(name)}
							selected={
								state.selection === name && state.background === undefined
							}
						>
							<NativePaletteFill colors={colors} />
						</AvatarPaletteSwatch>
					))}
				</div>
				<AvatarPaletteFields
					backgroundLabel={backgroundLabel}
					idPrefix={id}
					onPaletteChange={changeColors}
					palette={currentColors}
				/>
			</div>
		</fieldset>
	);
}
