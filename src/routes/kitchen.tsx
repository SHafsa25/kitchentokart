import { DeleteData } from "@/components/privacy-controls";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  CircleAlert,
  CircleCheck,
  CookingPot,
  FileText,
  LoaderCircle,
  MapPin,
  MessageSquareReply,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DishCard } from "@/components/dish-card";
import { PhotoDish } from "@/components/photo-dish";
import { Field, FIELD_CLASS } from "@/components/field";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCountry, useCatalog } from "@/hooks/use-country";
import { useI18n } from "@/hooks/use-i18n";
import {
  CITIES,
  CURRENCY,
  findErrors,
  isBlankDish,
  MAX_DISHES,
  MAX_NAME,
  newDish,
  sampleDishes,
  toDraft,
  toKitchen,
  type DraftDish,
  type KitchenDraft,
} from "@/lib/kitchen";
import { getKitchen, saveKitchen } from "@/lib/kitchen.functions";
import { getOwnerKey } from "@/lib/owner-key";

const TITLE = "My Kitchen | KitchenToKart";
const DESCRIPTION = "Save your dishes, what they cost to make and your selling price per plate.";
const QUERY_KEY = ["kitchen-draft"];

export const Route = createFileRoute("/kitchen")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KitchenPage,
});

function KitchenPage() {
  const { t } = useI18n();
  const hydrated = useHydrated();
  const load = useServerFn(getKitchen);
  // Filled once from the database. The form then writes its edits back to this cache entry, so
  // unsaved changes survive a visit to another screen.
  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => toDraft(await load({ data: { ownerKey: getOwnerKey() } })),
    enabled: hydrated,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
  });

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="mt-2 mb-5 flex items-center gap-3 text-3xl leading-snug font-extrabold">
        <CookingPot aria-hidden className="size-9 shrink-0" />
        {t.navKitchen}
      </h1>
      {query.data ? (
        <KitchenForm initial={query.data} />
      ) : query.isError ? (
        <div role="alert" className="space-y-4 rounded-3xl border bg-card p-5">
          <p className="flex items-center gap-3 text-xl leading-snug font-bold">
            <CircleAlert aria-hidden className="size-8 shrink-0" />
            {t.loadFailed}
          </p>
          <Button size="big" onClick={() => query.refetch()} disabled={query.isFetching}>
            <RotateCcw aria-hidden />
            {t.tryAgain}
          </Button>
        </div>
      ) : (
        <p
          role="status"
          className="flex flex-1 items-center justify-center gap-3 text-xl font-semibold"
        >
          <LoaderCircle aria-hidden className="size-8 motion-safe:animate-spin" />
          {t.loading}
        </p>
      )}
    </div>
  );
}

