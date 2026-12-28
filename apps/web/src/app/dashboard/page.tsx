import { apiEntitlement } from "@blobz/db/schema/api";
import { getSessionCookie } from "better-auth/cookies";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, db } from "../../services";
import CancelSubscription from "./cancel-subscription";

const description = "Manage an existing subscription.";

export const metadata: Metadata = {
	alternates: { canonical: "/dashboard" },
	description,
	openGraph: {
		description,
		siteName: "Blobz",
		title: "Manage subscription",
		type: "website",
		url: "/dashboard",
	},
	robots: { follow: false, index: false },
	title: "Manage subscription",
	twitter: {
		card: "summary_large_image",
		description,
		title: "Manage subscription",
	},
};

export default async function DashboardPage() {
	const requestHeaders = await headers();
	const session = getSessionCookie(requestHeaders)
		? await auth.api.getSession({ headers: requestHeaders })
		: null;
	if (!session?.user) {
		redirect("/login");
	}
	const [subscription] = await db
		.select()
		.from(apiEntitlement)
		.where(eq(apiEntitlement.userId, session.user.id));
	if (subscription?.status !== "active" || !subscription.subscriptionId) {
		redirect("/create");
	}
	return (
		<main className="site-container max-w-2xl pt-32 pb-24">
			<h1 className="section-title">Manage subscription</h1>
			<p className="my-5 text-muted-foreground text-sm">
				You can stop renewal and continue using the public API.
			</p>
			<CancelSubscription
				cancelAtPeriodEnd={subscription.cancelAtPeriodEnd}
				periodEnd={subscription.periodEnd?.toISOString() ?? null}
			/>
		</main>
	);
}
