"use client";

import { Button } from "@blobz/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogTitle,
	DialogTrigger,
} from "@blobz/ui/components/dialog";
import { Tab, Tabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
import { Code2 } from "lucide-react";
import dynamic from "next/dynamic";
import segmented from "@/components/segmented-tabs.module.css";
import {
	type CreatorDefinition,
	createComponentCode,
	renderDefinition,
} from "@/lib/avatar-export";

const CodeBlock = dynamic(
	() =>
		import("fumadocs-ui/components/dynamic-codeblock").then(
			(mod) => mod.DynamicCodeBlock
		),
	{
		loading: () => (
			<p className="p-4 text-muted-foreground text-sm" role="status">
				Loading code…
			</p>
		),
	}
);

const codeblock = {
	className: "m-0 rounded-xl border-0 bg-code!",
	viewportProps: {
		className:
			"max-h-[min(55dvh,28rem)] [&_pre]:w-full [&_pre]:whitespace-pre-wrap [&_pre]:wrap-anywhere",
	},
};

function AvatarSource({
	definition,
}: {
	readonly definition: CreatorDefinition;
}) {
	const avatar = renderDefinition(definition);
	return (
		<Tabs
			className="m-0 min-w-0 rounded-2xl border-0 bg-code-panel p-2"
			defaultValue="react"
		>
			<TabsList
				aria-label="Code format"
				className={`${segmented.list} mb-2 h-10 w-full bg-code [--tab-count:4]`}
			>
				<TabsTrigger value="react">React</TabsTrigger>
				<TabsTrigger value="shadcn">shadcn</TabsTrigger>
				<TabsTrigger value="json">JSON</TabsTrigger>
				<TabsTrigger value="svg">SVG</TabsTrigger>
			</TabsList>
			<Tab className="bg-code p-0 [&>figure:only-child]:m-0" value="react">
				<CodeBlock
					code={createComponentCode(definition, "react")}
					codeblock={{ ...codeblock, title: "avatar.tsx" }}
					lang="tsx"
					options={{ theme: "github-dark" }}
				/>
			</Tab>
			<Tab className="bg-code p-0 [&>figure:only-child]:m-0" value="shadcn">
				<CodeBlock
					code={createComponentCode(definition, "shadcn")}
					codeblock={{ ...codeblock, title: "avatar.tsx" }}
					lang="tsx"
					options={{ theme: "github-dark" }}
				/>
			</Tab>
			<Tab className="bg-code p-0 [&>figure:only-child]:m-0" value="json">
				<CodeBlock
					code={JSON.stringify(definition, null, 2)}
					codeblock={{ ...codeblock, title: "avatar.json" }}
					lang="json"
					options={{ theme: "github-dark" }}
				/>
			</Tab>
			<Tab className="bg-code p-0 [&>figure:only-child]:m-0" value="svg">
				<CodeBlock
					code={avatar.svg}
					codeblock={{ ...codeblock, title: "avatar.svg" }}
					lang="xml"
					options={{ theme: "github-dark" }}
				/>
			</Tab>
		</Tabs>
	);
}

export function AvatarCode({
	definition,
}: {
	readonly definition: CreatorDefinition;
}) {
	return (
		<Dialog>
			<DialogTrigger render={<Button className="h-10" variant="secondary" />}>
				<Code2 aria-hidden="true" /> Code
			</DialogTrigger>
			<DialogContent className="max-h-[90dvh] gap-4 overflow-y-auto rounded-3xl p-4 motion-reduce:animate-none sm:max-w-2xl sm:p-6">
				<DialogTitle className="pr-9 font-semibold text-lg tracking-tight">
					Avatar code
				</DialogTitle>
				<AvatarSource definition={definition} />
			</DialogContent>
		</Dialog>
	);
}
