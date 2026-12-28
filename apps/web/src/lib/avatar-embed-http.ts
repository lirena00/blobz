import { isIP } from "node:net";
import {
	MAX_AVATAR_URL_LENGTH,
	parseEmbedAvatarQuery,
	renderEmbeddedAvatar,
} from "./avatar-embed";

const WINDOW_MS = 60_000;
const REQUESTS_PER_IP = 300;
const REQUESTS_PER_INSTANCE = 3000;

const errorHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Expose-Headers": "Retry-After",
	"Cache-Control": "no-store",
} as const;

// Count only requests reaching this instance. Cache hits never need a render.
export function createAvatarRateLimiter() {
	const counts = new Map<string, number>();
	let windowEnd = 0;
	let total = 0;

	return (request: Request, now = Date.now()): number => {
		if (now >= windowEnd) {
			windowEnd = now + WINDOW_MS;
			counts.clear();
			total = 0;
		}
		// Vercel overwrites this header. A missing or malformed address shares one bucket.
		const forwarded = request.headers.get("x-forwarded-for")?.trim() ?? "";
		const ip = isIP(forwarded) ? forwarded : "unknown";
		const count = counts.get(ip) ?? 0;
		if (count >= REQUESTS_PER_IP || total >= REQUESTS_PER_INSTANCE) {
			return Math.ceil((windowEnd - now) / 1000);
		}
		counts.set(ip, count + 1);
		total += 1;
		return 0;
	};
}

export const limitRequest = createAvatarRateLimiter();

export function handleEmbeddedAvatarRequest(
	request: Request,
	retryAfter = limitRequest(request)
): Response {
	if (retryAfter > 0) {
		return Response.json(
			{
				code: "burst_limit_exceeded",
				error: "Too many requests. Try again shortly.",
			},
			{
				headers: { ...errorHeaders, "Retry-After": String(retryAfter) },
				status: 429,
			}
		);
	}
	if (request.url.length > MAX_AVATAR_URL_LENGTH) {
		return Response.json(
			{ code: "invalid_request", error: "Image URL is too long." },
			{ headers: errorHeaders, status: 414 }
		);
	}
	const options = parseEmbedAvatarQuery(new URL(request.url).searchParams);
	if (!options) {
		return Response.json(
			{ code: "invalid_request", error: "Invalid avatar parameters." },
			{ headers: errorHeaders, status: 422 }
		);
	}
	return new Response(renderEmbeddedAvatar(options), {
		headers: {
			"Access-Control-Allow-Origin": "*",
			"Cache-Control": "public, max-age=3600, s-maxage=86400",
			"Content-Type": "image/svg+xml; charset=utf-8",
			"X-Content-Type-Options": "nosniff",
		},
		status: 200,
	});
}
