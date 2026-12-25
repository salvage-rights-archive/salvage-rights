// Whose made-up systems the star map shows: the switch for all of them, and the makers a reader has hidden. It is kept in the browser. The makers who are
// hidden are stored, not the ones who show, so that a maker we add later is on the map from the start.
import { useSyncExternalStore } from "react";

export interface MapMakers {
  readonly custom: boolean;
  readonly hidden: readonly string[];
}

const KEY = "salvage-rights:star-map-makers";
const DEFAULTS: MapMakers = { custom: true, hidden: [] };

let current: MapMakers | undefined;
const listeners = new Set<() => void>();

function read(): MapMakers {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (parsed !== null && typeof parsed === "object") {
      const { custom, hidden } = parsed as Partial<Record<keyof MapMakers, unknown>>;
      return { custom: custom !== false, hidden: Array.isArray(hidden) ? hidden.filter((one): one is string => typeof one === "string") : [] };
    }
  } catch {
    // Storage blocked or unreadable: show everything.
  }
  return DEFAULTS;
}

const snapshot = (): MapMakers => (current ??= read());
const tell = (): void => {
  listeners.forEach((listener) => {
    listener();
  });
};

export function setMapMakers(change: Partial<MapMakers>): void {
  current = { ...snapshot(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Kept for this visit only.
  }
  tell();
}

/** Forget what was read, so the next read goes to the browser again (for tests). */
export function resetMapMakers(): void {
  current = undefined;
  tell();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useMapMakers = (): MapMakers => useSyncExternalStore(subscribe, snapshot);
