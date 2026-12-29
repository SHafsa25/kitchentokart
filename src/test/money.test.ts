import { describe, expect, it } from "vitest";
import { costBreakdown, fairPrice, monthlyEarnings, readiness, safeExplanation } from "@/lib/money";
import type { Fee } from "@/lib/comparison";
const zomato: Fee = {
  id: "z",
  city: "hyderabad",
  country_code: "IN",
  currency: "INR",
  app_name: "Zomato",
  commission_low: 16,
  commission_high: 30,
  demo_rate: 22,
  source_url: "https://example.com",
  last_checked: "2026-12-29",
  gst_on_commission_pct: 18,
  payment_fee_pct: 2,
  tds_pct: 0.1,
  delivery_paid_by: "customer",
  is_public: false,
};
const saudi: Fee = {
  ...zomato,
  id: "k",
  city: "riyadh",
  country_code: "SA",
  currency: "SAR",
  app_name: "Keeta",
  demo_rate: 20,
  gst_on_commission_pct: 0,
  payment_fee_pct: 0,
  tds_pct: 0,
};
describe("full delivery payout", () => {
  it("deducts commission, GST on commission, payment fee and TDS before cooking and packaging", () => {
    const b = costBreakdown(250, 120, 10, zomato);
    expect(b.commission).toBe(55);
    expect(b.gst).toBeCloseTo(9.9);
    expect(b.payment).toBe(5);
    expect(b.tds).toBe(0.25);
    expect(b.received).toBeCloseTo(179.85);
    expect(b.profit).toBeCloseTo(49.85);
  });
  it("uses the cook’s contract rate instead of the example rate", () =>
    expect(costBreakdown(250, 120, 10, zomato, 30).profit).toBe(26.25));
  it("treats unpublished Saudi tax and payment fees as zero", () =>
    expect(costBreakdown(35, 15, 1, saudi)).toMatchObject({
      commission: 7,
      gst: 0,
      payment: 0,
      tds: 0,
      received: 28,
      profit: 12,
    }));
});
describe("smart money tools", () => {
  it("finds the lowest fair price that reaches the target profit", () => {
    const p = fairPrice(120, 10, 40, zomato)!;
    expect(p).toBeCloseTo(170 / (1 - 0.22 - 0.22 * 0.18 - 0.02 - 0.001), 8);
    expect(p.toFixed(2)).toBe("236.31");
    expect(costBreakdown(p, 120, 10, zomato).profit).toBeCloseTo(40);
    expect(costBreakdown(p - 0.01, 120, 10, zomato).profit).toBeLessThan(40);
  });
  it("calculates break-even price", () => expect(fairPrice(50, 10, 0, zomato)?.toFixed(2)).toBe("83.40"));
  it("uses plates per day times 26 and clamps to 1–30 plates", () => {
    expect(monthlyEarnings(49.85, 10)).toBe(12961);
    expect(monthlyEarnings(10, 99)).toBe(7800);
    expect(monthlyEarnings(10, 0)).toBe(260);
  });
});
describe("ready to go live", () => {
  it("weights city, three dishes, all profitable and each paper tick equally", () => {
    expect(
      readiness(
        true,
        [
          { cost: 120, price: 250 },
          { cost: 90, price: 180 },
          { cost: 50, price: 60 },
        ],
        [zomato],
        {},
        10,
        [true, false],
      ),
    ).toEqual({ score: 60, next: 2 });
  });
});
it("removes generated sentences that would add numbers", () =>
  expect(safeExplanation("Raise price to 300. Keep food fresh.")).toBe("Keep food fresh."));

it("removes generic website advice from the friendly explanation", () => {
  expect(safeExplanation("Check the official website. Compare packaging costs.")).toBe(
    "Compare packaging costs.",
  );
});

it("does not allow generated number words to add a new amount", () => {
  expect(safeExplanation("Charge two hundred rupees. Keep packaging safe.")).toBe(
    "Keep packaging safe.",
  );
});

it("checks the selected sweet dish loss without borrowing biryani inputs", () => {
  const b = costBreakdown(60, 50, 10, zomato);
  expect(b.received).toBeCloseTo(43.164);
  expect(b.profit.toFixed(2)).toBe("-16.84");
});
it("checks both apps’ own typical ranges", () => {
  expect(costBreakdown(250,120,10,zomato,16).profit.toFixed(2)).toBe("67.55");
  expect(costBreakdown(250,120,10,zomato,30).profit.toFixed(2)).toBe("26.25");
  expect(costBreakdown(250,120,10,zomato,17).profit.toFixed(2)).toBe("64.60");
  expect(costBreakdown(250,120,10,zomato,25).profit.toFixed(2)).toBe("41.00");
  expect(fairPrice(120,10,40,zomato)!).toBeLessThan(250);
});
