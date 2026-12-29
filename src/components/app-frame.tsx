import { Consent, LowDataToggle } from "./privacy-controls";
import { useLowData } from "@/hooks/use-low-data";
import { usePreferences } from "@/hooks/use-preferences";
import { ShieldCheck } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChartNoAxesColumn, CookingPot, House, Mic, ListChecks, Globe } from "lucide-react";
import type { ReactNode } from "react";

import { Suspense } from "react";
import { CountrySetup } from "./country-setup";
import { useCountry } from "@/hooks/use-country";
import symbol from "@/assets/kitchentokart-symbol.webp.asset.json";
import { useI18n } from "@/hooks/use-i18n";

/** Header, footer and bottom bar shared by every screen. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const country = useCountry();
  const { lowData } = useLowData();
  const preferences = usePreferences();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const isWelcome = path === "/";
  if(path === "/auth" || path === "/experts" || path === "/admin") return <div className="mx-auto max-w-2xl p-5"><Link to="/" className="inline-flex min-h-12 items-center font-bold">KitchenToKart</Link>{children}</div>;

  if (!country.ready)
    return (
      <p role="status" className="p-6 text-xl">
        {t.loading}
      </p>
    );
  if (country.failed)
    return (
      <p role="alert" className="p-6 text-xl">
        {t.setupFailed}
      </p>
    );
  if(preferences.query.isPending) return <p role="status" className="p-6">{t.loading}</p>;
  if(preferences.query.isError) return <p role="alert" className="p-6">{t.loadFailed}</p>;
  if(!preferences.query.data?.consented_at) return <Consent/>;
  if (!country.choice || country.editing)
    return (
      <div className="mx-auto max-w-md px-5">
        <Suspense fallback={<p>{t.loading}</p>}>
          <CountrySetup />
        </Suspense>
      </div>
    );
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-[calc(6rem_+_env(safe-area-inset-bottom))] print:block print:min-h-0 print:max-w-none print:p-0">
      {!isWelcome && (
        <header className="print:hidden flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 py-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {!lowData && (
              <img src={symbol.url} alt="" width={40} height={40} className="size-10 shrink-0" />
            )}
            <span className="text-xl font-bold">KitchenToKart</span>
          </Link>
          <Link to="/trust" aria-label={t.whyTrust} className="inline-flex size-12 items-center justify-center"><ShieldCheck aria-hidden/></Link>
          <button
            type="button"
            onClick={country.change}
            className="flex min-h-12 items-center gap-1 text-sm font-bold"
          >
            <Globe aria-hidden className="size-5" />
            {t.changeCountry}
          </button>
          <LowDataToggle />
        </header>
      )}
      {isWelcome && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <LowDataToggle />
          <Link to="/trust" className="inline-flex min-h-12 items-center gap-2">
            <ShieldCheck aria-hidden />
            {t.whyTrust}
          </Link>
        </div>
      )}
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="print:hidden pt-6 text-center text-xs leading-relaxed text-muted-foreground">
        {t.footer}
      </footer>
      <BottomBar />
    </div>
  );
}

function BottomBar() {
  const { t } = useI18n();
  const items = [
    { to: "/", label: t.navHome, Icon: House },
    { to: "/ask", label: t.navAsk, Icon: Mic },
    { to: "/which-app", label: t.navCompare, Icon: ChartNoAxesColumn },
    { to: "/papers", label: t.navPapers, Icon: ListChecks },
    { to: "/kitchen", label: t.navKitchen, Icon: CookingPot },
  ] as const;

  return (
    <nav className="print:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid h-20 max-w-md grid-cols-5 px-2">
        {items.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="group flex h-full flex-col items-center justify-center gap-1 rounded-2xl text-sm leading-tight font-semibold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
            >
              <span className="flex h-9 w-12 items-center justify-center rounded-full transition-colors group-data-[status=active]:bg-primary">
                <Icon aria-hidden className="size-7" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
