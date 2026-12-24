import { ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";

import { HeroAvatarPreview } from "./hero-avatar-preview";
import { HeroInstall } from "./hero-install";
import { HeroStickerField } from "./hero-sticker-field";

export function PersonalizedHero() {
	return (
		<section
			aria-labelledby="hero-title"
			className="relative isolate flex flex-col items-center overflow-clip px-4 pt-48 pb-14 text-center sm:pt-56 md:pt-60 lg:pt-[clamp(9.5rem,18vh,13rem)] lg:pb-16"
		>
			<HeroStickerField />
			<h1
				className="max-w-[17em] text-balance font-semibold text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-[-0.04em]"
				id="hero-title"
			>
				Expressive default avatars
				<br className="hidden sm:block" /> for React and shadcn apps.
			</h1>
			<p className="mt-5 max-w-[32rem] text-pretty text-muted-foreground text-sm leading-6 sm:text-base sm:leading-7">
				Generate a unique SVG avatar from a name or user ID. Match your brand
				colors and get the same face every time.
			</p>
			<div className="mt-7 flex flex-wrap justify-center gap-3 max-[380px]:gap-2 max-[380px]:[&_a]:px-3 max-[380px]:[&_a]:text-xs">
				<Link
					className="site-action bg-primary text-primary-foreground hover:bg-primary/90"
					href="/create"
				>
					Try the playground{" "}
					<ArrowRight aria-hidden="true" className="size-4" />
				</Link>
				<Link
					className="site-action bg-secondary hover:bg-accent"
					href={{ pathname: "/docs" }}
				>
					<BookOpen aria-hidden="true" className="size-4" /> Read docs
				</Link>
			</div>
			<HeroInstall />
			<div className="mt-8 sm:mt-10">
				<HeroAvatarPreview />
			</div>
		</section>
	);
}
