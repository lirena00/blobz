import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
	MarkdownCopyButton,
	ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { OpenAPIPage } from "@/components/api-page";

import { getMDXComponents } from "@/components/mdx";
import { SponsorCard } from "@/components/sponsor-card";
import {
	getPageImageUrl,
	getPageMarkdownUrl,
	getPageSourceUrl,
} from "@/lib/docs-shared";
import { openapi } from "@/lib/openapi";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

interface DocumentationPageProps {
	readonly params: Promise<{ slug?: string[] }>;
}

export const generateStaticParams = () => source.generateParams();

export async function generateMetadata({
	params,
}: DocumentationPageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = source.getPage(slug);
	if (!page) {
		return {};
	}
	const image = getPageImageUrl(page);
	return {
		alternates: {
			canonical: page.url,
		},
		description: page.data.description,
		openGraph: {
			description: page.data.description,
			images: [
				{
					alt: `${page.data.title}: Blobz documentation`,
					height: 630,
					url: image.url,
					width: 1200,
				},
			],
			modifiedTime: page.data.lastUpdated,
			siteName: "Blobz",
			title: page.data.title,
			type: "article",
			url: page.url,
		},
		title: page.data.title,
		twitter: {
			card: "summary_large_image",
			description: page.data.description,
			images: [image.url],
			title: page.data.title,
		},
	};
}

export default async function DocumentationPage({
	params,
}: DocumentationPageProps) {
	const { slug } = await params;
	const page = source.getPage(slug);
	if (!page) {
		notFound();
	}

	const isGallery = page.url === "/docs/components";
	const sponsor = page.data.toc.length > 0 ? <SponsorCard /> : undefined;
	const Content = page.data.body;
	const markdownUrl = getPageMarkdownUrl(page).url;
	const components = getMDXComponents({
		// The generated MDX override must close over this page's preloaded API data.
		// biome-ignore lint/correctness/noNestedComponentDefinitions: Fumadocs' OpenAPI adapter requires a page-scoped component override.
		OpenAPIPage: async (props: ComponentProps<typeof OpenAPIPage>) => (
			<OpenAPIPage {...(await openapi.preloadOpenAPIPage(page))} {...props} />
		),
	});

	return (
		<DocsPage
			className={isGallery ? "gap-5 xl:pt-6" : "gap-3 xl:pt-10"}
			footer={{ enabled: !isGallery }}
			full={page.data.full}
			tableOfContent={{ container: { className: "pt-10" }, footer: sponsor }}
			tableOfContentPopover={{
				enabled: !isGallery && !!sponsor,
				footer: sponsor,
			}}
			toc={page.data.toc}
		>
			<div
				className={
					isGallery
						? "flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
						: "contents"
				}
			>
				<div className={isGallery ? "min-w-0" : "contents"}>
					<DocsTitle
						className={
							isGallery ? "section-title text-3xl sm:text-4xl" : "section-title"
						}
					>
						{page.data.title}
					</DocsTitle>
					<DocsDescription
						className={
							isGallery
								? "mt-1 mb-0 text-sm leading-6"
								: "mb-2 text-base leading-7"
						}
					>
						{page.data.description}
					</DocsDescription>
				</div>
				<div
					className={
						isGallery
							? "not-prose flex items-center gap-2"
							: "not-prose flex items-center gap-2 border-fd-border border-b pb-5"
					}
				>
					<MarkdownCopyButton markdownUrl={markdownUrl} />
					<ViewOptionsPopover
						githubUrl={getPageSourceUrl(page.path)}
						markdownUrl={markdownUrl}
						pageUrl={new URL(page.url, SITE_URL).toString()}
					/>
				</div>
			</div>
			<p className="text-muted-foreground text-xs">
				Last updated{" "}
				<time dateTime={page.data.lastUpdated}>
					{new Intl.DateTimeFormat("en-US", {
						day: "numeric",
						month: "long",
						timeZone: "UTC",
						year: "numeric",
					}).format(new Date(page.data.lastUpdated))}
				</time>
			</p>
			<DocsBody className="text-[0.9375rem]">
				<Content components={components} />
			</DocsBody>
		</DocsPage>
	);
}
