import { useSyncExternalStore } from "react";

import { readPlates, writePlates, type Plates } from "@/lib/device-notes";

const NONE: Plates = {};
let current: Plates | null = null;
const listeners = new Set<() => void>();
const read = () => (current ??= readPlates());
const key = (city: string, dish: string) => `${city}|${dish}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function change(next: Plates | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

/** Plates a day the cook chose for each dish, shared by the cost table and the business plan. */
export function usePlates(city: string) {
  const plates = useSyncExternalStore(subscribe, read, () => NONE);
  return {
    platesFor: (dish: string) => plates[key(city, dish)] ?? 1,
    setPlates: (dish: string, count: number) => {
      const next = { ...read(), [key(city, dish)]: count };
      writePlates(next);
      change(next);
    },
  };
}
/** Read the device again, after its notes were deleted. */
export const refreshPlates = () => change(null);
