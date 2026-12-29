import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { DEMO_PEOPLE, getFirstName } from "../../apps/web/src/lib/demo-people";
import {
	AVATAR_VARIANTS,
	type AvatarVariant,
	createAvatar,
} from "../../packages/avatar-core/src/avatar";

const ROOT = resolve(import.meta.dir, "../..");
const OUTPUT = join(import.meta.dir, "dist", "assets-hero");
const SIZE = 640;

// Match PersonalizedHero's HeroStickerField seeds and exact sticker colors.
const HERO_STICKERS = [
	[DEMO_PEOPLE.pingala, "#a98cf2"],
	[DEMO_PEOPLE.janakiAmmal, "#61cf9f"],
	[DEMO_PEOPLE.vikramSarabhai, "#ffbd65"],
	[DEMO_PEOPLE.kalpanaChawla, "#f49cb9"],
	[DEMO_PEOPLE.aryabhata, "#89b2fc"],
	[DEMO_PEOPLE.annaMani, "#f5a381"],
	[DEMO_PEOPLE.salimAli, "#f7d568"],
	[DEMO_PEOPLE.rituKaridhal, "#a897ed"],
	[DEMO_PEOPLE.gagandeepKang, "#68c8e6"],
	[DEMO_PEOPLE.srinivasaRamanujan, "#82d4cc"],
	[DEMO_PEOPLE.asimaChatterjee, "#f48d9e"],
	[DEMO_PEOPLE.bibhaChowdhuri, "#63c5a1"],
	[DEMO_PEOPLE.tessyThomas, "#f3b969"],
	[DEMO_PEOPLE.panini, "#88a8fa"],
	[DEMO_PEOPLE.sushruta, "#dda4ed"],
	[DEMO_PEOPLE.shakuntalaDevi, "#f4a7c4"],
] as const;

const MARK = {
	frame: "rounded",
	name: "Saksham",
	options: {
		bodyTilt: 14,
		brows: "angry",
		eyeSpacing: "medium",
		eyes: "distorted",
		faceAngle: 5,
		facePosition: { x: 1, y: 1 },
		look: "centre",
		mirrored: true,
		mouth: "smirk",
		shape: "pillow",
	},
	palette: ["#eef9ff", "#38bdf8"],
	variant: "blobz",
} as const;

function heroAvatar(name: string, color: string, variant: AvatarVariant) {
	const seed = getFirstName(name);
	if (variant === "concentrix") {
		return createAvatar({
			frame: "square",
			name: seed,
			options: { surface: "transparent" },
			variant,
		});
	}
	if (variant === "orbes") {
		return createAvatar({ frame: "circle", name: seed, variant });
	}
	return createAvatar({
		frame: "square",
		name: seed,
		palette: ["transparent", color],
		variant,
	});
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
	const save = async (id: string, svg: string) => {
		await sharp(Buffer.from(svg), { density: 576 })
			.resize(SIZE, SIZE)
			.png()
			.toFile(join(OUTPUT, `${id}.png`));
	};
	await save("mark", createAvatar(MARK).svg);
	await Promise.all(
		(["concentrix", "orbes", "yarnz"] as const).map(async (variant) => {
			const avatar = heroAvatar("Saksham", "#ee78b1", variant);
			await save(`${variant}-saksham`, avatar.svg);
		})
	);
	for (const [index, [name, color]] of HERO_STICKERS.entries()) {
		for (const variant of AVATAR_VARIANTS) {
			// biome-ignore lint/performance/noAwaitInLoops: Bound rasterizer memory for the more complex Orbes sprites.
			await save(`${variant}-${index}`, heroAvatar(name, color, variant).svg);
		}
	}
	writeFileSync(
		join(OUTPUT, "manifest.json"),
		JSON.stringify(
			{
				mark: MARK,
				stickers: HERO_STICKERS.map(([name, color]) => ({
					color,
					name: getFirstName(name),
				})),
			},
			null,
			2
		)
	);
	process.stdout.write(
		`Prepared ${HERO_STICKERS.length * AVATAR_VARIANTS.length} hero stickers and the requested mark.\n`
	);
}

await main();
