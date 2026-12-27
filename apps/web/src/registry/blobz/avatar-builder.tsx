// biome-ignore-all lint/performance/noJsxPropsBind: Builder callbacks intentionally close over the current controlled definition; memoizing them would not prevent child renders.
"use client";

import {
	AVATAR_CHOICES,
	type AvatarFrame,
	type AvatarPalette,
	type CustomAvatarChoices,
	createAvatar,
	DEFAULT_AVATAR_PALETTE,
	DEFAULT_CUSTOM_AVATAR_CHOICES,
} from "@blobz/avatar-core";
import { Avatar } from "@blobz/react";
import { Button } from "@blobz/ui/components/button";
import { Checkbox } from "@blobz/ui/components/checkbox";
import {
	Field,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle,
} from "@blobz/ui/components/field";
import { Input } from "@blobz/ui/components/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@blobz/ui/components/select";
import { Slider } from "@blobz/ui/components/slider";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@blobz/ui/components/tabs";
import {
	Check,
	Circle,
	RotateCcwIcon,
	ShuffleIcon,
	Square,
	SquareRoundCorner,
} from "lucide-react";
import type {
	ChangeEvent,
	ComponentPropsWithoutRef,
	CSSProperties,
	MouseEvent,
	ReactNode,
} from "react";
import { startTransition, useEffect, useId, useMemo, useState } from "react";
import segmented from "@/components/segmented-tabs.module.css";
import "./avatar-builder.css";
import {
	AvatarPalettePicker,
	AVATAR_PALETTE_PRESETS as SHARED_PALETTE_PRESETS,
} from "./avatar-palette-picker";

interface BuilderAppearance {
	readonly frame: AvatarFrame;
	readonly name: string;
	readonly palette: AvatarPalette;
	readonly variant: "blobz";
}

type GeneratedBuilderValue = BuilderAppearance & { readonly options?: never };
type ManualBuilderValue = BuilderAppearance & {
	readonly options: CustomAvatarChoices;
};
export type AvatarBuilderValue = GeneratedBuilderValue | ManualBuilderValue;
type BuilderMode = "generated" | "custom";
export const AVATAR_PALETTE_PRESETS = SHARED_PALETTE_PRESETS;

const DEFAULT_BUILDER_VALUE = {
	frame: "rounded",
	name: "Janaki",
	palette: DEFAULT_AVATAR_PALETTE,
	variant: "blobz",
} as const satisfies GeneratedBuilderValue;

const PALETTE_SETTLE_MS = 220;

const BODY_TILTS = Array.from({ length: 15 }, (_, index) => (index - 7) * 2);
const FACE_ANGLES = Array.from({ length: 25 }, (_, index) => index - 12);
const HORIZONTAL_POSITIONS = [-2, -1, 0, 1, 2] as const;
const VERTICAL_POSITIONS = [-1, 0, 1] as const;
const LOOK_ITEMS = AVATAR_CHOICES.look.map((look) => ({
	label: look,
	value: look,
}));
const EYE_SPACING_ITEMS = AVATAR_CHOICES.gap.map((spacing) => ({
	label: spacing,
	value: spacing,
}));

const joinClassNames = (
	baseClassName: string,
	className: string | undefined
): string => (className ? `${baseClassName} ${className}` : baseClassName);

const readChoice = <Choice extends string>(
	choices: readonly Choice[],
	value: string
): Choice => {
	const choice = choices.find((candidate) => candidate === value);
	if (choice === undefined) {
		throw new RangeError(`Unknown avatar choice: ${value}`);
	}
	return choice;
};

const randomItem = <Item,>(items: readonly Item[]): Item => {
	const item = items[Math.floor(Math.random() * items.length)];
	if (item === undefined) {
		throw new RangeError("Cannot choose from an empty avatar option list.");
	}
	return item;
};

