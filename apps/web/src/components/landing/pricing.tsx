"use client";

import { Badge } from "@blobz/ui/components/badge";
import { buttonVariants } from "@blobz/ui/components/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@blobz/ui/components/card";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@blobz/ui/components/tabs";
import { ArrowRight, Code2, Component, Globe2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import segmented from "../segmented-tabs.module.css";
import styles from "./pricing.module.css";

const PLANS = [
	{
		featured: true,
		monthlyPrice: "$4.99",
		name: "Plus",
		requests: "5M",
		yearlyPrice: "$49.90",
	},
	{
		featured: false,
		monthlyPrice: "$9.99",
		name: "Pro",
		requests: "10M",
		yearlyPrice: "$99.90",
	},
] as const;
const CADENCES = ["yearly", "monthly"] as const;
type Cadence = (typeof CADENCES)[number];

function FreeCard() {
	return (
		<Card className="h-full gap-5 rounded-3xl border-0 bg-card py-6 shadow-none ring-0">
			<CardHeader className="gap-3">
				<span className="grid size-9 place-items-center rounded-xl bg-accent text-foreground">
					<Code2 aria-hidden="true" className="size-5" />
				</span>
				<div className="flex flex-wrap items-center gap-2">
					<CardTitle>
						<h3 className="font-semibold text-xl tracking-tight">
							Free toolkit
						</h3>
					</CardTitle>
					<Badge variant="secondary">Free forever</Badge>
				</div>
			</CardHeader>
			<CardContent className="flex flex-1 flex-col gap-5">
				<p className="font-semibold text-4xl tracking-tight">$0</p>
				<p className="text-muted-foreground text-sm leading-6">
					Generate unlimited avatars in your app. No account or image requests.
				</p>
				<div className="mt-auto grid gap-3 border-border border-t pt-5 text-sm">
					<Link
						className="group flex items-center gap-2 font-semibold text-foreground hover:text-link"
						href="/docs/react"
					>
						<Code2 aria-hidden="true" className="size-4 text-link" />
						React package
						<ArrowRight
							aria-hidden="true"
							className="ml-auto size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
						/>
					</Link>
					<Link
						className="group flex items-center gap-2 font-semibold text-foreground hover:text-link"
						href="/docs/components"
					>
						<Component aria-hidden="true" className="size-4 text-link" />
						Ready-to-use shadcn components
						<ArrowRight
							aria-hidden="true"
							className="ml-auto size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
						/>
					</Link>
				</div>
			</CardContent>
			<CardFooter>
				<Link
					className={buttonVariants({
						className: "w-full justify-between rounded-full",
						size: "lg",
						variant: "outline",
					})}
					href="/docs/react"
				>
					Start for free{" "}
					<ArrowRight aria-hidden="true" data-icon="inline-end" />
				</Link>
			</CardFooter>
		</Card>
	);
}

function PaidCard({
	cadence,
	plan,
}: {
	cadence: Cadence;
	plan: (typeof PLANS)[number];
}) {
	const price = cadence === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
	return (
		<Card
			className={`h-full gap-5 rounded-3xl border-0 py-6 shadow-none ring-0 ${plan.featured ? "bg-code-panel" : "bg-card"}`}
		>
			<CardHeader className="gap-3">
				<span className="grid size-9 place-items-center rounded-xl bg-accent text-foreground">
					<Globe2 aria-hidden="true" className="size-5" />
				</span>
				<div className="flex flex-wrap items-center gap-2">
					<CardTitle>
						<h3 className="font-semibold text-xl tracking-tight">
							{plan.name}
						</h3>
					</CardTitle>
					<Badge variant={plan.featured ? "default" : "secondary"}>
						Hosted API
					</Badge>
				</div>
			</CardHeader>
			<CardContent className="flex flex-1 flex-col gap-5">
				<p className={`${styles.price} tabular-nums`}>
					<strong className="font-semibold text-4xl tracking-tight">
						{price}
					</strong>
					<span className="ml-2 text-muted-foreground text-sm">
						/ {cadence === "yearly" ? "year" : "month"}
					</span>
				</p>
				<p className="text-muted-foreground text-sm leading-6">
					A hosted image URL for every user. No file storage needed.
				</p>
				<div className="mt-auto border-border border-t pt-5">
					<strong className="font-semibold text-xl tracking-tight">
						{plan.requests}
					</strong>
					<span className="ml-2 text-muted-foreground text-sm">
						requests / month
					</span>
				</div>
			</CardContent>
			<CardFooter>
				<Link
					className={buttonVariants({
						className: "w-full justify-between rounded-full",
						size: "lg",
					})}
					href={`/dashboard?billing=${cadence}`}
				>
					Choose {plan.name}{" "}
					<ArrowRight aria-hidden="true" data-icon="inline-end" />
				</Link>
			</CardFooter>
		</Card>
	);
}

export function Pricing() {
	const [billing, setBilling] = useState<Cadence>("yearly");
	const [hasSwitched, setHasSwitched] = useState(false);
	const handleBillingChange = useCallback((value: string) => {
		if (value === "monthly" || value === "yearly") {
			setBilling(value);
			setHasSwitched(true);
		}
	}, []);

	return (
		<section
			aria-labelledby="api-pricing-title"
			className="site-container scroll-mt-24 border-t pt-16 sm:pt-20"
			id="api"
		>
			<div>
				<Tabs
					data-has-switched={hasSwitched}
					onValueChange={handleBillingChange}
					value={billing}
				>
					<div className="flex flex-wrap items-center justify-between gap-5">
						<div>
							<h2 className="section-title" id="api-pricing-title">
								Pay for the URL, not the avatar.
							</h2>
						</div>
						<TabsList
							aria-label="Billing period"
							className={`${segmented.list} min-h-12 w-full max-w-[22rem] border bg-card [--tab-count:2]`}
						>
							<TabsTrigger
								className="text-[0.8125rem] max-[380px]:text-xs"
								value="monthly"
							>
								Monthly
							</TabsTrigger>
							<TabsTrigger
								className="text-[0.8125rem] max-[380px]:text-xs"
								value="yearly"
							>
								Yearly{" "}
								<span className="rounded-full bg-accent px-2 py-0.5 font-medium text-[0.68rem] text-foreground max-[380px]:px-1">
									2 months free
								</span>
							</TabsTrigger>
						</TabsList>
					</div>
					{CADENCES.map((cadence) => (
						<TabsContent
							className={`${styles.panel} mt-8 gap-4 md:grid-cols-3`}
							key={cadence}
							value={cadence}
						>
							{PLANS.map((plan) => (
								<PaidCard cadence={cadence} key={plan.name} plan={plan} />
							))}
							<FreeCard />
						</TabsContent>
					))}
				</Tabs>
				<p className="mt-6 text-center text-muted-foreground text-sm">
					Hosted plans include 5 approved origins and no overage charges.
				</p>
			</div>
		</section>
	);
}
