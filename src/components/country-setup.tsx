import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Globe, MapPin, Languages, Check } from "lucide-react";
import logo from "@/assets/kitchentokart-logo.webp.asset.json";
import { useI18n } from "@/hooks/use-i18n";
import { useCatalog, useCountry, useSaveChoices } from "@/hooks/use-country";
import { getOwnerKey } from "@/lib/owner-key";
import { isLang, type Messages } from "@/lib/i18n";
import { onlyActive } from "@/lib/setup-rules";
import { Button } from "./ui/button";
export function CountrySetup() {
  const { t, lang, setLang } = useI18n(),
    catalog = useCatalog(),
    country = useCountry(),
    save = useSaveChoices();
  const [step, setStep] = useState(0),
    [region, setRegion] = useState(""),
    [selected, setSelected] = useState("");
  const label = (key: string) => t[key as keyof Messages] ?? key;
  const countries = catalog.countries.filter((c) => c.region_id === region);
  const languages = catalog.links
    .filter((l) => l.country_id === selected && l.status === "active")
    .flatMap((l) =>
      catalog.languages.filter((x) => x.id === l.language_id && x.status === "active"),
    );
  const cities = catalog.cities.filter((c) => c.country_id === selected);
  function chooseRegion(id: string) {
    setRegion(id);
    const active = onlyActive(catalog.countries.filter((c) => c.region_id === id));
    if (active) {
      setSelected(active.id);
      setStep(2);
    } else setStep(1);
  }
  function complete(language: string, cityId?: string) {
    const city = catalog.cities.find(
      (c) => c.country_id === selected && c.status === "active" && (!cityId || c.id === cityId),
    );
    if (!city) return;
    save.mutate(
      {
        data: {
          ownerKey: getOwnerKey(),
          region_id: region,
          country_id: selected,
          language_id: language,
          city_id: city.id,
        },
      },
      { onSuccess: () => country.finish() },
    );
  }
  function chooseLanguage(id: string) {
    if (!isLang(id)) return;
    setLang(id);
    setStep(3);
  }
  useEffect(() => {
    const only = languages[0];
    if (step === 2 && languages.length === 1 && only && isLang(only.id)) {
      setLang(only.id);
      setStep(3);
    }
  }, [step, languages, setLang]);
  const title = [t.chooseRegion, t.chooseCountry, t.chooseLanguage, t.chooseCity][step];
  return (
    <div className="space-y-5 py-5">
      <img
        src={logo.url}
        alt=""
        width={720}
        height={805}
        fetchPriority="high"
        className="mx-auto h-auto w-32"
      />
      <h1 className="text-center text-3xl font-extrabold">KitchenToKart</h1>
      <Button asChild size="big" variant="outline"><Link to="/auth">{t.expertEntry}</Link></Button>
      <div className="flex justify-center gap-3" aria-label={`${t.step} ${step + 1}/4`}>
        {[0, 1, 2, 3].map((n) => (
          <span
            key={n}
            className={`size-3 rounded-full ${n <= step ? "bg-primary" : "bg-border"}`}
          />
        ))}
      </div>
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <Globe aria-hidden />
        {title}
      </h2>
      {step === 0 &&
        catalog.regions.map((r) => (
          <Button
            key={r.id}
            size="big"
            variant="outline"
            disabled={r.status !== "active"}
            onClick={() => chooseRegion(r.id)}
          >
            <Globe aria-hidden />
            {label(r.label_key)}
          </Button>
        ))}
      {(step === 1 || step === 2) &&
        countries.map((c) => (
          <button
            type="button"
            key={c.id}
            disabled={c.status !== "active" || step === 2}
            onClick={() => {
              setSelected(c.id);
              setStep(2);
            }}
            className={`flex min-h-20 w-full items-center gap-3 rounded-2xl border-2 bg-card p-4 text-start ${c.status !== "active" ? "opacity-50" : ""}`}
          >
            <span className="text-3xl">{c.flag}</span>
            <span className="text-lg font-bold">
              <span className="block">{label(c.label_key)}</span>
              <span dir="ltr" className="block text-base">
                {c.english_name} · {c.native_name}
              </span>
              {c.status !== "active" && <span>{t.soon}</span>}
            </span>
            {selected === c.id && <Check aria-hidden className="ms-auto" />}
          </button>
        ))}
      {step === 2 &&
        languages.map((l) => (
          <Button key={l.id} size="big" variant="outline" onClick={() => chooseLanguage(l.id)}>
            <Languages aria-hidden />
            <span lang={l.id}>{l.native_name}</span>
          </Button>
        ))}
      {step === 3 &&
        cities.map((c) => (
          <Button
            key={c.id}
            size="big"
            variant="outline"
            disabled={c.status !== "active"}
            onClick={() => complete(lang, c.id)}
          >
            <MapPin aria-hidden />
            {label(c.label_key)}
            {c.status !== "active" && ` · ${t.soon}`}
          </Button>
        ))}
      {step === 3 && cities.filter((c) => c.status === "active").length === 1 && (
        <AutoComplete complete={() => complete(lang)} />
      )}
      {save.isPending && <p role="status">{t.saving}</p>}
      {save.isError && <p role="alert">{t.setupFailed}</p>}
      {step > 0 && (
        <Button
          variant="ghost"
          size="touch"
          onClick={() =>
            setStep(
              step === 2 && countries.filter((c) => c.status === "active").length === 1
                ? 0
                : step - 1,
            )
          }
        >
          <ArrowLeft aria-hidden className="rtl:rotate-180" />
          {t.back}
        </Button>
      )}
    </div>
  );
}
import { useEffect, useRef } from "react";
function AutoComplete({ complete }: { complete: () => void }) {
  const ran = useRef(false);
  useEffect(() => {
    if (!ran.current) {
      ran.current = true;
      complete();
    }
  }, [complete]);
  return null;
}
