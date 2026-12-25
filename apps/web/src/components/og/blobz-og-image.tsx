import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
	AVATAR_CHOICES,
	type AvatarPalette,
	createCustomAvatar,
	DEFAULT_CUSTOM_AVATAR_CHOICES,
	hashAvatarSeed,
} from "@blobz/avatar-core";
import { ImageResponse } from "next/og";
import {
	MAIN_COVER_COLORS as colors,
	getCoverBackground,
} from "@/lib/main-social-cover";
import { MainCoverImage } from "./main-cover-image";

export const OG_SIZE = { height: 630, width: 1200 } as const;

const palettes = {
	api: ["#ecfdf5", "#34d399"],
	compare: ["#fffbeb", "#fbbf24"],
	components: ["#fff7ed", "#fb923c"],
	create: ["#faf5ff", "#c084fc"],
	dashboard: ["#ecfeff", "#22d3ee"],
	docs: ["#eef9ff", "#38bdf8"],
	login: ["#f5f3ff", "#a78bfa"],
	migrate: ["#fff1f2", "#fb7185"],
	react: ["#eef9ff", "#38bdf8"],
	socials: ["#fdf2f8", "#e879b7"],
} as const satisfies Record<string, AvatarPalette>;

// Pair features deliberately so every page gets a playful expression.
const expressions = [
	{ brows: "raised", eyes: "uneven", mouth: "wide smile" },
	{ brows: "flat", eyes: "grumpy", mouth: "smirk" },
	{ brows: "quizzical", eyes: "side-eye", mouth: "smirk" },
	{ brows: "none", eyes: "crossed", mouth: "uwu" },
	{ brows: "angry", eyes: "distorted", mouth: "wide smile" },
	{ brows: "high", eyes: "uneven", mouth: "angry" },
	{ brows: "unibrow", eyes: "grumpy", mouth: "uwu" },
] as const;

interface PageImageProps {
	readonly seed: string;
	readonly title: string;
}

function PageImage({ title, seed }: PageImageProps) {
	const section = seed.split("/").filter(Boolean).at(1) ?? seed;
	const palette =
		Object.entries(palettes).find(([key]) => key === section)?.[1] ??
		palettes.docs;
	const hash = hashAvatarSeed(seed);
	const { svg } = createCustomAvatar({
		choices: {
			...DEFAULT_CUSTOM_AVATAR_CHOICES,
			...expressions[hash % expressions.length],
			shape:
				AVATAR_CHOICES.shape[
					Math.floor(hash / expressions.length) % AVATAR_CHOICES.shape.length
				],
		},
		palette,
	});
	const heading = title === "Blobz documentation" ? "Documentation" : title;
	const size = heading.length > 24 ? 70 : 82;
	return (
		<div
			style={{
				alignItems: "center",
				background: colors.background,
				color: colors.ink,
				display: "flex",
				fontFamily: "Inter",
				height: "100%",
				overflow: "hidden",
				position: "relative",
				width: "100%",
			}}
		>
			{/* biome-ignore lint/performance/noImgElement: Satori embeds the background directly into the PNG. */}
			<img
				alt=""
				height={OG_SIZE.height}
				src={getCoverBackground(OG_SIZE.width, OG_SIZE.height, "page")}
				style={{ left: 0, position: "absolute", top: 0 }}
				width={OG_SIZE.width}
			/>
			<div
				style={{
					alignItems: "flex-start",
					display: "flex",
					flexDirection: "column",
					gap: 29,
					marginLeft: 90,
					width: 620,
				}}
			>
				{!heading.startsWith("Blobz ") && (
					<span
						style={{
							color: colors.muted,
							fontSize: 50,
							fontWeight: 700,
							letterSpacing: "-0.055em",
							lineHeight: 1,
						}}
					>
						blobz
					</span>
				)}
				<div
					style={{
						display: "flex",
						fontSize: size,
						fontWeight: 700,
						letterSpacing: "-0.045em",
						lineHeight: 1.08,
						textWrap: "balance",
					}}
				>
					{heading}
				</div>
			</div>
			{/* biome-ignore lint/performance/noImgElement: Satori renders the avatar directly into the PNG. */}
			<img
				alt=""
				height={336}
				src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
				style={{
					position: "absolute",
					right: 90,
					top: 147,
					transform: "rotate(8deg)",
				}}
				width={336}
			/>
		</div>
	);
}

let interBold: Promise<Buffer> | undefined;
let interMedium: Promise<Buffer> | undefined;

export async function createBlobzOgImage(page?: PageImageProps) {
	interBold ??= readFile(
		join(
			process.cwd(),
			"node_modules/@fontsource/inter/files/inter-latin-700-normal.woff"
		)
	);
	if (!page) {
		interMedium ??= readFile(
			join(
				process.cwd(),
				"node_modules/@fontsource/inter/files/inter-latin-500-normal.woff"
			)
		);
	}
	const [bold, medium] = await Promise.all([
		interBold,
		page ? undefined : interMedium,
	]);
	return new ImageResponse(
		page ? <PageImage {...page} /> : <MainCoverImage {...OG_SIZE} />,
		{
			...OG_SIZE,
			fonts: [
				{ data: bold, name: "Inter", style: "normal", weight: 700 },
				...(medium
					? [
							{
								data: medium,
								name: "Inter",
								style: "normal" as const,
								weight: 500 as const,
							},
						]
					: []),
			],
		}
	);
}
