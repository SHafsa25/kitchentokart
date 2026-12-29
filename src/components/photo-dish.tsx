import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Camera,
  Check,
  CircleAlert,
  Coins,
  ImagePlus,
  LoaderCircle,
  Save,
  ShoppingBasket,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useI18n } from "@/hooks/use-i18n";
import { MAX_NAME, newDish, parseAmount, type DishDetails, type DraftDish } from "@/lib/kitchen";
import { getOwnerKey } from "@/lib/owner-key";
import { shrinkPhoto } from "@/lib/photo";
import { saveDishPhoto, suggestFromPhoto } from "@/lib/tools.functions";
import { DishDetailsFields } from "./dish-details";
import { Field, FIELD_CLASS } from "./field";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { VoiceButton } from "./voice-button";

type Shot = { file: File; url: string };

/** Photo in, menu words out. The photo leaves the phone for the suggestion and is not kept. */
export function PhotoDish({
  currency,
  onAdd,
}: {
  currency: string;
  onAdd: (dish: DraftDish) => void;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button type="button" size="big" onClick={() => setOpen(true)}>
        <Camera aria-hidden />
        {t.addFromPhoto}
      </Button>
    );
  return (
    <PhotoPanel
      key={lang}
      currency={currency}
      onClose={() => setOpen(false)}
      onAdd={(dish) => {
        setOpen(false);
        onAdd(dish);
      }}
    />
  );
}

