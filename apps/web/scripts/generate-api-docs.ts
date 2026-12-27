import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { generateFiles } from "fumadocs-openapi";
import { openapi } from "../src/lib/openapi";

const OUTPUT = "./content/docs/api/reference";
const DATE_LINE = /^lastUpdated: "(\d{4}-\d{2}-\d{2})"\r?\n/m;
const FRONTMATTER_START = /^---\r?\n/;
const CRLF = /\r\n/g;

async function previousContent(path: string): Promise<string> {
	try {
		return await readFile(path, "utf8");
	} catch (error) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") {
			return "";
		}
		throw error;
	}
}

await generateFiles({
	beforeWrite: async (files) => {
		const pages = files.filter((file) => file.path.endsWith(".mdx"));
		const today = new Date().toISOString().slice(0, 10);
		await Promise.all(
			pages.map(async (file) => {
				const previous = await previousContent(join(OUTPUT, file.path));
				const unchanged =
					previous.replace(DATE_LINE, "").replace(CRLF, "\n").trim() ===
					file.content.replace(CRLF, "\n").trim();
				const lastUpdated =
					(unchanged ? previous.match(DATE_LINE)?.[1] : undefined) ?? today;
				file.content = file.content.replace(
					FRONTMATTER_START,
					`---\nlastUpdated: "${lastUpdated}"\n`
				);
			})
		);
	},
	includeDescription: true,
	input: openapi,
	output: OUTPUT,
});
