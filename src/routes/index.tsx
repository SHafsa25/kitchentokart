import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Languages, MessageSquareReply } from "lucide-react";

import logo from "@/assets/kitchentokart-logo.webp.asset.json";
import { ComingUp } from "@/components/coming-up";
import { Button } from "@/components/ui/button";
import { useLowData } from "@/hooks/use-low-data";
import { useI18n } from "@/hooks/use-i18n";
import { LANG_INFO, LANGS } from "@/lib/i18n";
import { useCountry, useSaveChoices } from "@/hooks/use-country";
import { getOwnerKey } from "@/lib/owner-key";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const TITLE = "KitchenToKart: Your recipes, every city";
const DESCRIPTION =
  "Ask by voice and start selling your home cooking on food delivery apps, in Telugu, Hindi, English or Arabic.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const { t, lang, setLang } = useI18n();
  const country = useCountry();
  const saveChoice = useSaveChoices();
  const { lowData } = useLowData();

  return (
    <div className="flex flex-1 flex-col pt-6">
      {!lowData && (
        <img
          src={logo.url}
          alt=""
          width={720}
          height={805}
          fetchPriority="high"
          className="mx-auto h-auto w-[58%] max-w-60"
        />
      )}
      <h1 className="mt-4 text-center text-4xl leading-tight font-extrabold">KitchenToKart</h1>
      <p className="text-center text-xl leading-snug font-medium">{t.tagline}</p>

      <h2 className="mt-6 mb-3 flex items-center justify-center gap-2 text-lg leading-snug font-bold">
        <Languages aria-hidden className="size-6 shrink-0" />
        {t.chooseLanguage}
      </h2>
      {/* Always left to right, so the buttons never move under the finger when Arabic is chosen. */}
      <div dir="ltr" className="grid grid-cols-2 gap-3">
        {LANGS.filter((code) =>
          country.choice?.country_id === "SA" ? code === "ar" || code === "en" : code !== "ar",
        ).map((code) => {
          const { native, english, letter } = LANG_INFO[code];
          const selected = code === lang;
          return (
            <button
              key={code}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setLang(code);
                if (country.choice) {
                  const { owner_key, ...choice } = country.choice;
                  saveChoice.mutate({
                    data: { ownerKey: getOwnerKey(), ...choice, language_id: code },
                  });
                }
              }}
              className={cn(
                "relative flex min-h-20 cursor-pointer items-center gap-2 rounded-2xl border-3 bg-card px-2 py-2 min-[380px]:gap-3 min-[380px]:px-3 text-start transition-colors focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-hidden",
                selected ? "border-primary" : "border-border hover:border-input",
              )}
            >
              <span
                aria-hidden
                lang={code}
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-full text-2xl leading-none font-bold",
                  selected ? "bg-primary" : "bg-secondary",
                )}
              >
                {selected ? <Check className="size-7" strokeWidth={3} /> : letter}
              </span>
              <span className="min-w-0">
                <span lang={code} className="block text-xl leading-snug font-bold">
                  {native}
                </span>
                {native !== english && (
                  <span lang="en" className="block text-sm leading-tight text-muted-foreground">
                    ({english})
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <Button variant="ghost" size="touch" onClick={country.change} className="mt-4">
        <Globe aria-hidden />
        {t.changeCountry}
      </Button>
      <Button asChild size="big" className="mt-5">
        <Link to="/ask">
          {t.start}
          <ArrowRight aria-hidden className="rtl:rotate-180" />
        </Link>
      </Button>
      <ComingUp />
      <Button asChild size="big" variant="secondary" className="mt-5">
        <Link to="/reply">
          <MessageSquareReply aria-hidden className="rtl:-scale-x-100" />
          {t.replyTool}
        </Link>
      </Button>
      <Button asChild size="big" variant="outline" className="mt-5"><Link to="/auth">{t.expertEntry}</Link></Button>
    </div>
  );
}
