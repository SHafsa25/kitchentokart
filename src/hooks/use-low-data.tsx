import { useSyncExternalStore } from "react";

import { readLowData, writeLowData } from "@/lib/low-data";

let current: boolean | null = null;
const listeners = new Set<() => void>();
const read = () => (current ??= readLowData());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** No pictures and no reading aloud by itself. Remembered on this device. */
export function useLowData() {
  const lowData = useSyncExternalStore(subscribe, read, () => false);
  return {
    lowData,
    setLowData: (on: boolean) => {
      current = on;
      writeLowData(on);
      if (on && "speechSynthesis" in window) window.speechSynthesis.cancel();
      listeners.forEach((listener) => listener());
    },
  };
}
