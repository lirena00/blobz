"use client";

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
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { DEFAULT_HOME_NAME } from "@/components/landing/landing-name";
import {
	createPngBlob,
	downloadBlob,
	renderDefinition,
} from "@/lib/avatar-export";
import {
	AvatarBuilder,
	type AvatarBuilderValue,
} from "@/registry/blobz/avatar-builder";
import { AvatarCode } from "./highlighted-code";

const FILE_NAME_SEPARATOR_PATTERN = /[^a-z0-9]+/g;
const LEADING_OR_TRAILING_DASH_PATTERN = /^-+|-+$/g;

const INITIAL_AVATAR = {
	frame: "rounded",
	name: DEFAULT_HOME_NAME,
	palette: ["#eef9ff", "#38bdf8"],
	type: "generated",
	version: 1,
} as const satisfies AvatarBuilderValue;

const createFileName = (definition: AvatarBuilderValue): string => {
	if (definition.type === "custom") {
		return "custom-blobz";
	}

	const name = String(definition.name)
		.trim()
		.toLowerCase()
		.replace(FILE_NAME_SEPARATOR_PATTERN, "-")
		.replace(LEADING_OR_TRAILING_DASH_PATTERN, "");
	return `${name || "generated"}-blobz`;
};

export function BlobzCreator() {
	const [definition, setDefinition] =
		useState<AvatarBuilderValue>(INITIAL_AVATAR);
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

	return (
		<main className="blobz-creator site-container min-h-svh pt-24 pb-10 lg:pt-[clamp(7rem,16vh,11rem)] lg:pb-16">
			<h1 className="sr-only">Avatar playground</h1>
			<AvatarBuilder
				aria-label="Blobz avatar builder"
				onValueChange={setDefinition}
				value={definition}
			>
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
			</AvatarBuilder>
		</main>
	);
}