function PhotoPanel({
  currency,
  onAdd,
  onClose,
}: {
  currency: string;
  onAdd: (dish: DraftDish) => void;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const suggest = useServerFn(suggestFromPhoto);
  const keep = useServerFn(saveDishPhoto);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [shot, setShot] = useState<Shot | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [details, setDetails] = useState<DishDetails | null>(null);
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [keepPhoto, setKeepPhoto] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => () => void (shot && URL.revokeObjectURL(shot.url)), [shot]);

  const suggestion = useMutation({
    mutationFn: (photo: File) => {
      const form = new FormData();
      form.set("ownerKey", getOwnerKey());
      form.set("language", lang);
      form.set("note", note);
      form.set("photo", photo);
      return suggest({ data: form });
    },
    onSuccess: (result) => {
      if (result.status !== "ok") return;
      const { status: _status, name: suggested, ...words } = result;
      setName(suggested);
      setDetails(words);
    },
  });
  const add = useMutation({
    mutationFn: async (words: DishDetails) => {
      if (!keepPhoto || !shot) return words;
      const form = new FormData();
      form.set("ownerKey", getOwnerKey());
      form.set("photo", shot.file);
      return { ...words, photo: (await keep({ data: form })).id };
    },
    onSuccess: (words) => onAdd(newDish({ name: name.trim(), cost, price, details: words })),
  });

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    suggestion.reset();
    setDetails(null);
    setKeepPhoto(false);
    try {
      const file = await shrinkPhoto(picked);
      setShot({ file, url: URL.createObjectURL(file) });
      setUnreadable(false);
    } catch {
      setShot(null);
      setUnreadable(true);
    }
  }

  const failed = unreadable || suggestion.isError || suggestion.data?.status === "failed";
  const problem = failed ? t.photoFailed : suggestion.data?.status === "not_food" ? t.notFood : null;
  const amounts = [
    { id: "photo-cost", label: t.cost, Icon: ShoppingBasket, value: cost, set: setCost },
    { id: "photo-price", label: t.price, Icon: Coins, value: price, set: setPrice },
  ];
  const complete =
    Boolean(name.trim()) && parseAmount(cost) !== null && parseAmount(price) !== null;

  return (
    <section
      aria-label={t.addFromPhoto}
      className="space-y-4 rounded-3xl border-2 border-primary bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl leading-snug font-bold">
          <Camera aria-hidden className="size-7 shrink-0" />
          {t.addFromPhoto}
        </h2>
        <Button type="button" variant="ghost" size="touch" onClick={onClose}>
          <X aria-hidden />
          {t.cancel}
        </Button>
      </div>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label={t.takePhoto}
        className="hidden"
        onChange={choose}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/*"
        aria-label={t.choosePhoto}
        className="hidden"
        onChange={choose}
      />
      {shot && (
        <img
          src={shot.url}
          alt=""
          className="max-h-64 w-full rounded-2xl bg-secondary object-contain"
        />
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          size="big"
          variant={shot ? "outline" : "default"}
          onClick={() => camera.current?.click()}
        >
          <Camera aria-hidden />
          {t.takePhoto}
        </Button>
        <Button type="button" size="big" variant="outline" onClick={() => gallery.current?.click()}>
          <ImagePlus aria-hidden />
          {t.choosePhoto}
        </Button>
      </div>
      {!details && (
        <>
          <div>
            <label htmlFor="photo-note" className="mb-1.5 block text-lg font-bold">
              {t.photoNote}
            </label>
            <Textarea
              id="photo-note"
              dir="auto"
              value={note}
              maxLength={500}
              placeholder={t.photoNoteHint}
              onChange={(event) => setNote(event.target.value)}
              className="mb-2 min-h-16 rounded-2xl border-2 bg-card px-4 py-3 text-lg md:text-lg"
            />
            <VoiceButton value={note} onText={setNote} />
          </div>
          <p className="text-sm text-muted-foreground">{t.photoPrivacy}</p>
          <Button
            type="button"
            size="big"
            disabled={!shot || suggestion.isPending}
            onClick={() => shot && suggestion.mutate(shot.file)}
          >
            {suggestion.isPending ? (
              <LoaderCircle aria-hidden className="motion-safe:animate-spin" />
            ) : (
              <Sparkles aria-hidden />
            )}
            {suggestion.isPending ? t.suggesting : t.suggestDish}
          </Button>
        </>
      )}
      {problem && (
        <p role="alert" className="flex items-center gap-2 text-lg font-bold text-destructive">
          <CircleAlert aria-hidden className="size-6 shrink-0" />
          {problem}
        </p>
      )}
      {details && shot && (
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-base font-bold">
            <Sparkles aria-hidden className="size-5 shrink-0" />
            {t.aiShort}
          </p>
          <Field
            id="photo-name"
            label={t.dishName}
            Icon={Tag}
            error={checked && !name.trim() ? t.needDishName : null}
          >
            {(aria) => (
              <Input
                {...aria}
                dir="auto"
                value={name}
                maxLength={MAX_NAME}
                autoComplete="off"
                onChange={(event) => setName(event.target.value)}
                className={`${FIELD_CLASS} rtl:text-right`}
              />
            )}
          </Field>
          <DishDetailsFields details={details} onChange={setDetails} />
          <p className="text-lg font-bold">{t.youSetPrice}</p>
          <div className="grid grid-cols-2 gap-3">
            {amounts.map(({ id, label, Icon, value, set }) => (
              <Field
                key={id}
                id={id}
                label={label}
                note={`${t.perPlate} (${currency})`}
                Icon={Icon}
                error={checked && parseAmount(value) === null ? t.needAmount : null}
              >
                {(aria) => (
                  <Input
                    {...aria}
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={12}
                    value={value}
                    onChange={(event) => set(event.target.value)}
                    className={FIELD_CLASS}
                  />
                )}
              </Field>
            ))}
          </div>
          <Button
            type="button"
            size="big"
            variant={keepPhoto ? "secondary" : "outline"}
            aria-pressed={keepPhoto}
            onClick={() => setKeepPhoto(!keepPhoto)}
          >
            {keepPhoto ? <Check aria-hidden /> : <ImagePlus aria-hidden />}
            {keepPhoto ? t.photoWillSave : t.savePhoto}
          </Button>
          <Button
            type="button"
            size="big"
            disabled={add.isPending}
            onClick={() => {
              setChecked(true);
              if (complete) add.mutate(details);
            }}
          >
            <Save aria-hidden />
            {add.isPending ? t.saving : t.saveDish}
          </Button>
          {add.isError && (
            <p role="alert" className="text-lg font-bold text-destructive">
              {t.saveFailed}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
