import { ArrowUpRight, Check, Code2, Globe2 } from "lucide-react";
import Link from "next/link";
import SignInForm from "@/components/sign-in-form";
import { SiteAvatar as Avatar } from "@/components/site-variant";
import { DEMO_PEOPLE, getFirstName } from "@/lib/demo-people";

const BENEFITS = [
	{
		copy: "A ready-to-embed image URL for any stable seed.",
		icon: Globe2,
	},
	{
		copy: "Approved origins, monthly usage, and billing in one place.",
		icon: Check,
	},
] as const;

const AUTH_AVATARS = [
	[getFirstName(DEMO_PEOPLE.janakiAmmal), ["#e8f7ff", "#38bdf8"]],
	[getFirstName(DEMO_PEOPLE.vikramSarabhai), ["#fff7ed", "#fb923c"]],
	[getFirstName(DEMO_PEOPLE.kalpanaChawla), ["#faf5ff", "#c084fc"]],
] as const;

export default async function LoginPage({
	searchParams,
}: {
	searchParams: Promise<{ billing?: string; error?: string }>;
}) {
	const { billing, error } = await searchParams;
	const callbackURL =
		billing === "monthly" ? "/dashboard?billing=monthly" : "/dashboard";
	const errorCallbackURL =
		billing === "monthly" ? "/login?billing=monthly" : "/login";

	return (
		<main className="relative min-h-svh overflow-hidden bg-background px-4 pt-28 pb-12 text-foreground sm:px-6 sm:pt-32">
			<section className="relative mx-auto grid w-full max-w-[70rem] overflow-hidden rounded-[2rem] border bg-card lg:min-h-[42rem] lg:grid-cols-[0.92fr_1.08fr]">
				<div className="relative isolate hidden overflow-hidden bg-code p-10 text-foreground lg:flex lg:flex-col lg:justify-between xl:p-12">
					<div
						aria-hidden="true"
						className="absolute -top-40 -left-36 -z-1 size-[32rem] rounded-full bg-[radial-gradient(circle,var(--code-panel),transparent_65%)]"
					/>
					<div className="flex flex-col gap-7">
						<div className="flex items-center gap-2 font-medium text-link text-xs uppercase tracking-[0.16em]">
							<Globe2 aria-hidden="true" className="size-4" />
							Hosted API
						</div>
						<p className="section-title">
							Avatars from a URL, without storing a file.
						</p>
						<p className="max-w-md text-pretty text-muted-foreground text-sm leading-6">
							The account is only for the paid hosted API. Creating avatars and
							using the React package remain free.
						</p>
						<ul className="flex flex-col gap-4">
							{BENEFITS.map(({ copy, icon: Icon }) => (
								<li
									className="flex items-start gap-3 text-foreground text-sm"
									key={copy}
								>
									<span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-accent text-link">
										<Icon aria-hidden="true" className="size-4" />
									</span>
									<span className="pt-1.5 leading-6">{copy}</span>
								</li>
							))}
						</ul>
					</div>

					<div className="flex items-end justify-between gap-6">
						<div aria-hidden="true" className="flex -space-x-3">
							{AUTH_AVATARS.map(([name, palette]) => (
								<Avatar
									alt=""
									className="rounded-2xl border-2 border-code bg-card p-0.5"
									key={name}
									name={name}
									palette={palette}
									size={58}
								/>
							))}
						</div>
						<Link
							className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-bold text-link text-sm transition-colors duration-150 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300 focus-visible:outline-offset-2"
							href="/create"
						>
							Try it free
							<ArrowUpRight aria-hidden="true" className="size-4" />
						</Link>
					</div>
				</div>

				<div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12 xl:p-16">
					<div className="mb-8 flex items-center justify-between gap-4 border-border border-b pb-5 lg:hidden">
						<div className="flex items-center gap-2 font-medium text-link text-xs uppercase tracking-[0.14em]">
							<Code2 aria-hidden="true" className="size-4" />
							React stays free
						</div>
						<Link
							className="rounded-full font-bold text-link text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-2"
							href="/create"
						>
							Try it live
						</Link>
					</div>
					<SignInForm
						callbackURL={callbackURL}
						errorCallbackURL={errorCallbackURL}
						hasAuthError={Boolean(error)}
					/>
				</div>
			</section>
		</main>
	);
}
