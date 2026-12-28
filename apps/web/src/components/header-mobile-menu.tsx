"use client";

import { Button } from "@blobz/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@blobz/ui/components/dropdown-menu";
import { Menu } from "lucide-react";
import Link from "next/link";

import { GITHUB_REPOSITORY_URL } from "@/lib/site";
import type { NavItem } from "./header";

export function HeaderMobileMenu({
	items,
}: {
	readonly items: readonly NavItem[];
}) {
	return (
		<div className="lg:hidden">
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							aria-label="Open navigation menu"
							className="size-11 rounded-full bg-card"
							size="icon-lg"
							type="button"
							variant="ghost"
						/>
					}
				>
					<Menu aria-hidden="true" />
				</DropdownMenuTrigger>
				<DropdownMenuContent
					align="end"
					className="min-w-52 rounded-2xl p-2"
					sideOffset={12}
				>
					<DropdownMenuGroup>
						{items.map(({ href, label }) => (
							<DropdownMenuItem
								className="min-h-11"
								key={label}
								render={<Link href={href} />}
							>
								{label}
							</DropdownMenuItem>
						))}
						<DropdownMenuItem
							className="min-h-11"
							render={<Link href="/#install" />}
						>
							Add to your app
						</DropdownMenuItem>
						<DropdownMenuItem
							className="min-h-11"
							render={
								<a
									href={GITHUB_REPOSITORY_URL}
									rel="noopener noreferrer"
									target="_blank"
								/>
							}
						>
							GitHub
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
