import { redactPersonal } from "./responsible-ai";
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
  .inputValidator((input) => ownerInput.extend({ city: z.string().optional() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const choice = await supabaseAdmin
      .from("device_choices")
      .select("city_id")
      .eq("owner_key", data.ownerKey)
      .maybeSingle();
    if (choice.error) throw new Error("Could not load choices");
    const { data: rows, error } = await supabaseAdmin
      .from("ai_advice")
      .select("id,question,language,city,answer,status,created_at,money_report,topic,country_code,final_answer,expert_name,expert_expertise,expert_linkedin,approved_at,review_kind")
      .eq("owner_key", data.ownerKey)
      .eq("city", choice.data?.city_id ?? data.city ?? "hyderabad")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Could not load advice");
    return rows;
  });
export const askAdvice = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    ownerInput
      .extend({
        question: z.string().trim().min(1).max(1000).transform(v=>redactPersonal(v).text),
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
