import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { BookOpenIcon, BotIcon, FileTextIcon } from "lucide-react";
import { AGENT_SKILLS } from "./agent-skills";

export const docsLayoutOptions = (): BaseLayoutProps => ({
	links: [
		{
			icon: <BookOpenIcon aria-hidden="true" />,
			text: "Introduction",
			type: "main",
			url: "/docs",
		},
		{
			icon: <BotIcon aria-hidden="true" />,
			items: AGENT_SKILLS.map(({ label, path }) => ({
				external: true,
				text: label,
				url: path,
			})),
			text: "Agent skills",
			type: "menu",
		},
		{
			external: true,
			icon: <FileTextIcon aria-hidden="true" />,
			text: "llms.txt",
			type: "main",
			url: "/llms.txt",
		},
	],
	nav: {
		title: "Documentation",
		url: "/docs",
	},
	searchToggle: {
		full: { className: "h-10 rounded-full bg-fd-card px-3" },
	},
	themeSwitch: {
		enabled: false,
	},
});