const createRandomChoices = (): CustomAvatarChoices => ({
	bodyTilt: randomItem(BODY_TILTS),
	brows: randomItem(AVATAR_CHOICES.brows),
	eyeSpacing: randomItem(AVATAR_CHOICES.gap),
	eyes: randomItem(AVATAR_CHOICES.eyes),
	faceAngle: randomItem(FACE_ANGLES),
	facePosition: {
		x: randomItem(HORIZONTAL_POSITIONS),
		y: randomItem(VERTICAL_POSITIONS),
	},
	look: randomItem(AVATAR_CHOICES.look),
	mirrored: Math.random() >= 0.5,
	mouth: randomItem(AVATAR_CHOICES.mouth),
	shape: randomItem(AVATAR_CHOICES.shape),
});

const createCustomDefinitionFromGenerated = (
	definition: GeneratedBuilderValue
): ManualBuilderValue => {
	const generated = createAvatar(definition);
	return { ...definition, options: generated.options };
};

function AvatarBuilderPreview({
	palette,
	children,
}: {
	readonly palette: AvatarPalette;
	readonly children: ReactNode;
}) {
	return (
		<div
			className="blobz-builder__preview grid aspect-square w-full max-w-40 place-items-center justify-self-center rounded-3xl bg-code sm:max-w-48 lg:max-w-none"
			style={{
				backgroundColor: `color-mix(in srgb, ${palette[1]} 7%, var(--code))`,
			}}
		>
			<div className="w-[78%] max-w-72 drop-shadow-[0_12px_16px_rgb(0_0_0/0.22)]">
				{children}
			</div>
		</div>
	);
}

interface ModeSwitchProps {
	readonly mode: BuilderMode;
	readonly onModeChange: (mode: BuilderMode) => void;
}

function ModeSwitch({ mode, onModeChange }: ModeSwitchProps) {
	const handleModeChange = (event: MouseEvent<HTMLButtonElement>) => {
		const nextMode = event.currentTarget.value;
		if (nextMode === "generated" || nextMode === "custom") {
			onModeChange(nextMode);
		}
	};

	return (
		<fieldset
			className={`blobz-builder__mode-switch ${segmented.list} h-11 w-full min-w-0 max-w-sm border-0 bg-card text-sm [--tab-count:2]`}
		>
			<legend className="sr-only">Creation mode</legend>
			<button
				aria-pressed={mode === "generated"}
				className="relative z-1 cursor-pointer rounded-full font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-primary-foreground motion-reduce:transition-none"
				onClick={handleModeChange}
				type="button"
				value="generated"
			>
				From name
			</button>
			<button
				aria-pressed={mode === "custom"}
				className="relative z-1 cursor-pointer rounded-full font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-primary-foreground motion-reduce:transition-none"
				onClick={handleModeChange}
				type="button"
				value="custom"
			>
				Build my own
			</button>
		</fieldset>
	);
}

interface AppearanceControlsProps {
	readonly frame: AvatarFrame;
	readonly idPrefix: string;
	readonly onFrameChange: (frame: AvatarFrame) => void;
	readonly onPaletteChange: (palette: AvatarPalette) => void;
	readonly palette: AvatarPalette;
	readonly paletteControls?: ReactNode;
	readonly showFrame?: boolean;
}

