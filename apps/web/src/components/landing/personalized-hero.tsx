import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import styles from "@/app/personalized-hero.module.css";
import { HeroAvatarPreview } from "./hero-avatar-preview";
import { HeroInstall } from "./hero-install";
import { HeroStickerField } from "./hero-sticker-field";

export function PersonalizedHero() {
	return (
		<section aria-labelledby="hero-title" className={styles.hero}>
			<HeroStickerField />
			<div className={styles.copy}>
				<h1 className={styles.title} id="hero-title">
					<span>Expressive default avatars</span>{" "}
					<span>for React and shadcn apps.</span>
				</h1>
				<p className={styles.description}>
					Give every user a little character. Generate unique, deterministic SVG
					avatars from any name or ID, in your own brand colors.
				</p>
				<HeroInstall />
				<div className={styles.actions}>
					<Link href="/create">
						Try the playground <ArrowUpRight aria-hidden="true" />
					</Link>
					<span aria-hidden="true" className={styles.actionDot} />
					<Link href="#integration-options">
						More ways to install <ArrowUpRight aria-hidden="true" />
					</Link>
				</div>
			</div>
			<div className={styles.dock}>
				<HeroAvatarPreview />
			</div>
		</section>
	);
}
