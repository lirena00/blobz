import { isAdmin } from "@blobz/auth";
import { avatarTraffic } from "@blobz/db/schema/api";
import { desc, eq, ne, sql } from "drizzle-orm";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import SignInForm from "@/components/sign-in-form";
import { ENV } from "@/env.server";
import { auth, db } from "@/services";
import { BlockButton, RefreshButton } from "./controls";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "API traffic | Blobz",
};

const pageSize = 50;
const count = new Intl.NumberFormat("en-US");
const time = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: "UTC",
});

async function adminSession() {
	if (!ENV.BLOBZ_ADMIN_ID) {
		notFound();
	}
	const session = await auth.api.getSession({ headers: await headers() });
	if (session && !isAdmin(ENV, session.user)) {
		notFound();
	}
	return session;
}

async function changeBlock(form: FormData) {
	"use server";
	if (!(await adminSession())) {
		notFound();
	}
	const origin = form.get("origin");
	const action = form.get("action");
	if (
		typeof origin !== "string" ||
		!origin ||
		origin.length > 255 ||
		(action !== "block" && action !== "unblock")
	) {
		throw new Error("Invalid origin or action.");
	}
	await db
		.update(avatarTraffic)
		.set({ blocked: action === "block" })
		.where(eq(avatarTraffic.origin, origin));
	revalidatePath("/admin");
}

async function trafficPage(page: number) {
	const [totals, origins, busiest] = await Promise.all([
		db
			.select({
				blocked:
					sql<number>`coalesce(sum(${avatarTraffic.blockedRequests}), 0)`.mapWith(
						Number
					),
				requests:
					sql<number>`coalesce(sum(${avatarTraffic.requests}), 0)`.mapWith(
						Number
					),
				rows: sql<number>`count(*)`.mapWith(Number),
				sites:
					sql<number>`count(*) filter (where ${avatarTraffic.origin} <> '')`.mapWith(
						Number
					),
				unknown:
					sql<number>`coalesce(sum(${avatarTraffic.requests}) filter (where ${avatarTraffic.origin} = ''), 0)`.mapWith(
						Number
					),
			})
			.from(avatarTraffic),
		db
			.select()
			.from(avatarTraffic)
			.orderBy(
				desc(avatarTraffic.blocked),
				desc(avatarTraffic.requests),
				avatarTraffic.origin
			)
			.limit(pageSize)
			.offset((page - 1) * pageSize),
		db
			.select({
				origin: avatarTraffic.origin,
				requests: avatarTraffic.requests,
			})
			.from(avatarTraffic)
			.where(ne(avatarTraffic.origin, ""))
			.orderBy(desc(avatarTraffic.requests), avatarTraffic.origin)
			.limit(5),
	]);
	return { busiest, origins, totals: totals[0] };
}

function TrafficOverview({
	totals,
	busiest,
}: Pick<Awaited<ReturnType<typeof trafficPage>>, "totals" | "busiest">) {
	const blockedShare = totals.requests ? totals.blocked / totals.requests : 0;
	const peak = busiest[0]?.requests || 1;
	return (
		<div className="mt-7 grid rounded-3xl bg-card shadow-float md:grid-cols-[2fr_3fr]">
			<section className="min-w-0 p-5 sm:p-7">
				<h2 className="font-medium text-muted-foreground text-sm">
					All-time requests
				</h2>
				<p className="wrap-anywhere mt-1 font-semibold text-5xl tabular-nums tracking-tight">
					{count.format(totals.requests)}
				</p>
				<div
					aria-hidden="true"
					className="mt-5 flex h-3 overflow-hidden rounded-full bg-accent"
				>
					{totals.requests > 0 && (
						<>
							<div className="flex-1 bg-[#61cf9f]" />
							<div
								className="bg-destructive"
								style={{ width: `${blockedShare * 100}%` }}
							/>
						</>
					)}
				</div>
				<dl className="mt-4 grid grid-cols-[1fr_auto] items-baseline gap-y-3 text-sm tabular-nums">
					<dt className="flex items-center gap-2">
						<span className="size-2.5 rounded-full bg-[#61cf9f]" /> Allowed
					</dt>
					<dd className="text-right font-medium">
						{count.format(totals.requests - totals.blocked)}
					</dd>
					<dt className="flex items-center gap-2">
						<span className="size-2.5 rounded-full bg-destructive" /> Blocked
						<span className="text-muted-foreground text-xs">
							{blockedShare.toLocaleString("en-US", {
								maximumFractionDigits: 1,
								style: "percent",
							})}
						</span>
					</dt>
					<dd className="text-right font-medium">
						{count.format(totals.blocked)}
					</dd>
					<dt className="mt-2 border-t pt-4 text-muted-foreground">
						Known origins
					</dt>
					<dd className="mt-2 border-t pt-4 text-right font-medium">
						{count.format(totals.sites)}
					</dd>
					<dt className="text-muted-foreground">Requests without an origin</dt>
					<dd className="text-right font-medium">
						{count.format(totals.unknown)}
					</dd>
				</dl>
			</section>
			<section className="min-w-0 border-t p-5 sm:p-7 md:border-t-0 md:border-l">
				<h2 className="font-semibold text-lg tracking-tight">Top origins</h2>
				{busiest.length ? (
					<ol className="mt-5 grid gap-4">
						{busiest.map(({ origin, requests }) => (
							<li key={origin}>
								<div className="flex items-center justify-between gap-4 text-sm">
									<span className="truncate" title={origin}>
										{origin}
									</span>
									<span className="font-medium tabular-nums">
										{count.format(requests)}
									</span>
								</div>
								<div
									aria-hidden="true"
									className="mt-2 h-2 overflow-hidden rounded-full bg-accent"
								>
									<div
										className="h-full rounded-full bg-link"
										style={{ width: `${(requests / peak) * 100}%` }}
									/>
								</div>
							</li>
						))}
					</ol>
				) : (
					<p className="mt-3 text-muted-foreground text-sm">
						No requests from known origins yet.
					</p>
				)}
			</section>
		</div>
	);
}

