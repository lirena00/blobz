import { describe, expect, test } from "bun:test";
import { createAvatar } from "@blobz/avatar-core";
import { createAvatarDataUri } from "@blobz/react";
import { renderToStaticMarkup } from "react-dom/server";
import {
	Avatar,
	AvatarArtVariantProvider,
	AvatarBadge,
	AvatarCount,
	AvatarFallback,
	AvatarGroup,
	AvatarGroupCount,
	AvatarImage,
} from "@/components/ui/avatar";
import { AvatarSelect } from "@/registry/blobz/blocks/avatar-select";
import { AvatarTeamList } from "@/registry/blobz/blocks/avatar-team-list";
import { ProfileCard } from "@/registry/blobz/components/profile-card";
import { TestimonialCard } from "@/registry/blobz/components/testimonial-card";

const AWAY_IMAGE = /aria-label="Away"[^>]*role="img"/;
const UNREAD_IMAGE = /aria-label="128 unread messages"[^>]*role="img"/;
const ONLINE_IMAGE = /aria-label="Online"[^>]*role="img"/;

describe("avatar composition", () => {
	test("passes variant-specific options through fallbacks and block avatar sources", () => {
		const source = {
			name: "Janaki",
			options: { palette: "Orchid", pattern: "burst", rays: 9 },
			variant: "concentrix",
		} as const;
		const expected = createAvatarDataUri(createAvatar(source).svg);
		const markup = renderToStaticMarkup(
			<>
				<Avatar>
					<AvatarFallback {...source} />
				</Avatar>
				<ProfileCard avatar={source} name="Janaki" />
			</>
		);
		expect(markup.split(expected)).toHaveLength(3);
		expect(markup).not.toContain("options=");
	});

	test("supports an artwork preference without changing the root surface variant", () => {
		const markup = renderToStaticMarkup(
			<AvatarArtVariantProvider variant="concentrix">
				<Avatar variant="outline">
					<AvatarFallback name="Janaki" />
				</Avatar>
				<Avatar>
					<AvatarFallback name="Vikram" variant="yarnz" />
				</Avatar>
			</AvatarArtVariantProvider>
		);
		expect(markup).toContain('data-variant="outline"');
		expect(markup).toContain('alt="Concentrix avatar for janaki"');
		expect(markup).toContain('alt="Yarnz avatar for vikram"');
	});

	test("renders a generated fallback with the inherited frame and an accessible description", () => {
		const markup = renderToStaticMarkup(
			<Avatar frame="square" size="lg">
				<AvatarFallback alt="Janaki avatar" name="Janaki" />
			</Avatar>
		);
		expect(markup).toContain('data-frame="square"');
		expect(markup).toContain('data-blobz-source="generated"');
		expect(markup).toContain('alt="Janaki avatar"');
		expect(markup).toContain('data-slot="avatar-fallback"');
	});

	test("keeps custom fallback children and supports numeric seeds", () => {
		const text = renderToStaticMarkup(
			<Avatar>
				<AvatarFallback name="Lirena">LR</AvatarFallback>
			</Avatar>
		);
		expect(text).toContain(">LR</span>");
		expect(text).not.toContain("data-blobz-source");
		const generated = renderToStaticMarkup(
			<Avatar>
				<AvatarFallback name={0} />
			</Avatar>
		);
		expect(generated).toContain('data-blobz-source="generated"');
	});

	test("renders the generated face in server HTML while an image is unavailable", () => {
		const markup = renderToStaticMarkup(
			<Avatar>
				<AvatarImage alt="Lirena" src="https://example.com/avatar.jpg" />
				<AvatarFallback name="Lirena" />
			</Avatar>
		);
		expect(markup).toContain('data-slot="avatar-fallback"');
		expect(markup).toContain('data-blobz-source="generated"');
	});

	test("labels status and the full unread count as images while capping its visible value", () => {
		const markup = renderToStaticMarkup(
			<Avatar>
				<AvatarFallback alt="" name="Vikram" />
				<AvatarBadge status="away" />
				<AvatarCount count={128} />
			</Avatar>
		);
		expect(markup).toMatch(AWAY_IMAGE);
		expect(markup).toMatch(UNREAD_IMAGE);
		expect(markup).not.toContain('role="status"');
		expect(markup).toContain(">99+</span>");
		expect(renderToStaticMarkup(<AvatarCount count={0} />)).toBe("");
		expect(renderToStaticMarkup(<AvatarCount count={Number.NaN} />)).toBe("");
	});

	test("leaves an unlabelled custom badge without a role", () => {
		const markup = renderToStaticMarkup(
			<AvatarBadge>
				<span>★</span>
			</AvatarBadge>
		);
		expect(markup).not.toContain("role=");
	});

	test("gives group counts a useful accessible name and hides invalid counts", () => {
		const markup = renderToStaticMarkup(
			<AvatarGroup aria-label="Project team">
				<Avatar>
					<AvatarFallback alt="" name="Kalpana" />
				</Avatar>
				<AvatarGroupCount count={4} />
			</AvatarGroup>
		);
		expect(markup).toContain('aria-label="Project team"');
		expect(markup).toContain('aria-label="4 more people"');
		expect(renderToStaticMarkup(<AvatarGroupCount count={-1} />)).toBe("");
	});

	test("renders team identities, roles, and status through the shared primitives", () => {
		const markup = renderToStaticMarkup(
			<AvatarTeamList
				aria-label="Engineering team"
				members={[
					{
						avatar: { name: "Ritu", src: "https://example.com/avatar.jpg" },
						description: "ritu@example.com",
						id: "ritu",
						name: "Ritu",
						role: "Lead",
						status: "online",
					},
				]}
			/>
		);
		expect(markup).toContain("ritu@example.com");
		expect(markup).toContain("Lead");
		expect(markup).toMatch(ONLINE_IMAGE);
		expect(markup).not.toContain('role="status"');
		expect(markup).toContain('data-slot="avatar-profile"');
	});

	test("renders a labelled person selector with its initial identity", () => {
		const markup = renderToStaticMarkup(
			<AvatarSelect
				defaultValue="raj"
				items={[
					{
						avatar: { name: "Raj" },
						description: "Product designer",
						id: "raj",
						name: "Raj",
					},
				]}
			/>
		);
		expect(markup).toContain('aria-label="Select a person"');
		expect(markup).toContain("Product designer");
		expect(markup).toContain('data-slot="avatar-profile"');
	});
});

