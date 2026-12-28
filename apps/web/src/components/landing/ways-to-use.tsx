import type { AvatarVariant } from "@blobz/avatar-core";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@blobz/ui/components/tabs";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { ArrowUpRight, Code2, Component, Globe2 } from "lucide-react";
import Link from "next/link";
import { ComponentInstallation } from "@/components/docs/component-installation";
import { SiteVariantContent } from "@/components/site-variant";
import segmented from "../segmented-tabs.module.css";

const reactExample = (
	variant: AvatarVariant
) => `import { Avatar } from "@blobz/react";

<Avatar
  name={user.id}
  variant="${variant}"
  palette={["#eef9ff", "#38bdf8"]}
  size={48}
/>`;

const shadcnExample = (variant: AvatarVariant) => `import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

<Avatar>
  <AvatarFallback name={user.id} variant="${variant}" />
</Avatar>`;

const apiExample = (variant: AvatarVariant) => `<img
  src="https://blobz.lirena.in/api/v1/avatars?name=user_123&amp;variant=${variant}&amp;size=48"
  width="48"
  height="48"
  alt="User avatar"
/>`;

function CodeSnippet({
	code,
	label,
	lang,
}: {
	readonly code: string;
	readonly label: string;
	readonly lang: "tsx" | "html";
}) {
	return (
		<ServerCodeBlock
			code={code}
			codeblock={{ className: "rounded-2xl border-0 bg-code!", title: label }}
			lang={lang}
			theme="github-dark"
		/>
	);
}

export function WaysToUse() {
	return (
		<section
			aria-labelledby="install-title"
			className="site-container grid scroll-mt-24 gap-8 border-y py-14 md:grid-cols-[0.85fr_1.15fr] md:gap-12 md:py-20"
			id="integration-options"
		>
			<div className="max-w-sm md:pt-3">
				<h2 className="section-title" id="install-title">
					Add Blobz to your app.
				</h2>
				<p className="mt-4 text-muted-foreground text-sm leading-6">
					A React component, source you own with shadcn, or an image URL for any
					stack. Pick what fits your project.
				</p>
				<p className="mt-5 text-foreground text-sm leading-6">
					React and shadcn are free and open source.
					<br />
					No account or API key needed.
				</p>
			</div>

			<Tabs
				className="min-w-0 gap-5 rounded-3xl bg-card p-4 sm:p-6"
				defaultValue="react"
			>
				<TabsList
					aria-label="Integration method"
					className={`${segmented.list} min-h-11 w-full bg-code [--tab-count:3]`}
				>
					<TabsTrigger className="text-xs sm:text-sm" value="react">
						<Code2
							aria-hidden="true"
							className="max-[380px]:hidden"
							data-icon="inline-start"
						/>
						React
					</TabsTrigger>
					<TabsTrigger className="text-xs sm:text-sm" value="shadcn">
						<Component
							aria-hidden="true"
							className="max-[380px]:hidden"
							data-icon="inline-start"
						/>
						shadcn
					</TabsTrigger>
					<TabsTrigger className="text-xs sm:text-sm" value="api">
						<Globe2
							aria-hidden="true"
							className="max-[380px]:hidden"
							data-icon="inline-start"
						/>
						Hosted API
					</TabsTrigger>
				</TabsList>

				<TabsContent
					className="flex min-w-0 flex-col gap-4 data-[hidden]:hidden"
					value="react"
				>
					<ComponentInstallation />
					<SiteVariantContent
						blobz={
							<CodeSnippet
								code={reactExample("blobz")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						concentrix={
							<CodeSnippet
								code={reactExample("concentrix")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						orbes={
							<CodeSnippet
								code={reactExample("orbes")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						yarnz={
							<CodeSnippet
								code={reactExample("yarnz")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
					/>
					<div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground text-xs leading-5">
						<p>Renders locally Â· No global stylesheet</p>
						<Link
							className="inline-flex min-h-10 items-center gap-1 font-medium text-link hover:underline [&_svg]:size-4"
							href="/docs/react/installation"
						>
							React docs <ArrowUpRight aria-hidden="true" />
						</Link>
					</div>
				</TabsContent>

				<TabsContent
					className="flex min-w-0 flex-col gap-4 data-[hidden]:hidden"
					value="shadcn"
				>
					<ComponentInstallation name="avatar" />
					<SiteVariantContent
						blobz={
							<CodeSnippet
								code={shadcnExample("blobz")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						concentrix={
							<CodeSnippet
								code={shadcnExample("concentrix")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						orbes={
							<CodeSnippet
								code={shadcnExample("orbes")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
						yarnz={
							<CodeSnippet
								code={shadcnExample("yarnz")}
								label="your-component.tsx"
								lang="tsx"
							/>
						}
					/>
					<div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground text-xs leading-5">
						<p>
							Run in an existing shadcn project. Review the diff if replacing an
							Avatar.
						</p>
						<Link
							className="inline-flex min-h-10 items-center gap-1 font-medium text-link hover:underline [&_svg]:size-4"
							href="/docs/components"
						>
							Components &amp; blocks <ArrowUpRight aria-hidden="true" />
						</Link>
					</div>
				</TabsContent>

				<TabsContent
					className="flex min-w-0 flex-col gap-4 data-[hidden]:hidden"
					value="api"
				>
					<div className="text-muted-foreground text-sm leading-6">
						<p className="mb-2 font-medium text-foreground">
							Free hosted API Â· Any stack
						</p>
						<p>
							Use the image URL directly. No account, API key or site approval
							needed.
						</p>
					</div>
					<SiteVariantContent
						blobz={
							<CodeSnippet
								code={apiExample("blobz")}
								label="your-page.html"
								lang="html"
							/>
						}
						concentrix={
							<CodeSnippet
								code={apiExample("concentrix")}
								label="your-page.html"
								lang="html"
							/>
						}
						orbes={
							<CodeSnippet
								code={apiExample("orbes")}
								label="your-page.html"
								lang="html"
							/>
						}
						yarnz={
							<CodeSnippet
								code={apiExample("yarnz")}
								label="your-page.html"
								lang="html"
							/>
						}
					/>
					<div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground text-xs leading-5">
						<Link
							className="font-medium text-link hover:underline"
							href="/create"
						>
							Copy a URL in the playground
						</Link>
						<Link
							className="inline-flex min-h-10 items-center gap-1 font-medium text-link hover:underline [&_svg]:size-4"
							href="/docs/api/quickstart"
						>
							API quickstart <ArrowUpRight aria-hidden="true" />
						</Link>
					</div>
				</TabsContent>
			</Tabs>
		</section>
	);
}