function TrafficTable({
	origins,
}: {
	readonly origins: (typeof avatarTraffic.$inferSelect)[];
}) {
	return (
		<div className="overflow-hidden rounded-3xl bg-card">
			<table className="w-full table-fixed text-sm">
				<thead className="hidden text-muted-foreground text-xs sm:table-header-group">
					<tr className="border-b">
						<th className="p-4 text-left font-medium sm:pl-7">Origin</th>
						<th className="w-32 p-2 text-right font-medium">Requests</th>
						<th className="hidden w-28 p-3 text-right font-medium sm:table-cell">
							Blocked
						</th>
						<th className="hidden w-48 p-3 text-left font-medium md:table-cell">
							Last seen (UTC)
						</th>
						<th className="w-32 p-3 text-right font-medium">Action</th>
					</tr>
				</thead>
				<tbody className="divide-y">
					{origins.map(
						({ origin, requests, blocked, blockedRequests, lastSeen }) => (
							<tr key={origin}>
								<th
									className="wrap-anywhere py-4 pr-1 pl-4 text-left font-medium sm:pl-7"
									scope="row"
								>
									{origin || "Unknown source"}
									{blocked ? (
										<span className="mt-1 block text-destructive text-xs">
											Blocked
										</span>
									) : null}
									<span className="mt-2 block text-xs tabular-nums sm:hidden">
										{count.format(requests)} requests
										<span className="text-muted-foreground">
											{" · "}
											{count.format(blockedRequests)} blocked
										</span>
									</span>
									<span className="mt-1 block text-muted-foreground text-xs md:hidden">
										{time.format(lastSeen)} UTC
									</span>
								</th>
								<td className="hidden p-2 text-right tabular-nums sm:table-cell">
									{count.format(requests)}
								</td>
								<td className="hidden p-3 text-right tabular-nums sm:table-cell">
									{count.format(blockedRequests)}
								</td>
								<td className="hidden p-3 text-muted-foreground md:table-cell">
									{time.format(lastSeen)}
								</td>
								<td className="w-24 p-3 text-right sm:w-auto">
									{origin ? (
										<form action={changeBlock}>
											<input name="origin" type="hidden" value={origin} />
											<BlockButton blocked={blocked} origin={origin} />
										</form>
									) : (
										<span className="text-muted-foreground">—</span>
									)}
								</td>
							</tr>
						)
					)}
				</tbody>
			</table>
		</div>
	);
}

export default async function AdminPage({
	searchParams,
}: {
	readonly searchParams: Promise<{ page?: string }>;
}) {
	const session = await adminSession();
	const params = await searchParams;
	if (!session) {
		return (
			<main className="site-container grid min-h-svh max-w-md items-center pt-24 pb-10">
				<SignInForm />
			</main>
		);
	}
	const page = Number(params.page ?? 1);
	if (!Number.isSafeInteger(page) || page < 1 || page > 100_000) {
		notFound();
	}
	const { totals, origins, busiest } = await trafficPage(page);
	const pages = Math.ceil(totals.rows / pageSize);
	return (
		<main className="site-container pt-24 pb-20 sm:pt-28">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="section-title">API traffic</h1>
				<RefreshButton />
			</header>
			<TrafficOverview busiest={busiest} totals={totals} />
			<h2 className="mt-9 font-semibold text-2xl tracking-tight">
				All origins
			</h2>
			<p className="mt-2 mb-5 text-muted-foreground text-sm leading-6">
				Blobz uses the Origin header or referring website. Requests without
				either appear as unknown.
			</p>
			{origins.length === 0 ? (
				<p className="rounded-2xl bg-card p-6 text-sm">
					No requests recorded on this page.
				</p>
			) : (
				<TrafficTable origins={origins} />
			)}
			{pages > 1 || page > 1 ? (
				<nav
					aria-label="Traffic pages"
					className="mt-6 flex items-center justify-center gap-4 text-sm"
				>
					{page > 1 ? (
						<Link
							aria-label="Previous page"
							href={{ pathname: "/admin", query: { page: page - 1 } }}
						>
							<ArrowLeft size={18} />
						</Link>
					) : null}
					{page} / {pages}
					{page < pages ? (
						<Link
							aria-label="Next page"
							href={{ pathname: "/admin", query: { page: page + 1 } }}
						>
							<ArrowRight size={18} />
						</Link>
					) : null}
				</nav>
			) : null}
		</main>
	);
}