function AppearanceControls({
	frame: selectedFrame,
	palette,
	idPrefix,
	onFrameChange,
	onPaletteChange,
	paletteControls,
	showFrame = true,
}: AppearanceControlsProps) {
	const handleFrameChange = (event: ChangeEvent<HTMLInputElement>) => {
		const { value } = event.currentTarget;
		if (value === "square" || value === "rounded" || value === "circle") {
			onFrameChange(value);
		}
	};
	return (
		<div className="grid min-w-0 gap-5">
			{showFrame ? (
				<fieldset className="grid min-w-0 gap-2">
					<legend className="mb-2 font-medium text-muted-foreground text-sm">
						Frame
					</legend>
					<div className="flex flex-wrap gap-2">
						{(["square", "rounded", "circle"] as const).map((frame) => {
							const Icon = {
								circle: Circle,
								rounded: SquareRoundCorner,
								square: Square,
							}[frame];
							return (
								<label className="cursor-pointer" key={frame}>
									<input
										checked={selectedFrame === frame}
										className="peer sr-only"
										name={`${idPrefix}-frame`}
										onChange={handleFrameChange}
										type="radio"
										value={frame}
									/>
									<span className="inline-flex h-10 items-center gap-2 rounded-full bg-card px-2 font-medium text-sm capitalize transition-colors hover:bg-secondary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-2 motion-reduce:transition-none sm:px-4 min-[370px]:px-3">
										<Icon aria-hidden="true" className="size-4" /> {frame}
									</span>
								</label>
							);
						})}
					</div>
				</fieldset>
			) : null}
			{paletteControls ?? (
				<AvatarPalettePicker
					idPrefix={idPrefix}
					onPaletteChange={onPaletteChange}
					palette={palette}
				/>
			)}
		</div>
	);
}

interface GeneratedControlsProps {
	readonly idPrefix: string;
	readonly name: string | number;
	readonly onNameChange: (name: string) => void;
}

function GeneratedControls({
	name,
	idPrefix,
	onNameChange,
}: GeneratedControlsProps) {
	const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
		onNameChange(event.currentTarget.value);
	};

	return (
		<div className="grid gap-2">
			<label
				className="font-medium text-muted-foreground text-sm"
				htmlFor={`${idPrefix}-name`}
			>
				Name or email
			</label>
			<Input
				autoComplete="off"
				className="h-12 border-border bg-card px-4 text-base"
				id={`${idPrefix}-name`}
				name="avatar-seed"
				onChange={handleNameChange}
				placeholder="Type a name"
				spellCheck={false}
				type="text"
				value={name}
			/>
		</div>
	);
}

type Feature = "shape" | "eyes" | "mouth" | "brows";

const features = [
	{ key: "shape", label: "Shape", options: AVATAR_CHOICES.shape },
	{ key: "eyes", label: "Eyes", options: AVATAR_CHOICES.eyes },
	{ key: "mouth", label: "Mouth", options: AVATAR_CHOICES.mouth },
	{ key: "brows", label: "Brows", options: AVATAR_CHOICES.brows },
] as const;

function VisualChoiceGroup({
	feature,
	name,
	choices,
	frame,
	palette,
	onSelect,
}: {
	readonly feature: (typeof features)[number];
	readonly name: string;
	readonly choices: CustomAvatarChoices;
	readonly frame: AvatarFrame;
	readonly palette: AvatarPalette;
	readonly onSelect: (key: Feature, option: string) => void;
}) {
	// Each sample changes only the feature being edited.
	const samples = useMemo(
		() =>
			feature.options.map((option) => (
				<Avatar
					alt=""
					frame={frame}
					key={option}
					name={name}
					options={{ ...choices, [feature.key]: option }}
					palette={palette}
					size={56}
					variant="blobz"
				/>
			)),
		[choices, feature, frame, name, palette]
	);

	return (
		<AvatarBuilderVisualChoices
			label={feature.label}
			onSelect={(option) => onSelect(feature.key, option)}
			optionLabel={
				feature.key === "shape" ? "blob shape" : feature.label.toLowerCase()
			}
			options={feature.options}
			samples={samples}
			value={choices[feature.key]}
		/>
	);
}

