import { useQuery } from "@tanstack/react-query";
import { ExternalLink, HandCoins, Info } from "lucide-react";

import { useCountry } from "@/hooks/use-country";
import { useI18n } from "@/hooks/use-i18n";
import { getSchemes } from "@/lib/tools.functions";
import { Button } from "./ui/button";

/** Official places to ask for money. Information only: the app never lends or promises. */
export function MoneyHelp() {
  const { t, lang } = useI18n();
  const { choice } = useCountry();
  const country = choice?.country_id ?? "IN";
  const schemes = useQuery({
    queryKey: ["funding-schemes", country],
    queryFn: () => getSchemes({ data: { country } }),
    staleTime: 60 * 60_000,
  });
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA-u-ca-gregory" }[lang];
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const words = (labels: Record<string, string>) => labels[lang] ?? labels["en"];
  return (
    <section className="space-y-4 rounded-3xl border-2 bg-card p-5">
      <h2 className="flex items-center gap-2 text-2xl leading-snug font-bold">
        <HandCoins aria-hidden className="size-8 shrink-0" />
        {t.moneyHelp}
      </h2>
      {schemes.isPending && <p role="status">{t.loading}</p>}
      {schemes.isError && (
        <div role="alert" className="space-y-2">
          <p>{t.setupFailed}</p>
          <Button onClick={() => schemes.refetch()}>{t.tryAgain}</Button>
        </div>
      )}
      {schemes.data?.map((scheme) => (
        <article key={scheme.id} className="space-y-2 rounded-2xl bg-secondary p-4 text-lg">
          <h3 className="text-xl font-bold">{words(scheme.name)}</h3>
          <p>
            <b>{t.whoFor}:</b> {words(scheme.who_for)}
          </p>
          <a
            href={scheme.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center gap-2 font-bold underline"
          >
            <ExternalLink aria-hidden className="shrink-0" />
            {t.openOfficial}
          </a>
          <p className="text-sm">
            {t.lastChecked}: {date.format(new Date(scheme.last_checked))}
          </p>
        </article>
      ))}
      <p className="flex items-start gap-2 rounded-2xl bg-warning p-4 text-base font-medium">
        <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
        {t.moneyLabel}
      </p>
    </section>
  );
}
