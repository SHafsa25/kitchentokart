import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ListChecks, ExternalLink, Video, ArrowRight, Percent } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useCoachData, useSaveCoach } from "@/hooks/use-coach";
import type { MoneyReport as Report } from "@/lib/money";
import { parseAmount } from "@/lib/kitchen";
import type { Messages, Lang } from "@/lib/i18n";
import { CostTable } from "./cost-table";
import { AdviceCard } from "./advice-card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
export function MoneyReport({
  report,
  explanation = "",
  language,
}: {
  report: Report;
  explanation?: string;
  language: Lang;
}) {
  const { t, lang } = useI18n(),
    { papers, city } = useCoachData(),
    save = useSaveCoach();
  const [rates, setRates] = useState(report.answers.rates),
    [editing, setEditing] = useState(false),
    [draft, setDraft] = useState<Record<string, string>>(
      Object.fromEntries(Object.entries(report.answers.rates).map(([id, r]) => [id, String(r)])),
    );
  const label = (key: string) => t[key as keyof Messages] ?? t.stepsMissing;
  const date = (s: string) =>
    new Intl.DateTimeFormat({ en: "en-IN", hi: "hi-IN", te: "te-IN", ar: "ar-SA" }[lang], {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${s}T00:00:00Z`));
  const sources = [
    ...new Map(
      [
        ...report.fees.map((f) => ({ url: f.source_url, date: f.last_checked })),
        ...report.steps.map((s) => ({ url: s.source_url, date: s.last_checked })),
        ...(papers.data?.papers ?? []).map((p) => ({ url: p.source_url, date: "2026-12-29" })),
      ].map((s) => [s.url, s]),
    ).values(),
  ];
  const unknown = report.fees.some((f) => rates[f.id] === undefined);
  const valid = Object.values(draft).every(
    (r) => r === "" || (parseAmount(r) !== null && parseAmount(r)! <= 100),
  );
  function commit() {
    const next = Object.fromEntries(
      Object.entries(draft)
        .filter(([, r]) => r !== "")
        .map(([id, r]) => [id, parseAmount(r)!]),
    );
    save.mutate(
      { ...report.answers, rates: next },
      {
        onSuccess: () => {
          setRates(next);
          setEditing(false);
        },
      },
    );
  }
  return (
    <section className="mt-5 space-y-5" aria-label={t.showPlan}>
      {unknown && (
        <div className="space-y-3 rounded-2xl border-2 border-primary bg-warning p-4 text-lg">
          <p>{report.fees[0]?.country_code === "IN" ? t.exampleWarning : t.saudiWarning}</p>
          <Button size="big" variant="outline" onClick={() => setEditing(true)}>
            <Percent aria-hidden />
            {t.realRate}
          </Button>
        </div>
      )}
      {!unknown && (
        <Button variant="outline" onClick={() => setEditing(true)}>
          <Percent aria-hidden />
          {t.realRate}
        </Button>
      )}
      {editing && (
        <div className="space-y-3 rounded-2xl border-2 bg-card p-4">
          {report.fees.map((f) => (
            <label key={f.id} className="block text-lg font-bold">
              {t.contractRate} · <bdi>{f.app_name}</bdi>
              <Input
                inputMode="decimal"
                value={draft[f.id] ?? ""}
                onChange={(e) => setDraft((old) => ({ ...old, [f.id]: e.target.value }))}
                className="mt-2 h-14 text-xl"
              />
            </label>
          ))}
          {!valid && <p role="alert">{t.rateInvalid}</p>}
          <Button
            size="big"
            disabled={!valid || save.isPending || city !== report.city}
            onClick={commit}
          >
            {save.isPending ? t.saving : t.save}
          </Button>
          {save.isError && <p role="alert">{t.saveFailed}</p>}
        </div>
      )}
      <CostTable
        dish={report.answers.dish}
        fees={report.fees}
        rates={rates}
        packaging={report.answers.packaging}
      />
      {explanation ? (
        <AdviceCard answer={explanation} language={language} />
      ) : (
        <p role="status" className="rounded-2xl bg-secondary p-4 text-lg">
          {t.explanationUnavailable}
        </p>
      )}
      {report.fees.map((f) => {
        const listed = report.answers.selling.includes(f.app_name),
          steps = report.steps.filter((s) => s.app_name === f.app_name);
        return (
          <article key={f.id} className="space-y-3 rounded-3xl border-2 bg-card p-5">
            <h3 className="text-2xl font-bold">
              {listed ? t.improveSteps : t.listingSteps.replace("{app}", f.app_name)}
            </h3>
            {listed ? (
              <ol className="list-inside list-decimal space-y-3 text-lg">
                {[t.improvePrice, t.improveCost, t.improvePack, t.improveCompare].map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ol>
            ) : steps.length ? (
              <ol className="list-inside list-decimal space-y-3 text-lg">
                {steps.map((s) => (
                  <li key={s.step_number}>{label(s.text_key)}</li>
                ))}
              </ol>
            ) : (
              <p>{t.stepsMissing}</p>
            )}
          </article>
        );
      })}
      <section className="space-y-3 rounded-3xl border-2 bg-card p-5">
        <h3 className="flex items-center gap-2 text-2xl font-bold">
          <ListChecks aria-hidden />
          {t.documents}
        </h3>
        {papers.isPending ? (
          <p>{t.loading}</p>
        ) : papers.isError ? (
          <p role="alert">{t.loadFailed}</p>
        ) : (
          papers.data?.papers.map((p) => (
            <p key={p.id} className="flex items-center gap-2 text-lg">
              <input
                type="checkbox"
                checked={papers.data.ticks.some((x) => x.requirement_id === p.id && x.done)}
                readOnly
                aria-label={label(p.title_key)}
                className="size-6 accent-primary"
              />
              {label(p.title_key)}
            </p>
          ))
        )}
        <Button asChild size="big" variant="outline">
          <Link to="/papers">
            <ListChecks aria-hidden />
            {t.navPapers}
          </Link>
        </Button>
      </section>
      <section className="space-y-3 rounded-3xl border-2 bg-card p-5">
        <h3 className="text-2xl font-bold">{t.sourcesChecked}</h3>
        {sources.map((s) => (
          <div key={s.url} className="space-y-1">
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2 text-base font-bold break-all underline"
            >
              <ExternalLink aria-hidden className="shrink-0" />
              <bdi>{s.url}</bdi>
            </a>
            <p className="text-sm">
              {t.lastChecked}: {date(s.date)} · {t.exampleOnly}
            </p>
          </div>
        ))}
      </section>
      <section className="space-y-3 rounded-3xl bg-secondary p-5">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <ArrowRight aria-hidden />
          {t.nextStep}
        </h3>
        <p className="text-lg">
          {unknown ? t.realRate : report.answers.selling.length ? t.improvePrice : t.listFssai}
        </p>
      </section>
      <section className="flex min-h-36 flex-col justify-center gap-3 rounded-3xl border-2 border-dashed p-5">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <Video aria-hidden />
          {t.watchLearn}
        </h3>
        <p>{t.videosLater}</p>
      </section>
    </section>
  );
}
