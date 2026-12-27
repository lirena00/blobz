// biome-ignore-all lint/performance/noJsxPropsBind: Feature controls intentionally close over the active variant definition.
"use client";

import {
	type AvatarFrame,
	type AvatarPalette,
	CONCENTRIX_PALETTES,
	CONCENTRIX_TRAITS,
	type ConcentrixOptions,
	createAvatar,
	ORBES_PALETTES,
	ORBES_TRAITS,
	type OrbesOptions,
	YARNZ_TRAITS,
	type YarnzOptions,
} from "@blobz/avatar-core";
import { Avatar } from "@blobz/react";
import { type ReactNode, useId } from "react";
import type { VariantCreatorDefinition } from "@/lib/avatar-export";
import {
	AvatarBuilderFeatureTabs,
	AvatarBuilderShell,
	AvatarBuilderVisualChoices,
	RangeControl,
	useAvatarBuilderSamplePalette,
} from "@/registry/blobz/avatar-builder";
import {
	NativePalettePicker,
	type NativePaletteState,
} from "./native-palette-picker";
import type { CreationMode } from "./variant-draft";

type ConcentrixPaletteState = NativePaletteState<
	(typeof CONCENTRIX_TRAITS.palette)[number]
>;
type OrbesPaletteState = NativePaletteState<
	(typeof ORBES_TRAITS.palette)[number]
>;
const CONCENTRIX_PRESETS = CONCENTRIX_TRAITS.palette.map((name) => ({
	colors: [
		CONCENTRIX_PALETTES[name].core,
		CONCENTRIX_PALETTES[name].middle,
		CONCENTRIX_PALETTES[name].outer,
	],
	name,
}));
const ORBES_PRESETS = ORBES_TRAITS.palette.map((name) => ({
	colors: [
		ORBES_PALETTES[name].blush,
		ORBES_PALETTES[name].band,
		ORBES_PALETTES[name].deep,
		ORBES_PALETTES[name].rim,
	],
	name,
}));

interface VariantEditorProps {
	readonly children: ReactNode;
	readonly concentrixPalette: ConcentrixPaletteState;
	readonly definition: VariantCreatorDefinition;
	readonly mode: CreationMode;
	readonly onConcentrixOptionsChange: (options: ConcentrixOptions) => void;
	readonly onConcentrixPaletteChange: (state: ConcentrixPaletteState) => void;
	readonly onFrameChange: (frame: AvatarFrame) => void;
	readonly onModeChange: (mode: CreationMode) => void;
	readonly onNameChange: (name: string) => void;
	readonly onOrbesOptionsChange: (options: OrbesOptions) => void;
	readonly onOrbesPaletteChange: (state: OrbesPaletteState) => void;
	readonly onPaletteChange: (palette: AvatarPalette) => void;
	readonly onRandomize: () => void;
	readonly onReset: () => void;
	readonly onYarnzOptionsChange: (options: YarnzOptions) => void;
	readonly orbesPalette: OrbesPaletteState;
}

type ConcentrixDefinition = Extract<
	VariantCreatorDefinition,
	{ variant: "concentrix" }
>;
type OrbesDefinition = Extract<VariantCreatorDefinition, { variant: "orbes" }>;
type YarnzDefinition = Extract<VariantCreatorDefinition, { variant: "yarnz" }>;

function ConcentrixControls({
	definition,
	onChange,
}: {
	readonly definition: ConcentrixDefinition;
	readonly onChange: (options: ConcentrixOptions) => void;
}) {
	const id = useId();
	const current = createAvatar(definition).options;
	const samplePalette = useAvatarBuilderSamplePalette(
		definition.palette ?? [current.background, current.outer]
	);
	const palette = definition.palette ? samplePalette : undefined;
	const options = definition.options ?? {};

	const visual = <Key extends keyof ConcentrixOptions>(
		key: Key,
		label: string,
		items: readonly NonNullable<ConcentrixOptions[Key]>[],
		showLabel = false
	) => (
		<AvatarBuilderVisualChoices
			label={label}
			onSelect={(option) => onChange({ ...options, [key]: option })}
			options={items}
			samples={items.map((option) => (
				<Avatar
					{...definition}
					alt=""
					key={option}
					options={{ ...options, [key]: option }}
					palette={palette}
					size={56}
				/>
			))}
			showLabel={showLabel}
			value={current[key]}
		/>
	);

	const range = (
		key:
			| "angle"
			| "faceSize"
			| "faceTilt"
			| "faceX"
			| "faceY"
			| "focus"
			| "phase",
		label: string,
		minimum: number,
		maximum: number,
		step = 1,
		suffix = ""
	) => (
		<RangeControl
			id={`${id}-${key}`}
			label={label}
			maximum={maximum}
			minimum={minimum}
			onValueChange={(value) => onChange({ ...options, [key]: value })}
			step={step}
			suffix={suffix}
			value={current[key]}
		/>
	);

	return (
		<AvatarBuilderFeatureTabs
			details={
				<>
					{range("angle", "Pattern angle", 0, 359, 1, "°")}
					{current.pattern === "burst"
						? null
						: range("focus", "Pattern focus", 10, 40)}
					{current.pattern === "waves"
						? range("phase", "Wave phase", 0, 5)
						: null}
					{range("faceSize", "Face size", 95, 125, 10, "%")}
					{range("faceTilt", "Face angle", -20, 20, 1, "°")}
					{range("faceX", "Horizontal position", -24, 24)}
					{range("faceY", "Vertical position", -30, 24)}
				</>
			}
			features={[
				{
					content: (
						<div className="grid gap-5">
							{visual("pattern", "Pattern", CONCENTRIX_TRAITS.pattern)}
							{current.pattern === "burst"
								? visual("rays", "Rays", CONCENTRIX_TRAITS.rays, true)
								: visual("bands", "Bands", CONCENTRIX_TRAITS.bands, true)}
						</div>
					),
					key: "pattern",
					label: "Pattern",
				},
				{
					content: visual("eyes", "Eyes", CONCENTRIX_TRAITS.eyes),
					key: "eyes",
					label: "Eyes",
				},
				{
					content: visual("expression", "Mouth", CONCENTRIX_TRAITS.expression),
					key: "expression",
					label: "Mouth",
				},
				{
					content: visual("gaze", "Looking", CONCENTRIX_TRAITS.gaze),
					key: "gaze",
					label: "Looking",
				},
			]}
		/>
	);
}

