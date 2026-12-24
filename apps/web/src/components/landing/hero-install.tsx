import Link from "next/link";

import { ComponentInstallation } from "@/components/docs/component-installation";
import { AGENT_SKILLS } from "@/lib/agent-skills";
import { SITE_URL } from "@/lib/site";

const AGENT_PROMPT = `Use ${new URL(AGENT_SKILLS[0].path, SITE_URL)} to integrate Blobz into my app.`;

export function HeroInstall() {
	return (
		<div className="mt-9 w-full max-w-[34rem] scroll-mt-24" id="install">
			<ComponentInstallation agentPrompt={AGENT_PROMPT} />
			<Link
				className="mt-3 inline-flex min-h-10 items-center text-muted-foreground text-xs underline decoration-border underline-offset-4 hover:text-foreground"
				href="#integration-options"
			>
				More ways to install
			</Link>
		</div>
	);
}
