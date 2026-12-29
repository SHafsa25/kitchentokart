import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Circle, CookingPot, Download, MapPin, Sparkles } from "lucide-react";

import logo from "@/assets/kitchentokart-logo.webp.asset.json";
import { Button } from "@/components/ui/button";
import { useSavedKitchen } from "@/hooks/use-advice";
import { useCoachData } from "@/hooks/use-coach";
import { useI18n } from "@/hooks/use-i18n";
import { usePlates } from "@/hooks/use-plates";
import type { Messages } from "@/lib/i18n";
import { planRows, readiness } from "@/lib/money";
import { getOwnerKey } from "@/lib/owner-key";
import { getPlanWords } from "@/lib/tools.functions";
import { cn } from "@/lib/utils";

const TITLE = "My business plan | KitchenToKart";
const DESCRIPTION = "A one page plan with your dishes, profit, papers and next step.";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Plan,
});

function Plan() {
  const { t, lang } = useI18n();
  const { profile, fees, papers, city } = useCoachData();
  const kitchen = useSavedKitchen();
  const { platesFor, setPlates } = usePlates(city);
  const load = useServerFn(getPlanWords);
  const dishes = kitchen.data?.dishes[city] ?? [];
  const words = useQuery({
    queryKey: ["plan-words", city, lang, dishes.map((dish) => dish.name).join("|")],
    queryFn: () => load({ data: { ownerKey: getOwnerKey(), language: lang } }),
    enabled: dishes.length > 0,
    staleTime: Infinity,
    retry: false,
  });

  const queries = [profile, fees, papers, kitchen];
  if (queries.some((query) => query.isError))
    return (
      <div role="alert" className="space-y-4 py-6">
        <p className="text-xl">{t.loadFailed}</p>
        <Button size="big" onClick={() => queries.forEach((query) => void query.refetch())}>
          {t.tryAgain}
        </Button>
      </div>
    );
  if (!fees.data || !papers.data || kitchen.isPending || profile.isPending)
    return (
      <p role="status" className="py-6 text-xl">
        {t.loading}
      </p>
    );

  const cityFees = fees.data.filter((fee) => fee.city === city);
  const rates = profile.data?.rates ?? {};
  const packaging = profile.data?.packaging ?? (city === "riyadh" ? 1 : 10);
  const rows = planRows(dishes, cityFees, rates, packaging, platesFor);
  if (!kitchen.data || !rows.length)
    return (
      <div className="space-y-4 py-6">
        <h1 className="text-3xl font-extrabold">{t.planTitle}</h1>
        <p className="text-xl">{t.needKitchen}</p>
        <Button asChild size="big">
          <Link to="/kitchen">
            <CookingPot aria-hidden />
            {t.navKitchen}
          </Link>
        </Button>
      </div>
    );

  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA" }[lang];
  const money = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: cityFees[0]?.currency ?? "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  const documents = papers.data.papers.map((paper) => ({
    label: t[paper.title_key as keyof Messages] ?? paper.title_key,
    done: papers.data.ticks.some((tick) => tick.requirement_id === paper.id && tick.done),
  }));
  const ready = readiness(
    true,
    dishes,
    cityFees,
    rates,
    packaging,
    documents.map((document) => document.done),
  );
  const steps = [
    t.chooseCity,
    t.threeDishes,
    t.allProfitable,
    ...documents.map((document) => document.label),
  ];
  const tone = (amount: number) => (amount > 0 ? "text-success" : "text-destructive");
  const CELL = "p-2 text-end tabular-nums";

  return (
    <div className="space-y-5 pt-2">
      <div className="space-y-2 print:hidden">
        <Button size="big" onClick={() => window.print()}>
          <Download aria-hidden />
          {t.downloadPdf}
        </Button>
        <p className="text-center text-base text-muted-foreground">{t.pdfHint}</p>
      </div>
      <article className="space-y-4 rounded-3xl border-2 bg-card p-4 print:space-y-3 print:rounded-none print:border-0 print:p-0 print:text-sm">
        <header className="flex items-center gap-4">
          <img
            src={logo.url}
            alt="KitchenToKart"
            width={720}
            height={805}
            className="h-20 w-auto shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-2xl leading-snug font-extrabold">{t.planTitle}</h1>
            <p className="text-xl font-bold break-words">{kitchen.data.name}</p>
            <p className="flex items-center gap-1 text-base">
              <MapPin aria-hidden className="size-4 shrink-0" />
              {city === "riyadh" ? t.cityRiyadh : t.cityHyderabad}
            </p>
          </div>
        </header>

        <section className="rounded-2xl bg-secondary p-4 print:p-3">
          {words.isPending ? (
            <p role="status">{t.aiThinking}</p>
          ) : words.data?.text ? (
            <>
              <p className="text-lg leading-relaxed print:text-sm">{words.data.text}</p>
              <p className="mt-2 flex items-center gap-1 text-sm font-bold print:text-xs">
                <Sparkles aria-hidden className="size-4 shrink-0" />
                {t.aiShort}
              </p>
            </>
          ) : (
            <p className="text-base print:hidden">{t.planWordsFailed}</p>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold print:text-base">{t.dishes}</h2>
          <div
            tabIndex={0}
            role="region"
            aria-label={t.dishes}
            className="overflow-x-auto rounded-2xl border print:overflow-visible print:rounded-none"
          >
            <table className="w-full text-base print:text-xs">
              <thead className="bg-secondary">
                <tr>
                  <th scope="col" className="p-2 text-start">
                    {t.dish}
                  </th>
                  {[t.cost, t.price, t.profit, t.bestAppShort, t.platesDay, t.perMonth].map(
                    (label) => (
                      <th key={label} scope="col" className="p-2 text-end leading-tight">
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={`${index}-${row.name}`} className="border-t">
                    <th scope="row" dir="auto" className="min-w-32 p-2 text-start font-bold">
                      {row.name}
                    </th>
                    <td className={CELL}>{money(row.cost)}</td>
                    <td className={CELL}>{money(row.price)}</td>
                    <td className={cn(CELL, "font-bold", tone(row.profit))}>{money(row.profit)}</td>
                    <td className="p-2 text-end">
                      <bdi>{row.apps.join(" = ")}</bdi>
                    </td>
                    <td className={CELL}>
                      <select
                        aria-label={`${t.platesDay}: ${row.name}`}
                        value={row.plates}
                        onChange={(event) => setPlates(row.name, Number(event.target.value))}
                        className="h-12 rounded-xl border-2 bg-card px-2 text-lg font-bold print:hidden"
                      >
                        {Array.from({ length: 30 }, (_, position) => (
                          <option key={position} value={position + 1}>
                            {position + 1}
                          </option>
                        ))}
                      </select>
                      <span className="hidden print:inline">{row.plates}</span>
                    </td>
                    <td className={cn(CELL, "font-bold", tone(row.monthly))}>
                      {money(row.monthly)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xl font-bold print:text-base">
            {t.totalMonthly}:{" "}
            <span className={tone(rows.reduce((sum, row) => sum + row.monthly, 0))}>
              {money(rows.reduce((sum, row) => sum + row.monthly, 0))}
            </span>
          </p>
          <p className="text-sm print:text-xs">{t.monthlyNote}</p>
          {cityFees.some((fee) => rates[fee.id] === undefined) && (
            <p className="text-sm print:text-xs">{t.planRateNote}</p>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold print:text-base">{t.documents}</h2>
          <ul className="space-y-1">
            {documents.map((document) => (
              <li key={document.label} className="flex items-center gap-2 text-lg print:text-sm">
                {document.done ? (
                  <Check aria-hidden className="size-5 shrink-0 text-success" />
                ) : (
                  <Circle aria-hidden className="size-5 shrink-0 text-input" />
                )}
                {document.label} · {document.done ? t.docsDone : t.docsPending}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border-2 border-primary p-4 print:p-3">
          <h2 className="flex items-center gap-2 text-xl font-bold print:text-base">
            <ArrowRight aria-hidden className="size-5 rtl:rotate-180" />
            {t.nextStep}
          </h2>
          <p className="text-lg print:text-sm">
            {ready.next === -1 ? t.readyDone : steps[ready.next]}
          </p>
        </section>
        <p className="border-t pt-3 text-center text-sm print:text-xs">{t.planFooter}</p>
      </article>
    </div>
  );
}