/** The same visual choice tile is used for every avatar variant. */
export function AvatarBuilderVisualChoices<Value extends string | number>({
	label,
	optionLabel = label.toLowerCase(),
	options,
	samples,
	showLabel = false,
	value,
	onSelect,
}: {
	readonly label: string;
	readonly optionLabel?: string;
	readonly options: readonly Value[];
	readonly samples: readonly ReactNode[];
	readonly showLabel?: boolean;
	readonly value: Value | undefined;
	readonly onSelect: (option: Value) => void;
}) {
	return (
		<fieldset className="grid grid-cols-4 gap-2 sm:grid-cols-7">
			<legend
				className={
					showLabel
						? "mb-2 font-medium text-muted-foreground text-sm"
						: "sr-only"
				}
			>
				{label}
			</legend>
			{options.map((option, index) => (
				<button
					aria-label={`Use ${optionLabel}: ${option}`}
					aria-pressed={value === option}
					className="blobz-builder__choice group relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-card px-1 py-2 text-muted-foreground text-xs capitalize transition-colors hover:bg-secondary hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-foreground aria-pressed:ring-1 aria-pressed:ring-ring motion-reduce:transition-none"
					key={option}
					onClick={() => onSelect(option)}
					type="button"
				>
					{samples[index]}
					<span className="leading-4">{option}</span>
					<Check
						aria-hidden="true"
						className="absolute top-1.5 right-1.5 hidden size-3.5 text-link group-aria-pressed:block"
					/>
				</button>
			))}
		</fieldset>
	);
}

interface RangeControlProps {
	readonly id: string;
	readonly label: string;
	readonly maximum: number;
	readonly minimum: number;
	readonly onValueChange: (value: number) => void;
	readonly step?: number;
	readonly suffix?: string;
	readonly value: number;
}

export function RangeControl({
	id,
	label,
	maximum,
	minimum,
	onValueChange,
	step = 1,
	suffix = "",
	value,
}: RangeControlProps) {
	const handleValueChange = (nextValue: number | readonly number[]) => {
		onValueChange(
			typeof nextValue === "number" ? nextValue : (nextValue[0] ?? value)
		);
	};

	return (
		<Field className="blobz-builder__range">
			<div className="flex items-baseline justify-between gap-2 text-sm">
				<FieldTitle id={`${id}-label`}>{label}</FieldTitle>
				<output className="text-muted-foreground tabular-nums">{`${step < 1 ? value.toFixed(2) : value}${suffix}`}</output>
			</div>
			<Slider
				aria-labelledby={`${id}-label`}
				className="py-1 [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-secondary"
				max={maximum}
				min={minimum}
				onValueChange={handleValueChange}
				step={step}
				value={[value]}
			/>
		</Field>
	);
}

interface CustomControlsProps {
	readonly definition: ManualBuilderValue;
	readonly idPrefix: string;
	readonly onDefinitionChange: (definition: ManualBuilderValue) => void;
}

export function useAvatarBuilderSamplePalette(
	palette: AvatarPalette
): AvatarPalette {
	const [background, body] = palette;
	const [samplePalette, setSamplePalette] = useState(palette);
	// Keep the live avatar responsive while the picker emits successive colors.
	useEffect(() => {
		if (background === samplePalette[0] && body === samplePalette[1]) {
			return;
		}
		const timer = window.setTimeout(() => {
			startTransition(() => setSamplePalette([background, body]));
		}, PALETTE_SETTLE_MS);
		return () => window.clearTimeout(timer);
	}, [background, body, samplePalette]);
	return samplePalette;
}

interface BuilderFeature {
	readonly content: ReactNode;
	readonly key: string;
	readonly label: string;
}

export function AvatarBuilderFeatureTabs({
	features: featureTabs,
	details,
}: {
	readonly features: readonly BuilderFeature[];
	readonly details: ReactNode;
}) {
	return (
		<Tabs
			className="min-w-0 gap-4"
			defaultValue={featureTabs[0]?.key ?? "details"}
		>
			<TabsList
				aria-label="Avatar features"
				className={`${segmented.list} min-h-11 w-full bg-card`}
				style={{ "--tab-count": featureTabs.length + 1 } as CSSProperties}
			>
				{featureTabs.map(({ key, label }) => (
					<TabsTrigger className="text-xs sm:text-sm" key={key} value={key}>
						{label}
					</TabsTrigger>
				))}
				<TabsTrigger className="text-xs sm:text-sm" value="details">
					Details
				</TabsTrigger>
			</TabsList>
			{featureTabs.map(({ key, content }) => (
				<TabsContent key={key} value={key}>
					{content}
				</TabsContent>
			))}
			<TabsContent value="details">
				<FieldSet className="min-w-0">
					<FieldLegend className="sr-only" variant="label">
						Avatar details
					</FieldLegend>
					<FieldGroup className="grid grid-cols-2 gap-x-5 gap-y-4 [&_[data-slot=field]]:gap-2">
						{details}
					</FieldGroup>
				</FieldSet>
			</TabsContent>
		</Tabs>
	);
}

