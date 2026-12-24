import { Avatar } from "@blobz/react";
import Link from "next/link";

export const LEGAL_LINKS = [
	{ href: "/privacy-policy", label: "Privacy policy" },
	{ href: "/terms-and-conditions", label: "Terms & conditions" },
	{ href: "/cookie-policy", label: "Cookie policy" },
	{ href: "/refund-policy", label: "Refund policy" },
] as const;

export function SiteFooter() {
	return (
		<footer className="border-t text-muted-foreground">
			<div className="site-container flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-9 text-[0.8125rem]">
				<Link
					className="inline-flex items-center gap-[0.55rem] rounded-sm"
					href="/"
				>
					<Avatar
						alt=""
						name="blobz-footer"
						palette={["#eef9ff", "#38bdf8"]}
						size={30}
					/>
					<strong className="font-semibold text-foreground text-lg tracking-tight">
						blobz
					</strong>
					<span>Tiny faces. Serious utility.</span>
				</Link>
				<nav
					aria-label="Legal information"
					className="flex flex-wrap gap-x-5 gap-y-3"
				>
					{LEGAL_LINKS.map(({ href, label }) => (
						<Link
							className="rounded-sm transition-colors duration-150 hover:text-foreground"
							href={{ pathname: href }}
							key={href}
						>
							{label}
						</Link>
					))}
				</nav>
			</div>
			<div className="site-container flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs">
				<p className="leading-7">
					made by bored{" "}
					<span className="inline-flex items-center gap-1.5 align-middle text-foreground underline underline-offset-4">
						<a
							href="https://lirena.in"
							rel="noopener noreferrer"
							target="_blank"
						>
							saksham
						</a>
						<Avatar
							alt=""
							frame="square"
							name="Saksham"
							palette={["#e8f7ff", "#38bdf8"]}
							size={24}
						/>
					</span>{" "}
					on a random friday
				</p>
				<Link className="hover:text-foreground" href="/login">
					Sign in to hosted API
				</Link>
			</div>
		</footer>
	);
}
