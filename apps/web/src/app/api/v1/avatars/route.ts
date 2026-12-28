import { ENV } from "@/env.server";
import {
	handleEmbeddedAvatarRequest,
	limitRequest,
} from "@/lib/avatar-embed-http";
import { recordRequest, requestOrigin } from "@/lib/avatar-traffic";
import { db } from "@/services";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PENDING_WRITES = 16;
let pendingWrites = 0;

export async function GET(request: Request) {
	const retryAfter = limitRequest(request);
	if (!ENV.BLOBZ_ADMIN_ID) {
		return handleEmbeddedAvatarRequest(request, retryAfter);
	}
	const headers = {
		"Access-Control-Allow-Origin": "*",
		"Access-Control-Expose-Headers": "Retry-After",
		"Cache-Control": "no-store",
	};
	if (pendingWrites >= MAX_PENDING_WRITES) {
		if (retryAfter > 0) {
			return handleEmbeddedAvatarRequest(request, retryAfter);
		}
		return Response.json(
			{ code: "busy", error: "Try again shortly." },
			{ headers: { ...headers, "Retry-After": "5" }, status: 503 }
		);
	}
	let blocked: boolean;
	pendingWrites += 1;
	try {
		blocked = await recordRequest(db, requestOrigin(request.headers));
	} catch {
		return Response.json(
			{
				code: "unavailable",
				error: "Traffic checks are temporarily unavailable.",
			},
			{ headers: { ...headers, "Retry-After": "5" }, status: 503 }
		);
	} finally {
		pendingWrites -= 1;
	}
	if (blocked) {
		return Response.json(
			{
				code: "origin_blocked",
				error: "Requests from this origin are blocked.",
			},
			{ headers, status: 403 }
		);
	}
	const response = handleEmbeddedAvatarRequest(request, retryAfter);
	// A shared cache could serve the same image to a blocked site.
	response.headers.set("Cache-Control", "no-store");
	return response;
}

export function OPTIONS() {
	return new Response(null, {
		headers: {
			"Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
			"Access-Control-Allow-Origin": "*",
			"Access-Control-Max-Age": "86400",
			Allow: "GET, HEAD, OPTIONS",
		},
		status: 204,
	});
}
