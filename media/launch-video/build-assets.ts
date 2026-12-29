import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import {
	AVATAR_VARIANTS,
	type AvatarPalette,
	type AvatarVariant,
	createAvatar,
} from "../../packages/avatar-core/src/avatar";

const ROOT = resolve(import.meta.dir, "../..");
const OUTPUT = join(import.meta.dir, "dist", "assets");
const SIZE = 640;
const PALETTES = [
	["#f2f1f4", "#7c6cf2"],
	["#fff1f2", "#fb7185"],
	["#ecfdf5", "#34d399"],
	["#fff7ed", "#fb923c"],
	["#eef9ff", "#38bdf8"],
	["#fffbeb", "#fbbf24"],
	["#faf5ff", "#c084fc"],
	["#f7f1eb", "#a06d3d"],
] as const satisfies readonly AvatarPalette[];

interface Tile {
	readonly id: string;
	readonly name: string;
	readonly palette?: AvatarPalette;
	readonly variant: AvatarVariant;
}

const tiles: Tile[] = [
	{ id: "mark", name: "blobz", variant: "blobz" },
	{
		id: "macro-left",
		name: "character",
		palette: PALETTES[0],
		variant: "blobz",
	},
	{
		id: "macro-right",
		name: "opening-pink",
		palette: PALETTES[1],
		variant: "blobz",
	},
	{
		id: "macro-mint",
		name: "opening-green",
		palette: PALETTES[2],
		variant: "blobz",
	},
	{ id: "macro-orb", name: "robin", variant: "orbes" },
	{ id: "macro-yarn", name: "cocoa", variant: "yarnz" },
];

for (const variant of AVATAR_VARIANTS) {
	tiles.push({ id: `style-${variant}`, name: "alex", variant });
}
for (const [index, palette] of PALETTES.entries()) {
	tiles.push({
		id: `palette-${index}`,
		name: "color-match",
		palette,
		variant: "blobz",
	});
}

const names = [
	"anna",
	"sky",
	"pixel",
	"robin",
	"mira",
	"sun",
	"berry",
	"mint",
	"apple",
	"iris",
	"luna",
	"atlas",
	"orion",
	"maya",
	"coral",
	"aurora",
	"gagandeep",
	"kalpana",
	"vikram",
	"janaki",
	"raman",
	"salim",
	"ritu",
	"asima",
	"aryabhata",
	"tessy",
	"panini",
	"sushruta",
	"kepler",
	"wilson",
	"nova",
	"sora",
	"felix",
	"milo",
	"sophie",
	"olive",
	"taro",
	"juno",
	"leia",
	"chip",
	"bea",
	"leo",
	"ivy",
	"frida",
	"basil",
	"noor",
	"willow",
	"pepper",
] as const;
for (const [index, name] of names.entries()) {
	const variant = AVATAR_VARIANTS[index % AVATAR_VARIANTS.length];
	tiles.push({ id: `gallery-${index}`, name, variant });
}

function findSharp(): string {
	const require = createRequire(join(ROOT, "apps/web/package.json"));
	try {
		return require.resolve("sharp");
	} catch (error) {
		const store = join(ROOT, "node_modules", ".bun");
		const entry = readdirSync(store).find((item) => item.startsWith("sharp@"));
		if (!entry) {
			throw new Error("Install Sharp in the workspace before rendering.", {
				cause: error,
			});
		}
		return require.resolve(join(store, entry, "node_modules", "sharp"));
	}
}

async function main() {
	mkdirSync(OUTPUT, { recursive: true });
	const { default: sharp } = await import(findSharp());
	for (const tile of tiles) {
		const result = createAvatar({
			frame: "rounded",
			name: tile.name,
			palette: tile.palette,
			variant: tile.variant,
		});
		// biome-ignore lint/performance/noAwaitInLoops: Keep rasterization memory bounded for the complex Orbes SVGs.
		await sharp(Buffer.from(result.svg), { density: 576 })
			.resize(SIZE, SIZE)
			.png()
			.toFile(join(OUTPUT, `${tile.id}.png`));
	}
	writeFileSync(join(OUTPUT, "manifest.json"), JSON.stringify(tiles, null, 2));
	process.stdout.write(`Prepared ${tiles.length} real Blobz avatar sprites.\n`);
}

await main();
