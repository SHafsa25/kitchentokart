import { createServerFn } from "@tanstack/react-start";
import { matchesCountry } from "./setup-rules";
import { z } from "zod";
const owner = z.object({ ownerKey: z.uuid() });
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("./catalog.server");
  const db = publicClient();
  const [regions, countries, languages, links, cities, currencies] = await Promise.all([
    db.from("regions").select("*"),
    db.from("countries").select("*"),
    db.from("languages").select("*"),
    db.from("country_languages").select("*").order("sort_order"),
    db.from("cities").select("*"),
    db.from("currencies").select("*"),
  ]);
  if ([regions, countries, languages, links, cities, currencies].some((r) => r.error))
    throw new Error("Catalog unavailable");
  return {
    regions: regions.data!,
    countries: countries.data!,
    languages: languages.data!,
    links: links.data!,
    cities: cities.data!,
    currencies: currencies.data!,
  };
});
export const getChoices = createServerFn({ method: "POST" })
  .inputValidator((d) => owner.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const r = await db
      .from("device_choices")
      .select("*")
      .eq("owner_key", data.ownerKey)
      .maybeSingle();
    if (r.error) throw new Error("Choices unavailable");
    return r.data;
  });
export const saveChoices = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    owner
      .extend({
        region_id: z.string(),
        country_id: z.string(),
        language_id: z.string(),
        city_id: z.string(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const [country, city, language] = await Promise.all([
      db.from("countries").select("*").eq("id", data.country_id).eq("status", "active").single(),
      db.from("cities").select("*").eq("id", data.city_id).eq("status", "active").single(),
      db
        .from("country_languages")
        .select("*")
        .eq("country_id", data.country_id)
        .eq("language_id", data.language_id)
        .eq("status", "active")
        .single(),
    ]);
    if (
      country.error ||
      city.error ||
      language.error ||
      !matchesCountry(data, country.data, city.data, language.data)
    )
      throw new Error("Invalid choices");
    const { ownerKey, ...choice } = data;
    const r = await db.from("device_choices").upsert({ owner_key: ownerKey, ...choice });
    if (r.error) throw new Error("Save failed");
    return choice;
  });
export const getPapers = createServerFn({ method: "POST" })
  .inputValidator((d) => owner.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const c = await db
      .from("device_choices")
      .select("city_id,country_id")
      .eq("owner_key", data.ownerKey)
      .single();
    if (c.error) throw new Error("Choose country first");
    const [papers, contacts, ticks] = await Promise.all([
      db.from("paper_requirements").select("*").eq("city_id", c.data.city_id).order("sort_order"),
      db.from("help_contacts").select("*").eq("country_id", c.data.country_id).order("id"),
      db.from("paper_completions").select("requirement_id,done").eq("owner_key", data.ownerKey),
    ]);
    if (papers.error || contacts.error || ticks.error) throw new Error("Papers unavailable");
    return { papers: papers.data, contacts: contacts.data, ticks: ticks.data };
  });
export const saveTick = createServerFn({ method: "POST" })
  .inputValidator((d) => owner.extend({ requirement_id: z.string(), done: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const [choice, paper] = await Promise.all([
      db.from("device_choices").select("city_id").eq("owner_key", data.ownerKey).single(),
      db.from("paper_requirements").select("city_id").eq("id", data.requirement_id).single(),
    ]);
    if (choice.error || paper.error || choice.data.city_id !== paper.data.city_id)
      throw new Error("Invalid checklist item");
    const r = await db
      .from("paper_completions")
      .upsert({ owner_key: data.ownerKey, requirement_id: data.requirement_id, done: data.done });
    if (r.error) throw new Error("Save failed");
    return { ok: true };
  });
