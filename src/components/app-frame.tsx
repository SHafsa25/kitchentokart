import { Link, useRouterState } from "@tanstack/react-router";
import { ChartNoAxesColumn, CookingPot, House, Mic } from "lucide-react";
import type { ReactNode } from "react";

import symbol from "@/assets/kitchentokart-symbol.webp.asset.json";
import { useI18n } from "@/hooks/use-i18n";

/** Header, footer and bottom bar shared by every screen. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const isWelcome = useRouterState({ select: (state) => state.location.pathname === "/" });

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-[calc(6rem_+_env(safe-area-inset-bottom))]">
      {!isWelcome && (
        <header className="flex h-16 shrink-0 items-center">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <img src={symbol.url} alt="" width={40} height={40} className="size-10 shrink-0" />
            <span className="text-xl font-bold">KitchenToKart</span>
          </Link>
        </header>
      )}
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="pt-6 text-center text-xs leading-relaxed text-muted-foreground">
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
    { to: "/kitchen", label: t.navKitchen, Icon: CookingPot },
  ] as const;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid h-20 max-w-md grid-cols-4 px-2">
        {items.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="group flex h-full flex-col items-center justify-center gap-1 rounded-2xl text-sm leading-tight font-semibold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
            >
              <span className="flex h-9 w-16 items-center justify-center rounded-full transition-colors group-data-[status=active]:bg-primary">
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