function CustomControls({
	definition,
	idPrefix,
	onDefinitionChange,
}: CustomControlsProps) {
	const currentChoices = definition.options;
	const samplePalette = useAvatarBuilderSamplePalette(definition.palette);
	const updateChoices = (nextChoices: CustomAvatarChoices) => {
		onDefinitionChange({ ...definition, options: nextChoices });
	};
	const handleSelect = (key: Feature, option: string) => {
		updateChoices({ ...currentChoices, [key]: option });
	};
	const handleLookChange = (look: string | null) => {
		if (look === null) {
			return;
		}
		updateChoices({
			...currentChoices,
			look: readChoice(AVATAR_CHOICES.look, look),
		});
	};
	const handleEyeSpacingChange = (spacing: string | null) => {
		if (spacing === null) {
			return;
		}
		updateChoices({
			...currentChoices,
			eyeSpacing: readChoice(AVATAR_CHOICES.gap, spacing),
		});
	};
	const handleMirroredChange = (mirrored: boolean) => {
		updateChoices({
			...currentChoices,
			mirrored,
		});
	};
	const handleFaceAngleChange = (faceAngle: number) => {
		updateChoices({ ...currentChoices, faceAngle });
	};
	const handleBodyTiltChange = (bodyTilt: number) => {
		updateChoices({ ...currentChoices, bodyTilt });
	};
	const handleFaceXChange = (x: number) => {
		updateChoices({
			...currentChoices,
			facePosition: { ...currentChoices.facePosition, x },
		});
	};
	const handleFaceYChange = (y: number) => {
		updateChoices({
			...currentChoices,
			facePosition: { ...currentChoices.facePosition, y },
		});
	};

	return (
		<AvatarBuilderFeatureTabs
			details={
				<>
					<Field>
						<FieldLabel htmlFor={`${idPrefix}-look`}>Looking</FieldLabel>
						<Select
							items={LOOK_ITEMS}
							onValueChange={handleLookChange}
							value={currentChoices.look}
						>
							<SelectTrigger className="w-full" id={`${idPrefix}-look`}>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{AVATAR_CHOICES.look.map((look) => (
										<SelectItem key={look} value={look}>
											{look}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</Field>

					<Field>
						<FieldLabel htmlFor={`${idPrefix}-eye-spacing`}>
							Eye spacing
						</FieldLabel>
						<Select
							items={EYE_SPACING_ITEMS}
							onValueChange={handleEyeSpacingChange}
							value={currentChoices.eyeSpacing}
						>
							<SelectTrigger className="w-full" id={`${idPrefix}-eye-spacing`}>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{AVATAR_CHOICES.gap.map((spacing) => (
										<SelectItem key={spacing} value={spacing}>
											{spacing}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</Field>

					<Field className="col-span-full" orientation="horizontal">
						<Checkbox
							checked={currentChoices.mirrored}
							id={`${idPrefix}-mirrored`}
							onCheckedChange={handleMirroredChange}
						/>
						<FieldLabel htmlFor={`${idPrefix}-mirrored`}>
							Mirror body and face
						</FieldLabel>
					</Field>

					<RangeControl
						id={`${idPrefix}-face-angle`}
						label="Face angle"
						maximum={12}
						minimum={-12}
						onValueChange={handleFaceAngleChange}
						suffix="Ã‚Â°"
						value={currentChoices.faceAngle}
					/>
					<RangeControl
						id={`${idPrefix}-body-tilt`}
						label="Body tilt"
						maximum={14}
						minimum={-14}
						onValueChange={handleBodyTiltChange}
						step={2}
						suffix="Ã‚Â°"
						value={currentChoices.bodyTilt}
					/>
					<RangeControl
						id={`${idPrefix}-face-x`}
						label="Horizontal position"
						maximum={2}
						minimum={-2}
						onValueChange={handleFaceXChange}
						value={currentChoices.facePosition.x}
					/>
					<RangeControl
						id={`${idPrefix}-face-y`}
						label="Vertical position"
						maximum={1}
						minimum={-1}
						onValueChange={handleFaceYChange}
						value={currentChoices.facePosition.y}
					/>
				</>
			}
			features={features.map((feature) => ({
				content: (
					<VisualChoiceGroup
						choices={currentChoices}
						feature={feature}
						frame={definition.frame}
						name={definition.name}
						onSelect={handleSelect}
						palette={samplePalette}
					/>
				),
				key: feature.key,
				label: feature.label,
			}))}
		/>
	);
}

interface AvatarBuilderShellProps extends ComponentPropsWithoutRef<"div"> {
	readonly customControls?: ReactNode;
	readonly frame: AvatarFrame;
	readonly mode: BuilderMode;
	readonly name?: string | number;
	readonly onFrameChange: (frame: AvatarFrame) => void;
	readonly onModeChange: (mode: BuilderMode) => void;
	readonly onNameChange: (name: string) => void;
	readonly onPaletteChange: (palette: AvatarPalette) => void;
	readonly onRandomize: () => void;
	readonly onReset: () => void;
	readonly palette: AvatarPalette;
	readonly paletteControls?: ReactNode;
	readonly preview: ReactNode;
	readonly showFrame?: boolean;
}

export function AvatarBuilderShell({
	children,
	className,
	customControls,
	frame,
	mode,
	name,
	onFrameChange,
	onModeChange,
	onNameChange,
	onPaletteChange,
	onRandomize,
	onReset,
	palette,
	preview,
	paletteControls,
	showFrame,
	...rootProps
}: AvatarBuilderShellProps) {
	const idPrefix = useId().replaceAll(":", "");
	return (
		<div
			{...rootProps}
			className={joinClassNames("blobz-builder", className)}
			data-mode={mode}
		>
			<div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
				<div className="blobz-builder__preview-rail sticky top-(--site-header-height) z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-background py-2 sm:grid-cols-[12rem_1fr] sm:gap-6 lg:top-24 lg:grid-cols-1 lg:gap-5 lg:py-0">
					<AvatarBuilderPreview palette={palette}>
						{preview}
					</AvatarBuilderPreview>
					{children ? (
						<div className="blobz-builder__preview-actions flex flex-col justify-center gap-2 sm:flex-row">
							{children}
						</div>
					) : null}
				</div>
				<div className="grid min-w-0 gap-6 lg:pt-2 max-sm:[&_:is(button,input,[role=slider])]:scroll-mt-60 max-lg:[&_:is(button,input,[role=slider])]:scroll-mt-68">
					<div className="grid min-w-0 gap-5">
						<div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
							<ModeSwitch mode={mode} onModeChange={onModeChange} />
							{mode === "custom" ? (
								<div className="flex items-center gap-2">
									<Button onClick={onRandomize} variant="secondary">
										<ShuffleIcon aria-hidden="true" /> Randomize
									</Button>
									<Button
										aria-label="Reset face"
										onClick={onReset}
										size="icon"
										title="Reset face"
										variant="secondary"
									>
										<RotateCcwIcon aria-hidden="true" />
									</Button>
								</div>
							) : null}
						</div>
						{mode === "generated" ? (
							<GeneratedControls
								idPrefix={idPrefix}
								name={name ?? ""}
								onNameChange={onNameChange}
							/>
						) : null}
						<AppearanceControls
							frame={frame}
							idPrefix={idPrefix}
							onFrameChange={onFrameChange}
							onPaletteChange={onPaletteChange}
							palette={palette}
							paletteControls={paletteControls}
							showFrame={showFrame}
						/>
					</div>
					{mode === "custom" ? customControls : null}
				</div>
			</div>
		</div>
	);
}

export interface AvatarBuilderProps
	extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue"> {
	/** Initial definition when the builder manages its own state. */
	readonly defaultValue?: AvatarBuilderValue;
	/** Called after every generated or custom edit. */
	readonly onValueChange?: (value: AvatarBuilderValue) => void;
	/** Controlled active avatar definition. */
	readonly value?: AvatarBuilderValue;
}

export function AvatarBuilder({
	children,
	className,
	defaultValue = DEFAULT_BUILDER_VALUE,
	onValueChange,
	value,
	...rootProps
}: AvatarBuilderProps) {
	const idPrefix = useId().replaceAll(":", "");
	const initialValue = value ?? defaultValue;
	const [uncontrolledValue, setUncontrolledValue] =
		useState<AvatarBuilderValue>(() => initialValue);
	const [generatedDraft, setGeneratedDraft] = useState<GeneratedBuilderValue>(
		() =>
			initialValue.options === undefined
				? initialValue
				: { ...initialValue, options: undefined }
	);
	const [customDraft, setCustomDraft] = useState<ManualBuilderValue | null>(
		() => (initialValue.options === undefined ? null : initialValue)
	);
	const currentValue = value ?? uncontrolledValue;

	const commit = (nextValue: AvatarBuilderValue) => {
		if (value === undefined) {
			setUncontrolledValue(nextValue);
		}
		if (nextValue.options === undefined) {
			setGeneratedDraft(nextValue);
		} else {
			setCustomDraft(nextValue);
		}
		onValueChange?.(nextValue);
	};

	const changeMode = (mode: BuilderMode) => {
		if (
			mode === (currentValue.options === undefined ? "generated" : "custom")
		) {
			return;
		}
		if (currentValue.options === undefined) {
			setGeneratedDraft(currentValue);
			const nextCustom =
				customDraft ?? createCustomDefinitionFromGenerated(currentValue);
			commit({
				...nextCustom,
				frame: currentValue.frame,
				palette: currentValue.palette,
			});
			return;
		}

		setCustomDraft(currentValue);
		commit({
			...generatedDraft,
			frame: currentValue.frame,
			palette: currentValue.palette,
		});
	};

	return (
		<AvatarBuilderShell
			{...rootProps}
			className={className}
			customControls={
				currentValue.options === undefined ? null : (
					<CustomControls
						definition={currentValue}
						idPrefix={idPrefix}
						onDefinitionChange={commit}
					/>
				)
			}
			frame={currentValue.frame}
			mode={currentValue.options === undefined ? "generated" : "custom"}
			name={currentValue.options === undefined ? currentValue.name : undefined}
			onFrameChange={(frame) => commit({ ...currentValue, frame })}
			onModeChange={changeMode}
			onNameChange={(name) => {
				if (currentValue.options === undefined) {
					commit({ ...currentValue, name });
				}
			}}
			onPaletteChange={(palette) => commit({ ...currentValue, palette })}
			onRandomize={() => {
				if (currentValue.options !== undefined) {
					commit({ ...currentValue, options: createRandomChoices() });
				}
			}}
			onReset={() => {
				if (currentValue.options !== undefined) {
					commit({ ...currentValue, options: DEFAULT_CUSTOM_AVATAR_CHOICES });
				}
			}}
			palette={currentValue.palette}
			preview={<Avatar {...currentValue} size="100%" />}
		>
			{children}
		</AvatarBuilderShell>
	);
}
