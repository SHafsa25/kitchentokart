import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

const NAME = "ktc_low_data";

/** Kept in a cookie, so the server can already leave the web fonts out of the first page. */
export const readLowData = createIsomorphicFn()
  .server((): boolean => getCookie(NAME) === "1")
  .client((): boolean => {
    if (/(?:^|; )ktc_low_data=1/.test(document.cookie)) return true;
    try {
      return window.localStorage.getItem(NAME) === "1";
    } catch {
      return false;
    }
  });

export function writeLowData(on: boolean) {
  const scope =
    window.location.protocol === "https:" ? "SameSite=None; Secure; Partitioned" : "SameSite=Lax";
  document.cookie = `${NAME}=${on ? 1 : 0}; Path=/; Max-Age=31536000; ${scope}`;
  try {
    window.localStorage.setItem(NAME, on ? "1" : "0");
  } catch {
    // Storage is blocked: the cookie alone carries the choice.
  }
}
