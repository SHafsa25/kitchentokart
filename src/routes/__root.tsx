import { supabase } from "@/integrations/supabase/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { House, RotateCcw } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { CountryProvider, catalogOptions } from "@/hooks/use-country";
import { AppFrame } from "@/components/app-frame";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider, useI18n } from "@/hooks/use-i18n";
import { readLang } from "@/lib/lang-cookie";
import { readLowData } from "@/lib/low-data";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  const { t } = useI18n();
  return (
    <div className="flex flex-1 flex-col justify-center gap-6 text-center">
      <h1 className="text-3xl leading-snug font-bold">{t.notFound}</h1>
      <Button asChild size="big">
        <Link to="/">
          <House aria-hidden />
          {t.goHome}
        </Link>
      </Button>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { t } = useI18n();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5 text-center">
      <h1 className="mb-2 text-3xl leading-snug font-bold">{t.pageProblem}</h1>
      <Button
        size="big"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        <RotateCcw aria-hidden />
        {t.tryAgain}
      </Button>
      <Button asChild size="big" variant="outline">
        <a href="/">
          <House aria-hidden />
          {t.goHome}
        </a>
      </Button>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Read on every request so the first paint is already in the cook's language and direction.
  beforeLoad: () => ({ lang: readLang(), lowData: readLowData() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions()),
  head: ({ match }) => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "KitchenToKart" },
      {
        name: "description",
        content: "Voice-first help for home cooks who want to sell on food delivery apps.",
      },
      { name: "theme-color", content: "#FFFBF6" },
      { name: "apple-mobile-web-app-title", content: "KitchenToKart" },
      { property: "og:title", content: "KitchenToKart" },
      {
        property: "og:description",
        content: "Voice-first help for home cooks who want to sell on food delivery apps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // Low data mode uses the phone's own letters instead of downloading some.
      ...(match.context.lowData
        ? []
        : [
            { rel: "preconnect", href: "https://fonts.googleapis.com" },
            { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
            {
              rel: "stylesheet",
              href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@400..800&family=Baloo+Bhaijaan+2:wght@400..800&family=Baloo+Tammudu+2:wght@400..800&display=swap",
            },
          ]),
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const { lang } = Route.useRouteContext();
  return (
    <I18nProvider initialLang={lang ?? null}>
      <Document>{children}</Document>
    </I18nProvider>
  );
}

function Document({ children }: { children: ReactNode }) {
  const { lang, dir } = useI18n();
  return (
    <html lang={lang} dir={dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { dir } = useI18n();
  const router = useRouter();
  useEffect(() => {
    const {data} = supabase.auth.onAuthStateChange(event => {
      if(event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if(event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router,queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <CountryProvider>
        <AppFrame>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </AppFrame>
      </CountryProvider>
      <Toaster
        position="top-center"
        dir={dir}
        toastOptions={{
          duration: 8000,
          style: {
            fontFamily: "inherit",
            fontSize: "1.125rem",
            fontWeight: 600,
            borderRadius: "1.25rem",
          },
          actionButtonStyle: {
            height: "3rem",
            paddingInline: "1.25rem",
            fontSize: "1.125rem",
            fontWeight: 700,
            borderRadius: "0.9rem",
            background: "var(--primary)",
            color: "var(--primary-foreground)",
          },
        }}
      />
    </QueryClientProvider>
  );
}
