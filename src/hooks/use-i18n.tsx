import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { LANG_INFO, MESSAGES, type Lang, type Messages } from "@/lib/i18n";
import { readLang, writeLang } from "@/lib/lang-cookie";

type I18n = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Messages;
  setLang: (lang: Lang) => void;
};

const I18nContext = createContext<I18n>({
  lang: "en",
  dir: "ltr",
  t: MESSAGES.en,
  setLang: () => {},
});

export function I18nProvider({
  initialLang,
  children,
}: {
  initialLang: Lang | null;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang ?? "en");

  // Covers browsers that block the cookie but still keep the choice in storage.
  useEffect(() => {
    if (initialLang) return;
    const stored = readLang();
    if (stored) setLangState(stored);
  }, [initialLang]);

  const setLang = useCallback((next: Lang) => {
    writeLang(next);
    setLangState(next);
  }, []);

  const value = useMemo(
    () => ({ lang, dir: LANG_INFO[lang].dir, t: MESSAGES[lang], setLang }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
