export const AVATAR_GUIDES = {
	"boring-avatars": {
		compare: "Generate geometric patterns or simple faces from a palette.",
		label: "Boring Avatars",
		migrate: "Map the name, size, crop and colors to Blobz props.",
		style: "Beam",
	},
	dicebear: {
		compare: "Choose from illustrated styles, pixel art and more.",
		label: "DiceBear",
		migrate: "Move a seed from a URL or a local generator to Blobz.",
		style: "Lorelei",
	},
	shadcn: {
		compare: "Keep a photo-first interface with text fallbacks you control.",
		label: "shadcn/ui",
		migrate: "Replace initials with a generated face and keep the photo.",
		style: "Initials",
	},
} as const;

export type AvatarGuide = keyof typeof AVATAR_GUIDES;
export type GuideMode = "compare" | "migrate";

const guideOrder = ["shadcn", "dicebear", "boring-avatars"] as const;

export function getAvatarGuides(mode: GuideMode) {
	const guides = guideOrder.map((id) => ({
		description: AVATAR_GUIDES[id][mode],
		href: `/docs/${mode}/${id}`,
		id,
		label: AVATAR_GUIDES[id].label,
	}));
	if (mode === "migrate") {
		return guides;
	}
	return [
		{
			description:
				"Generate expressive faces in your brand colors. Fine-tune individual features.",
			href: "/docs/react/generated-customization",
			id: "blobz",
			label: "Blobz",
		} as const,
		...guides,
	];
}
