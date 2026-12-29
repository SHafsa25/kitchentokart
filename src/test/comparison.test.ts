import { describe, expect, it } from "vitest";
import {
  buildComparison,
  makesProfit,
  profitPerPlate,
  ratesSchema,
  type Fee,
} from "@/lib/comparison";
import type { Kitchen } from "@/lib/kitchen";
const kitchen: Kitchen = {
  name: "Test cook",
  city: "hyderabad",
  dishes: {
    hyderabad: [
      { name: "Chicken Biryani", price: 250, cost: 120 },
      { name: "Gulab Jamun", price: 60, cost: 50 },
    ],
    riyadh: [{ name: "Kabsa", price: 35, cost: 15 }],
  },
};
const fee: Fee = {
  id: "zomato",
  city: "hyderabad",
  country_code: "IN",
  currency: "INR",
  app_name: "Zomato",
  commission_low: 16,
  commission_high: 30,
  demo_rate: 22,
  source_url: "https://www.zomato.com",
  last_checked: "2026-12-16",
  gst_on_commission_pct: 18,
  payment_fee_pct: 2,
  tds_pct: 0.1,
  delivery_paid_by: "customer",
  is_public: false,
};
describe("estimated profit per plate", () => {
  it("subtracts cost and percentage commission from the selling price", () => {
    expect(profitPerPlate(250, 120, 22)).toBeCloseTo(49.85);
    expect(profitPerPlate(60, 50, 22)).toBeCloseTo(-16.836);
    expect(profitPerPlate(35, 15, 20, 1)).toBeCloseTo(10.005);
  });
  it("treats zero and negative profit as losing money", () => {
    expect(makesProfit(profitPerPlate(100, 80, 20))).toBe(false);
    expect(makesProfit(-3.2)).toBe(false);
    expect(makesProfit(0.01)).toBe(true);
  });
  it("instantly recalculates an offered rate and keeps known range profits", () => {
    const comparison = buildComparison(kitchen, [fee], { zomato: 30 });
    expect(comparison[0]?.rate).toBe(30);
    const dish = comparison[0]?.dishes[0];
    expect(dish?.name).toBe("Chicken Biryani");
    expect(dish?.profit).toBeCloseTo(26.25);
    expect(dish?.low_rate_profit).toBeCloseTo(67.55);
    expect(dish?.high_rate_profit).toBeCloseTo(26.25);
  });
  it("uses only the current city's dishes, never moves INR amounts to SAR", () => {
    const saudiFee = {
      ...fee,
      country_code: "SA",
      gst_on_commission_pct: 0,
      payment_fee_pct: 0,
      tds_pct: 0,
      city: "riyadh",
      currency: "SAR",
      demo_rate: 20,
      commission_low: null,
      commission_high: null,
    };
    expect(buildComparison({ ...kitchen, city: "riyadh" }, [saudiFee], {})[0]?.dishes).toEqual([
      { name: "Kabsa", profit: 12, low_rate_profit: null, high_rate_profit: null },
    ]);
  });
  it("rejects invalid commission rates", () => {
    expect(ratesSchema.safeParse({ app: -1 }).success).toBe(false);
    expect(ratesSchema.safeParse({ app: 101 }).success).toBe(false);
    expect(ratesSchema.safeParse({ app: 0 }).success).toBe(true);
    expect(ratesSchema.safeParse({ app: 100 }).success).toBe(true);
  });
});
