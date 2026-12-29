import { costBreakdown } from "./money";
import { z } from "zod";
import type { Kitchen } from "./kitchen";

export const feeSchema = z.object({
  id: z.string(),
  city: z.string(),
  country_code: z.string(),
  currency: z.string(),
  app_name: z.string(),
  commission_low: z.number().nullable(),
  commission_high: z.number().nullable(),
  demo_rate: z.number(),
  source_url: z.url(),
  last_checked: z.string(),
  gst_on_commission_pct: z.number().default(0),
  payment_fee_pct: z.number().default(0),
  tds_pct: z.number().default(0),
  delivery_paid_by: z.string().default("customer"),
  is_public: z.boolean().default(false),
});
export type Fee = z.infer<typeof feeSchema>;
export const ratesSchema = z.record(z.string(), z.number().min(0).max(100));
export type Rates = z.infer<typeof ratesSchema>;
export function profitPerPlate(price: number, cost: number, rate: number, packaging = 10) {
  const commission = price * rate / 100;
  return price - commission - commission * 0.18 - price * 0.02 - price * 0.001 - cost - packaging;
}
export function makesProfit(profit: number) {
  return profit > 0;
}
export function buildComparison(kitchen: Kitchen | null, fees: Fee[], rates: Rates, packaging?:number) {
  return fees.map((fee) => {
    const rate = rates[fee.id] ?? fee.demo_rate;
    return {
      app: fee.app_name,
      rate,
      source: fee.source_url,
      dishes: (kitchen?.dishes[kitchen.city] ?? [])
        .filter((d) => d.price !== null && d.cost !== null)
        .map((d) => ({
          name: d.name,
          profit: costBreakdown(d.price!, d.cost!, packaging ?? (fee.country_code === "SA" ? 1 : 10), fee, rate).profit,
          low_rate_profit:
            fee.commission_low === null
              ? null
              : costBreakdown(d.price!, d.cost!, packaging ?? (fee.country_code === "SA" ? 1 : 10), fee, fee.commission_low).profit,
          high_rate_profit:
            fee.commission_high === null
              ? null
              : costBreakdown(d.price!, d.cost!, packaging ?? (fee.country_code === "SA" ? 1 : 10), fee, fee.commission_high).profit,
        })),
    };
  });
}
