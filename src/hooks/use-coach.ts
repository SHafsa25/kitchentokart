import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCoach, saveCoach, askCoach } from "@/lib/coach.functions";
import { getFees } from "@/lib/advice.functions";
import { getPapers } from "@/lib/catalog.functions";
import { getOwnerKey } from "@/lib/owner-key";
import { useCountry } from "./use-country";
import { useI18n } from "./use-i18n";
import type { CoachAnswers } from "@/lib/money";
export function useCoachData() {
  const { choice } = useCountry();
  const load = useServerFn(getCoach),
    papersLoad = useServerFn(getPapers);
  const profile = useQuery({
    queryKey: ["coach", choice?.city_id],
    enabled: Boolean(choice),
    queryFn: () => load({ data: { ownerKey: getOwnerKey() } }),
    retry: 1,
  });
  const fees = useQuery({
    queryKey: ["delivery-fees"],
    queryFn: () => getFees(),
    staleTime: 60000,
  });
  const papers = useQuery({
    queryKey: ["papers", choice?.city_id],
    enabled: Boolean(choice),
    queryFn: () => papersLoad({ data: { ownerKey: getOwnerKey() } }),
    retry: 1,
  });
  return { profile, fees, papers, city: choice?.city_id ?? "hyderabad" };
}
export function useSaveCoach() {
  const fn = useServerFn(saveCoach),
    client = useQueryClient();
  return useMutation({
    mutationFn: (answers: CoachAnswers) => fn({ data: { ownerKey: getOwnerKey(), answers } }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["coach"] });
    },
  });
}
export function useAskCoach() {
  const fn = useServerFn(askCoach),
    { lang } = useI18n(),
    client = useQueryClient();
  return useMutation({
    mutationFn: (input: { question: string; answers: CoachAnswers }) =>
      fn({ data: { ...input, ownerKey: getOwnerKey(), language: lang } }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["coach"] });
      void client.invalidateQueries({ queryKey: ["recent-advice"] });
    },
  });
}
