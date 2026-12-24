const PACKAGE_MANAGERS = [
	{ install: "npm i", name: "npm", runner: "npx" },
	{ install: "pnpm add", name: "pnpm", runner: "pnpm dlx" },
	{ install: "yarn add", name: "yarn", runner: "yarn dlx" },
	{ install: "bun add", name: "bun", runner: "bunx --bun" },
] as const;

export function getInstallCommands(
	name?: string,
	dependencies: readonly string[] = []
): { code: string; manager: string }[] {
	const packages = name
		? [`@blobz/${name}`, ...dependencies].join(" ")
		: "@blobz/react";

	return PACKAGE_MANAGERS.map(({ name: manager, install, runner }) => ({
		code: name
			? `${runner} shadcn@latest add ${packages}`
			: `${install} ${packages}`,
		manager,
	}));
}
