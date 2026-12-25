import { notFound } from "next/navigation";
import { createBlobzOgImage } from "@/components/og/blobz-og-image";
import { LEGAL_LINKS } from "@/lib/legal-pages";

export const revalidate = false;

export function generateStaticParams() {
	return LEGAL_LINKS.map(({ href }) => ({ slug: href.slice(1) }));
}

export async function GET(
	_req: Request,
	{ params }: { readonly params: Promise<{ slug: string }> }
) {
	const { slug } = await params;
	const page = LEGAL_LINKS.find(({ href }) => href === `/${slug}`);
	if (!page) {
		notFound();
	}
	return createBlobzOgImage({ seed: page.href, title: page.label });
}