function KitchenForm({ initial }: { initial: KitchenDraft }) {
  const { t, lang, dir } = useI18n();
  const { choice, change } = useCountry();
  const catalog = useCatalog();
  const queryClient = useQueryClient();
  const save = useServerFn(saveKitchen);
  const [draft, setDraft] = useState({ ...initial, city: choice?.city_id ?? initial.city });
  useEffect(() => {
    setDraft((d) => ({ ...d, city: choice?.city_id ?? d.city }));
  }, [choice?.city_id]);
  const [showErrors, setShowErrors] = useState(false);
  const [askReplace, setAskReplace] = useState(false);
  const [savedDraft, setSavedDraft] = useState<KitchenDraft | null>(null);

  const mutation = useMutation({
    mutationFn: (current: KitchenDraft) =>
      save({ data: { ownerKey: getOwnerKey(), kitchen: toKitchen(current) } }),
    onSuccess: (_result, current) => {
      setSavedDraft(current);
      void queryClient.invalidateQueries({ queryKey: ["saved-kitchen"] });
    },
  });

  useEffect(() => {
    queryClient.setQueryData(QUERY_KEY, draft);
  }, [queryClient, draft]);

  const { city } = draft;
  const dishes = draft.dishes[city] ?? [];
  const currency = catalog.countries.find((c) => c.id === choice?.country_id)?.currency_id ?? "INR";
  const errors = showErrors ? findErrors(draft) : {};
  const errorText = (id: string) => {
    const key = errors[id];
    return key ? t[key] : null;
  };
  const cityName = { hyderabad: t.cityHyderabad, riyadh: t.cityRiyadh };

  function update(change: (current: KitchenDraft) => KitchenDraft) {
    setDraft(change);
    if (mutation.isError) mutation.reset();
  }

  function updateDishes(change: (dishes: DraftDish[]) => DraftDish[]) {
    update((current) => ({
      ...current,
      dishes: { ...current.dishes, [city]: change(current.dishes[city] ?? []) },
    }));
  }

  function removeDish(dish: DraftDish) {
    const position = dishes.indexOf(dish);
    updateDishes((list) => list.filter(({ id }) => id !== dish.id));
    if (isBlankDish(dish)) return;
    toast(t.dishRemoved, {
      action: {
        label: t.undo,
        onClick: () =>
          updateDishes((list) =>
            list.some(({ id }) => id === dish.id)
              ? list
              : [...list.slice(0, position), dish, ...list.slice(position)],
          ),
      },
    });
  }

  function addDish() {
    const dish = newDish();
    updateDishes((list) => [...list, dish]);
    requestAnimationFrame(() => document.getElementById(`${dish.id}-name`)?.focus());
  }

  // A dish from a photo is already complete, so it is saved at once when the rest of the form is.
  function addPhotoDish(dish: DraftDish) {
    const next = {
      ...draft,
      dishes: { ...draft.dishes, [city]: [...dishes.filter((d) => !isBlankDish(d)), dish] },
    };
    setDraft(next);
    trySave(next);
  }

  function loadSample() {
    updateDishes(() => sampleDishes(city, lang));
    setShowErrors(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    trySave(draft);
  }

  function trySave(current: KitchenDraft) {
    const [firstError] = Object.keys(findErrors(current));
    setShowErrors(true);
    if (firstError) {
      requestAnimationFrame(() => document.getElementById(firstError)?.focus());
      return;
    }
    mutation.mutate(current);
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="cook-name" label={t.yourName} Icon={User} error={errorText("cook-name")}>
        {(aria) => (
          <Input
            {...aria}
            value={draft.name}
            maxLength={MAX_NAME}
            autoComplete="name"
            onChange={(event) => {
              const name = event.target.value;
              update((current) => ({ ...current, name }));
            }}
            className={FIELD_CLASS}
          />
        )}
      </Field>

      <div className="rounded-2xl border-2 bg-card p-4">
        <p className="flex items-center gap-2 text-xl font-bold">
          <MapPin aria-hidden />
          {city === "riyadh" ? t.cityRiyadh : city === "hyderabad" ? t.cityHyderabad : city} ·{" "}
          {currency}
        </p>
        <Button type="button" variant="ghost" size="touch" onClick={change}>
          {t.changeCountry}
        </Button>
      </div>

      <Button
        type="button"
        size="big"
        variant="secondary"
        onClick={() => (dishes.every(isBlankDish) ? loadSample() : setAskReplace(true))}
      >
        <Sparkles aria-hidden />
        {t.loadSample}
      </Button>

      <section aria-labelledby="dishes-title" className="space-y-4">
        <h2
          id="dishes-title"
          className="flex items-center gap-2 pt-2 text-2xl leading-snug font-bold"
        >
          <UtensilsCrossed aria-hidden className="size-7 shrink-0" />
          {t.dishes}
        </h2>
        {dishes.map((dish, index) => (
          <DishCard
            key={dish.id}
            dish={dish}
            number={index + 1}
            currency={currency}
            errorText={errorText}
            onChange={(values) =>
              updateDishes((list) =>
                list.map((item) => (item.id === dish.id ? { ...item, ...values } : item)),
              )
            }
            onRemove={() => removeDish(dish)}
          />
        ))}
        {dishes.length < MAX_DISHES && <PhotoDish currency={currency} onAdd={addPhotoDish} />}
        {dishes.length < MAX_DISHES && (
          <Button
            type="button"
            size="big"
            variant="outline"
            onClick={addDish}
            className="border-2 border-dashed bg-card"
          >
            <Plus aria-hidden />
            {t.addDish}
          </Button>
        )}
      </section>

      <div className="space-y-3">
        <Button type="submit" size="big" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
          ) : (
            <Save aria-hidden />
          )}
          {mutation.isPending ? t.saving : t.save}
        </Button>
        <div role="status">
          {hasErrors ? (
            <Message Icon={CircleAlert} className="text-destructive" text={t.fixErrors} />
          ) : mutation.isError ? (
            <Message Icon={CircleAlert} className="text-destructive" text={t.saveFailed} />
          ) : savedDraft === draft ? (
            <Message Icon={CircleCheck} className="text-success" text={t.saved} />
          ) : null}
        </div>
      </div>

      <Button asChild size="big" variant="secondary">
        <Link to="/plan">
          <FileText aria-hidden />
          {t.makePlan}
        </Link>
      </Button>
      <Button asChild size="big" variant="secondary">
        <Link to="/reply">
          <MessageSquareReply aria-hidden className="rtl:-scale-x-100" />
          {t.replyTool}
        </Link>
      </Button>
      <DeleteData/>
      <AlertDialog open={askReplace} onOpenChange={setAskReplace}>
        <AlertDialogContent className="w-[calc(100%_-_2.5rem)] max-w-sm rounded-3xl sm:rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl leading-snug font-bold">
              {t.replaceTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg leading-snug">
              {t.replaceBody}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-3 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              onClick={loadSample}
              className="h-auto min-h-14 rounded-2xl text-xl font-bold [&_svg]:size-6"
            >
              <Sparkles aria-hidden />
              {t.replaceYes}
            </AlertDialogAction>
            <AlertDialogCancel className="mt-0 h-auto min-h-14 rounded-2xl text-xl font-bold [&_svg]:size-6">
              <RotateCcw aria-hidden />
              {t.replaceNo}
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}

function Message({
  Icon,
  text,
  className,
}: {
  Icon: typeof CircleCheck;
  text: string;
  className: string;
}) {
  return (
    <p
      className={`flex items-center justify-center gap-2 text-center text-xl leading-snug font-bold ${className}`}
    >
      <Icon aria-hidden className="size-7 shrink-0" />
      {text}
    </p>
  );
}
