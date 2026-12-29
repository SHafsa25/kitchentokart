import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  queryOptions,
  useSuspenseQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getCatalog, getChoices, saveChoices } from "@/lib/catalog.functions";
import { useI18n } from "./use-i18n";
import { isLang } from "@/lib/i18n";
import { getOwnerKey } from "@/lib/owner-key";
export const catalogOptions = () =>
  queryOptions({ queryKey: ["catalog"], queryFn: () => getCatalog(), staleTime: 60000 });
type Choice = NonNullable<Awaited<ReturnType<typeof getChoices>>>;
type CountryContext = {
  choice: Choice | null;
  ready: boolean;
  failed: boolean;
  editing: boolean;
  change: () => void;
  finish: () => void;
};
const Context = createContext<CountryContext>({
  choice: null,
  ready: false,
  failed: false,
  editing: false,
  change: () => {},
  finish: () => {},
});
export function CountryProvider({ children }: { children: ReactNode }) {
  const { setLang } = useI18n();
  const hydrated = useHydrated(),
    load = useServerFn(getChoices);
  const [editing, setEditing] = useState(false);
  const q = useQuery({
    queryKey: ["choices"],
    enabled: hydrated,
    queryFn: () => load({ data: { ownerKey: getOwnerKey() } }),
    retry: 1,
  });
  useEffect(() => {
    if (q.data && isLang(q.data.language_id)) setLang(q.data.language_id);
  }, [q.data, setLang]);
  return (
    <Context.Provider
      value={{
        choice: q.data ?? null,
        ready: hydrated && !q.isPending,
        failed: q.isError,
        editing,
        change: () => setEditing(true),
        finish: () => setEditing(false),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCountry = () => useContext(Context);
export function useCatalog() {
  return useSuspenseQuery(catalogOptions()).data;
}
export function useSaveChoices() {
  const fn = useServerFn(saveChoices),
    client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["choices"] });
      await client.invalidateQueries({ queryKey: ["papers"] });
    },
  });
}
