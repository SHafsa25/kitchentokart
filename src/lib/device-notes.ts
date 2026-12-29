/** Small things this browser remembers for the cook. Browser only; all of it may be missing. */
const FIRST_OPEN = "ktc_first_open";
const PLATES = "ktc_plates";

function read(name: string) {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}
function write(name: string, value: string) {
  try {
    window.localStorage.setItem(name, value);
  } catch {
    // Private browsing: the choice lasts until the page closes.
  }
}

/** When this browser first opened the app. It is sent only once the cook agrees to the privacy screen. */
export function firstOpened() {
  const saved = read(FIRST_OPEN);
  if (saved) return saved;
  const now = new Date().toISOString();
  write(FIRST_OPEN, now);
  return now;
}

export type Plates = Record<string, number>;
export function readPlates(): Plates {
  try {
    const saved: unknown = JSON.parse(read(PLATES) ?? "{}");
    if (typeof saved !== "object" || saved === null) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        (entry): entry is [string, number] =>
          Number.isInteger(entry[1]) && entry[1] >= 1 && entry[1] <= 30,
      ),
    );
  } catch {
    return {};
  }
}
export function writePlates(plates: Plates) {
  write(PLATES, JSON.stringify(plates));
}

export function forgetDevice() {
  try {
    window.localStorage.removeItem(FIRST_OPEN);
    window.localStorage.removeItem(PLATES);
  } catch {
    // Nothing was kept.
  }
}
