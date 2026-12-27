import {
	type AvatarVariant,
	CONCENTRIX_TRAITS,
	ORBES_TRAITS,
	YARNZ_PALETTES,
	YARNZ_TRAITS,
} from "@blobz/avatar-core";
import { Avatar, type AvatarComponentProps } from "@blobz/react";

interface Sample {
	readonly label: string;
	readonly props: AvatarComponentProps;
}

const SEED = "Janaki";

const samples = {
	blobz: [
		{
			label: "Sleepy",
			props: {
				name: SEED,
				options: { eyes: "sleepy", mouth: "smile" },
				variant: "blobz",
			},
		},
		{
			label: "Playful",
			props: {
				name: SEED,
				options: { eyes: "wink", mouth: "tongue out" },
				variant: "blobz",
			},
		},
		{
			label: "Star",
			props: {
				name: SEED,
				options: { mouth: "uwu", shape: "star" },
				variant: "blobz",
			},
		},
		{
			label: "Leaf",
			props: {
				name: SEED,
				options: { mouth: "grin", shape: "leaf" },
				variant: "blobz",
			},
		},
	],
	concentrix: CONCENTRIX_TRAITS.pattern.map((pattern) => ({
		label: pattern,
		props: {
			name: SEED,
			options: { palette: "Orchid", pattern },
			variant: "concentrix",
		},
	})),
	orbes: ORBES_TRAITS.lighting.map((lighting) => ({
		label: lighting,
		props: {
			name: SEED,
			options: { lighting, palette: "Nebula" },
			variant: "orbes",
		},
	})),
	yarnz: YARNZ_TRAITS.winding.map((winding) => ({
		label: winding,
		props: {
			name: SEED,
			options: { palette: "Mint", winding },
			variant: "yarnz",
		},
	})),
} satisfies Record<AvatarVariant, readonly Sample[]>;

const palettes = {
	blobz: Object.entries(YARNZ_PALETTES).map(([label, palette]) => ({
		label,
		props: { name: SEED, palette, variant: "blobz" },
	})),
	concentrix: CONCENTRIX_TRAITS.palette.map((palette) => ({
		label: palette,
		props: { name: SEED, options: { palette }, variant: "concentrix" },
	})),
	orbes: ORBES_TRAITS.palette.map((palette) => ({
		label: palette,
		props: { name: SEED, options: { palette }, variant: "orbes" },
	})),
	yarnz: YARNZ_TRAITS.palette.map((palette) => ({
		label: palette,
		props: { name: SEED, options: { palette }, variant: "yarnz" },
	})),
} satisfies Record<AvatarVariant, readonly Sample[]>;

export function VariantGallery({
	variant,
	mode = "traits",
}: {
	readonly variant: AvatarVariant;
	readonly mode?: "traits" | "palettes";
}) {
	const items = mode === "palettes" ? palettes[variant] : samples[variant];
	return (
		<ul className="not-prose my-6 grid @sm:grid-cols-3 grid-cols-2 gap-2 rounded-2xl bg-card p-3 sm:grid-cols-4">
			{items.map(({ label, props }) => (
				<li
					className="flex min-w-0 flex-col items-center gap-2 rounded-xl bg-background/60 px-2 py-4"
					key={label}
				>
					<Avatar
						{...props}
						alt=""
						className="max-w-full object-contain"
						size={88}
					/>
					<span className="text-center text-muted-foreground text-xs capitalize">
						{label}
					</span>
				</li>
			))}
		</ul>
	);
}
