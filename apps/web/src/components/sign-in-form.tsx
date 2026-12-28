"use client";

import { Input } from "@blobz/ui/components/input";
import { Spinner } from "@blobz/ui/components/spinner";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { DEMO_PEOPLE } from "@/lib/demo-people";
import { StickerOutline } from "./landing/hero-sticker-field";
import { SiteAvatar } from "./site-variant";

const stickers = [
	[DEMO_PEOPLE.janakiAmmal, "#61cf9f", "-14deg"],
	[DEMO_PEOPLE.vikramSarabhai, "#ffbd65", "6deg"],
	[DEMO_PEOPLE.kalpanaChawla, "#f49cb9", "14deg"],
] as const;

function AdminStickers() {
	return (
		<div aria-hidden="true" className="mb-5 flex items-center justify-center">
			<svg aria-hidden="true" className="absolute size-0">
				<StickerOutline id="admin-sticker" radius={4} />
			</svg>
			{stickers.map(([name, color, rotate]) => (
				<SiteAvatar
					alt=""
					className="overflow-visible odd:translate-y-2 even:z-1"
					frame="square"
					key={name}
					name={name}
					palette={["transparent", color]}
					size={64}
					style={{
						filter: "url(#admin-sticker) drop-shadow(0 4px 3px #0003)",
						rotate,
					}}
					transparentBackground
				/>
			))}
		</div>
	);
}

export default function SignInForm() {
	const router = useRouter();
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);
	const [visible, setVisible] = useState(false);
	const togglePassword = useCallback(() => setVisible((value) => !value), []);

	const signIn = async (form: FormData) => {
		setPending(true);
		setError("");
		try {
			const result = await authClient.signIn.email({
				email: String(form.get("email")).trim(),
				password: String(form.get("password")),
				rememberMe: false,
			});
			if (result.error) {
				setError(
					result.error.status === 429
						? "Too many attempts. Wait a moment and try again."
						: "Check your email and password."
				);
				return;
			}
			router.refresh();
		} catch {
			setError("Sign-in is unavailable. Try again shortly.");
		} finally {
			setPending(false);
		}
	};

	return (
		<form
			action={signIn}
			className="flex flex-col gap-5 rounded-3xl bg-card p-6 shadow-float sm:p-9"
		>
			<div className="mb-2 text-center">
				<AdminStickers />
				<h1 className="section-title">Blobz admin</h1>
				<p className="mt-2 text-muted-foreground text-sm">
					Sign in to manage API traffic.
				</p>
			</div>
			<label className="grid gap-2 font-medium text-sm" htmlFor="admin-email">
				Email
				<Input
					autoComplete="username"
					className="h-12 rounded-2xl bg-background px-4"
					id="admin-email"
					name="email"
					required
					type="email"
				/>
			</label>
			<div className="grid gap-2 font-medium text-sm">
				<label htmlFor="admin-password">Password</label>
				<div className="relative">
					<Input
						autoComplete="current-password"
						className="h-12 rounded-2xl bg-background pr-12 pl-4"
						id="admin-password"
						name="password"
						required
						type={visible ? "text" : "password"}
					/>
					<button
						aria-controls="admin-password"
						aria-label={visible ? "Hide password" : "Show password"}
						className="absolute top-0 right-1 grid size-12 place-items-center rounded-full text-muted-foreground hover:text-foreground"
						onClick={togglePassword}
						type="button"
					>
						{visible ? (
							<EyeOff aria-hidden="true" size={18} />
						) : (
							<Eye aria-hidden="true" size={18} />
						)}
					</button>
				</div>
			</div>
			{error ? (
				<p className="text-destructive text-sm" role="alert">
					{error}
				</p>
			) : null}
			<button
				className="site-action mt-1 min-h-12 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
				disabled={pending}
				type="submit"
			>
				{pending ? "Signing in…" : "Sign in"}
				{pending ? (
					<Spinner aria-hidden="true" />
				) : (
					<ArrowRight aria-hidden="true" size={16} />
				)}
			</button>
		</form>
	);
}