function YarnzControls({
	definition,
	onChange,
}: {
	readonly definition: YarnzDefinition;
	readonly onChange: (options: YarnzOptions) => void;
}) {
	const id = useId();
	const palette = useAvatarBuilderSamplePalette(definition.palette);
	const current = createAvatar(definition).options;
	const options = definition.options ?? {};

	const visual = <Key extends keyof YarnzOptions>(
		key: Key,
		label: string,
		items: readonly NonNullable<YarnzOptions[Key]>[],
		showLabel = false
	) => (
		<AvatarBuilderVisualChoices
			label={label}
			onSelect={(option) => onChange({ ...options, [key]: option })}
			options={items}
			samples={items.map((option) => (
				<Avatar
					{...definition}
					alt=""
					key={option}
					options={{ ...options, [key]: option }}
					palette={palette}
					size={56}
				/>
			))}
			showLabel={showLabel}
			value={current[key]}
		/>
	);

	const range = (
		key: "faceSize" | "faceTilt" | "phase" | "strandShade" | "tilt",
		label: string,
		minimum: number,
		maximum: number,
		step = 1,
		suffix = ""
	) => (
		<RangeControl
			id={`${id}-${key}`}
			label={label}
			maximum={maximum}
			minimum={minimum}
			onValueChange={(value) => onChange({ ...options, [key]: value })}
			step={step}
			suffix={suffix}
			value={current[key]}
		/>
	);

	return (
		<AvatarBuilderFeatureTabs
			details={
				<>
					{range("tilt", "Body tilt", -12, 12, 1, "°")}
					{range("faceTilt", "Face angle", -12, 12, 1, "°")}
					{range("faceSize", "Face size", 90, 110, 10, "%")}
					{range("phase", "Yarn phase", 0, 80, 20)}
					{range("strandShade", "Strand shading", 6, 12, 2)}
				</>
			}
			features={[
				{
					content: (
						<div className="grid gap-5">
							{visual("winding", "Winding", YARNZ_TRAITS.winding)}
							{visual("lobes", "Lobes", YARNZ_TRAITS.lobes, true)}
						</div>
					),
					key: "winding",
					label: "Winding",
				},
				{
					content: visual("curl", "Curl", YARNZ_TRAITS.curl),
					key: "curl",
					label: "Curl",
				},
				{
					content: visual("expression", "Expression", YARNZ_TRAITS.expression),
					key: "expression",
					label: "Face",
				},
				{
					content: (
						<div className="grid gap-5">
							{visual("crossing", "Crossing", YARNZ_TRAITS.crossing, true)}
							{visual("side", "Side", YARNZ_TRAITS.side, true)}
							{visual(
								"sideCount",
								"Side strands",
								YARNZ_TRAITS.sideCount,
								true
							)}
							{visual(
								"lowerCount",
								"Lower strands",
								YARNZ_TRAITS.lowerCount,
								true
							)}
							{visual(
								"strandWidth",
								"Strand width",
								YARNZ_TRAITS.strandWidth,
								true
							)}
							{visual("theme", "Theme", YARNZ_TRAITS.theme, true)}
						</div>
					),
					key: "thread",
					label: "Thread",
				},
			]}
		/>
	);
}

