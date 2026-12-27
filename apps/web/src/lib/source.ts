import { llms, loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import {
	ArrowRightLeftIcon,
	BlocksIcon,
	CloudIcon,
	HistoryIcon,
	type LucideIcon,
	PackageIcon,
	PaletteIcon,
	ScaleIcon,
} from "lucide-react";
import { createElement, type ReactNode } from "react";
import { z } from "zod";
import { docsMarkdown } from "./docs-markdown";
import { SITE_URL } from "./site";

const docsSectionIcons = new Map<string, LucideIcon>([
	["components", BlocksIcon],
	["react", PackageIcon],
	["variants", PaletteIcon],
	["api", CloudIcon],
	["compare", ScaleIcon],
	["changelog", HistoryIcon],
	["migrate", ArrowRightLeftIcon],
]);

const resolveDocsIcon = (name: string | undefined): ReactNode => {
	const Icon = name ? docsSectionIcons.get(name) : undefined;

	if (!Icon) {
		return;
	}

	return createElement(Icon, { "aria-hidden": true });
};

const docs = defineDocs({
	dir: "content/docs",
	docs: {
		postprocess: {
			includeProcessedMarkdown: true,
		},
		schema: pageSchema.extend({ lastUpdated: z.iso.date() }),
	},
});

export const source = loader({
	baseUrl: "/docs",
	icon: resolveDocsIcon,
	source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
	renderPage: async (page) => {
		const content = await docsMarkdown(await page.data.getText("processed"));
		return `# ${page.data.title} (${new URL(page.url, SITE_URL)})\n\n${content}`;
	},
});
