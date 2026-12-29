import { it, expect } from "vitest";
import { onlyActive, matchesCountry } from "@/lib/setup-rules";
it("automatically selects the only active option, ignoring coming soon rows", () => {
  expect(
    onlyActive([
      { id: "SA", status: "active" },
      { id: "AE", status: "coming_soon" },
    ])?.id,
  ).toBe("SA");
  expect(
    onlyActive([
      { id: "SA", status: "active" },
      { id: "IN", status: "active" },
    ]),
  ).toBeNull();
  expect(onlyActive([{ status: "coming_soon" }])).toBeNull();
});
const choice = { region_id: "middle-east", country_id: "SA", language_id: "ar", city_id: "riyadh" };
const country = { id: "SA", region_id: "middle-east", status: "active" };
const city = { id: "riyadh", country_id: "SA", status: "active" };
const language = { country_id: "SA", language_id: "ar", status: "active" };
it("allows the Saudi Arabic Riyadh combination", () =>
  expect(matchesCountry(choice, country, city, language)).toBe(true));
it("rejects a city from another country", () =>
  expect(matchesCountry(choice, country, { ...city, country_id: "IN" }, language)).toBe(false));
it("rejects a language from another country", () =>
  expect(matchesCountry(choice, country, city, { ...language, country_id: "IN" })).toBe(false));
it("rejects a coming soon country or city", () => {
  expect(matchesCountry(choice, { ...country, status: "coming_soon" }, city, language)).toBe(false);
  expect(matchesCountry(choice, country, { ...city, status: "coming_soon" }, language)).toBe(false);
});
