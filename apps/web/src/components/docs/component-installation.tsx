import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { Tab, Tabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
import { Terminal } from "lucide-react";

import { getInstallCommands } from "@/lib/install-commands";
import segmented from "../segmented-tabs.module.css";

interface ComponentInstallationProps {
	readonly agentPrompt?: string;
	readonly dependencies?: readonly string[];
	readonly name?: string;
}

export function ComponentInstallation({
	name,
	dependencies = [],
	agentPrompt,
}: ComponentInstallationProps) {
	const commands = getInstallCommands(name, dependencies);
	if (agentPrompt) {
		commands.push({ code: agentPrompt, manager: "Agent" });
	}

	return (
		<Tabs
			className="not-prose @container my-0 rounded-2xl border-0 bg-code-panel p-2 text-left"
			defaultValue="npm"
			groupId="component-package-manager"
			persist
		>
			<div className="mb-2 flex items-center justify-center @md:justify-between gap-2">
				<span className="@md:flex hidden items-center gap-2 pl-2 font-medium text-muted-foreground text-xs">
					<Terminal aria-hidden="true" className="size-4" />
					{name ? "shadcn CLI" : "Install Blobz"}
				</span>
				<TabsList
					aria-label="Install Blobz"
					className={`${segmented.list} h-9 w-full max-w-[18rem] bg-code ${agentPrompt ? "[--tab-count:5]" : "[--tab-count:4]"}`}
				>
					{commands.map(({ manager }) => (
						<TabsTrigger
							className="text-xs"
							key={manager}
							value={manager.toLowerCase()}
						>
							{manager}
						</TabsTrigger>
					))}
				</TabsList>
			</div>
			{commands.map(({ code, manager }) => (
				<Tab
					className="bg-code p-0 [&>figure:only-child]:m-0"
					key={manager}
					value={manager}
				>
					<ServerCodeBlock
						code={code}
						codeblock={{
							className: "rounded-xl border-0 bg-code!",
							viewportProps: {
								"aria-label": `${manager} ${manager === "Agent" ? "prompt" : "command"}`,
								className:
									manager === "Agent"
										? "py-4 pr-6 [&>pre]:w-full [&>pre]:whitespace-pre-wrap [&>pre]:wrap-anywhere"
										: "py-4",
							},
						}}
						lang={manager === "Agent" ? "text" : "bash"}
						theme="github-dark"
					/>
				</Tab>
			))}
		</Tabs>
	);
}
