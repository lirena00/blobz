import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";
import { Tab, Tabs, TabsList, TabsTrigger } from "fumadocs-ui/components/tabs";
import { Sparkles } from "lucide-react";

import styles from "@/app/personalized-hero.module.css";
import { SITE_URL } from "@/lib/site";

const AGENT_PROMPT = `Integrate Blobz into my app. Read ${new URL("/llms.txt", SITE_URL).href}, choose its React or shadcn setup, and use stable user IDs for avatar fallbacks. Preserve uploaded photos, match my brand colors, and verify the result.`;

const INSTALL_COMMANDS = [
	{ code: "npm i @blobz/react", name: "npm" },
	{ code: "pnpm add @blobz/react", name: "pnpm" },
	{ code: "yarn add @blobz/react", name: "yarn" },
	{ code: "bun add @blobz/react", name: "bun" },
] as const;

export async function HeroInstall() {
	const commands = await Promise.all(
		INSTALL_COMMANDS.map(async ({ code, name }) => ({
			content: await ServerCodeBlock({
				code,
				codeblock: {
					allowCopy: true,
					className: styles.installCode,
					viewportProps: { className: styles.codeViewport },
				},
				lang: "bash",
				themes: { dark: "github-dark", light: "github-light" },
			}),
			name,
		}))
	);

	return (
		<Tabs className={styles.install} defaultValue="agent" id="install">
			<TabsList aria-label="Install Blobz">
				<TabsTrigger value="agent">
					<Sparkles aria-hidden="true" />
					Agent
				</TabsTrigger>
				{commands.map(({ name }) => (
					<TabsTrigger key={name} value={name}>
						{name}
					</TabsTrigger>
				))}
			</TabsList>
			<Tab value="agent">
				<CodeBlock
					allowCopy
					className={styles.installCode}
					viewportProps={{
						className: `${styles.codeViewport} ${styles.promptViewport}`,
					}}
				>
					<Pre>
						<code>
							<span className="line">{AGENT_PROMPT}</span>
						</code>
					</Pre>
				</CodeBlock>
			</Tab>
			{commands.map(({ name, content }) => (
				<Tab key={name} value={name}>
					{content}
				</Tab>
			))}
		</Tabs>
	);
}
