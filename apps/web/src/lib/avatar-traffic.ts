import type { Database } from "@blobz/db";
import { avatarTraffic } from "@blobz/db/schema/api";
import { sql } from "drizzle-orm";

export function requestOrigin(headers: Headers): string {
	const source = headers.get("origin") ?? headers.get("referer");
	if (!source || source.length > 4096 || !URL.canParse(source)) {
		return "";
	}
	const url = new URL(source);
	if (
		(url.protocol !== "https:" && url.protocol !== "http:") ||
		url.username ||
		url.password ||
		url.origin.length > 255
	) {
		return "";
	}
	return url.origin;
}

// One atomic write records the request and reads the current block decision.
export async function recordRequest(
	db: Database,
	origin: string
): Promise<boolean> {
	const [result] = await db
		.insert(avatarTraffic)
		.values({ origin, requests: 1 })
		.onConflictDoUpdate({
			set: {
				blockedRequests: sql`${avatarTraffic.blockedRequests} + CASE WHEN ${avatarTraffic.blocked} THEN 1 ELSE 0 END`,
				lastSeen: sql`now()`,
				requests: sql`${avatarTraffic.requests} + 1`,
			},
			target: avatarTraffic.origin,
		})
		.returning({ blocked: avatarTraffic.blocked });
	return result.blocked;
}
