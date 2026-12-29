import { useState } from "react";
import { Calculator, TrendingUp } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import type { Fee, Rates } from "@/lib/comparison";
import { costBreakdown, fairPrice, monthlyEarnings } from "@/lib/money";
import { usePlates } from "@/hooks/use-plates";
import { parseAmount } from "@/lib/kitchen";
import { Input } from "./ui/input";
export function CostTable({
  dish,
  fees,
  rates,
  packaging,
}: {
  dish: { name: string; cost: number; price: number };
  fees: Fee[];
  rates: Rates;
  packaging: number;
}) {
  const { t, lang } = useI18n();
  const [target, setTarget] = useState(fees[0]?.currency === "SAR" ? "5" : "40");
  const { platesFor, setPlates } = usePlates(fees[0]?.city ?? "");
  const plates = platesFor(dish.name);
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA" }[lang];
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: fees[0]?.currency ?? "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  const columns = fees.map((f) => ({
    fee: f,
    b: costBreakdown(dish.price, dish.cost, packaging, f, rates[f.id] ?? f.demo_rate),
  }));
  const best = Math.max(...columns.map((c) => c.b.profit));
  const winners = columns.filter((c) => c.b.profit === best);
  const row = (label: string, values: string[], bold = false) => (
    <tr className={bold ? "bg-secondary font-bold" : "border-b"}>
      <th scope="row" className="min-w-36 p-3 text-start font-medium">
        {label}
      </th>
      {values.map((v, i) => (
        <td key={i} className="min-w-32 p-3 text-end tabular-nums">
          {v}
        </td>
      ))}
    </tr>
  );
  return (
    <section className="space-y-4 rounded-3xl border-2 bg-card p-4 sm:p-5">
      <h3 className="flex items-center gap-2 text-2xl font-bold break-words">
        <Calculator aria-hidden className="shrink-0" />
        {dish.name}
      </h3>
      <div className="rounded-2xl bg-secondary p-4 text-lg space-y-2">
        <p>{t.customerPrice}: {money(dish.price)}</p>
        <p>{t.cost}: {money(dish.cost)}</p>
        <p>{t.packaging}: {money(packaging)}</p>
        {columns.map(({fee,b}) => <p key={fee.id}><bdi>{fee.app_name}</bdi>: {b.rate}% · {rates[fee.id] !== undefined ? t.contractRate : t.exampleRate}</p>)}
      </div>
      {columns.filter(c => c.fee.country_code === "IN").length === 2 && columns.every(c => rates[c.fee.id] === undefined) && <p className="text-lg">{t.sameExample}</p>}
      {columns.length > 0 && (
        <p className="text-lg font-bold">
          {winners.length > 1
            ? t.tieApps
            : t.bestApp.replace("{app}", winners[0]?.fee.app_name ?? "")}
        </p>
      )}
      <div className="space-y-2 rounded-2xl bg-secondary p-4 text-lg">
        {columns.map(({ fee, b }) => (
          <p key={fee.id}>
            <bdi className="font-bold">{fee.app_name}</bdi>: {t.received} {money(b.received)} ·{" "}
            <span
              className={b.profit > 0 ? "font-bold text-success" : "font-bold text-destructive"}
            >
              {t.profit} {money(b.profit)}
            </span>
          </p>
        ))}
      </div>
      <div
        className="overflow-x-auto rounded-2xl border"
        tabIndex={0}
        role="region"
        aria-label={`${t.costTable} — ${dish.name}`}
      >
        <table className="w-full text-base">
          <caption className="p-3 text-start text-xl font-bold">{t.costTable}</caption>
          <thead>
            <tr>
              <th scope="col" className="p-3 text-start">
                {t.perPlate}
              </th>
              {columns.map(({ fee }) => (
                <th scope="col" key={fee.id} className="p-3 text-end">
                  <bdi>{fee.app_name}</bdi>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row(t.typicalRange, columns.map(({fee}) => fee.commission_low === null || fee.commission_high === null ? t.notPublished : `${fee.commission_low}%–${fee.commission_high}% · ${money(costBreakdown(dish.price,dish.cost,packaging,fee,fee.commission_low).profit)} → ${money(costBreakdown(dish.price,dish.cost,packaging,fee,fee.commission_high).profit)}`))}
            {row(
              t.customerPrice,
              columns.map((c) => money(c.b.price)),
            )}
            {row(
              t.commissionDeduction,
              columns.map(
                (c) =>
                  `${money(c.b.commission)} (${c.b.rate}% · ${rates[c.fee.id] !== undefined ? t.contractRate : t.exampleRate})`,
              ),
            )}
            {row(
              t.gstCommission,
              columns.map((c) =>
                c.fee.country_code === "SA"
                  ? t.notPublished
                  : `${money(c.b.gst)} (${c.fee.gst_on_commission_pct}%)`,
              ),
            )}
            {row(
              t.paymentFee,
              columns.map((c) =>
                c.fee.country_code === "SA"
                  ? t.notPublished
                  : `${money(c.b.payment)} (${c.fee.payment_fee_pct}%)`,
              ),
            )}
            {row(
              t.tds,
              columns.map((c) =>
                c.fee.country_code === "SA"
                  ? t.notPublished
                  : `${money(c.b.tds)} (${c.fee.tds_pct}%)`,
              ),
            )}
            {row(
              `= ${t.received}`,
              columns.map((c) => money(c.b.received)),
              true,
            )}
            {row(
              t.cookingDeduction,
              columns.map((c) => money(c.b.cost)),
            )}
            {row(
              t.packagingDeduction,
              columns.map((c) => money(c.b.packaging)),
            )}
            <tr className="border-t-2">
              <th scope="row" className="p-3 text-start">
                = {t.profit}
              </th>
              {columns.map((c) => (
                <td
                  key={c.fee.id}
                  className={`p-3 text-end text-xl font-extrabold ${c.b.profit > 0 ? "text-success" : "text-destructive"}`}
                >
                  {money(c.b.profit)}
                  <span className="block text-base">
                    {c.b.profit > 0 ? t.profitable : t.losesMoney}
                  </span>
                </td>
              ))}
            </tr>
            {fees[0]?.country_code === "IN" &&
              row(
                t.foodGst,
                columns.map(() => money(0)),
              )}
            {row(
              t.deliveryCustomer,
              columns.map(() => money(0)),
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">{t.planNote}</p>
      <label className="block space-y-2 text-lg font-bold">
        <span className="flex items-center gap-2">
          <TrendingUp aria-hidden />
          {t.targetProfit}
        </span>
        <Input
          inputMode="decimal"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="h-14 text-xl"
        />
      </label>
      {parseAmount(target) === null && <p role="alert">{t.needAmount}</p>}
      {columns.map(({ fee, b }) => {
        const price =
            parseAmount(target) === null
              ? null
              : fairPrice(dish.cost, packaging, parseAmount(target)!, fee, b.rate),
          even = fairPrice(dish.cost, packaging, 0, fee, b.rate);
        return (
          <div key={fee.id} className="space-y-2 rounded-2xl bg-secondary p-4 text-lg">
            <h4 className="font-bold">
              <bdi>{fee.app_name}</bdi> · {t.fairPrice}
            </h4>
            {parseAmount(target) !== null && (
              <p>
                {price === null
                  ? t.noFairPrice
                  : t.fairSentence
                      .replace("{target}", money(parseAmount(target)!))
                      .replace("{app}", fee.app_name)
                      .replace("{price}", money(price))}
              </p>
            )}
            {b.profit <= 0 && (
              <p className="font-bold text-destructive">
                {t.lossTip} {t.breakEven}: {even === null ? t.noFairPrice : money(even)}
              </p>
            )}
          </div>
        );
      })}
      <label className="block space-y-3 text-lg font-bold">
        {t.platesDay}: {plates}
        <input
          type="range"
          min={1}
          max={30}
          step={1}
          value={plates}
          onChange={(e) => setPlates(dish.name, Number(e.target.value))}
          className="block h-12 w-full accent-primary"
        />
      </label>
      <h4 className="text-xl font-bold">{t.monthly}</h4>
      {columns.map((c) => (
        <p
          key={c.fee.id}
          className={`text-xl font-bold ${c.b.profit > 0 ? "text-success" : "text-destructive"}`}
        >
          <bdi>{c.fee.app_name}</bdi>: {money(monthlyEarnings(c.b.profit, plates))}
        </p>
      ))}
      <p className="text-sm">{t.monthlyNote}</p>
    </section>
  );
}
