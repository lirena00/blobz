"use client";

import { Toaster } from "@blobz/ui/components/sonner";
import { RootProvider } from "fumadocs-ui/provider/next";
import { SiteVariantProvider } from "./site-variant";

export default function Providers({ children }: { children: React.ReactNode }) {
	return (
		<RootProvider theme={{ enabled: false }}>
			<SiteVariantProvider>{children}</SiteVariantProvider>
			<Toaster richColors theme="dark" />
		</RootProvider>
	);
}
