"use client";

import { Avatar } from "@blobz/react";
import type { CSSProperties } from "react";

import styles from "@/app/personalized-hero.module.css";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";
import { PERSONAL_AVATAR_PALETTE } from "./hero-avatar-presets";
import { DEFAULT_HOME_NAME, useLandingName } from "./landing-name";

interface Sticker {
	readonly color: string;
	readonly compact?: readonly [x: number, y: number];
	readonly mobile?: readonly [x: number, y: number];
	readonly name: string;
	readonly personalize?: boolean;
	readonly position: readonly [x: number, y: number];
	readonly rotation: number;
	readonly size: number;
}

const STICKERS: readonly Sticker[] = [
	{
		color: "#a98cf2",
		name: DEMO_PEOPLE.pingala,
		position: [4.5, 14],
		rotation: -9,
		size: 104,
	},
	{
		color: "#61cf9f",
		compact: [15, 17],
		mobile: [18, 15.5],
		name: DEMO_PEOPLE.janakiAmmal,
		personalize: true,
		position: [19, 18],
		rotation: -12,
		size: 147,
	},
	{
		color: "#ffbd65",
		mobile: [52, 13],
		name: DEMO_PEOPLE.vikramSarabhai,
		position: [38, 14],
		rotation: 9,
		size: 112,
	},
	{
		color: "#f49cb9",
		compact: [67, 13],
		mobile: [87, 15.5],
		name: DEMO_PEOPLE.kalpanaChawla,
		position: [67, 15],
		rotation: -7,
		size: 134,
	},
	{
		color: "#89b2fc",
		name: DEMO_PEOPLE.aryabhata,
		position: [88, 19],
		rotation: 12,
		size: 147,
	},
	{
		color: "#f5a381",
		mobile: [31, 24],
		name: DEMO_PEOPLE.annaMani,
		position: [7, 39],
		rotation: -13,
		size: 148,
	},
	{
		color: "#f7d568",
		name: DEMO_PEOPLE.salimAli,
		position: [18, 52],
		rotation: 8,
		size: 108,
	},
	{
		color: "#a897ed",
		name: DEMO_PEOPLE.rituKaridhal,
		position: [83, 43],
		rotation: -8,
		size: 132,
	},
	{
		color: "#68c8e6",
		mobile: [70, 23],
		name: DEMO_PEOPLE.gagandeepKang,
		position: [94.5, 46],
		rotation: 15,
		size: 125,
	},
	{
		color: "#82d4cc",
		name: DEMO_PEOPLE.srinivasaRamanujan,
		position: [9, 73],
		rotation: -9,
		size: 111,
	},
	{
		color: "#f48d9e",
		compact: [19, 76],
		mobile: [14, 85],
		name: DEMO_PEOPLE.asimaChatterjee,
		position: [24, 76],
		rotation: 9,
		size: 153,
	},
	{
		color: "#63c5a1",
		compact: [81, 75],
		mobile: [85.5, 88.5],
		name: DEMO_PEOPLE.bibhaChowdhuri,
		position: [76, 74],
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
		compact: [23, 92],
		name: DEMO_PEOPLE.panini,
		position: [28, 92],
		rotation: -12,
		size: 118,
	},
	{
		color: "#dda4ed",
		compact: [77, 93],
		name: DEMO_PEOPLE.sushruta,
		position: [72, 93],
		rotation: 8,
		size: 106,
	},
	{
		color: "#f4a7c4",
		name: DEMO_PEOPLE.shakuntalaDevi,
		position: [5.5, 91.5],
		rotation: 13,
		size: 132,
	},
];

function stickerStyle(sticker: Sticker): CSSProperties {
	const {
		position,
		compact = position,
		mobile = position,
		rotation,
		size,
	} = sticker;
	return {
		"--compact-x": `${compact[0]}%`,
		"--compact-y": `${compact[1]}%`,
		"--mobile-x": `${mobile[0]}%`,
		"--mobile-y": `${mobile[1]}%`,
		"--sticker-rotation": `${rotation}deg`,
		"--sticker-size": `${size}px`,
		"--sticker-x": `${position[0]}%`,
		"--sticker-y": `${position[1]}%`,
	} as CSSProperties;
}

function StickerOutline({
	id,
	radius,
}: {
	readonly id: string;
	readonly radius: number;
}) {
	return (
		<filter height="140%" id={id} width="140%" x="-20%" y="-20%">
			<feMorphology
				in="SourceAlpha"
				operator="dilate"
				radius={radius}
				result="edge"
			/>
			<feFlood floodColor="white" result="white" />
			<feComposite in="white" in2="edge" operator="in" result="outline" />
			<feMerge>
				<feMergeNode in="outline" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
	);
}

export function HeroStickerField() {
	const { name } = useLandingName();
	const personalName = name.trim() || DEFAULT_HOME_NAME;

	return (
		<>
			<svg aria-hidden="true" className={styles.filterDefinitions}>
				<defs>
					<StickerOutline id="blobz-sticker-outline" radius={5} />
					<StickerOutline id="blobz-preview-sticker-outline" radius={8} />
				</defs>
			</svg>
			<div aria-hidden="true" className={styles.stickerField}>
				{STICKERS.map((sticker) => {
					const personalized =
						sticker.personalize === true && name.trim().length > 0;
					const seed = personalized ? personalName : getFirstName(sticker.name);
					const color = personalized
						? PERSONAL_AVATAR_PALETTE[1]
						: sticker.color;
					return (
						<div
							className={styles.sticker}
							data-mobile={sticker.mobile !== undefined}
							key={sticker.name}
							style={stickerStyle(sticker)}
						>
							<Avatar
								alt=""
								className={styles.stickerAvatar}
								frame="square"
								name={seed}
								palette={["transparent", color]}
								size="100%"
							/>
							<span className={styles.stickerName}>{seed}</span>
						</div>
					);
				})}
			</div>
		</>
	);
}
