import { llms, loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import {
	ArrowRightLeftIcon,
	BlocksIcon,
	CloudIcon,
	type LucideIcon,
	PackageIcon,
	ScaleIcon,
} from "lucide-react";
import { createElement, type ReactNode } from "react";
import { docsMarkdown } from "./docs-markdown";
import { SITE_URL } from "./site";

const docsSectionIcons = new Map<string, LucideIcon>([
	["components", BlocksIcon],
	["react", PackageIcon],
	["api", CloudIcon],
	["compare", ScaleIcon],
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
