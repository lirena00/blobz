"use client";

import type {
	AvatarFrame,
	AvatarPalette,
	ConcentrixOptions,
	OrbesOptions,
} from "@blobz/avatar-core";
import { Button } from "@blobz/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@blobz/ui/components/dropdown-menu";
import {
	ChevronDown,
	Copy,
	Download,
	FileCode2,
	FileImage,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { DEFAULT_HOME_NAME } from "@/components/landing/landing-name";
import { useSiteVariant, VariantSwitcher } from "@/components/site-variant";
import {
	type CreatorDefinition,
	createPngBlob,
	downloadBlob,
	renderDefinition,
} from "@/lib/avatar-export";
import {
	AvatarBuilder,
	type AvatarBuilderValue,
} from "@/registry/blobz/avatar-builder";
import { AvatarCode } from "./highlighted-code";
import type { NativePaletteState } from "./native-palette-picker";
import {
	createConcentrixDraft,
	createOrbesDraft,
	createYarnzDraft,
	nativeAppearanceOptions,
	useVariantDraft,
} from "./variant-draft";
import { VariantEditor } from "./variant-editor";

const FILE_NAME_SEPARATOR_PATTERN = /[^a-z0-9]+/g;
const LEADING_OR_TRAILING_DASH_PATTERN = /^-+|-+$/g;

const INITIAL_AVATAR = {
	frame: "rounded",
	name: DEFAULT_HOME_NAME,
	palette: ["#eef9ff", "#38bdf8"],
	variant: "blobz",
} as const satisfies AvatarBuilderValue;

const createFileName = (definition: CreatorDefinition): string => {
	const name = String(definition.name)
		.trim()
		.toLowerCase()
		.replace(FILE_NAME_SEPARATOR_PATTERN, "-")
		.replace(LEADING_OR_TRAILING_DASH_PATTERN, "");
	return `${name || "generated"}-${definition.variant}`;
};

export function BlobzCreator() {
	const { variant } = useSiteVariant();
	const [blobzDefinition, setBlobzDefinition] =
		useState<AvatarBuilderValue>(INITIAL_AVATAR);
	const [name, setName] = useState<string>(String(INITIAL_AVATAR.name));
	const [concentrixPalette, setConcentrixPalette] = useState<
		NativePaletteState<
			Exclude<NonNullable<ConcentrixOptions["palette"]>, "Custom">
		>
	>({ custom: INITIAL_AVATAR.palette, selection: "automatic" });
	const [orbesPalette, setOrbesPalette] = useState<
		NativePaletteState<Exclude<NonNullable<OrbesOptions["palette"]>, "Custom">>
	>({ custom: ["#0a0908", "#38bdf8"], selection: "automatic" });
	const appearance = useMemo(
		() => ({
			frame: blobzDefinition.frame,
			name,
			palette: blobzDefinition.palette,
		}),
		[blobzDefinition.frame, blobzDefinition.palette, name]
	);

	const concentrixAppearance = useMemo(
		() => ({
			frame: appearance.frame,
			name,
			palette:
				concentrixPalette.selection === "custom"
					? concentrixPalette.custom
					: undefined,
		}),
		[appearance.frame, name, concentrixPalette]
	);
	const orbesAppearance = useMemo(
		() => ({
			frame: "circle" as const,
			name,
			palette:
				orbesPalette.selection === "custom" ? orbesPalette.custom : undefined,
		}),
		[name, orbesPalette]
	);

	const concentrix = useVariantDraft(
		createConcentrixDraft,
		concentrixAppearance
	);
	const yarnz = useVariantDraft(createYarnzDraft, appearance);
	const orbes = useVariantDraft(createOrbesDraft, orbesAppearance);
	const definitions = {
		blobz: blobzDefinition,
		concentrix: {
			...nativeAppearanceOptions(
				concentrix.draft,
				concentrixPalette,
				concentrixAppearance
			),
			variant: "concentrix",
		},
		orbes: {
			...nativeAppearanceOptions(orbes.draft, orbesPalette, orbesAppearance),
			variant: "orbes",
		},
		yarnz: {
			...appearance,
			...(yarnz.draft.mode === "custom" ? yarnz.draft.manual : null),
			variant: "yarnz",
		},
	} as const satisfies Record<typeof variant, CreatorDefinition>;
	const definition = definitions[variant];
	const controls = { blobz: undefined, concentrix, orbes, yarnz }[variant];
	const replaceManualDraft = controls?.replaceDraft;
	const randomizeManualDraft = useCallback(
		() => replaceManualDraft?.(crypto.randomUUID()),
		[replaceManualDraft]
	);
	const resetManualDraft = useCallback(
		() => replaceManualDraft?.(name),
		[name, replaceManualDraft]
	);

	const handleBlobzChange = useCallback(
		(next: AvatarBuilderValue) => {
			if (next.options === undefined) {
				const nextName =
					blobzDefinition.options === undefined ? String(next.name) : name;
				setName(nextName);
				setBlobzDefinition({ ...next, name: nextName });
			} else {
				setBlobzDefinition(next);
			}
		},
		[blobzDefinition.options, name]
	);

	const handleNameChange = useCallback((nextName: string) => {
		setName(nextName);
		setBlobzDefinition((current) =>
			current.options === undefined ? { ...current, name: nextName } : current
		);
	}, []);

	const handleFrameChange = useCallback((frame: AvatarFrame) => {
		setBlobzDefinition((current) => ({ ...current, frame }));
	}, []);
	const handlePaletteChange = useCallback((palette: AvatarPalette) => {
		setBlobzDefinition((current) => ({ ...current, palette }));
	}, []);
	const [pending, setPending] = useState(false);

	const exportPng = useCallback(
		async (copy: boolean) => {
			setPending(true);
			try {
				const png = await createPngBlob(renderDefinition(definition).svg);
				if (copy) {
					await navigator.clipboard.write([
						new ClipboardItem({ "image/png": png }),
					]);
					toast.success("PNG copied.");
				} else {
					downloadBlob(png, `${createFileName(definition)}.png`);
					toast.success("PNG downloaded.");
				}
			} catch {
				toast.error(
					copy
						? "Could not copy the PNG. Try downloading it."
						: "Could not download the PNG. Try again."
				);
			} finally {
				setPending(false);
			}
		},
		[definition]
	);

	const copyPng = useCallback(() => exportPng(true), [exportPng]);
	const downloadPng = useCallback(() => exportPng(false), [exportPng]);

	const downloadSvg = useCallback(() => {
		const svg = new Blob([renderDefinition(definition).svg], {
			type: "image/svg+xml;charset=utf-8",
		});
		downloadBlob(svg, `${createFileName(definition)}.svg`);
		toast.success("SVG downloaded.");
	}, [definition]);

	const actions = (
		<>
			<Button className="h-10" disabled={pending} onClick={copyPng}>
				<Copy aria-hidden="true" /> Copy PNG
			</Button>
			<DropdownMenu>
				<DropdownMenuTrigger
					disabled={pending}
					render={<Button className="h-10" variant="secondary" />}
				>
					<Download aria-hidden="true" /> Download{" "}
					<ChevronDown aria-hidden="true" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="center" sideOffset={8}>
					<DropdownMenuItem onClick={downloadPng}>
						<FileImage aria-hidden="true" /> Download PNG
					</DropdownMenuItem>
					<DropdownMenuItem onClick={downloadSvg}>
						<FileCode2 aria-hidden="true" /> Download SVG
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<AvatarCode definition={definition} />
		</>
	);

	return (
		<main className="blobz-creator site-container min-h-svh pt-24 pb-10 lg:pt-[clamp(7rem,16vh,11rem)] lg:pb-16">
			<h1 className="sr-only">Avatar playground</h1>
			<div className="mb-5 flex justify-center lg:mb-8 lg:justify-start">
				<VariantSwitcher />
			</div>
			<div hidden={variant !== "blobz"}>
				<AvatarBuilder
					aria-label="Blobz avatar builder"
					onValueChange={handleBlobzChange}
					value={blobzDefinition}
				>
					{variant === "blobz" ? actions : null}
				</AvatarBuilder>
			</div>
			{definition.variant !== "blobz" && controls ? (
				<VariantEditor
					concentrixPalette={concentrixPalette}
					definition={definition}
					mode={controls.draft.mode}
					onConcentrixOptionsChange={concentrix.changeOptions}
					onConcentrixPaletteChange={setConcentrixPalette}
					onFrameChange={handleFrameChange}
					onModeChange={controls.changeMode}
					onNameChange={handleNameChange}
					onOrbesOptionsChange={orbes.changeOptions}
					onOrbesPaletteChange={setOrbesPalette}
					onPaletteChange={handlePaletteChange}
					onRandomize={randomizeManualDraft}
					onReset={resetManualDraft}
					onYarnzOptionsChange={yarnz.changeOptions}
					orbesPalette={orbesPalette}
				>
					{actions}
				</VariantEditor>
			) : null}
		</main>
	);
}
