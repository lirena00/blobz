// biome-ignore-all lint/performance/noJsxPropsBind: Palette controls update the current controlled value.
"use client";

import type { AvatarPalette } from "@blobz/avatar-core";
import type { CSSProperties, ReactNode } from "react";
import { ColorPicker } from "@/components/arc/color-picker/color-picker";
import "./avatar-builder.css";

export const AVATAR_PALETTE_PRESETS = [
	{ name: "Sky", palette: ["#eef9ff", "#38bdf8"] },
	{ name: "Mango", palette: ["#fff7ed", "#fb923c"] },
	{ name: "Fern", palette: ["#f0fdf4", "#4ade80"] },
	{ name: "Plum", palette: ["#faf5ff", "#c084fc"] },
	{ name: "Coral", palette: ["#fff1f2", "#fb7185"] },
	{ name: "Lake", palette: ["#ecfeff", "#22d3ee"] },
	{ name: "Lemon", palette: ["#fffbeb", "#fbbf24"] },
	{ name: "Indigo", palette: ["#eef2ff", "#818cf8"] },
	{ name: "Peach", palette: ["#fff7ed", "#fd8a6a"] },
	{ name: "Mint", palette: ["#ecfdf5", "#34d399"] },
	{ name: "Berry", palette: ["#fdf2f8", "#e879b7"] },
	{ name: "Violet", palette: ["#f5f3ff", "#a78bfa"] },
	{ name: "Grape", palette: ["#f2f1f4", "#7c6cf2"] },
	{ name: "Bubblegum", palette: ["#fff0f6", "#f52b96"] },
	{ name: "Citrus", palette: ["#fff6e8", "#ff8a00"] },
	{ name: "Cocoa", palette: ["#f7f1eb", "#a06d3d"] },
] as const satisfies ReadonlyArray<{
	readonly name: string;
	readonly palette: AvatarPalette;
}>;

export interface AvatarPalettePickerProps {
	readonly backgroundLabel?: string;
	readonly className?: string;
	readonly idPrefix: string;
	readonly onPaletteChange: (palette: AvatarPalette) => void;
	readonly palette: AvatarPalette;
}

export function AvatarPaletteSwatch({
	name,
	selected,
	onClick,
	children,
}: {
	readonly name: string;
	readonly selected: boolean;
	readonly onClick: () => void;
	readonly children: ReactNode;
}) {
	return (
		<button
			aria-label={`Use ${name} palette`}
			aria-pressed={selected}
			className="blobz-builder__palette-preset aspect-square w-full max-w-9 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-105 active:scale-95 aria-pressed:ring-2 aria-pressed:ring-foreground motion-reduce:transform-none motion-reduce:transition-none"
			onClick={onClick}
			title={name}
			type="button"
		>
			{children}
		</button>
	);
}

export function AvatarPalettePicker({
	backgroundLabel,
	className,
	idPrefix,
	onPaletteChange,
	palette,
}: AvatarPalettePickerProps) {
	return (
		<fieldset
			className={`blobz-builder__palette blobz-palette-picker @container min-w-0 border-0 p-0${className ? ` ${className}` : ""}`}
		>
			<legend className="sr-only">Avatar palette</legend>
			<div className="grid min-w-0 gap-3">
				<span className="font-medium text-muted-foreground text-sm">
					Palette
				</span>
				<div className="grid @[32rem]:grid-cols-16 grid-cols-8 justify-items-center gap-x-1 gap-y-2">
					{AVATAR_PALETTE_PRESETS.map((preset) => {
						const isSelected =
							palette[0] === preset.palette[0] &&
							palette[1] === preset.palette[1];

						return (
							<AvatarPaletteSwatch
								key={preset.name}
								name={preset.name}
								onClick={() => onPaletteChange(preset.palette)}
								selected={isSelected}
							>
								<span
									aria-hidden="true"
									className="blobz-builder__swatches block size-full rounded-full"
									style={
										{
											"--blobz-palette-background": preset.palette[0],
											"--blobz-palette-body": preset.palette[1],
										} as CSSProperties
									}
								/>
							</AvatarPaletteSwatch>
						);
					})}
				</div>
				<AvatarPaletteFields
					backgroundLabel={backgroundLabel}
					idPrefix={idPrefix}
					onPaletteChange={onPaletteChange}
					palette={palette}
				/>
			</div>
		</fieldset>
	);
}

export function AvatarPaletteFields({
	backgroundLabel = "Background",
	idPrefix,
	onPaletteChange,
	palette,
}: Omit<AvatarPalettePickerProps, "className">) {
	return (
		<div className="blobz-builder__custom-colours grid grid-cols-2 gap-2 sm:gap-3">
			<ColorPicker
				id={`${idPrefix}-background`}
				label={backgroundLabel}
				onValueChange={(color) =>
					onPaletteChange([color.toLowerCase(), palette[1]])
				}
				value={palette[0]}
			/>
			<ColorPicker
				id={`${idPrefix}-body`}
				label="Body"
				onValueChange={(color) =>
					onPaletteChange([palette[0], color.toLowerCase()])
				}
				value={palette[1]}
			/>
		</div>
	);
}