function OrbesControls({
	definition,
	onChange,
}: {
	readonly definition: OrbesDefinition;
	readonly onChange: (options: OrbesOptions) => void;
}) {
	const id = useId();
	const current = createAvatar(definition).options;
	const samplePalette = useAvatarBuilderSamplePalette(
		definition.palette ?? [current.background, current.band]
	);
	const palette = definition.palette ? samplePalette : undefined;
	const options = definition.options ?? {};
	const visual = <Key extends "lighting">(
		key: Key,
		label: string,
		items: readonly NonNullable<OrbesOptions[Key]>[]
	) => (
		<AvatarBuilderVisualChoices
			label={label}
			onSelect={(option) => onChange({ ...options, [key]: option })}
			options={items}
			samples={items.map((option) => (
				<Avatar
					{...definition}
					alt=""
					key={option}
					options={{ ...options, [key]: option }}
					palette={palette}
					size={56}
				/>
			))}
			showLabel
			value={current[key]}
		/>
	);
	const range = (
		key:
			| "angle"
			| "brightness"
			| "darkness"
			| "glow"
			| "grain"
			| "rimWidth"
			| "radius"
			| "offset"
			| "phase",
		label: string,
		minimum: number,
		maximum: number,
		step = 1,
		suffix = ""
	) => (
		<RangeControl
			id={`${id}-${key}`}
			label={label}
			maximum={maximum}
			minimum={minimum}
			onValueChange={(value) => onChange({ ...options, [key]: value })}
			step={step}
			suffix={suffix}
			value={current[key]}
		/>
	);
	return (
		<AvatarBuilderFeatureTabs
			details={
				<>
					{range("angle", "Light angle", -180, 180, 1, "°")}
					{range("brightness", "Brightness", 60, 140, 1, "%")}
					{range("darkness", "Shadow", 0, 100, 1, "%")}
					{range("glow", "Glow", 0, 160, 1, "%")}
					{range("grain", "Grain", 0, 160, 1, "%")}
					{range("rimWidth", "Rim width", 30, 180, 1, "%")}
					{range("radius", "Radius", 0.25, 0.5, 0.01)}
					{range("offset", "Light offset", -0.15, 0.15, 0.01)}
					{range("phase", "Light phase", 0, Math.PI * 2, 0.05)}
				</>
			}
			features={[
				{
					content: visual("lighting", "Lighting", ORBES_TRAITS.lighting),
					key: "lighting",
					label: "Lighting",
				},
			]}
		/>
	);
}

export function VariantEditor({
	children,
	definition,
	mode,
	concentrixPalette,
	onConcentrixPaletteChange,
	orbesPalette,
	onOrbesPaletteChange,
	onOrbesOptionsChange,
	onModeChange,
	onNameChange,
	onFrameChange,
	onPaletteChange,
	onConcentrixOptionsChange,
	onYarnzOptionsChange,
	onRandomize,
	onReset,
}: VariantEditorProps) {
	let customControls: ReactNode;
	let paletteControls: ReactNode;
	let previewPalette: AvatarPalette;
	let label: string;
	if (definition.variant === "concentrix") {
		const current = createAvatar(definition).options;
		previewPalette = definition.palette ?? [current.background, current.outer];
		customControls = (
			<ConcentrixControls
				definition={definition}
				onChange={onConcentrixOptionsChange}
			/>
		);
		paletteControls = (
			<NativePalettePicker
				automaticPalette={
					concentrixPalette.selection === "automatic"
						? current.palette
						: createAvatar({ name: definition.name, variant: "concentrix" })
								.options.palette
				}
				currentColors={previewPalette}
				currentPalette={current.palette}
				onChange={onConcentrixPaletteChange}
				presets={CONCENTRIX_PRESETS}
				state={concentrixPalette}
			/>
		);
		label = "Concentrix";
	} else if (definition.variant === "orbes") {
		const current = createAvatar(definition).options;
		previewPalette = definition.palette ?? [current.background, current.band];
		customControls = (
			<OrbesControls definition={definition} onChange={onOrbesOptionsChange} />
		);
		paletteControls = (
			<NativePalettePicker
				automaticPalette={
					orbesPalette.selection === "automatic"
						? current.palette
						: createAvatar({ name: definition.name, variant: "orbes" }).options
								.palette
				}
				backgroundLabel="Shadow"
				currentColors={previewPalette}
				currentPalette={current.palette}
				onChange={onOrbesPaletteChange}
				presets={ORBES_PRESETS}
				state={orbesPalette}
			/>
		);
		label = "Orbes";
	} else {
		previewPalette = definition.palette;
		customControls = (
			<YarnzControls definition={definition} onChange={onYarnzOptionsChange} />
		);
		label = "Yarnz";
	}
	return (
		<AvatarBuilderShell
			aria-label={`${label} avatar builder`}
			customControls={customControls}
			frame={definition.frame}
			mode={mode}
			name={definition.name}
			onFrameChange={onFrameChange}
			onModeChange={onModeChange}
			onNameChange={onNameChange}
			onPaletteChange={onPaletteChange}
			onRandomize={onRandomize}
			onReset={onReset}
			palette={previewPalette}
			paletteControls={paletteControls}
			preview={<Avatar {...definition} size="100%" />}
			showFrame={definition.variant !== "orbes"}
		>
			{children}
		</AvatarBuilderShell>
	);
}
