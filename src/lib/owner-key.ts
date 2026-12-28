const NAME = "ktc_owner_key";

let memoryKey: string | null = null;

/** The random key that links this browser to its saved kitchen. Browser only. */
export function getOwnerKey(): string {
  if (memoryKey) return memoryKey;
  try {
    memoryKey = window.localStorage.getItem(NAME);
    if (!memoryKey) {
      memoryKey = crypto.randomUUID();
      window.localStorage.setItem(NAME, memoryKey);
    }
  } catch {
    memoryKey ??= crypto.randomUUID();
  }
  return memoryKey;
}
