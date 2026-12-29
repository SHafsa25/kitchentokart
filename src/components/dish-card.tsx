import { Coins, ShoppingBasket, Tag, Trash2, Utensils } from "lucide-react";

import { DishDetailsFields, SavedPhoto } from "@/components/dish-details";
import { Field, FIELD_CLASS } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";
import { MAX_NAME, type DraftDish } from "@/lib/kitchen";

export function DishCard({
  dish,
  number,
  currency,
  errorText,
  onChange,
  onRemove,
}: {
  dish: DraftDish;
  number: number;
  currency: string;
  errorText: (id: string) => string | null;
  onChange: (values: Partial<DraftDish>) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const nameId = `${dish.id}-name`;
  const amounts = [
    { key: "cost", label: t.cost, Icon: ShoppingBasket },
    { key: "price", label: t.price, Icon: Coins },
  ] as const;

  return (
    <fieldset className="min-w-0 rounded-3xl border bg-card p-4 shadow-xs">
      <legend className="sr-only">
        {t.dish} {number}
      </legend>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p aria-hidden className="flex items-center gap-2 text-xl leading-snug font-bold">
          <Utensils className="size-6 shrink-0" />
          {t.dish} {number}
        </p>
        <Button type="button" variant="ghost" size="touch" onClick={onRemove}>
          <Trash2 aria-hidden />
          {t.remove}
        </Button>
      </div>
      <div className="space-y-4">
        <Field id={nameId} label={t.dishName} Icon={Tag} error={errorText(nameId)}>
          {(aria) => (
            <Input
              {...aria}
              dir="auto"
              value={dish.name}
              maxLength={MAX_NAME}
              autoComplete="off"
              onChange={(event) => onChange({ name: event.target.value })}
              className={`${FIELD_CLASS} rtl:text-right`}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 grid-rows-[auto_auto_auto] gap-x-3">
          {amounts.map(({ key, label, Icon }) => {
            const id = `${dish.id}-${key}`;
            return (
              <Field
                key={key}
                className="row-span-3 grid grid-rows-subgrid"
                id={id}
                label={label}
                note={t.perPlate}
                Icon={Icon}
                error={errorText(id)}
              >
                {(aria) => (
                  <div className="relative">
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-base font-semibold text-muted-foreground"
                    >
                      {currency}
                    </span>
                    <Input
                      {...aria}
                      inputMode="decimal"
                      autoComplete="off"
                      value={dish[key]}
                      maxLength={12}
                      onChange={(event) => onChange({ [key]: event.target.value })}
                      className={`${FIELD_CLASS} ps-13 pe-3 font-semibold`}
                    />
                  </div>
                )}
              </Field>
            );
          })}
        </div>
        {dish.details?.photo && <SavedPhoto id={dish.details.photo} name={dish.name} />}
        {dish.details && (
          <details className="rounded-2xl border p-3">
            <summary className="flex min-h-12 cursor-pointer items-center text-lg font-bold">
              {t.menuDescription} · {dish.details.veg ? t.veg : t.nonVeg}
            </summary>
            <div className="pt-3">
              <DishDetailsFields
                details={dish.details}
                onChange={(details) => onChange({ details })}
              />
            </div>
          </details>
        )}
      </div>
    </fieldset>
  );
}
