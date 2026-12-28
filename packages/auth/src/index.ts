import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import type { Database } from "@blobz/db";
import {
	account,
	authRelations,
	session,
	user,
	verification,
} from "@blobz/db/schema/auth";
import { dodopayments, webhooks } from "@dodopayments/better-auth";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import DodoPayments from "dodopayments";

export interface AuthConfig {
	BETTER_AUTH_SECRET: string;
	BETTER_AUTH_URL: string;
	BLOBZ_ADMIN_ID?: string;
	DODO_PAYMENTS_API_KEY?: string;
	DODO_PAYMENTS_ENVIRONMENT?: "test_mode" | "live_mode";
	DODO_PAYMENTS_WEBHOOK_SECRET?: string;
}

const schema = { account, authRelations, session, user, verification };

export function isAdmin(
	env: Pick<AuthConfig, "BLOBZ_ADMIN_ID">,
	identity: { id: string; emailVerified: boolean }
): boolean {
	return identity.emailVerified && identity.id === env.BLOBZ_ADMIN_ID;
}

export function createDodoClient(env: AuthConfig): DodoPayments | null {
	if (!(env.DODO_PAYMENTS_API_KEY && env.DODO_PAYMENTS_WEBHOOK_SECRET)) {
		return null;
	}

	return new DodoPayments({
		bearerToken: env.DODO_PAYMENTS_API_KEY,
		environment: env.DODO_PAYMENTS_ENVIRONMENT ?? "test_mode",
	});
}

export function createAuth(
	env: AuthConfig,
	database: Database,
	dodoClient: DodoPayments | null,
	onDodoWebhook: (payload: unknown) => Promise<void>
) {
	return betterAuth({
		baseURL: env.BETTER_AUTH_URL,
		database: drizzleAdapter(database, {
			provider: "pg",
			schema,
		}),
		emailAndPassword: {
			disableSignUp: true,
			enabled: true,
			requireEmailVerification: true,
		},
		plugins: [
			...(dodoClient && env.DODO_PAYMENTS_WEBHOOK_SECRET
				? [
						dodopayments({
							client: dodoClient,
							use: [
								webhooks({
									onPayload: onDodoWebhook,
									webhookKey: env.DODO_PAYMENTS_WEBHOOK_SECRET,
								}),
							],
						}),
					]
				: []),
			nextCookies(),
		],
		rateLimit: { enabled: true },
		secret: env.BETTER_AUTH_SECRET,
		trustedOrigins: [env.BETTER_AUTH_URL],
	});
}

export type Session = ReturnType<typeof createAuth>["$Infer"]["Session"];
