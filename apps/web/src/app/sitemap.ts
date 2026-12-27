import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
	const paths = [
		"/",
		"/create",
		"/socials",
		"/privacy-policy",
		"/terms-and-conditions",
		"/cookie-policy",
		"/refund-policy",
	];

	return [
		...paths.map((path) => ({ url: new URL(path, SITE_URL).toString() })),
		...source.getPages().map((page) => ({
			lastModified: page.data.lastUpdated,
			url: new URL(page.url, SITE_URL).toString(),
		})),
	];
}
