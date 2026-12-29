import { describe, expect, it } from "vitest";

import { safeReply, safeWords } from "@/lib/advice-safety";
import type { Fee } from "@/lib/comparison";
import { planRows } from "@/lib/money";
import { nextThirtyDays } from "@/lib/seasons";
import { toDraft, toKitchen } from "@/lib/kitchen";

const fee = (id: string, app_name: string): Fee => ({
  id,
  app_name,
  city: "hyderabad",
  country_code: "IN",
  currency: "INR",
  commission_low: null,
  commission_high: null,
  demo_rate: 22,
  source_url: "https://example.com",
  last_checked: "2026-12-29",
  gst_on_commission_pct: 18,
  payment_fee_pct: 2,
  tds_pct: 0.1,
  delivery_paid_by: "customer",
  is_public: false,
});
const fees = [fee("z", "Zomato"), fee("s", "Swiggy")];
const biryani = { name: "Biryani", cost: 120, price: 250 };

describe("business plan numbers", () => {
  it("uses the cost table's profit and the plates the cook chose", () => {
    const [row] = planRows([biryani], fees, {}, 10, () => 10);
    expect(row?.profit).toBeCloseTo(49.85, 6);
    expect(row?.monthly).toBeCloseTo(12961, 6);
    expect(row?.apps).toEqual(["Zomato", "Swiggy"]);
  });
  it("names the app that leaves more at the cook's own rates", () => {
    expect(planRows([biryani], fees, { z: 25, s: 18 }, 10, () => 1)[0]?.apps).toEqual(["Swiggy"]);
  });
});

describe("AI words never invent numbers or offers", () => {
  it("drops refunds, offers, contacts and unknown numbers from a review reply", () => {
    const reply =
      "We are sorry about this. We will refund your money. Your next meal is 50% off. Call 9876543210. Please contact us through the app.";
    expect(safeReply(reply, "Food was cold")).toBe(
      "We are sorry about this. Please contact us through the app.",
    );
    expect(safeReply("माफ़ कीजिए। हम पैसे वापस देंगे। ऐप से संपर्क करें।", "ठंडा")).toBe(
      "माफ़ कीजिए। ऐप से संपर्क करें।",
    );
  });
  it("drops prices from a menu description", () => {
    expect(safeWords("Soft spiced rice. Only 199 rupees. Served hot.")).toBe(
      "Soft spiced rice. Served hot.",
    );
  });
});

it("looks exactly thirty days ahead on the country's own calendar", () => {
  // 20:30 UTC on 29 December is already the 30th in India, and still the 29th in Riyadh.
  const now = new Date("2026-12-29T20:30:00Z");
  expect(nextThirtyDays(now, "IN")).toEqual({ from: "2026-12-30", to: "2027-01-29" });
  expect(nextThirtyDays(now, "SA")).toEqual({ from: "2026-12-29", to: "2027-01-28" });
});

it("keeps a photo dish's menu words when the kitchen is opened and saved again", () => {
  const details = { description: "వేడి", descriptionEn: "Hot", category: "main" as const, veg: false };
  const kitchen = { name: "Asha", city: "hyderabad", dishes: { hyderabad: [{ ...biryani, details }] } };
  expect(toKitchen(toDraft(kitchen)).dishes["hyderabad"]).toEqual([{ ...biryani, details }]);
});
