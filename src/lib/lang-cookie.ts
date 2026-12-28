import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

import { isLang, type Lang } from "./i18n";

const NAME = "ktc_lang";

function readStorage(): Lang | null {
  try {
    const value = window.localStorage.getItem(NAME);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

/** The chosen language. The cookie lets the server send the first screen already translated. */
export const readLang = createIsomorphicFn()
  .server((): Lang | null => {
    const value = getCookie(NAME);
    return isLang(value) ? value : null;
  })
  .client((): Lang | null => {
    const value = document.cookie.match(/(?:^|; )ktc_lang=([a-z]+)/)?.[1];
    return isLang(value) ? value : readStorage();
  });

export function writeLang(lang: Lang) {
  // SameSite=None and Partitioned keep the choice when the app runs inside a preview frame.
  const scope =
    window.location.protocol === "https:" ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
  document.cookie = `${NAME}=${lang}; Path=/; Max-Age=31536000; ${scope}`;
  try {
    window.localStorage.setItem(NAME, lang);
  } catch {
    // Storage is blocked: the cookie alone carries the choice.
  }
}
