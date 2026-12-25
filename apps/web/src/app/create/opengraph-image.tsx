import { createBlobzOgImage, OG_SIZE } from "@/components/og/blobz-og-image";

export const alt = "Blobz avatar playground";
export const contentType = "image/png";
export const size = OG_SIZE;

export default function OpenGraphImage() {
	return createBlobzOgImage({ seed: "create", title: "Avatar playground" });
}
