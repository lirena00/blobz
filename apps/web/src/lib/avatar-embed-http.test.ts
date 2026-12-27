import { expect, mock, test } from "bun:test";
import { createAvatar } from "@blobz/avatar-core";
import { handleEmbeddedAvatarRequest } from "./avatar-embed-http";

const PLATFORM_ORIGIN = "https://blobz.lirena.in";
const APPROVED_ORIGIN = "https://app.example.com";
const ENDPOINT_PATH = "/api/v1/avatars/endpoint";
const context = { params: Promise.resolve({ id: "endpoint" }) };
const success = {
	count: 1,
	limit: 5_000_000,
	ok: true,
	resetAt: new Date("2027-01-01T00:00:00Z"),
	userId: "account",
} as const;

function imageRequest(query: string) {
	const request = new Request(`${PLATFORM_ORIGIN}${ENDPOINT_PATH}?${query}`);
	// Happy DOM emulates browser-forbidden headers during Request construction.
	// Set the incoming server header explicitly so this also works in mixed suites.
	request.headers.set("Origin", APPROVED_ORIGIN);
	return request;
}

test("hosted request validates and renders an Orbes SVG with the same quota and CORS headers", async () => {
	const consume = mock(async () => success);
	const query = new URLSearchParams({
		name: "Janaki",
		options: JSON.stringify({ lighting: "aurora" }),
		size: "96",
		variant: "orbes",
	});
	const response = await handleEmbeddedAvatarRequest(
		imageRequest(query.toString()),
		context,
		PLATFORM_ORIGIN,
		consume
	);
	expect(consume).toHaveBeenCalledTimes(1);
	expect(consume).toHaveBeenCalledWith("endpoint", {
		isPlatformOrigin: false,
		origin: APPROVED_ORIGIN,
	});
	expect(response.status).toBe(200);
	expect(response.headers.get("Content-Type")).toBe(
		"image/svg+xml; charset=utf-8"
	);
	expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
		APPROVED_ORIGIN
	);
	expect(response.headers.get("RateLimit-Remaining")).toBe("4999999");
	expect(response.headers.get("Cache-Control")).toBe("no-store");
	expect(await response.text()).toBe(
		createAvatar({
			name: "Janaki",
			options: { lighting: "aurora" },
			variant: "orbes",
		}).svg.replace('width="80" height="80"', 'width="96" height="96"')
	);
});

test("invalid variants and options are rejected without consuming allowance", async () => {
	const consume = mock(async () => success);
	const queries = [
		"name=Janaki&variant=beam",
		new URLSearchParams({
			name: "Janaki",
			options: '{"layers":2}',
			variant: "concentrix",
		}).toString(),
		new URLSearchParams({
			name: "Janaki",
			options: '{"lighting":"bad"}',
			variant: "orbes",
		}).toString(),
	];
	const results = await Promise.all(
		queries.map(async (query) => {
			const response = await handleEmbeddedAvatarRequest(
				imageRequest(query),
				context,
				PLATFORM_ORIGIN,
				consume
			);
			return { body: await response.json(), status: response.status };
		})
	);
	for (const result of results) {
		expect(result.status).toBe(422);
		expect(result.body).toEqual({
			code: "invalid_request",
			error: "Invalid avatar parameters.",
		});
	}
	expect(consume).not.toHaveBeenCalled();
});

test("keeps the quota rejection response unchanged for the new variants", async () => {
	const consume = mock(
		async () =>
			({
				code: "burst_limit_exceeded",
				message: "Too many requests this minute.",
				ok: false,
				retryAfter: 60,
				status: 429,
			}) as const
	);
	const response = await handleEmbeddedAvatarRequest(
		imageRequest("name=Janaki&variant=yarnz"),
		context,
		PLATFORM_ORIGIN,
		consume
	);
	expect(response.status).toBe(429);
	expect(response.headers.get("Retry-After")).toBe("60");
	expect(await response.json()).toMatchObject({ code: "burst_limit_exceeded" });
});

test("origin and URL length rejections still happen before quota consumption", async () => {
	const consume = mock(async () => success);
	const missingOrigin = new Request(
		"https://api.example.com/api/v1/avatars/endpoint?name=Janaki"
	);
	const denied = await handleEmbeddedAvatarRequest(
		missingOrigin,
		context,
		PLATFORM_ORIGIN,
		consume
	);
	expect(denied.status).toBe(403);
	const tooLong = await handleEmbeddedAvatarRequest(
		imageRequest(`name=${"a".repeat(4096)}&variant=yarnz`),
		context,
		PLATFORM_ORIGIN,
		consume
	);
	expect(tooLong.status).toBe(414);
	expect(consume).not.toHaveBeenCalled();
});
