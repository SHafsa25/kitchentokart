import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { askAdvice, getRecentAdvice } from "@/lib/advice.functions";
import { getKitchen } from "@/lib/kitchen.functions";
import { getOwnerKey } from "@/lib/owner-key";
import { useCountry } from "./use-country";
import { useI18n } from "./use-i18n";
import type { Rates } from "@/lib/comparison";

export function useSavedKitchen() {
  const hydrated = useHydrated();
  const load = useServerFn(getKitchen);
  return useQuery({
    queryKey: ["saved-kitchen"],
    enabled: hydrated,
    queryFn: () => load({ data: { ownerKey: getOwnerKey() } }),
    retry: 1,
  });
}
export function useAdvice() {
  const { lang } = useI18n();
  const { choice } = useCountry();
  const hydrated = useHydrated();
  const client = useQueryClient();
  const ask = useServerFn(askAdvice);
  const recent = useServerFn(getRecentAdvice);
  const history = useQuery({
    queryKey: ["recent-advice", choice?.city_id],
    enabled: hydrated,
    queryFn: () =>
      recent({ data: { ownerKey: getOwnerKey(), city: choice?.city_id ?? "hyderabad" } }),
    retry: 1,
  });
  const mutation = useMutation({
    mutationFn: ({
      question,
      comparison = false,
      rates = {},
    }: {
      question: string;
      comparison?: boolean;
      rates?: Rates;
    }) => ask({ data: { ownerKey: getOwnerKey(), question, language: lang, comparison, rates } }),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ["recent-advice"] });
    },
  });
  return { mutation, history };
}
