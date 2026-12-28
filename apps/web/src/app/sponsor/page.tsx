import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteAvatar as Avatar } from "@/components/site-variant";
import { SPONSOR_EMAIL, SponsorSlots } from "@/components/sponsor-slots";
import { ENV } from "@/env.server";
import { productForPlan } from "@/lib/api-platform";
import { PLANS } from "@/lib/plans";

export const metadata: Metadata = {
	alternates: { canonical: "/sponsor" },
	description:
		"Sponsor Blobz and feature your company above the homepage headline.",
	title: "Sponsor Blobz",
};

export default function SponsorPage() {
	return (
		<>
			<main className="site-container pt-32 pb-24 sm:pt-40">
				<section
					aria-labelledby="sponsor-title"
					className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
					id="website"
				>
					<div>
						<h1
							className="font-semibold text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-[-0.04em]"
							id="sponsor-title"
						>
							Sponsor Blobz
						</h1>
						<p className="mt-5 max-w-md text-pretty text-base text-muted-foreground leading-7">
							Put your company in front of developers building with React and
							shadcn. Your favicon links directly to your website above the
							Blobz homepage headline.
						</p>
						<a
							className="site-action mt-7 bg-primary text-primary-foreground hover:bg-primary/90"
							href={SPONSOR_EMAIL}
						>
							<Mail aria-hidden="true" className="size-4" /> Discuss sponsorship
						</a>
						<p className="mt-4 max-w-md text-pretty text-muted-foreground text-sm leading-6">
							Email{" "}
							<a
								className="text-foreground underline underline-offset-4"
								href={SPONSOR_EMAIL}
							>
								hi@lirena.in
							</a>{" "}
							with your website and proposed sponsorship amount.
						</p>
					</div>
					<div className="relative isolate overflow-hidden rounded-3xl bg-card px-4 py-12 text-center sm:py-16">
						<div
							aria-hidden="true"
							className="absolute -top-4 -left-3 -z-1 -rotate-12"
						>
							<Avatar
								alt=""
								name="Janaki"
								palette={["transparent", "#61cf9f"]}
								size={80}
								transparentBackground
							/>
						</div>
						<div
							aria-hidden="true"
							className="absolute -right-2 -bottom-3 -z-1 rotate-12"
						>
							<Avatar
								alt=""
								name="Kalpana"
								palette={["transparent", "#f49cb9"]}
								size={88}
								transparentBackground
							/>
						</div>
						<div className="flex flex-col items-center gap-5">
							<SponsorSlots contact />
							<h1 className="max-w-sm text-balance font-semibold text-2xl leading-tight tracking-tight sm:text-3xl">
								Expressive default avatars for React and shadcn apps.
							</h1>
						</div>
						<p className="mt-7 text-muted-foreground text-sm">
							Homepage preview · 3 of 4 spots available
						</p>
						<Link
							className="mt-2 inline-flex items-center gap-1 text-sm hover:text-link"
							href="/"
						>
							See the homepage{" "}
							<ArrowUpRight aria-hidden="true" className="size-4" />
						</Link>
					</div>
				</section>
				<section
					aria-labelledby="supporters-title"
					className="mt-16 grid gap-7 border-t pt-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16"
					id="supporters"
				>
					<div>
						<h2
							className="font-semibold text-2xl tracking-tight"
							id="supporters-title"
						>
							Individual supporters
						</h2>
						<p className="mt-3 max-w-sm text-pretty text-muted-foreground text-sm leading-6">
							Help cover hosting and development for Blobz with a monthly
							contribution through Dodo Payments.
						</p>
					</div>
					<div className="divide-y divide-border">
						{PLANS.map(({ name, plan, monthlyPrice }) => {
							const product = productForPlan(plan, "monthly", ENV);
							const host =
								ENV.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
									? "checkout.dodopayments.com"
									: "test.checkout.dodopayments.com";
							const checkout = product
								? `https://${host}/buy/${encodeURIComponent(product)}?quantity=1&metadata_blobz_purpose=support`
								: undefined;
							return (
								<div
									className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
									key={plan}
								>
									<Avatar
										alt=""
										name={name}
										palette={[
											"transparent",
											plan === "plus" ? "#68c8e6" : "#f49cb9",
										]}
										size={42}
										transparentBackground
									/>
									<div className="mr-auto">
										<h3 className="font-semibold tracking-tight">{name}</h3>
										<p className="text-muted-foreground text-sm">
											{monthlyPrice} / month
										</p>
									</div>
									{checkout ? (
										<a
											className="site-action bg-secondary hover:bg-accent max-[370px]:w-full"
											href={checkout}
										>
											Choose {name}{" "}
											<ArrowRight aria-hidden="true" className="size-4" />
										</a>
									) : (
										<span className="text-muted-foreground text-sm">
											Unavailable
										</span>
									)}
								</div>
							);
						})}
					</div>
				</section>
			</main>
			<SiteFooter />
		</>
	);
}
