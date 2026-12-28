"use client";

import { cn } from "@blobz/ui/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteAvatar as Avatar } from "@/components/site-variant";
import { HeaderMobileMenu } from "./header-mobile-menu";
import UserMenu from "./user-menu";

export interface NavItem {
	readonly href: { pathname: string; hash?: string };
	readonly label: string;
}

const NAV_ITEMS = [
	{ href: { pathname: "/" }, label: "Home" },
	{ href: { pathname: "/create" }, label: "Playground" },
	{ href: { hash: "api", pathname: "/" }, label: "Pricing" },
	{ href: { pathname: "/docs" }, label: "Docs" },
	{ href: { hash: "sponsors", pathname: "/" }, label: "Sponsor" },
] as const satisfies readonly NavItem[];

export default function Header({
	githubLink,
}: {
	readonly githubLink: ReactNode;
}) {
	const pathname = usePathname();
	const activePath = pathname.startsWith("/docs/") ? "/docs" : pathname;

	return (
		<header
			className={cn(
				"pointer-events-none sticky top-0 grid h-(--site-header-height) grid-cols-[1fr_auto] items-center bg-linear-to-b from-background via-background/95 to-transparent px-(--site-gutter) lg:grid-cols-[1fr_auto_1fr]",
				activePath === "/docs" ? "z-30" : "z-50 -mb-(--site-header-height)"
			)}
			data-site-header=""
		>
			<Link
				aria-label="Blobz home"
				className="pointer-events-auto inline-flex w-fit items-center gap-2.5 rounded-full font-semibold text-xl tracking-tight"
				href="/"
			>
				<Avatar alt="" frame="circle" name="blobz" size={34} />
				blobz
			</Link>
			<nav
				aria-label="Primary navigation"
				className="pointer-events-auto hidden items-center rounded-full bg-card p-1 shadow-float lg:flex"
			>
				{NAV_ITEMS.map(({ href, label }) => (
					<Link
						aria-current={
							activePath === href.pathname && !("hash" in href)
								? "page"
								: undefined
						}
						className="rounded-full px-4 py-2.5 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none lg:max-xl:px-3 lg:max-xl:text-xs"
						href={href}
						key={label}
					>
						{label}
					</Link>
				))}
			</nav>
			<div className="pointer-events-auto flex items-center justify-end gap-2">
				{activePath === "/admin" ? (
					<div className="hidden min-[380px]:block">{githubLink}</div>
				) : (
					githubLink
				)}
				<UserMenu />
				<Link
					className="site-action hidden whitespace-nowrap bg-secondary hover:bg-accent sm:inline-flex lg:max-xl:px-3 lg:max-xl:text-xs"
					href="/#install"
				>
					Add to your app
					<ArrowRight aria-hidden="true" className="size-4" />
				</Link>
				<HeaderMobileMenu items={NAV_ITEMS} />
			</div>
		</header>
	);
}
