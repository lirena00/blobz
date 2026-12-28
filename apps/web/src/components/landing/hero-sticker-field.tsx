"use client";

import type { CSSProperties } from "react";
import styles from "@/app/personalized-hero.module.css";
import {
	SiteAvatar as Avatar,
	useSiteVariant,
} from "@/components/site-variant";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";

interface Sticker {
	readonly color: string;
	readonly mobile?: readonly [x: number, y: number];
	readonly name: string;
	readonly position: readonly [x: number, y: number];
	readonly rotation: number;
	readonly size: number;
}

const STICKERS: readonly Sticker[] = [
	{
		color: "#a98cf2",
		name: DEMO_PEOPLE.pingala,
		position: [5, 19],
		rotation: -9,
		size: 104,
	},
	{
		color: "#61cf9f",
		mobile: [15, 15],
		name: DEMO_PEOPLE.janakiAmmal,
		position: [17, 28],
		rotation: -12,
		size: 147,
	},
	{
		color: "#ffbd65",
		mobile: [50, 13],
		name: DEMO_PEOPLE.vikramSarabhai,
		position: [26, 15],
		rotation: 9,
		size: 112,
	},
	{
		color: "#f49cb9",
		mobile: [85, 15],
		name: DEMO_PEOPLE.kalpanaChawla,
		position: [74, 15],
		rotation: -7,
		size: 134,
	},
	{
		color: "#89b2fc",
		name: DEMO_PEOPLE.aryabhata,
		position: [88, 22],
		rotation: 12,
		size: 147,
	},
	{
		color: "#f5a381",
		mobile: [32, 19],
		name: DEMO_PEOPLE.annaMani,
		position: [7, 43],
		rotation: -13,
		size: 148,
	},
	{
		color: "#f7d568",
		name: DEMO_PEOPLE.salimAli,
		position: [19, 51],
		rotation: 8,
		size: 108,
	},
	{
		color: "#a897ed",
		name: DEMO_PEOPLE.rituKaridhal,
		position: [82, 46],
		rotation: -8,
		size: 132,
	},
	{
		color: "#68c8e6",
		mobile: [68, 19],
		name: DEMO_PEOPLE.gagandeepKang,
		position: [95, 47],
		rotation: 15,
		size: 125,
	},
	{
		color: "#82d4cc",
		name: DEMO_PEOPLE.srinivasaRamanujan,
		position: [9, 69],
		rotation: -9,
		size: 111,
	},
	{
		color: "#f48d9e",

		name: DEMO_PEOPLE.asimaChatterjee,
		position: [21, 77],
		rotation: 9,
		size: 153,
	},
	{
		color: "#63c5a1",

		name: DEMO_PEOPLE.bibhaChowdhuri,
		position: [79, 74],
		rotation: -10,
		size: 149,
	},
	{
		color: "#f3b969",
		name: DEMO_PEOPLE.tessyThomas,
		position: [92, 79],
		rotation: 12,
		size: 113,
	},
	{
		color: "#88a8fa",
		name: DEMO_PEOPLE.panini,
		position: [30, 88],
		rotation: -12,
		size: 118,
	},
	{
		color: "#dda4ed",
		name: DEMO_PEOPLE.sushruta,
		position: [71, 88],
		rotation: 8,
		size: 106,
	},
	{
		color: "#f4a7c4",
		name: DEMO_PEOPLE.shakuntalaDevi,
		position: [5, 91],
		rotation: 13,
		size: 132,
	},
];

function stickerStyle(sticker: Sticker): CSSProperties {
	const { position, mobile = position, rotation, size } = sticker;
	return {
		"--mobile-x": `${mobile[0]}%`,
		"--mobile-y": `${mobile[1]}%`,
		"--sticker-rotation": `${rotation}deg`,
		"--sticker-size": `${size}px`,
		"--sticker-x": `${position[0]}%`,
		"--sticker-y": `${position[1]}%`,
	} as CSSProperties;
}

export function StickerOutline({
	id,
	radius,
}: {
	readonly id: string;
	readonly radius: number;
}) {
	return (
		<filter height="170%" id={id} width="170%" x="-35%" y="-35%">
			<feMorphology
				in="SourceAlpha"
				operator="dilate"
				radius={radius * 0.75}
				result="edge"
			/>
			<feGaussianBlur
				in="edge"
				result="roundedEdge"
				stdDeviation={radius * 0.25}
			/>
			<feComponentTransfer in="roundedEdge" result="outlineAlpha">
				<feFuncA intercept={-2} slope={8} type="linear" />
			</feComponentTransfer>
			<feFlood floodColor="var(--sticker-edge)" result="white" />
			<feComposite
				in="white"
				in2="outlineAlpha"
				operator="in"
				result="outline"
			/>
			<feMerge>
				<feMergeNode in="outline" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
	);
}

export function HeroStickerField() {
	const { variant } = useSiteVariant();
	return (
		<>
			<svg aria-hidden="true" className="pointer-events-none absolute size-0">
				<defs>
					<StickerOutline id="blobz-sticker-outline" radius={5} />
					<StickerOutline id="blobz-preview-sticker-outline" radius={8} />
				</defs>
			</svg>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 -z-1 mx-auto max-w-[112rem]"
			>
				{STICKERS.map((sticker) => {
					const seed = getFirstName(sticker.name);
					return (
						<div
							className={styles.sticker}
							data-mobile={sticker.mobile !== undefined}
							data-variant={variant}
							key={sticker.name}
							style={stickerStyle(sticker)}
						>
							<Avatar
								alt=""
								className={styles.stickerAvatar}
								frame={variant === "orbes" ? "circle" : "square"}
								name={seed}
								palette={
									variant === "concentrix" || variant === "orbes"
										? undefined
										: ["transparent", sticker.color]
								}
								size="100%"
								transparentBackground
							/>
							<span
								className={`${styles.stickerName} max-w-[125%] truncate font-medium text-foreground text-xs`}
							>
								{seed}
							</span>
						</div>
					);
				})}
			</div>
		</>
	);
}
