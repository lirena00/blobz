import { AGENT_SKILLS } from "@/lib/agent-skills";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

export const revalidate = false;

const sections = [
	{ prefix: "/docs", title: "Overview" },
	{ prefix: "/docs/guide", title: "Getting started" },
	{ prefix: "/docs/variants", title: "Avatar variants" },
	{ prefix: "/docs/core", title: "Avatar core" },
	{ prefix: "/docs/react", title: "React" },
	{ prefix: "/docs/components", title: "shadcn components and blocks" },
	{ prefix: "/docs/api", title: "Hosted API" },
	{ prefix: "/docs/compare", title: "Comparisons" },
	{ prefix: "/docs/migrate", title: "Migration guides" },
	{ prefix: "/docs/changelog", title: "Changelog" },
] as const;

export function GET() {
	const pages = source.getPages();
	const index = [
		"# Blobz",
		"",
		"> Blobz is an open-source identity toolkit. Render deterministic SVG avatars with a variant and semantic options. React, shadcn and the framework-free renderer work locally. The paid API serves browser images from approved origins.",
		"",
		"## Agent skills",
		"",
		...AGENT_SKILLS.map(
			({ label, path, description }) =>
				`- [${label}](${new URL(path, SITE_URL)}): ${description}`
		),
	];

	for (const { title, prefix } of sections) {
		index.push("", `## ${title}`, "");
		for (const page of pages) {
			if (
				page.url !== prefix &&
				(prefix === "/docs" || !page.url.startsWith(`${prefix}/`))
			) {
				continue;
			}
			const url = new URL(`${page.url}.md`, SITE_URL);
			const description = page.data.description ?? "";
			index.push(
				`- [${page.data.title}](${url})${description ? `: ${description}` : ""}`
			);
		}
	}

	index.push(
		"",
		"## Optional",
		"",
		`- [All documentation](${new URL("/llms-full.txt", SITE_URL)}): All guides and examples in one file.`,
		"- [Framework-free SVG engine](https://www.npmjs.com/package/@blobz/avatar-core): Generate SVG markup without React.",
		`- [Playground](${new URL("/create", SITE_URL)}): Generate, customize and export avatars.`,
		`- [shadcn registry](${new URL("/r/registry.json", SITE_URL)}): Installable items and dependencies.`,
		`- [Dashboard](${new URL("/dashboard", SITE_URL)}): Manage the hosted endpoint, origins and usage.`,
		""
	);

	return new Response(index.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
