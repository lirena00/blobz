import { createBlobzOgImage, OG_SIZE } from "@/components/og/blobz-og-image";

export const alt = "Blobz Manage subscription";
export const contentType = "image/png";
export const size = OG_SIZE;

export default function OpenGraphImage() {
	return createBlobzOgImage({
		seed: "dashboard",
		title: "Manage subscription",
	});
}
