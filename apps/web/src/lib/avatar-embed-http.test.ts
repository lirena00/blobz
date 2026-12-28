import { expect, test } from "bun:test";
import { createAvatar } from "@blobz/avatar-core";
import {
	createAvatarRateLimiter,
	handleEmbeddedAvatarRequest,
} from "./avatar-embed-http";

const base = "https://blobz.lirena.in/api/v1/avatars";

test("public images work without an origin or account and are cacheable", async () => {
	const query = new URLSearchParams({
		name: "Janaki",
		options: JSON.stringify({ lighting: "aurora" }),
		size: "96",
		variant: "orbes",
	});
	const response = handleEmbeddedAvatarRequest(new Request(`${base}?${query}`));
	expect(response.status).toBe(200);
	expect(response.headers.get("Content-Type")).toBe(
		"image/svg+xml; charset=utf-8"
	);
	expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
	expect(response.headers.get("Cache-Control")).toBe(
		"public, max-age=3600, s-maxage=86400"
	);
	expect(response.headers.get("RateLimit-Remaining")).toBeNull();
	expect(await response.text()).toBe(
		createAvatar({
			name: "Janaki",
			options: { lighting: "aurora" },
			variant: "orbes",
		}).svg.replace('width="80" height="80"', 'width="96" height="96"')
	);
});

test("arbitrary browser origins receive the same SVG", async () => {
	const request = new Request(`${base}?name=Janaki`);
	request.headers.set("Origin", "https://app.example.com");
	const crossOrigin = handleEmbeddedAvatarRequest(request);
	const current = handleEmbeddedAvatarRequest(
		new Request(`${base}?name=Janaki`)
	);
	expect(crossOrigin.status).toBe(200);
	expect(crossOrigin.headers.get("Access-Control-Allow-Origin")).toBe("*");
	expect(await crossOrigin.text()).toBe(await current.text());
});

test("invalid variants, overrides and oversized URLs return uncached errors", async () => {
	const queries = [
		"name=Janaki&variant=beam",
		new URLSearchParams({
			name: "Janaki",
			options: '{"layers":2}',
			variant: "concentrix",
		}),
		new URLSearchParams({
			name: "Janaki",
			options: '{"lighting":"bad"}',
			variant: "orbes",
		}),
	];
	const responses = queries.map((query) =>
		handleEmbeddedAvatarRequest(new Request(`${base}?${query}`))
	);
	const errors = await Promise.all(
		responses.map((response) => response.json())
	);
	for (const response of responses) {
		expect(response.status).toBe(422);
		expect(response.headers.get("Cache-Control")).toBe("no-store");
	}
	for (const error of errors) {
		expect(error).toMatchObject({ code: "invalid_request" });
	}
	const oversized = handleEmbeddedAvatarRequest(
		new Request(`${base}?name=${"a".repeat(4096)}`)
	);
	expect(oversized.status).toBe(414);
});

test("burst protection isolates clients and resets after a minute", () => {
	const limit = createAvatarRateLimiter();
	const first = new Request(base);
	first.headers.set("x-forwarded-for", "192.0.2.1");
	const second = new Request(base);
	second.headers.set("x-forwarded-for", "192.0.2.2");
	for (let count = 0; count < 300; count += 1) {
		expect(limit(first, 1000)).toBe(0);
	}
	expect(limit(first, 1500)).toBe(60);
	expect(limit(first, 60_999)).toBe(1);
	expect(limit(second, 60_999)).toBe(0);
	expect(limit(first, 61_000)).toBe(0);
});

test("a burst across many IPs hits the instance ceiling", () => {
	const limit = createAvatarRateLimiter();
	const request = new Request(base);
	for (let client = 0; client < 10; client += 1) {
		request.headers.set("x-forwarded-for", `192.0.2.${client}`);
		for (let count = 0; count < 300; count += 1) {
			expect(limit(request, 1000)).toBe(0);
		}
	}
	request.headers.set("x-forwarded-for", "192.0.2.11");
	expect(limit(request, 1000)).toBe(60);
	expect(limit(request, 61_000)).toBe(0);
});
