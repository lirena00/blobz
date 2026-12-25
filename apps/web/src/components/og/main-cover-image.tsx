// biome-ignore-all lint/performance/noImgElement: Satori embeds the SVG data URLs in the share image.
import {
	MAIN_COVER_COLORS as colors,
	MAIN_COVER_COPY as copy,
	getCoverBackground,
	getMainCoverLayout,
	MAIN_COVER_LOGO,
} from "@/lib/main-social-cover";

export function MainCoverImage({
	width,
	height,
}: {
	readonly width: number;
	readonly height: number;
}) {
	const layout = getMainCoverLayout(width, height);
	return (
		<div
			style={{
				alignItems: "center",
				background: colors.background,
				color: colors.ink,
				display: "flex",
				flexDirection: "column",
				fontFamily: "Inter",
				height,
				justifyContent: "center",
				width,
			}}
		>
			<img
				alt=""
				height={height}
				src={getCoverBackground(width, height)}
				style={{ left: 0, position: "absolute", top: 0 }}
				width={width}
			/>
			<div style={{ alignItems: "center", display: "flex", gap: layout.gap }}>
				<img
					alt=""
					height={layout.logoSize}
					src={MAIN_COVER_LOGO}
					width={layout.logoSize}
				/>
				<span
					style={{
						fontSize: layout.wordmarkSize,
						fontWeight: 700,
						letterSpacing: "-0.055em",
						lineHeight: 1,
					}}
				>
					{copy.brand}
				</span>
			</div>
			<span
				style={{
					color: colors.muted,
					fontSize: layout.taglineSize,
					fontWeight: 500,
					letterSpacing: "-0.025em",
					lineHeight: 1.2,
					marginTop: layout.taglineGap,
				}}
			>
				{copy.tagline}
			</span>
		</div>
	);
}
