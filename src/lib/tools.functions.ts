import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { LANGS } from "./i18n";

const owner = z.object({ ownerKey: z.uuid() });
const language = z.enum(LANGS);
const MB = 1024 * 1024;

function fields(input: unknown) {
  if (!(input instanceof FormData)) throw new Error("Expected a form");
  return Object.fromEntries(input.entries());
}
const photo = z
  .instanceof(File)
  .refine((file) => file.size > 0 && file.size <= 2 * MB && file.type === "image/jpeg");

export const transcribeSpeech = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    owner
      .extend({
        language,
        audio: z
          .instanceof(File)
          .refine((file) => file.size > 0 && file.size <= 3 * MB)
          .refine((file) => /^(?:audio|video)\/(?:mp4|webm|ogg|aac|x-m4a)/.test(file.type)),
      })
      .parse(fields(input)),
  )
  .handler(async ({ data }) => {
    const { transcribe } = await import("./tools.server");
    return transcribe(data);
  });

export const suggestFromPhoto = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    owner.extend({ language, photo, note: z.string().max(500) }).parse(fields(input)),
  )
  .handler(async ({ data }) => {
    const { suggestDish } = await import("./tools.server");
    return suggestDish(data);
  });

export const saveDishPhoto = createServerFn({ method: "POST" })
  .inputValidator((input) => owner.extend({ photo }).parse(fields(input)))
  .handler(async ({ data }) => {
    const { savePhoto } = await import("./tools.server");
    return savePhoto(data.ownerKey, data.photo);
  });

export const getDishPhoto = createServerFn({ method: "POST" })
  .inputValidator((input) => owner.extend({ id: z.uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { photoLink } = await import("./tools.server");
    return photoLink(data.ownerKey, data.id);
  });

export const writeReply = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    owner
      .extend({
        review: z.string().trim().min(1).max(1500),
        stars: z.number().int().min(1).max(5),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { draftReply } = await import("./tools.server");
    return draftReply(data);
  });

export const getPlanWords = createServerFn({ method: "POST" })
  .inputValidator((input) => owner.extend({ language }).parse(input))
  .handler(async ({ data }) => {
    const { planWords } = await import("./tools.server");
    return planWords(data);
  });

/** Loan schemes and coming festivals of one country, the same for everybody. */
const labels = z.record(z.string(), z.string());

export const getSchemes = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ country: z.string().max(3) }).parse(input))
  .handler(async ({ data }) => {
    const { publicClient } = await import("./catalog.server");
    const { data: rows, error } = await publicClient()
      .from("funding_schemes")
      .select("id,name,who_for,official_url,last_checked")
      .eq("country_code", data.country)
      .order("sort_order")
      .limit(20);
    if (error) throw new Error("Schemes unavailable");
    return rows.map((row) => ({
      ...row,
      name: labels.parse(row.name),
      who_for: labels.parse(row.who_for),
    }));
  });

export const getComingUp = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ country: z.string().max(3) }).parse(input))
  .handler(async ({ data }) => {
    const { publicClient } = await import("./catalog.server");
    const { nextThirtyDays } = await import("./seasons");
    const { from, to } = nextThirtyDays(new Date(), data.country);
    const { data: rows, error } = await publicClient()
      .from("season_events")
      .select("id,kind,name,starts_on,ends_on,dishes,tip,added_by")
      .eq("country_code", data.country)
      .lte("starts_on", to)
      .gte("ends_on", from)
      .order("starts_on")
      .limit(10);
    if (error) throw new Error("Events unavailable");
    // What is still to come first, a season that already started after it.
    const upcoming = [
      ...rows.filter((row) => row.starts_on >= from),
      ...rows.filter((row) => row.starts_on < from),
    ];
    return upcoming.map((row) => ({
      ...row,
      name: labels.parse(row.name),
      dishes: labels.parse(row.dishes),
      tip: labels.parse(row.tip),
    }));
  });

export const setFirstOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => owner.extend({ got: z.boolean() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const change = db
      .from("cook_preferences")
      .update({ first_order_at: data.got ? new Date().toISOString() : null })
      .eq("owner_key", data.ownerKey);
    // The first tap counts: tapping again on another screen must not move the date.
    const { error } = await (data.got ? change.is("first_order_at", null) : change);
    if (error) throw new Error("Not saved");
    return { ok: true };
  });
