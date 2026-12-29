"use client";

import type {
	AvatarFrame,
	AvatarPalette,
	ConcentrixOptions,
	OrbesOptions,
} from "@blobz/avatar-core";
import { createAvatar } from "@blobz/avatar-core";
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
	Share2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { DEFAULT_HOME_NAME } from "@/components/landing/landing-name";
import { useSiteVariant, VariantSwitcher } from "@/components/site-variant";
import type { parsePlaygroundQuery } from "@/lib/avatar-embed";
import { avatarSearchParams } from "@/lib/avatar-embed-url";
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
import "./blobz-creator.css";
import { AvatarCode } from "./highlighted-code";
import type { NativePaletteState } from "./native-palette-picker";
import {
	type CreationMode,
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

type InitialConfig = ReturnType<typeof parsePlaygroundQuery>;

function initialBlobz(initial: InitialConfig): AvatarBuilderValue {
	if (!initial) {
		return INITIAL_AVATAR;
	}
	const { avatar, mode, name } = initial;
	const appearance = {
		frame:
			avatar.variant === "orbes"
				? INITIAL_AVATAR.frame
				: (avatar.frame ?? INITIAL_AVATAR.frame),
		name,
		palette: avatar.palette ?? INITIAL_AVATAR.palette,
		variant: "blobz" as const,
	};
	if (avatar.variant !== "blobz" || mode !== "custom") {
		return appearance;
	}
	return {
		...appearance,
		options: createAvatar({ ...appearance, options: avatar.options }).options,
	};
}

function initialPalette<Preset extends string>(
	avatar:
		| {
				readonly palette?: AvatarPalette;
				readonly options?: {
					readonly palette?: Preset | "Custom";
					readonly background?: string;
				};
		  }
		| undefined,
	fallback: AvatarPalette
): NativePaletteState<Preset> {
	if (avatar?.palette) {
		return { custom: avatar.palette, selection: "custom" };
	}
	const preset = avatar?.options?.palette;
	return {
		background: avatar?.options?.background,
		custom: fallback,
		selection: preset && preset !== "Custom" ? preset : "automatic",
	};
}

function playgroundSearch(
	definition: CreatorDefinition,
	mode: CreationMode,
	name: string
) {
	const params = avatarSearchParams(definition);
	params.set("mode", mode);
	if (name !== definition.name) {
		params.set("seed", name);
	}
	return params.toString();
}

function updatePlaygroundUrl(search: string) {
	const url = new URL(window.location.href);
	url.search = search;
	if (url.href !== window.location.href) {
		window.history.replaceState(null, "", url);
	}
	return url.href;
}

export function BlobzCreator({
	initial = null,
}: {
	readonly initial?: InitialConfig;
}) {
	const { variant, setVariant } = useSiteVariant();
	const avatar = initial?.avatar;
	const initialVariant = avatar?.variant;
	useEffect(() => {
		if (initialVariant) {
			setVariant(initialVariant);
		}
	}, [initialVariant, setVariant]);
	const [blobzDefinition, setBlobzDefinition] = useState<AvatarBuilderValue>(
		() => initialBlobz(initial)
	);
	const [name, setName] = useState<string>(blobzDefinition.name);
	const [concentrixPalette, setConcentrixPalette] = useState<
		NativePaletteState<
			Exclude<NonNullable<ConcentrixOptions["palette"]>, "Custom">
		>
	>(() =>
		initialPalette(
			avatar?.variant === "concentrix" ? avatar : undefined,
			INITIAL_AVATAR.palette
		)
	);
	const [orbesPalette, setOrbesPalette] = useState<
		NativePaletteState<Exclude<NonNullable<OrbesOptions["palette"]>, "Custom">>
	>(() =>
		initialPalette(avatar?.variant === "orbes" ? avatar : undefined, [
			"#0a0908",
			"#38bdf8",
		])
	);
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

	const manual = initial?.mode === "custom" ? avatar : undefined;
	const concentrix = useVariantDraft(
		createConcentrixDraft,
		concentrixAppearance,
		manual?.variant === "concentrix" && manual.options
			? { name: manual.name, options: manual.options }
			: undefined
	);
	const yarnz = useVariantDraft(
		createYarnzDraft,
		appearance,
		manual?.variant === "yarnz" && manual.options
			? { name: manual.name, options: manual.options }
			: undefined
	);
	const orbes = useVariantDraft(
		createOrbesDraft,
		orbesAppearance,
		manual?.variant === "orbes" && manual.options
			? { name: manual.name, options: manual.options }
			: undefined
	);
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
	const mode =
		controls?.draft.mode ?? (blobzDefinition.options ? "custom" : "generated");
	const search = playgroundSearch(definition, mode, name);
	const previousSearch = useRef<string | undefined>(undefined);
	useEffect(() => {
		// Wait for the shared variant to load before tracking edits.
		if (
			previousSearch.current === undefined &&
			initialVariant &&
			variant !== initialVariant
		) {
			return;
		}
		if (
			previousSearch.current !== undefined &&
			previousSearch.current !== search
		) {
			updatePlaygroundUrl(search);
		}
		previousSearch.current = search;
	}, [initialVariant, search, variant]);

	const share = useCallback(async () => {
		const link = updatePlaygroundUrl(search);
		try {
			await navigator.clipboard.writeText(link);
			toast.success("Playground link copied.");
		} catch {
			toast.error("Copy the Playground link from the address bar.");
		}
	}, [search]);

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
			<Button
				className="h-10 transition-[transform,background-color] duration-150 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none"
				onClick={share}
				variant="secondary"
			>
				<Share2 aria-hidden="true" /> Share
			</Button>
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
