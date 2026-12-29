import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { dishesByCitySchema, kitchenSchema, type Kitchen } from "./kitchen";

// There is no sign-in yet. The random key kept by the cook's browser is what proves a kitchen is
// theirs, so both functions are POST: the key must never end up in a URL or a log.
const ownerKeySchema = z.uuid();

export const getKitchen = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ ownerKey: ownerKeySchema }).parse(input))
  .handler(async ({ data }): Promise<Kitchen | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("kitchens")
      .select("name, city, dishes")
      .eq("owner_key", data.ownerKey)
      .maybeSingle();
    if (error) {
      console.error("getKitchen failed", error);
      throw new Error("Could not load the kitchen");
    }
    if (!row) return null;
    return {
      name: row.name,
      city: row.city,
      dishes: dishesByCitySchema.parse(row.dishes),
    };
  });

export const saveKitchen = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ ownerKey: ownerKeySchema, kitchen: kitchenSchema }).parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const choice = await supabaseAdmin
      .from("device_choices")
      .select("city_id")
      .eq("owner_key", data.ownerKey)
      .maybeSingle();
    if (choice.error || (choice.data && choice.data.city_id !== data.kitchen.city))
      throw new Error("Choose your city first");
    const { error } = await supabaseAdmin.from("kitchens").upsert(
      {
        owner_key: data.ownerKey,
        name: data.kitchen.name,
        city: data.kitchen.city,
        dishes: data.kitchen.dishes,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "owner_key" },
    );
    if (error) {
      console.error("saveKitchen failed", error);
      throw new Error("Could not save the kitchen");
    }
    // Photos of dishes that were removed go too. The kitchen is saved either way.
    const { removePhotos } = await import("./tools.server");
    const used = Object.values(data.kitchen.dishes).flatMap((dishes) =>
      dishes.flatMap((dish) => dish.details?.photo ?? []),
    );
    await removePhotos(data.ownerKey, used).catch(() =>
      console.error("Unused dish photos were not removed"),
    );
    return { ok: true };
  });
