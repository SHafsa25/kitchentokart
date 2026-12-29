import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CupSoda, Drumstick, Image as ImageIcon, IceCreamBowl, Leaf, Salad, Soup } from "lucide-react";
import { useId } from "react";

import { useI18n } from "@/hooks/use-i18n";
import { useLowData } from "@/hooks/use-low-data";
import { CATEGORIES, type DishDetails } from "@/lib/kitchen";
import { getOwnerKey } from "@/lib/owner-key";
import { getDishPhoto } from "@/lib/tools.functions";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";

const CATEGORY = {
  main: { label: "catMain", Icon: Soup },
  starter: { label: "catStarter", Icon: Salad },
  sweet: { label: "catSweet", Icon: IceCreamBowl },
  drink: { label: "catDrink", Icon: CupSoda },
} as const;

/** The menu words of a dish, all of them for the cook to change. */
export function DishDetailsFields({
  details,
  onChange,
}: {
  details: DishDetails;
  onChange: (details: DishDetails) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const texts = [
    { key: "description", label: t.menuDescription, dir: "auto" },
    { key: "descriptionEn", label: t.menuDescriptionEn, dir: "ltr" },
  ] as const;
  const choice = (selected: boolean) =>
    cn(
      "flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-2 text-lg leading-tight font-bold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
      selected ? "border-primary bg-secondary" : "border-border bg-card",
    );
  return (
    <div className="space-y-4">
      {texts.map(({ key, label, dir }) => (
        <div key={key}>
          <label htmlFor={`${id}-${key}`} className="mb-1.5 block text-lg font-bold">
            {label}
          </label>
          <Textarea
            id={`${id}-${key}`}
            dir={dir}
            maxLength={400}
            value={details[key]}
            onChange={(event) => onChange({ ...details, [key]: event.target.value })}
            className="field-sizing-content min-h-20 rounded-2xl border-2 bg-card px-4 py-3 text-lg md:text-lg"
          />
        </div>
      ))}
      <div role="group" aria-label={t.category} className="space-y-2">
        <p className="text-lg font-bold">{t.category}</p>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((category) => {
            const { label, Icon } = CATEGORY[category];
            return (
              <button
                key={category}
                type="button"
                aria-pressed={details.category === category}
                onClick={() => onChange({ ...details, category })}
                className={choice(details.category === category)}
              >
                <Icon aria-hidden className="size-6 shrink-0" />
                {t[label]}
              </button>
            );
          })}
        </div>
      </div>
      <div role="group" aria-label={t.foodType} className="space-y-2">
        <p className="text-lg font-bold">{t.foodType}</p>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((veg) => (
            <button
              key={String(veg)}
              type="button"
              aria-pressed={details.veg === veg}
              onClick={() => onChange({ ...details, veg })}
              className={choice(details.veg === veg)}
            >
              {veg ? (
                <Leaf aria-hidden className="size-6 shrink-0 text-success" />
              ) : (
                <Drumstick aria-hidden className="size-6 shrink-0 text-destructive" />
              )}
              {veg ? t.veg : t.nonVeg}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A photo the cook chose to keep. In low data mode it opens only when she taps. */
export function SavedPhoto({ id, name }: { id: string; name: string }) {
  const { t } = useI18n();
  const { lowData } = useLowData();
  const load = useServerFn(getDishPhoto);
  const link = () => load({ data: { ownerKey: getOwnerKey(), id } });
  const photo = useQuery({
    queryKey: ["dish-photo", id],
    queryFn: link,
    enabled: !lowData,
    staleTime: 50 * 60_000,
    retry: 1,
  });
  const open = useMutation({
    mutationFn: link,
    onSuccess: ({ url }) => {
      if (url) window.location.assign(url);
    },
  });
  if (lowData)
    return (
      <Button type="button" variant="outline" size="touch" onClick={() => open.mutate()}>
        <ImageIcon aria-hidden />
        {t.showPhoto}
      </Button>
    );
  return photo.data?.url ? (
    <img
      src={photo.data.url}
      alt={name}
      loading="lazy"
      className="aspect-video w-full rounded-2xl object-cover"
    />
  ) : null;
}
