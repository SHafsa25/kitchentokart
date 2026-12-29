import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChartNoAxesColumn,
  CircleAlert,
  CookingPot,
  ExternalLink,
  MapPin,
  Percent,
  Sparkles,
} from "lucide-react";
import { MoneyReport } from "@/components/money-report";
import { CostTable } from "@/components/cost-table";
import { useAskCoach, useCoachData, useSaveCoach } from "@/hooks/use-coach";
import { Field, FIELD_CLASS } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCountry } from "@/hooks/use-country";
import { useI18n } from "@/hooks/use-i18n";
import { useSavedKitchen } from "@/hooks/use-advice";
import { getFees } from "@/lib/advice.functions";
import { type Fee, type Rates } from "@/lib/comparison";
import { parseAmount } from "@/lib/kitchen";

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
  const mutation = useAskCoach();
  const [rates, setRates] = useState<Rates>({});
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const { choice } = useCountry();
  const coach = useCoachData();
  const saveCoach = useSaveCoach();
  const city = choice?.city_id ?? "hyderabad";
  const visibleFees = fees.filter((fee) => fee.city === city);
  const hasDishes = Boolean(kitchen.data?.dishes[city]?.length);
  const contract = coach.profile.data?.rates ?? {};
  const effective = Object.fromEntries(
    Object.entries({ ...contract, ...rates }).filter(([id]) =>
      visibleFees.some((f) => f.id === id),
    ),
  );
  const [packagingDraft, setPackagingDraft] = useState<string | null>(null);
  useEffect(() => {
    setRates({});
    setInvalid({});
    setPackagingDraft(null);
    mutation.reset();
  }, [city]);
  const packaging =
    packagingDraft === null
      ? (coach.profile.data?.packaging ?? (city === "riyadh" ? 1 : 10))
      : (parseAmount(packagingDraft) ?? 0);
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
          <p className="rounded-2xl bg-warning p-4 text-lg">
            {city === "riyadh" ? t.saudiWarning : t.exampleWarning}
          </p>
          <label className="block text-lg font-bold">
            {t.packaging} ({city === "riyadh" ? "SAR" : "INR"})
            <Input
              inputMode="decimal"
              value={packagingDraft ?? String(packaging)}
              onChange={(e) => setPackagingDraft(e.target.value)}
              className="mt-2 h-14 text-xl"
            />
          </label>
          {packagingDraft !== null && parseAmount(packagingDraft) === null && (
            <p role="alert">{t.needAmount}</p>
          )}
          {visibleFees.length === 0 && <p>{t.noFees}</p>}
          {visibleFees.map((fee) => (
            <FeeCard
              key={`${city}-${fee.id}-${contract[fee.id] ?? "example"}`}
              fee={fee}
              initialRate={contract[fee.id]}
              onRate={(rate) => {
                setInvalid((previous) => ({ ...previous, [fee.id]: rate === null }));
                if (rate !== null) setRates((previous) => ({ ...previous, [fee.id]: rate }));
              }}
            />
          ))}
          {(kitchen.data?.dishes[city] ?? []).map((dish, index) =>
            dish.cost !== null && dish.price !== null ? (
              <CostTable
                key={`${index}-${dish.name}`}
                dish={{ name: dish.name, cost: dish.cost, price: dish.price }}
                fees={visibleFees}
                rates={effective}
                packaging={packaging}
              />
            ) : null,
          )}
          {(Object.keys(rates).length > 0 || packagingDraft !== null) && hasDishes && (
            <Button
              size="big"
              variant="outline"
              disabled={
                saveCoach.isPending ||
                Object.values(invalid).some(Boolean) ||
                (packagingDraft !== null && parseAmount(packagingDraft) === null)
              }
              onClick={() => {
                const dish = kitchen.data?.dishes[city]?.find(
                  (d) => d.cost !== null && d.price !== null,
                );
                if (dish)
                  saveCoach.mutate({
                    selling: coach.profile.data?.selling ?? [],
                    dish: { name: dish.name, cost: dish.cost!, price: dish.price! },
                    packaging,
                    rates: effective,
                  });
              }}
            >
              <Percent aria-hidden />
              {saveCoach.isPending ? t.saving : t.save}
            </Button>
          )}
          {saveCoach.isSuccess && <p role="status">{t.saved}</p>}
          {saveCoach.isError && <p role="alert">{t.saveFailed}</p>}
          <p className="text-sm text-muted-foreground">{t.aiPrivacy}</p>
          <Button
            size="big"
            disabled={
              !hasDishes ||
              !visibleFees.length ||
              Object.values(invalid).some(Boolean) ||
              mutation.isPending ||
              (packagingDraft !== null && parseAmount(packagingDraft) === null)
            }
            onClick={() => {
              const dish = kitchen.data?.dishes[city]?.find(
                (d) => d.cost !== null && d.price !== null,
              );
              if (dish)
                mutation.mutate({
                  question: t.compareQuestion,
                  answers: {
                    selling: coach.profile.data?.selling ?? [],
                    rates: effective,
                    packaging,
                    dish: { name: dish.name, cost: dish.cost!, price: dish.price! },
                  },
                });
            }}
          >
            <Sparkles aria-hidden />
            {mutation.isPending ? t.aiThinking : t.askCompare}
          </Button>
          <div aria-live="polite">
            {mutation.data ? (
              <MoneyReport
                key={mutation.data.id}
                id={mutation.data.id}
                report={mutation.data.report}
                explanation={mutation.data.explanation}
                language={mutation.data.language}
              />
            ) : mutation.isError ? (
              <p role="alert" className="rounded-2xl bg-warning p-4 text-lg">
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
  initialRate,
  onRate,
}: {
  fee: Fee;
  initialRate: number | undefined;
  onRate: (rate: number | null) => void;
}) {
  const { t, lang } = useI18n();
  const [value, setValue] = useState(String(initialRate ?? fee.demo_rate));
  const [entered, setEntered] = useState(false);
  const parsed = parseAmount(value);
  const rate = parsed !== null && parsed <= 100 ? parsed : null;
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA" }[lang];
  const number = (amount: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount);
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
      <p
        className={`rounded-xl p-3 text-base font-bold ${initialRate === undefined ? "bg-secondary" : "bg-success/10"}`}
      >
        {initialRate === undefined && !entered ? t.exampleRate : t.contractRate}
      </p>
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
              setEntered(true);
              const amount = parseAmount(event.target.value);
              onRate(amount !== null && amount <= 100 ? amount : null);
            }}
          />
        )}
      </Field>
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
        {t.source}
      </a>
    </article>
  );
}
