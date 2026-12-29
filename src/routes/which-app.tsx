import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChartNoAxesColumn,
  CircleAlert,
  CookingPot,
  ExternalLink,
  MapPin,
  Percent,
  Sparkles,
} from "lucide-react";
import { AdviceCard } from "@/components/advice-card";
import { Field, FIELD_CLASS } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCountry } from "@/hooks/use-country";
import { useI18n } from "@/hooks/use-i18n";
import { useAdvice, useSavedKitchen } from "@/hooks/use-advice";
import { getFees } from "@/lib/advice.functions";
import { makesProfit, profitPerPlate, type Fee, type Rates } from "@/lib/comparison";
import { parseAmount, type Kitchen } from "@/lib/kitchen";

const feesOptions = () =>
  queryOptions({ queryKey: ["delivery-fees"], queryFn: () => getFees(), staleTime: 60000 });
export const Route = createFileRoute("/which-app")({
  loader: ({ context }) => context.queryClient.ensureQueryData(feesOptions()),
  head: () => ({
    meta: [
      { title: "Which app? | KitchenToKart" },
      {
        name: "description",
        content:
          "Compare estimated profit per plate using your dishes and delivery-app commission rates.",
      },
      { property: "og:title", content: "Which app? | KitchenToKart" },
      {
        property: "og:description",
        content: "Compare estimated profit per plate for your home cooking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: CompareError,
  notFoundComponent: CompareError,
  component: WhichApp,
});
function CompareError() {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <div role="alert" className="space-y-4 py-6">
      <p className="text-xl">{t.feesFailed}</p>
      <Button size="big" onClick={() => router.invalidate()}>
        {t.tryAgain}
      </Button>
    </div>
  );
}
function WhichApp() {
  const { t } = useI18n();
  const { data: fees } = useSuspenseQuery(feesOptions());
  const kitchen = useSavedKitchen();
  const { mutation } = useAdvice();
  const [rates, setRates] = useState<Rates>({});
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const { choice } = useCountry();
  const city = choice?.city_id ?? "hyderabad";
  const visibleFees = fees.filter((fee) => fee.city === city);
  const hasDishes = Boolean(kitchen.data?.dishes[city]?.length);
  return (
    <div className="space-y-5 pt-2">
      <h1 className="flex items-center gap-3 text-3xl font-extrabold">
        <ChartNoAxesColumn aria-hidden className="size-9 shrink-0" />
        {t.navCompare}
      </h1>
      <p className="text-xl">{t.compareIntro}</p>
      {kitchen.isPending ? (
        <p role="status">{t.loading}</p>
      ) : kitchen.isError ? (
        <div role="alert">
          <p>{t.loadFailed}</p>
          <Button size="big" onClick={() => kitchen.refetch()}>
            {t.tryAgain}
          </Button>
        </div>
      ) : (
        <>
          <p className="flex items-center gap-2 text-xl font-bold">
            <MapPin aria-hidden className="size-6" />
            {city === "riyadh" ? t.cityRiyadh : t.cityHyderabad}
          </p>
          {!hasDishes && (
            <div className="rounded-2xl bg-secondary p-4">
              <p className="mb-3 text-lg">{t.needKitchen}</p>
              <Button asChild size="big">
                <Link to="/kitchen">
                  <CookingPot aria-hidden />
                  {t.navKitchen}
                </Link>
              </Button>
            </div>
          )}
          <p className="text-sm text-muted-foreground">{t.feeNote}</p>
          {visibleFees.length === 0 && <p>{t.noFees}</p>}
          {visibleFees.map((fee) => (
            <FeeCard
              key={`${city}-${fee.id}`}
              fee={fee}
              kitchen={kitchen.data ? { ...kitchen.data, city } : null}
              onRate={(rate) => {
                setInvalid((previous) => ({ ...previous, [fee.id]: rate === null }));
                if (rate !== null) setRates((previous) => ({ ...previous, [fee.id]: rate }));
              }}
            />
          ))}
          <p className="text-sm text-muted-foreground">{t.aiPrivacy}</p>
          <Button
            size="big"
            disabled={
              !hasDishes ||
              !visibleFees.length ||
              Object.values(invalid).some(Boolean) ||
              mutation.isPending
            }
            onClick={() =>
              mutation.mutate({ question: t.compareQuestion, comparison: true, rates })
            }
          >
            <Sparkles aria-hidden />
            {mutation.isPending ? t.aiThinking : t.askCompare}
          </Button>
          <div aria-live="polite">
            {mutation.data?.ok ? (
              <AdviceCard answer={mutation.data.answer} language={mutation.data.language} />
            ) : mutation.isError || (mutation.data && !mutation.data.ok) ? (
              <p role="alert" className="rounded-2xl bg-secondary p-4 text-lg">
                {t.aiFailed}
              </p>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
function FeeCard({
  fee,
  kitchen,
  onRate,
}: {
  fee: Fee;
  kitchen: Kitchen | null;
  onRate: (rate: number | null) => void;
}) {
  const { t, lang } = useI18n();
  const [value, setValue] = useState(String(fee.demo_rate));
  const parsed = parseAmount(value);
  const rate = parsed !== null && parsed <= 100 ? parsed : null;
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA" }[lang];
  const number = (amount: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount);
  const money = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: fee.currency,
      maximumFractionDigits: 2,
    }).format(amount);
  return (
    <article className="space-y-4 rounded-3xl border-2 border-border bg-card p-5">
      <h2 className="text-2xl font-bold" dir="ltr">
        {fee.app_name}
      </h2>
      <p className="text-base">
        {fee.commission_low === null || fee.commission_high === null
          ? t.unpublished
          : `${t.knownRange}: ${number(fee.commission_low)}–${number(fee.commission_high)}%`}
      </p>
      <p className="text-sm text-muted-foreground">{t.estimate}</p>
      <Field
        id={`rate-${fee.id}`}
        label={`${t.commission} — ${fee.app_name}`}
        Icon={Percent}
        note={`${t.demoRate}: ${number(fee.demo_rate)}%`}
        error={rate === null ? t.rateInvalid : null}
      >
        {(aria) => (
          <Input
            {...aria}
            inputMode="decimal"
            value={value}
            className={FIELD_CLASS}
            onChange={(event) => {
              setValue(event.target.value);
              const amount = parseAmount(event.target.value);
              onRate(amount !== null && amount <= 100 ? amount : null);
            }}
          />
        )}
      </Field>
      {rate !== null &&
        (kitchen?.dishes[kitchen.city] ?? []).map((dish, index) => {
          if (dish.cost === null || dish.price === null) return null;
          const profit = profitPerPlate(dish.price, dish.cost, rate);
          const positive = makesProfit(profit);
          return (
            <section
              key={index}
              className={`space-y-2 rounded-2xl border-2 p-4 ${positive ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}
            >
              <h3 className="text-xl font-bold break-words">{dish.name}</h3>
              <p className="text-base">{t.profit}</p>
              <p
                className={`text-3xl font-extrabold ${positive ? "text-success" : "text-destructive"}`}
              >
                {money(profit)}
              </p>
              <p className={`text-lg font-bold ${positive ? "text-success" : "text-destructive"}`}>
                {positive ? t.profitable : t.losesMoney}
              </p>
              {!positive && <p className="text-base">{t.lossTip}</p>}
              {fee.commission_low !== null && fee.commission_high !== null && (
                <div className="space-y-1 border-t pt-2 text-base">
                  <p>
                    {t.lowRateProfit} ({number(fee.commission_low)}%):{" "}
                    {money(profitPerPlate(dish.price, dish.cost, fee.commission_low))}
                  </p>
                  <p>
                    {t.highRateProfit} ({number(fee.commission_high)}%):{" "}
                    {money(profitPerPlate(dish.price, dish.cost, fee.commission_high))}
                  </p>
                </div>
              )}
              <p className="text-sm text-muted-foreground">{t.estimate}</p>
            </section>
          );
        })}
      <p className="text-sm">
        {t.lastChecked}:{" "}
        {new Intl.DateTimeFormat(locale, {
          year: "numeric",
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${fee.last_checked}T00:00:00Z`))}
      </p>
      <a
        className="flex min-h-12 items-center gap-2 text-base font-bold underline"
        href={fee.source_url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <ExternalLink aria-hidden className="size-5 shrink-0" />
        {t.officialPage}
      </a>
    </article>
  );
}
