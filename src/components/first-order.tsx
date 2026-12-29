import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PartyPopper, Undo2 } from "lucide-react";

import { useI18n } from "@/hooks/use-i18n";
import { usePreferences } from "@/hooks/use-preferences";
import { getOwnerKey } from "@/lib/owner-key";
import { setFirstOrder } from "@/lib/tools.functions";
import { Button } from "./ui/button";

export function FirstOrder() {
  const { t, lang } = useI18n();
  const { query } = usePreferences();
  const client = useQueryClient();
  const save = useServerFn(setFirstOrder);
  const order = useMutation({
    mutationFn: (got: boolean) => save({ data: { ownerKey: getOwnerKey(), got } }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["preferences"] }),
  });
  const at = query.data?.first_order_at;
  const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN", ar: "ar-SA-u-ca-gregory" }[lang];
  return (
    <section className="space-y-2">
      {at ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border-2 border-success bg-success/10 p-5">
          <p role="status" className="flex items-center gap-3 text-xl font-bold">
            <PartyPopper aria-hidden className="size-8 shrink-0" />
            {t.firstOrderSaved}:{" "}
            {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(at))}
          </p>
          <Button
            variant="ghost"
            size="touch"
            disabled={order.isPending}
            onClick={() => order.mutate(false)}
          >
            <Undo2 aria-hidden />
            {t.undo}
          </Button>
        </div>
      ) : (
        <Button size="big" disabled={order.isPending} onClick={() => order.mutate(true)}>
          <PartyPopper aria-hidden />
          {t.gotFirstOrder}
        </Button>
      )}
      {order.isError && (
        <p role="alert" className="text-lg font-bold text-destructive">
          {t.saveFailed}
        </p>
      )}
    </section>
  );
}
