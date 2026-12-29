import { z } from "zod";

import type { Lang, Messages } from "./i18n";

export const CITIES = ["hyderabad", "riyadh"] as const;
export type City = string;

export const CURRENCY: Record<City, "INR" | "SAR"> = { hyderabad: "INR", riyadh: "SAR" };

export const MAX_DISHES = 50;
export const MAX_NAME = 80;
const MAX_AMOUNT = 1_000_000;

export const CATEGORIES = ["main", "starter", "sweet", "drink"] as const;
/** Menu words suggested from a photo and edited by the cook. The photo is there only if she kept it. */
export const dishDetailsSchema = z.object({
  description: z.string().trim().max(400),
  descriptionEn: z.string().trim().max(400),
  category: z.enum(CATEGORIES),
  veg: z.boolean(),
  photo: z.uuid().optional(),
});
export type DishDetails = z.infer<typeof dishDetailsSchema>;

/** What gets saved. An unfinished dish of the other city is kept with empty amounts. */
const dishSchema = z.object({
  name: z.string().trim().max(MAX_NAME),
  cost: z.number().min(0).max(MAX_AMOUNT).nullable(),
  price: z.number().min(0).max(MAX_AMOUNT).nullable(),
  details: dishDetailsSchema.optional(),
});
const dishListSchema = z.array(dishSchema).max(MAX_DISHES);
export const dishesByCitySchema = z.record(z.string(), dishListSchema);

export const kitchenSchema = z
  .object({
    name: z.string().trim().min(1).max(MAX_NAME),
    city: z.string().min(1).max(80),
    dishes: dishesByCitySchema,
  })
  .refine(
    ({ city, dishes }) =>
      (dishes[city] ?? []).every((dish) => dish.name && dish.cost !== null && dish.price !== null),
    { message: "Every dish in the chosen city needs a name, a cost and a price" },
  );
export type Kitchen = z.infer<typeof kitchenSchema>;

/** What the form holds: amounts stay as typed until the cook saves. */
export type DraftDish = {
  id: string;
  name: string;
  cost: string;
  price: string;
  details?: DishDetails;
};
export type KitchenDraft = { name: string; city: City; dishes: Record<City, DraftDish[]> };

export function newDish(values: Partial<Omit<DraftDish, "id">> = {}): DraftDish {
  return { id: crypto.randomUUID(), name: "", cost: "", price: "", ...values };
}

export function isBlankDish(dish: DraftDish) {
  return !dish.name.trim() && !dish.cost.trim() && !dish.price.trim();
}

// First code point of each digit set a phone keyboard may produce: Arabic, Persian, Hindi, Telugu.
const DIGIT_ZEROS = [0x0660, 0x06f0, 0x0966, 0x0c66];

/** Reads an amount typed with any of the app's number scripts; null when it is not a number. */
export function parseAmount(text: string): number | null {
  const latin = Array.from(text.trim(), (char) => {
    const code = char.codePointAt(0) ?? 0;
    const zero = DIGIT_ZEROS.find((start) => code >= start && code <= start + 9);
    return zero === undefined ? char : String(code - zero);
  })
    .join("")
    .replace(/٫/g, ".")
    .replace(/[,٬](?=\d{3}(?:\D|$))/g, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(latin)) return null;
  const amount = Number(latin);
  return amount <= MAX_AMOUNT ? amount : null;
}

export type DraftErrors = Record<string, keyof Messages>;

/** Problems in the chosen city's form, keyed by the id of the input they belong to. */
export function findErrors(draft: KitchenDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!draft.name.trim()) errors["cook-name"] = "needName";
  for (const dish of draft.dishes[draft.city] ?? []) {
    if (isBlankDish(dish)) continue;
    if (!dish.name.trim()) errors[`${dish.id}-name`] = "needDishName";
    if (parseAmount(dish.cost) === null) errors[`${dish.id}-cost`] = "needAmount";
    if (parseAmount(dish.price) === null) errors[`${dish.id}-price`] = "needAmount";
  }
  return errors;
}

export function toKitchen(draft: KitchenDraft): Kitchen {
  const convert = (dishes: DraftDish[]) =>
    dishes
      .filter((dish) => !isBlankDish(dish))
      .map((dish) => ({
        name: dish.name.trim(),
        cost: parseAmount(dish.cost),
        price: parseAmount(dish.price),
        ...(dish.details ? { details: dish.details } : {}),
      }));
  return {
    name: draft.name.trim(),
    city: draft.city,
    dishes: Object.fromEntries(
      Object.entries(draft.dishes).map(([city, dishes]) => [city, convert(dishes)]),
    ),
  };
}

export function toDraft(kitchen: Kitchen | null): KitchenDraft {
  const convert = (dishes: Kitchen["dishes"][City] = []) =>
    dishes.length === 0
      ? [newDish()]
      : dishes.map((dish) =>
          newDish({
            name: dish.name,
            cost: dish.cost?.toString() ?? "",
            price: dish.price?.toString() ?? "",
            ...(dish.details ? { details: dish.details } : {}),
          }),
        );
  return {
    name: kitchen?.name ?? "",
    city: kitchen?.city ?? "hyderabad",
    dishes: {
      ...Object.fromEntries(
        Object.entries(kitchen?.dishes ?? {}).map(([city, dishes]) => [city, convert(dishes)]),
      ),
      hyderabad: convert(kitchen?.dishes["hyderabad"]),
      riyadh: convert(kitchen?.dishes["riyadh"]),
    },
  };
}

const SAMPLES: Record<City, { name: Record<Lang, string>; cost: number; price: number }[]> = {
  hyderabad: [
    {
      name: { en: "Chicken Biryani", te: "చికెన్ బిర్యానీ", hi: "चिकन बिरयानी", ar: "برياني دجاج" },
      cost: 120,
      price: 250,
    },
    {
      name: {
        en: "Paneer Butter Masala",
        te: "పనీర్ బటర్ మసాలా",
        hi: "पनीर बटर मसाला",
        ar: "بانير بتر ماسالا",
      },
      cost: 90,
      price: 180,
    },
    {
      name: { en: "Gulab Jamun", te: "గులాబ్ జామూన్", hi: "गुलाब जामुन", ar: "جلاب جامن" },
      cost: 50,
      price: 60,
    },
  ],
  riyadh: [
    { name: { en: "Kabsa", te: "కబ్సా", hi: "कब्सा", ar: "كبسة" }, cost: 15, price: 35 },
    { name: { en: "Mutabbaq", te: "ముతబ్బఖ్", hi: "मुतब्बक़", ar: "مطبق" }, cost: 6, price: 12 },
    { name: { en: "Luqaimat", te: "లుఖైమత్", hi: "लुक़ैमत", ar: "لقيمات" }, cost: 9, price: 10 },
  ],
};

export function sampleDishes(city: City, lang: Lang): DraftDish[] {
  return (SAMPLES[city] ?? []).map(({ name, cost, price }) =>
    newDish({ name: name[lang], cost: String(cost), price: String(price) }),
  );
}