describe("profile and testimonial cards", () => {
	test("preserves quotation and attribution semantics for long content", () => {
		const quote = "A thoughtful detail. ".repeat(30);
		const markup = renderToStaticMarkup(
			<TestimonialCard
				attribution="Design team"
				avatar={{ name: "Example" }}
				name="Example customer"
				quote={quote}
			/>
		);
		expect(markup).toContain("<figure");
		expect(markup).toContain("<blockquote");
		expect(markup).toContain(quote);
		expect(markup).toContain("<figcaption");
		expect(markup).toContain("Design team");
		expect(markup).not.toContain('role="Design team"');
	});

	test("omits empty profile sections and composes supplied actions", () => {
		const minimal = renderToStaticMarkup(
			<ProfileCard avatar={{ name: "Janaki" }} name="Janaki Ammal" />
		);
		expect(minimal).toContain("<h3");
		expect(minimal).not.toContain('data-slot="card-content"');
		expect(minimal).not.toContain('data-slot="card-footer"');
		const complete = renderToStaticMarkup(
			<ProfileCard
				actions={<a href="https://www.lirena.in">Visit website</a>}
				avatar={{ name: "Lirena" }}
				bio="A short introduction."
				description="Design & development"
				name="Lirena"
				variant="featured"
			/>
		);
		expect(complete).toContain("A short introduction.");
		expect(complete).toContain('href="https://www.lirena.in"');
		expect(complete).toContain('data-slot="card-footer"');
		expect(complete).not.toContain('role="Design &amp; development"');
	});
});
