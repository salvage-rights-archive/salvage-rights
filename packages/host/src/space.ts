import { useEffect, useState } from "react";

/** "11 MB", "0.4 MB" for something small, "2.3 GB" for something large. */
export function megabytes(bytes: number): string {
  const size = bytes / 1_000_000;
  if (size >= 1000) return `${(size / 1000).toFixed(1)} GB`;
  return `${size < 1 ? Math.max(size, 0.1).toFixed(1) : String(Math.round(size))} MB`;
}

/** What this browser still lets the site store, in bytes. Undefined where the browser does not say. */
export async function freeSpace(): Promise<number | undefined> {
  try {
    const { quota, usage } = await navigator.storage.estimate();
    return quota === undefined || usage === undefined ? undefined : Math.max(quota - usage, 0);
  } catch {
    return undefined;
  }
}

/** The free space, asked for again whenever `when` changes. */
export function useFreeSpace(when: unknown): number | undefined {
  const [free, setFree] = useState<number>();
  useEffect(() => {
    let here = true;
    void freeSpace().then((bytes) => {
      if (here) setFree(bytes);
    });
    return () => {
      here = false;
    };
  }, [when]);
  return free;
}

/** What adding takes, told before anybody adds. */
export function spaceWords(needed: number, free: number | undefined): string {
  const takes = `It needs ${megabytes(needed)} of space`;
  if (free === undefined) return `${takes}.`;
  if (free < needed) return `${takes}, but only ${megabytes(free)} is free for this site. Make some room on the device first.`;
  return `${takes}. About ${megabytes(free)} is free for this site.`;
}

/** Why adding `name` did not work, as far as the browser lets us know. */
export function addProblem(name: string, needed: number | undefined, free: number | undefined, online: boolean): string {
  const failed = `We could not add ${name}`;
  if (!online) return `${failed}: this device is offline. Connect, then try again.`;
  if (needed !== undefined && free !== undefined && free < needed) return `${failed}: it needs ${megabytes(needed)}, and only ${megabytes(free)} is free for this site. Make some room, then try again.`;
  return `${failed}: part of the download did not arrive. Try again in a minute. If it keeps happening, please report a bug.`;
}
