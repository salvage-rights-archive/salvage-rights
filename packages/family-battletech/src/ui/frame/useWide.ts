// Whether the window has room for rows of buttons: a tablet or wider. A phone gets a picker in their place.
import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 48rem)";
const watchWidth = (changed: () => void): (() => void) => {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => {
    query.removeEventListener("change", changed);
  };
};
const isWide = (): boolean => typeof window.matchMedia !== "function" || window.matchMedia(WIDE).matches;
export const useWide = (): boolean => useSyncExternalStore(watchWidth, isWide);
