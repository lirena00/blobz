"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { useFormStatus } from "react-dom";

export function RefreshButton() {
	const router = useRouter();
	const [pending, startTransition] = useTransition();
	const refresh = useCallback(() => {
		startTransition(() => router.refresh());
	}, [router]);
	return (
		<button
			className="group site-action bg-secondary hover:bg-accent"
			disabled={pending}
			onClick={refresh}
			type="button"
		>
			<RefreshCw
				aria-hidden="true"
				className="size-4 motion-safe:group-disabled:animate-spin"
			/>
			{pending ? "Refreshing…" : "Refresh"}
		</button>
	);
}

export function BlockButton({
	blocked,
	origin,
}: {
	readonly blocked: boolean;
	readonly origin: string;
}) {
	const { pending } = useFormStatus();
	const label = blocked ? "Unblock" : "Block";
	return (
		<button
			aria-label={`${label} ${origin}`}
			className="site-action bg-secondary px-3 text-xs hover:bg-accent disabled:opacity-60"
			disabled={pending}
			name="action"
			type="submit"
			value={blocked ? "unblock" : "block"}
		>
			{pending ? "Saving…" : <span>{label}</span>}
		</button>
	);
}
