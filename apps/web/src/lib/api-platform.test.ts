import { describe, expect, it } from "bun:test";

import { planForProduct, productForPlan } from "./api-platform";
import { requiresInitialPayment } from "./dodo-webhook";

describe("Dodo plan mapping", () => {
	const products = {
		DODO_PRODUCT_PLUS_MONTHLY: "pdt_plus_month",
		DODO_PRODUCT_PLUS_YEARLY: "pdt_plus_year",
		DODO_PRODUCT_PRO_MONTHLY: "pdt_pro_month",
		DODO_PRODUCT_PRO_YEARLY: "pdt_pro_year",
	};

	it("maps all four configured products exactly", () => {
		expect(productForPlan("plus", "monthly", products)).toBe("pdt_plus_month");
		expect(productForPlan("plus", "yearly", products)).toBe("pdt_plus_year");
		expect(productForPlan("pro", "monthly", products)).toBe("pdt_pro_month");
		expect(productForPlan("pro", "yearly", products)).toBe("pdt_pro_year");
		expect(planForProduct("pdt_plus_month", products)).toEqual({
			cadence: "monthly",
			plan: "plus",
		});
		expect(planForProduct("pdt_plus_year", products)).toEqual({
			cadence: "yearly",
			plan: "plus",
		});
		expect(planForProduct("pdt_pro_month", products)).toEqual({
			cadence: "monthly",
			plan: "pro",
		});
		expect(planForProduct("pdt_pro_year", products)).toEqual({
			cadence: "yearly",
			plan: "pro",
		});
	});

	it("never grants an unknown product a plan", () => {
		expect(planForProduct("pdt_other", products)).toBeNull();
	});

	it("rejects a duplicate product configuration", () => {
		const duplicate = {
			...products,
			DODO_PRODUCT_PRO_YEARLY: "pdt_plus_month",
		};
		expect(productForPlan("plus", "monthly", duplicate)).toBeNull();
		expect(planForProduct("pdt_plus_month", duplicate)).toBeNull();
	});
});

describe("Dodo first-payment gating", () => {
	it("holds a new active subscription until its first successful charge", () => {
		expect(
			requiresInitialPayment({
				hasSucceededPayment: false,
				isRenewal: false,
				status: "active",
				subscriptionId: "sub_new",
			})
		).toBe(true);
		expect(
			requiresInitialPayment({
				hasSucceededPayment: true,
				isRenewal: false,
				status: "active",
				subscriptionId: "sub_new",
			})
		).toBe(false);
	});

	it("keeps pending updates gated, but not renewals or existing paid plans", () => {
		expect(
			requiresInitialPayment({
				currentStatus: "pending_payment",
				currentSubscriptionId: "sub_current",
				hasSucceededPayment: false,
				isRenewal: false,
				status: "active",
				subscriptionId: "sub_current",
			})
		).toBe(true);
		expect(
			requiresInitialPayment({
				currentStatus: "active",
				currentSubscriptionId: "sub_current",
				hasSucceededPayment: false,
				isRenewal: false,
				status: "active",
				subscriptionId: "sub_current",
			})
		).toBe(false);
		expect(
			requiresInitialPayment({
				hasSucceededPayment: false,
				isRenewal: true,
				status: "active",
				subscriptionId: "sub_new",
			})
		).toBe(false);
	});
});
