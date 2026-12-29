import { FirstOrder } from "@/components/first-order";
import { FindExpert } from "@/components/learning-box";
import { MoneyHelp } from "@/components/money-help";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ListChecks, Phone, Mail, ExternalLink, ShieldCheck, MapPin } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useCountry } from "@/hooks/use-country";
import { getPapers, saveTick } from "@/lib/catalog.functions";
import { getOwnerKey } from "@/lib/owner-key";
import type { Messages } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { useCoachData } from "@/hooks/use-coach";
import { useSavedKitchen } from "@/hooks/use-advice";
import { readiness } from "@/lib/money";
export const Route = createFileRoute("/papers")({
  head: () => ({
    meta: [
      { title: "Papers and help | KitchenToKart" },
      {
        name: "description",
        content: "Your city paperwork checklist and official partner help contacts.",
      },
      { property: "og:title", content: "Papers and help | KitchenToKart" },
      {
        property: "og:description",
        content: "Your city paperwork checklist and partner help contacts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Papers,
});
function Papers() {
  const { t, lang } = useI18n(),
    { choice } = useCountry(),
    load = useServerFn(getPapers),
    save = useServerFn(saveTick),
    client = useQueryClient();
  const q = useQuery({
    queryKey: ["papers", choice?.city_id],
    queryFn: () => load({ data: { ownerKey: getOwnerKey() } }),
    enabled: Boolean(choice),
    retry: 1,
  });
  const [pendingTicks, setPendingTicks] = useState<Record<string, boolean>>({});
  const mutation = useMutation({
    mutationFn: (input: { data: { ownerKey: string; requirement_id: string; done: boolean } }) =>
      save(input),
    onSettled: async (_result, _error, vars) => {
      await client.invalidateQueries({ queryKey: ["papers"] });
      setPendingTicks((old) => {
        const next = { ...old };
        delete next[vars.data.requirement_id];
        return next;
      });
    },
  });
  const coach = useCoachData(),
    kitchen = useSavedKitchen();
  const label = (k: string) => t[k as keyof Messages] ?? k;
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA" }[lang];
  return (
    <div className="space-y-5 py-3">
      <h1 className="flex items-center gap-3 text-3xl font-extrabold">
        <ListChecks aria-hidden />
        {t.navPapers}
      </h1>
      <p className="flex items-center gap-2 text-xl font-bold">
        <MapPin aria-hidden />
        {choice?.city_id === "riyadh" ? t.cityRiyadh : t.cityHyderabad}
      </p>
      {q.isPending ? (
        <p role="status">{t.loading}</p>
      ) : q.isError ? (
        <div role="alert">
          <p>{t.setupFailed}</p>
          <Button onClick={() => q.refetch()}>{t.tryAgain}</Button>
        </div>
      ) : (
        <>
          {coach.fees.data &&
            kitchen.data !== undefined &&
            (() => {
              const city = choice?.city_id ?? "hyderabad";
              const dishes = kitchen.data?.dishes[city] ?? [];
              const ticks = q.data.papers.map((p) =>
                q.data.ticks.some((x) => x.requirement_id === p.id && x.done),
              );
              const ready = readiness(
                Boolean(choice),
                dishes,
                coach.fees.data.filter((f) => f.city === city),
                coach.profile.data?.rates ?? {},
                coach.profile.data?.packaging ?? (city === "riyadh" ? 1 : 10),
                ticks,
              );
              const items = [
                t.chooseCity,
                t.threeDishes,
                t.allProfitable,
                ...q.data.papers.map((p) => label(p.title_key)),
              ];
              return (
                <section
                  className="flex items-center gap-4 rounded-3xl border-2 border-primary bg-card p-5"
                  aria-label={t.readyScore}
                >
                  <div
                    role="progressbar"
                    aria-label={t.readyScore}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={ready.score}
                    className="grid size-28 shrink-0 place-items-center rounded-full text-2xl font-extrabold"
                    style={{
                      background: `conic-gradient(var(--primary) ${ready.score * 3.6}deg, var(--muted) 0deg)`,
                    }}
                  >
                    <span className="grid size-20 place-items-center rounded-full bg-card">
                      {ready.score}%
                    </span>
                  </div>
                  <div className="min-w-0 space-y-2">
                    <h2 className="text-2xl font-bold">{t.readyScore}</h2>
                    <p className="text-lg">
                      {ready.next === -1
                        ? t.readyDone
                        : `${t.nextStep}: ${items[ready.next] ?? ""}`}
                    </p>
                  </div>
                </section>
              );
            })()}
          <FirstOrder />
          {q.data.papers.map((p) => (
            <article key={p.id} className="space-y-3 rounded-3xl border-2 bg-card p-5">
              <label className="flex items-start gap-3 text-xl font-bold">
                <input
                  type="checkbox"
                  checked={
                    pendingTicks[p.id] ??
                    q.data.ticks.some((x) => x.requirement_id === p.id && x.done)
                  }
                  disabled={mutation.isPending}
                  onChange={(e) => {
                    const done = e.target.checked;
                    setPendingTicks((old) => ({ ...old, [p.id]: done }));
                    client.setQueryData<Awaited<ReturnType<typeof getPapers>>>(
                      ["papers", choice?.city_id],
                      (old) =>
                        old
                          ? {
                              ...old,
                              ticks: [
                                ...old.ticks.filter((x) => x.requirement_id !== p.id),
                                { requirement_id: p.id, done },
                              ],
                            }
                          : old,
                    );
                    mutation.mutate({
                      data: {
                        ownerKey: getOwnerKey(),
                        requirement_id: p.id,
                        done,
                      },
                    });
                  }}
                  className="mt-1 size-7 shrink-0 accent-primary"
                />
                {label(p.title_key)}
              </label>
              <p className="text-lg">{label(p.explanation_key)}</p>
              <a
                href={p.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center gap-2 font-bold underline"
              >
                <ExternalLink aria-hidden />
                {t.openOfficial}
              </a>
            </article>
          ))}
          {mutation.isError && <p role="alert">{t.setupFailed}</p>}
          <p className="rounded-2xl bg-secondary p-4 text-lg">{t.legalNote}</p>
          <MoneyHelp />
          <section id="help" className="scroll-mt-6 space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <Phone aria-hidden />
              {t.getHelp}
            </h2>
            <p className="rounded-2xl border-2 border-primary bg-secondary p-4 text-lg">
              <ShieldCheck aria-hidden className="mb-2" />
              {t.safetyWarning}
            </p>
            {q.data.contacts.map((c) => (
              <article key={c.id} className="space-y-3 rounded-3xl border-2 bg-card p-5">
                <h3 className="text-2xl font-bold" dir="ltr">
                  {c.organisation}
                </h3>
                <p className="text-lg">{label(c.help_key)}</p>
                {c.phone && (
                  <Button asChild size="big">
                    <a href={`tel:${c.phone}`}>
                      <Phone aria-hidden />
                      <bdi>{c.phone}</bdi>
                    </a>
                  </Button>
                )}
                {c.email && (
                  <a
                    href={`mailto:${c.email}`}
                    className="flex min-h-14 items-center gap-2 text-lg font-bold break-all"
                  >
                    <Mail aria-hidden className="shrink-0" />
                    <bdi>{c.email}</bdi>
                  </a>
                )}
                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-12 items-center gap-2 font-bold underline"
                  >
                    <ExternalLink aria-hidden />
                    {t.openOfficial}
                  </a>
                )}
                <p className="text-sm">
                  {t.lastChecked}:{" "}
                  {new Intl.DateTimeFormat(locale, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${c.last_checked}T00:00:00Z`))}
                </p>
                <a
                  href={c.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 font-bold underline"
                >
                  <ExternalLink aria-hidden />
                  {t.source}
                </a>
              </article>
            ))}
          </section>
        </>
      )}
      <FindExpert topic="Licence and paperwork"/>
    </div>
  );
}
