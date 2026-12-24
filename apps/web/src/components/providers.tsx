"use client";

import { Toaster } from "@blobz/ui/components/sonner";
import { RootProvider } from "fumadocs-ui/provider/next";

export default function Providers({ children }: { children: React.ReactNode }) {
	return (
		<RootProvider
			theme={{
				attribute: "class",
				defaultTheme: "dark",
				enableSystem: false,
				forcedTheme: "dark",
			}}
		>
			{children}
			<Toaster richColors theme="dark" />
		</RootProvider>
	);
}
