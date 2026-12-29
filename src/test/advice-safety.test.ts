import { describe, it, expect } from "vitest";
import { safeAdvice } from "@/lib/advice-safety";
describe("AI contact safety", () => {
  it.each([
    "Call 97383 83838",
    "اتصل ٩٧٣٨٣٨٣٨٣٨",
    "Email partnersupport@swiggy.in",
    "Visit https://fssai.gov.in",
    "Visit www.example.com",
    "Visit fssai.gov.in",
    "Call +91 (97383) 83838",
  ])("never displays contact sentence: %s", (contact) => {
    expect(safeAdvice(`Try a small menu.\n${contact}\nUse Get help.`)).toBe(
      "Try a small menu.\nUse Get help.",
    );
  });
  it("keeps normal fee and profit estimates", () => {
    expect(safeAdvice("The estimate is 22%.\nProfit is ₹75 per plate.")).toBe(
      "The estimate is 22%.\nProfit is ₹75 per plate.",
    );
  });
});
