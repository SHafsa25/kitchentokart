import { redactPersonal } from "./responsible-ai";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { coachSchema } from "./money";
import { LANGS } from "./i18n";
const owner = z.object({ ownerKey: z.uuid() });
export const getCoach = createServerFn({ method: "POST" })
  .inputValidator((d) => owner.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const c = await db
      .from("device_choices")
      .select("city_id,coach_answers")
      .eq("owner_key", data.ownerKey)
      .single();
    if (c.error) throw new Error("Choose country first");
    const all = z.record(z.string(), coachSchema).catch({}).parse(c.data.coach_answers);
    return all[c.data.city_id] ?? null;
  });
export const saveCoach = createServerFn({ method: "POST" })
  .inputValidator((d) => owner.extend({ answers: coachSchema }).parse(d))
  .handler(async ({ data }) => {
    const { saveCoachAnswers } = await import("./coach.server");
    return saveCoachAnswers(data.ownerKey, data.answers);
  });
export const askCoach = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    owner
      .extend({
        question: z.string().trim().min(1).max(1000).transform(v=>redactPersonal(v).text),
        language: z.enum(LANGS),
        answers: coachSchema,
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { generateCoach } = await import("./coach.server");
    return generateCoach(data);
  });
