import { useState } from "react";
import {
  MessageCircleQuestion,
  ArrowRight,
  CookingPot,
  Percent,
  Package,
  Check,
} from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { useSavedKitchen } from "@/hooks/use-advice";
import { useCoachData } from "@/hooks/use-coach";
import { sampleDishes, parseAmount } from "@/lib/kitchen";
import type { CoachAnswers } from "@/lib/money";
import type { Fee } from "@/lib/comparison";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
export function GuidedCoach({
  onComplete,
  pending,
}: {
  onComplete: (a: CoachAnswers) => void;
  pending: boolean;
}) {
  const { t } = useI18n();
  const data = useCoachData(),
    kitchen = useSavedKitchen();
  if (data.profile.isPending || data.fees.isPending || kitchen.isPending)
    return <p role="status">{t.loading}</p>;
  if (data.profile.isError || data.fees.isError || kitchen.isError)
    return (
      <div role="alert">
        <p>{t.loadFailed}</p>
        <Button
          onClick={() => {
            void data.profile.refetch();
            void data.fees.refetch();
            void kitchen.refetch();
          }}
        >
          {t.tryAgain}
        </Button>
      </div>
    );
  return (
    <Questions
      key={data.city}
      saved={data.profile.data ?? null}
      city={data.city}
      fees={(data.fees.data ?? []).filter((f) => f.city === data.city)}
      dishes={kitchen.data?.dishes[data.city] ?? []}
      onComplete={onComplete}
      pending={pending}
    />
  );
}
function Questions({
  saved,
  city,
  fees,
  dishes,
  onComplete,
  pending,
}: {
  saved: CoachAnswers | null;
  city: string;
  fees: Fee[];
  dishes: { name: string; cost: number | null; price: number | null }[];
  onComplete: (a: CoachAnswers) => void;
  pending: boolean;
}) {
  const { t, lang } = useI18n();
  const sample = sampleDishes(city, lang)[0];
  const example = {
    name: sample?.name ?? t.dish,
    cost: Number(sample?.cost ?? "120"),
    price: Number(sample?.price ?? "250"),
  };
  const [step, setStep] = useState(1),
    [selling, setSelling] = useState(saved?.selling ?? []),
    [rates, setRates] = useState<Record<string, string>>(
      Object.fromEntries(Object.entries(saved?.rates ?? {}).map(([id, r]) => [id, String(r)])),
    ),
    [dish, setDish] = useState(saved?.dish ?? example),
    [custom, setCustom] = useState(false),
    [cost, setCost] = useState(String(saved?.dish.cost ?? example.cost)),
    [price, setPrice] = useState(String(saved?.dish.price ?? example.price)),
    [pack, setPack] = useState(String(saved?.packaging ?? (city === "riyadh" ? 1 : 10)));
  const chosen = fees.filter((f) => selling.includes(f.app_name));
  const invalidRates = chosen.some(
    (f) =>
      rates[f.id] !== undefined &&
      (parseAmount(rates[f.id] ?? "") === null || Number(rates[f.id]) > 100),
  );
  const validDish =
    Boolean(dish.name.trim()) && parseAmount(cost) !== null && parseAmount(price) !== null;
  function finish(packaging = parseAmount(pack)) {
    if (packaging === null || !validDish || invalidRates) return;
    onComplete({
      selling,
      rates: Object.fromEntries(
        Object.entries(rates)
          .filter(([, r]) => parseAmount(r) !== null)
          .map(([id, r]) => [id, parseAmount(r)!]),
      ),
      dish: { name: dish.name, cost: parseAmount(cost)!, price: parseAmount(price)! },
      packaging,
    });
  }
  function skip() {
    if (step === 1) {
      setSelling([]);
      setRates({});
      setStep(3);
    } else if (step === 2) {
      setRates({});
      setStep(3);
    } else if (step === 3) {
      setDish(example);
      setCost(String(example.cost));
      setPrice(String(example.price));
      setCustom(false);
      setStep(4);
    } else finish(city === "riyadh" ? 1 : 10);
  }
  return (
    <section
      className="mt-5 space-y-4 rounded-3xl border-2 border-primary bg-card p-5"
      aria-label={t.coachTitle}
    >
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <MessageCircleQuestion aria-hidden />
        {t.coachTitle}
      </h2>
      <p role="status" className="font-bold">
        {t.questionProgress.replace("{n}", String(step))}
      </p>
      {saved && <p className="text-base">{t.savedAnswers}</p>}
      {step === 1 && (
        <>
          <h3 className="text-xl font-bold">{t.sellingQuestion}</h3>
          {fees.map((f) => (
            <Button
              key={f.id}
              size="big"
              variant="outline"
              onClick={() => {
                setSelling([f.app_name]);
                setStep(2);
              }}
            >
              <Check aria-hidden />
              {t.yesOn.replace("{app}", f.app_name)}
            </Button>
          ))}
          {fees.length === 2 && (
            <Button
              size="big"
              variant="outline"
              onClick={() => {
                setSelling(fees.map((f) => f.app_name));
                setStep(2);
              }}
            >
              <Check aria-hidden />
              {t.yesBoth}
            </Button>
          )}
          <Button
            size="big"
            onClick={() => {
              setSelling([]);
              setStep(3);
            }}
          >
            <ArrowRight aria-hidden />
            {t.notYet}
          </Button>
        </>
      )}
      {step === 2 && (
        <>
          <h3 className="text-xl font-bold">{t.contractQuestion}</h3>
          {chosen.map((f) => (
            <div key={f.id} className="space-y-2">
              <label className="block text-lg font-bold">
                <span className="flex items-center gap-2">
                  <Percent aria-hidden />
                  <bdi>{f.app_name}</bdi>
                </span>
                <Input
                  inputMode="decimal"
                  value={rates[f.id] ?? ""}
                  onChange={(e) => setRates((old) => ({ ...old, [f.id]: e.target.value }))}
                  className="mt-2 h-14 text-xl"
                />
              </label>
              <Button
                variant="outline"
                onClick={() =>
                  setRates((old) => {
                    const next = { ...old };
                    delete next[f.id];
                    return next;
                  })
                }
              >
                {t.dontKnow}
              </Button>
            </div>
          ))}
          {invalidRates && <p role="alert">{t.rateInvalid}</p>}
          <Button size="big" disabled={invalidRates} onClick={() => setStep(3)}>
            <ArrowRight aria-hidden />
            {t.next}
          </Button>
        </>
      )}
      {step === 3 && (
        <>
          <h3 className="text-xl font-bold">{t.whichDish}</h3>
          {dishes
            .filter((d) => d.cost !== null && d.price !== null)
            .map((d, i) => (
              <Button
                key={i}
                variant="outline"
                size="big"
                onClick={() => {
                  setDish({ name: d.name, cost: d.cost!, price: d.price! });
                  setCost(String(d.cost));
                  setPrice(String(d.price));
                  setStep(4);
                }}
              >
                <CookingPot aria-hidden />
                {d.name}
              </Button>
            ))}
          <Button
            size="big"
            variant="outline"
            onClick={() => {
              setCustom(true);
              setDish({ name: "", cost: 0, price: 0 });
              setCost("");
              setPrice("");
            }}
          >
            <CookingPot aria-hidden />
            {t.otherDish}
          </Button>
          {custom && (
            <>
              <label className="block text-lg">
                {t.dishName}
                <Input
                  value={dish.name}
                  maxLength={80}
                  onChange={(e) => setDish((old) => ({ ...old, name: e.target.value }))}
                  className="mt-2 h-14 text-xl"
                />
              </label>
              <label className="block text-lg">
                {t.cost}
                <Input
                  inputMode="decimal"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="mt-2 h-14 text-xl"
                />
              </label>
              <label className="block text-lg">
                {t.price}
                <Input
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-2 h-14 text-xl"
                />
              </label>
              <Button size="big" disabled={!validDish} onClick={() => setStep(4)}>
                <ArrowRight aria-hidden />
                {t.next}
              </Button>
            </>
          )}
          {saved && !custom && (
            <Button size="big" onClick={() => setStep(4)}>
              <ArrowRight aria-hidden />
              {t.next} · {dish.name}
            </Button>
          )}
        </>
      )}
      {step === 4 && (
        <>
          <p className="text-lg font-bold">{dish.name}</p>
          <label className="block text-xl font-bold">
            <span className="flex items-center gap-2">
              <Package aria-hidden />
              {t.packaging} ({city === "riyadh" ? "SAR" : "INR"})
            </span>
            <Input
              inputMode="decimal"
              value={pack}
              onChange={(e) => setPack(e.target.value)}
              className="mt-2 h-14 text-xl"
            />
          </label>
          {parseAmount(pack) === null && <p role="alert">{t.needAmount}</p>}
          <Button
            size="big"
            disabled={pending || parseAmount(pack) === null}
            onClick={() => finish()}
          >
            <Check aria-hidden />
            {pending ? t.aiThinking : t.showPlan}
          </Button>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {step > 1 && (
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => setStep(step === 3 && selling.length === 0 ? 1 : step - 1)}
          >
            {t.back}
          </Button>
        )}
        <Button variant="ghost" disabled={pending} onClick={skip}>
          {t.skip}
        </Button>
      </div>
      <p className="rounded-2xl bg-warning p-3 text-sm">
        {city === "riyadh" ? t.saudiWarning : t.exampleWarning}
      </p>
    </section>
  );
}
