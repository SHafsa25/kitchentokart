import { z } from "zod";
import { sentences } from "./advice-safety";
import { feeSchema as feeForReport, type Fee, type Rates } from "./comparison";
export const coachSchema = z.object({
  selling: z.array(z.string().min(1).max(80)).max(10).default([]),
  rates: z.record(z.string(), z.number().min(0).max(100)).default({}),
  dish: z.object({
    name: z.string().trim().min(1).max(80),
    cost: z.number().min(0).max(1000000),
    price: z.number().min(0).max(1000000),
  }),
  packaging: z.number().min(0).max(1000000),
});
export type CoachAnswers = z.infer<typeof coachSchema>;
export const roundMoney = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function costBreakdown(
  price: number,
  cost: number,
  packaging: number,
  fee: Fee,
  rate = fee.demo_rate,
) {
  const commission = (price * rate) / 100;
  const gst = (commission * fee.gst_on_commission_pct) / 100;
  const payment = (price * fee.payment_fee_pct) / 100;
  const tds = (price * fee.tds_pct) / 100;
  const received = price - commission - gst - payment - tds;
  return {
    price,
    cost,
    packaging,
    rate,
    commission,
    gst,
    payment,
    tds,
    received,
    profit: received - cost - packaging,
  };
}
export function fairPrice(
  cost: number,
  packaging: number,
  target: number,
  fee: Fee,
  rate = fee.demo_rate,
): number | null {
  const keep =
    1 - (rate * (1 + fee.gst_on_commission_pct / 100) + fee.payment_fee_pct + fee.tds_pct) / 100;
  if (keep <= 0) return null;
  const price = (cost + packaging + target) / keep;
  return Number.isFinite(price) ? price : null;
}
export function monthlyEarnings(profit: number, plates: number) {
  return profit * Math.max(1, Math.min(30, Math.floor(plates))) * 26;
}
export function readiness(
  cityChosen: boolean,
  dishes: { cost: number | null; price: number | null }[],
  fees: Fee[],
  rates: Rates,
  packaging: number,
  ticks: boolean[],
) {
  const checks = [
    cityChosen,
    dishes.length >= 3,
    dishes.length > 0 &&
      fees.length > 0 &&
      dishes.every(
        (d) =>
          d.cost !== null &&
          d.price !== null &&
          fees.every(
            (f) =>
              costBreakdown(d.price!, d.cost!, packaging, f, rates[f.id] ?? f.demo_rate).profit > 0,
          ),
      ),
    ...ticks,
  ];
  return {
    score: Math.round((checks.filter(Boolean).length / checks.length) * 100),
    next: checks.findIndex((c) => !c),
  };
}
export function needsGuidance(question: string) {
  return /zomato|swiggy|hunger\s?station|keeta|jahez|జొమాటో|స్విగ్గీ|ज़ोमैटो|ज़ोमैटो|जोमैटो|स्विगी|هنقرستيشن|كيتا|biryani|బిర్యాన|बिरयानी|برياني|sell|list|delivery|profit|commission|అమ్మ|యాప్|లాభ|కమీష|बेच|बेचना|ऐप|मुनाफ|कमीशन|بيع|أبيع|تطبيق|ربح|عمول/iu.test(
    question,
  );
}
export function safeExplanation(text: string) {
  // Numbers belong only to the calculated table, never to generated prose.
  return sentences(text)
    .filter(
      (line) =>
        !/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|percent)\b|సున్నా|ఒకటి|రెండు|మూడు|నాలుగు|ఐదు|శాతం|వంద|వెయ్యి|शून्य|एक|दो|तीन|चार|पाँच|प्रतिशत|सौ|हज़ार|صفر|واحد|اثنان|ثلاثة|أربعة|خمسة|مئة|ألف|بالمئة/iu.test(
          line,
        ),
    )
    .filter((line) => !/[\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f]/u.test(line))
    .filter(
      (line) =>
        !/check.*(?:website|pages?)|official.*pages?|no guarantees|use.*help screen|figures.*estimates|వెబ్‌సైట్|అధికారిక పేజీ|वेबसाइट|आधिकारिक पेज|الموقع|الصفحات الرسمية/iu.test(
          line,
        ),
    )
    .slice(0, 3)
    .join("\n")
    .trim();
}
export type ListingStep = {
  app_name: string;
  step_number: number;
  text_key: string;
  source_url: string;
  last_checked: string;
};
export type MoneyReport = {
  city: string;
  fees: Fee[];
  answers: CoachAnswers;
  steps: ListingStep[];
};
export const reportSchema = z.object({
  city: z.string(),
  fees: z.array(z.lazy(() => feeForReport)),
  answers: coachSchema,
  steps: z.array(
    z.object({
      app_name: z.string(),
      step_number: z.number(),
      text_key: z.string(),
      source_url: z.string(),
      last_checked: z.string(),
    }),
  ),
});

export type PlanRow = {
  name: string;
  cost: number;
  price: number;
  apps: string[];
  profit: number;
  plates: number;
  monthly: number;
};
/** One line per dish for the business plan: the app that leaves the most, and what that adds up to. */
export function planRows(
  dishes: { name: string; cost: number | null; price: number | null }[],
  fees: Fee[],
  rates: Rates,
  packaging: number,
  platesFor: (dish: string) => number,
): PlanRow[] {
  return dishes.flatMap(({ name, cost, price }) => {
    if (cost === null || price === null || !fees.length) return [];
    const options = fees.map((fee) => ({
      app: fee.app_name,
      profit: costBreakdown(price, cost, packaging, fee, rates[fee.id] ?? fee.demo_rate).profit,
    }));
    const profit = Math.max(...options.map((o) => o.profit));
    const plates = platesFor(name);
    return [
      {
        name,
        cost,
        price,
        profit,
        plates,
        apps: options.filter((o) => o.profit === profit).map((o) => o.app),
        monthly: monthlyEarnings(profit, plates),
      },
    ];
  });
}
