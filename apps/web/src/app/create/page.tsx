import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { parsePlaygroundQuery } from "@/lib/avatar-embed";
import { BlobzCreator } from "./blobz-creator";

export const metadata: Metadata = {
	alternates: { canonical: "/create" },
	description:
		"Customize an avatar, copy its public URL or code, and export it as PNG or SVG.",
	openGraph: {
		description:
			"Generate a Blobz from any string, customize it, and export it as PNG or SVG.",
		siteName: "Blobz",
		title: "Create your Blobz",
		type: "website",
		url: "/create",
	},
	title: "Create your Blobz",
	twitter: {
		card: "summary_large_image",
		description:
			"Generate a Blobz from any string, customize it, and export it as PNG or SVG.",
		title: "Create your Blobz",
	},
};

export default async function CreatePage({
	searchParams,
}: {
	readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const initial = parsePlaygroundQuery(await searchParams);
	return (
		<>
			<BlobzCreator initial={initial} />
			<SiteFooter />
		</>
	);
}
