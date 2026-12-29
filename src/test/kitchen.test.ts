import { describe, expect, it } from "vitest";

import { LANGS, MESSAGES } from "@/lib/i18n";
import {
  CURRENCY,
  findErrors,
  kitchenSchema,
  newDish,
  parseAmount,
  sampleDishes,
  toDraft,
  toKitchen,
} from "@/lib/kitchen";

const rows = (city: "hyderabad" | "riyadh") =>
  sampleDishes(city, "en").map(({ name, cost, price }) => [name, cost, price]);

describe("kitchen rules", () => {
  it("starts in Hyderabad and uses each city's own currency", () => {
    expect(toDraft(null).city).toBe("hyderabad");
    expect(CURRENCY).toEqual({ hyderabad: "INR", riyadh: "SAR" });
  });

  it("fills the sample dishes of the chosen city", () => {
    expect(rows("hyderabad")).toEqual([
      ["Chicken Biryani", "120", "250"],
      ["Paneer Butter Masala", "90", "180"],
      ["Gulab Jamun", "50", "60"],
    ]);
    expect(rows("riyadh")).toEqual([
      ["Kabsa", "15", "35"],
      ["Mutabbaq", "6", "12"],
      ["Luqaimat", "9", "10"],
    ]);
  });

  it("reads amounts typed with Arabic, Hindi and Telugu digits", () => {
    expect(["١٢٠", "१२०", "౧౨౦", "120", "1,200", "12.5", "٣٥٫٥"].map(parseAmount)).toEqual([
      120, 120, 120, 120, 1200, 12.5, 35.5,
    ]);
    expect(["", "abc", "-5", "12,5"].map(parseAmount)).toEqual([null, null, null, null]);
  });

  it("asks for what is missing in a started dish and ignores a blank one", () => {
    const draft = toDraft(null);
    const dish = newDish({ name: "Dosa", cost: "30" });
    draft.name = "Asha";
    draft.dishes["hyderabad"] = [newDish(), dish];
    expect(findErrors(draft)).toEqual({ [`${dish.id}-price`]: "needAmount" });
    expect(kitchenSchema.safeParse(toKitchen(draft)).success).toBe(false);

    dish.price = "60";
    expect(findErrors(draft)).toEqual({});
    expect(kitchenSchema.parse(toKitchen(draft)).dishes["hyderabad"]).toEqual([
      { name: "Dosa", cost: 30, price: 60 },
    ]);
  });

  it("has every text in every language", () => {
    for (const lang of LANGS) {
      const missing = Object.entries(MESSAGES[lang]).filter(([, text]) => !text.trim());
      expect(missing).toEqual([]);
    }
  });
});
