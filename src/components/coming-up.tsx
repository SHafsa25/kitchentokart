import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Lightbulb, UtensilsCrossed } from "lucide-react";

import { useCountry } from "@/hooks/use-country";
import { useI18n } from "@/hooks/use-i18n";
import { getComingUp } from "@/lib/tools.functions";

/** Festivals and seasons of the next thirty days. Nothing coming, nothing shown. */
export function ComingUp() {
  const { t, lang } = useI18n();
  const { choice } = useCountry();
  const country = choice?.country_id ?? "IN";
  const events = useQuery({
    queryKey: ["coming-up", country],
    queryFn: () => getComingUp({ data: { country } }),
    staleTime: 60 * 60_000,
  });
  if (!events.data?.length) return null;
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA-u-ca-gregory" }[lang];
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const words = (labels: Record<string, string>) => labels[lang] ?? labels["en"];
  return (
    <section className="mt-6 space-y-4 rounded-3xl border-2 bg-card p-5">
      <h2 className="flex items-center gap-2 text-2xl leading-snug font-bold">
        <CalendarDays aria-hidden className="size-7 shrink-0" />
        {t.comingUp}
      </h2>
      {events.data.map((event) => (
        <article key={event.id} className="space-y-2 rounded-2xl bg-secondary p-4 text-lg">
          <h3 className="text-xl font-bold">{words(event.name)}</h3>
          <p className="text-base">
            {day.formatRange(new Date(event.starts_on), new Date(event.ends_on))}
          </p>
          <p className="flex items-start gap-2">
            <UtensilsCrossed aria-hidden className="mt-1 size-5 shrink-0" />
            <span>
              <b>{t.sellsMore}:</b> {words(event.dishes)}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <Lightbulb aria-hidden className="mt-1 size-5 shrink-0" />
            <span>
              <b>{t.seasonTip}:</b> {words(event.tip)}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            {t.addedBy}: <bdi>{event.added_by}</bdi>
          </p>
        </article>
      ))}
    </section>
  );
}
