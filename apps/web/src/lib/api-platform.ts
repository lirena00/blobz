export type ApiPlan = "plus" | "pro";
export type BillingCadence = "monthly" | "yearly";

export interface DodoProductConfig {
	DODO_PRODUCT_PLUS_MONTHLY?: string;
	DODO_PRODUCT_PLUS_YEARLY?: string;
	DODO_PRODUCT_PRO_MONTHLY?: string;
	DODO_PRODUCT_PRO_YEARLY?: string;
}

const configuredProductIds = (config: DodoProductConfig): string[] =>
	[
		config.DODO_PRODUCT_PLUS_MONTHLY,
		config.DODO_PRODUCT_PLUS_YEARLY,
		config.DODO_PRODUCT_PRO_MONTHLY,
		config.DODO_PRODUCT_PRO_YEARLY,
	].filter((id): id is string => Boolean(id));

export function productForPlan(
	plan: ApiPlan,
	cadence: BillingCadence,
	config: DodoProductConfig
): string | null {
	const ids = configuredProductIds(config);
	if (new Set(ids).size !== ids.length) {
		return null;
	}
	if (plan === "plus") {
		return cadence === "monthly"
			? (config.DODO_PRODUCT_PLUS_MONTHLY ?? null)
			: (config.DODO_PRODUCT_PLUS_YEARLY ?? null);
	}
	return cadence === "monthly"
		? (config.DODO_PRODUCT_PRO_MONTHLY ?? null)
		: (config.DODO_PRODUCT_PRO_YEARLY ?? null);
}

export function planForProduct(
	productId: string,
	config: DodoProductConfig
): { plan: ApiPlan; cadence: BillingCadence } | null {
	const ids = configuredProductIds(config);
	if (new Set(ids).size !== ids.length) {
		return null;
	}
	if (config.DODO_PRODUCT_PLUS_MONTHLY === productId) {
		return { cadence: "monthly", plan: "plus" };
	}
	if (config.DODO_PRODUCT_PLUS_YEARLY === productId) {
		return { cadence: "yearly", plan: "plus" };
	}
	if (config.DODO_PRODUCT_PRO_MONTHLY === productId) {
		return { cadence: "monthly", plan: "pro" };
	}
	if (config.DODO_PRODUCT_PRO_YEARLY === productId) {
		return { cadence: "yearly", plan: "pro" };
	}
	return null;
}
