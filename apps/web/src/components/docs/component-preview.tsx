import { cn } from "@blobz/ui/lib/utils";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { Code2Icon } from "lucide-react";
import type { ReactNode } from "react";
import {
	type ComponentPreviewName,
	EXAMPLE_FILENAMES,
	readExampleSource,
} from "@/lib/docs-examples";

interface ComponentPreviewProps {
	readonly children: ReactNode;
	readonly className?: string;
	readonly name: ComponentPreviewName;
}

export async function ComponentPreview({
	children,
	className,
	name,
}: ComponentPreviewProps) {
	const filename = EXAMPLE_FILENAMES[name];
	const code = await readExampleSource(filename);
	const highlightedCode = await ServerCodeBlock({
		code,
		codeblock: {
			allowCopy: true,
			className: "m-0 rounded-none border-0 bg-code!",
			title: filename,
			viewportProps: { className: "max-h-[32rem]" },
		},
		lang: "tsx",
		theme: "github-dark",
	});
	return (
		<section
			className={cn(
				"not-prose my-6 min-w-0 rounded-xl border border-border bg-background",
				className
			)}
			data-slot="component-preview"
		>
			<div className="flex min-h-64 min-w-0 items-center justify-center px-5 py-10 sm:px-8 sm:py-12">
				<div className="flex w-full min-w-0 items-center justify-center">
					{children}
				</div>
			</div>
			<details className="group min-w-0 border-border border-t">
				<summary className="flex cursor-pointer list-none items-center justify-end gap-2 rounded-b-xl px-4 py-3 font-medium text-muted-foreground text-xs outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
					<Code2Icon aria-hidden="true" className="size-3.5" />
					<span className="group-open:hidden">View code</span>
					<span className="hidden group-open:inline">Hide code</span>
				</summary>
				<div className="min-w-0 overflow-hidden rounded-b-xl border-border border-t">
					{highlightedCode}
				</div>
			</details>
		</section>
	);
}
