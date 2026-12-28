import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LANGS } from "./i18n";
import { ratesSchema } from "./comparison";

const ownerInput = z.object({ ownerKey: z.uuid() });
export const getFees = createServerFn({ method: "GET" }).handler(async () => {
  const { loadFees } = await import("./advice.server");
  return loadFees();
});
export const getRecentAdvice = createServerFn({ method: "POST" })
  .inputValidator((input) => ownerInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("ai_advice")
      .select("id,question,language,city,answer,status,created_at")
      .eq("owner_key", data.ownerKey)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Could not load advice");
    return rows;
  });
export const askAdvice = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    ownerInput
      .extend({
        question: z.string().trim().min(1).max(1000),
        language: z.enum(LANGS),
        comparison: z.boolean().default(false),
        rates: ratesSchema.default({}),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { generateAdvice } = await import("./advice.server");
    return generateAdvice(data);
  });
