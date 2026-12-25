import {
	type CustomAvatarDefinition,
	createCustomAvatar,
} from "@blobz/avatar-core";

export const MAIN_COVER_COPY = {
	brand: "blobz",
	tagline: "Make Default Avatars Great Again",
} as const;

export const MAIN_COVER_COLORS = {
	background: "#181819",
	ink: "#f1efec",
	muted: "#d4d1cd",
} as const;

export const COVER_AVATAR = {
	choices: {
		bodyTilt: 14,
		brows: "angry",
		eyeSpacing: "medium",
		eyes: "distorted",
		faceAngle: 5,
		facePosition: { x: 1, y: 1 },
		look: "centre",
		mirrored: true,
		mouth: "wide smile",
		shape: "pillow",
	},
	frame: "rounded",
	palette: ["#eef9ff", "#38bdf8"],
	type: "custom",
	version: 1,
} as const satisfies CustomAvatarDefinition;

export const MAIN_COVER_LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
	createCustomAvatar(COVER_AVATAR).svg
)}`;

// The curves extend past the crop so the same artwork can frame square and portrait exports.
const ribbons = [
	{ color: "#38bdf8", width: 156 },
	{ color: "#66e2b0", width: 108 },
	{ color: "#ffda65", width: 60 },
	{ color: "#fb8c71", width: 16 },
] as const;

function ribbon(path: string, transform: string) {
	return `<g transform="${transform}" fill="none">${ribbons
		.map(
			({ color, width }) =>
				`<path d="${path}" stroke="${color}" stroke-width="${width}"/>`
		)
		.join("")}</g>`;
}

export function getCoverBackground(
	width: number,
	height: number,
	variant: "cover" | "page" = "cover"
) {
	const scale =
		Math.min(width / 1200, height / 630) * (variant === "page" ? 0.58 : 1);
	const top = ribbon(
		"M-100 166 C 150 166 78 20 315 20 H 365 Q 495 20 495 -110",
		`scale(${scale})`
	);
	const bottom = ribbon(
		"M-100 160 C 140 160 120 32 323 32 H 434 Q 562 32 562 -96",
		`translate(${width} ${height}) rotate(180) scale(${scale})`
	);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
		<defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
			<circle cx="9" cy="9" r="1.3" fill="#ffffff" opacity=".045"/>
		</pattern></defs>
		<rect width="100%" height="100%" fill="${MAIN_COVER_COLORS.background}"/>
		${top}${bottom}
		<rect width="100%" height="100%" fill="url(#dots)"/>
	</svg>`;
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getMainCoverLayout(width: number, height: number) {
	const scale = Math.min(width / 960, height / 630, (width + height) / 1830);
	return {
		gap: 28 * scale,
		logoSize: 144 * scale,
		taglineGap: 32 * scale,
		taglineSize: 38 * scale,
		wordmarkSize: 148 * scale,
	};
}
