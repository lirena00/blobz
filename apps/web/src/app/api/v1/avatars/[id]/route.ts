import { ENV } from "@/env.server";
import { consumeEmbeddedAvatarRequest } from "@/lib/api-platform";
import { handleEmbeddedAvatarRequest } from "@/lib/avatar-embed-http";
import { db } from "@/services";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
	params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
	return await handleEmbeddedAvatarRequest(
		request,
		context,
		ENV.BETTER_AUTH_URL,
		(id, requestOrigin) =>
			consumeEmbeddedAvatarRequest(
				db,
				id,
				requestOrigin.origin,
				requestOrigin.isPlatformOrigin
			)
	);
}
