"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
	SiteAvatar as Avatar,
	useSiteVariant,
} from "@/components/site-variant";
import styles from "./sponsor-tape.module.css";

const messages = [
	["You could be here", "#68c8e6"],
	["Sponsor Blobz", "#f49cb9"],
	["Your website here", "#ffbd65"],
	["Sponsor Blobz", "#a897ed"],
	["Your logo here", "#61cf9f"],
	["Support open source", "#f5a381"],
	["You could be here", "#89b2fc"],
	["Feature your company", "#f7d568"],
] as const;

export function SponsorTape({
	compact = false,
}: {
	readonly compact?: boolean;
}) {
	const { variant } = useSiteVariant();
	const [paused, setPaused] = useState(false);
	const togglePause = useCallback(() => setPaused((value) => !value), []);
	return (
		<div
			className={compact ? styles.compact : styles.tape}
			id={compact ? undefined : "sponsors"}
		>
			<Link
				aria-label="Sponsor Blobz and feature your company"
				className={styles.link}
				href={{ pathname: "/sponsor" }}
			>
				<span
					aria-hidden="true"
					className={styles.track}
					data-paused={paused}
					data-variant={variant}
				>
					{[0, 1].map((copy) => (
						<span className={styles.row} key={copy}>
							{messages.map(([message, color]) => (
								<span className={styles.item} key={color}>
									<Avatar
										alt=""
										frame="square"
										name={color}
										palette={["transparent", color]}
										size={compact ? 28 : 40}
										transparentBackground
									/>
									{compact ? null : <span>{message}</span>}
								</span>
							))}
						</span>
					))}
				</span>
			</Link>
			<button
				aria-label={paused ? "Resume sponsor tape" : "Pause sponsor tape"}
				className={styles.toggle}
				onClick={togglePause}
				type="button"
			>
				{paused ? (
					<Play aria-hidden="true" size={14} />
				) : (
					<Pause aria-hidden="true" size={14} />
				)}
			</button>
		</div>
	);
}
