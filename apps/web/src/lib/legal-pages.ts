import type { Metadata } from "next";

export const LEGAL_LINKS = [
	{ href: "/privacy-policy", label: "Privacy policy" },
	{ href: "/terms-and-conditions", label: "Terms & conditions" },
	{ href: "/cookie-policy", label: "Cookie policy" },
	{ href: "/refund-policy", label: "Refund policy" },
] as const;

export function legalMetadata(
	href: (typeof LEGAL_LINKS)[number]["href"],
	description: string
): Metadata {
	const page = LEGAL_LINKS.find((item) => item.href === href);
	if (!page) {
		throw new Error(`Unknown legal page: ${href}`);
	}
	const title = `${page.label} | Blobz`;
	const image = {
		alt: title,
		height: 630,
		url: `/og/legal${href}/image.png`,
		width: 1200,
	};
	return {
		alternates: { canonical: href },
		description,
		openGraph: {
			description,
			images: [image],
			siteName: "Blobz",
			title,
			type: "website",
			url: href,
		},
		title,
		twitter: {
			card: "summary_large_image",
			description,
			images: [image],
			title,
		},
	};
}
