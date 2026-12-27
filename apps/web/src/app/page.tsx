import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { IdentitySurfaces } from "@/components/landing/identity-surfaces";
import { LandingNameProvider } from "@/components/landing/landing-name";
import { PersonalizedHero } from "@/components/landing/personalized-hero";
import { Pricing } from "@/components/landing/pricing";
import { WaysToUse } from "@/components/landing/ways-to-use";
import { SiteFooter } from "@/components/site-footer";
import { SiteAvatar as Avatar } from "@/components/site-variant";
import { SponsorCard } from "@/components/sponsor-card";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";
import { SPONSOR_URL } from "@/lib/site";
import footerAvatarStyles from "./footer-avatars.module.css";

const HOME_TITLE = "Blobz | SVG Avatar Generator for React & shadcn";
const HOME_DESCRIPTION =
	"Generate expressive default avatars from user IDs. Blobz is an open-source SVG avatar library with React components, shadcn blocks and customizable brand colors.";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	description: HOME_DESCRIPTION,
	openGraph: {
		description: HOME_DESCRIPTION,
		siteName: "Blobz",
		title: HOME_TITLE,
		type: "website",
		url: "/",
	},
	title: HOME_TITLE,
	twitter: {
		card: "summary_large_image",
		description: HOME_DESCRIPTION,
		title: HOME_TITLE,
	},
};

const FOOTER_BLOBZ = [
	[getFirstName(DEMO_PEOPLE.janakiAmmal), ["#eef9ff", "#38bdf8"]],
	[getFirstName(DEMO_PEOPLE.vikramSarabhai), ["#fff7ed", "#fb923c"]],
	[getFirstName(DEMO_PEOPLE.kalpanaChawla), ["#f0fdf4", "#4ade80"]],
	[getFirstName(DEMO_PEOPLE.srinivasaRamanujan), ["#faf5ff", "#c084fc"]],
	[getFirstName(DEMO_PEOPLE.gagandeepKang), ["#fff1f2", "#fb7185"]],
] as const;

export default function Home() {
	return (
		<>
			<main className="overflow-clip">
				<LandingNameProvider>
					<PersonalizedHero />
					<WaysToUse />

					<section
						className="site-container scroll-mt-24 py-16 sm:py-24"
						id="surfaces"
					>
						<div className="mx-auto mb-9 max-w-xl text-center">
							<h2 className="section-title">Your app. Your colors.</h2>
							<p className="mt-3 text-pretty text-muted-foreground text-sm leading-6">
								See how your avatar looks in a profile, a team chat and a social
								card. Try a palette or pick your own colors.
							</p>
						</div>
						<IdentitySurfaces />
					</section>
				</LandingNameProvider>

				<Pricing />

				<section
					aria-labelledby="sponsors-heading"
					className="site-container grid scroll-mt-24 items-center gap-7 py-16 md:grid-cols-[1fr_22rem] md:gap-10 md:py-24"
					id="sponsors"
				>
					<div>
						<h2 className="section-title" id="sponsors-heading">
							<a
								className="rounded-sm transition-colors duration-150 hover:text-link"
								href={SPONSOR_URL}
								rel="noopener noreferrer"
								target="_blank"
							>
								Help keep Blobz open source.
							</a>
						</h2>
						<p className="mt-3 text-muted-foreground text-sm leading-6">
							Your support helps keep Blobz open, playful, and growing.
						</p>
					</div>
					<div className="w-full">
						<SponsorCard />
					</div>
				</section>

				<section className="site-container mb-16 rounded-3xl bg-card py-14 text-center sm:mb-24 sm:py-20">
					<div className="px-4">
						<div
							aria-hidden="true"
							className="mb-8 flex items-end justify-center"
						>
							{FOOTER_BLOBZ.map(([name, palette]) => (
								<div
									className={`${footerAvatarStyles.item} -mx-[0.45rem] size-20 rotate-[-7deg] even:-translate-y-4 even:rotate-6 max-[640px]:-mx-[0.55rem] max-[640px]:size-14 [&:nth-child(3)]:-translate-y-[1.7rem] [&:nth-child(3)]:rotate-[-1deg] [&:nth-child(3)]:scale-[1.08]`}
									key={name}
								>
									<div
										className={`${footerAvatarStyles.card} size-full rounded-2xl bg-primary p-1 shadow-float [&_img]:block`}
									>
										<Avatar alt="" name={name} palette={palette} size="100%" />
									</div>
								</div>
							))}
						</div>
						<h2 className="section-title">Give your app a little character.</h2>
						<p className="mx-auto mt-4 max-w-md text-pretty text-muted-foreground text-sm leading-6">
							Start with the free React package or add a shadcn component. Make
							it yours from there.
						</p>
						<Link
							className="site-action mt-7 bg-primary text-primary-foreground hover:bg-primary/90"
							href="#install"
						>
							Add to your app
							<ArrowRight aria-hidden="true" className="size-4" />
						</Link>
					</div>
				</section>
			</main>
			<SiteFooter />
		</>
	);
}
