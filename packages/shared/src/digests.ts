// The Dig Digests: what was dug out of old fan sites (armories with their sheets, author bays, site write-ups) is not part of the app. It lives in a
// repository of its own, salvage-rights-dig-digests, and one digest is fetched when somebody opens it. It stays in memory while a page that shows it is
// open. When its reader has left, the app asks whether to keep a copy (the host's DigestBar): yes stores it on the device, no lets it go.
import { useEffect, useState, useSyncExternalStore } from "react";
import { openStore } from "./store";
import type { Store } from "./store";

/** Where the digests are published. It is the app's own origin on GitHub Pages; any other host may read it too. */
export const DIGESTS_URL = "https://salvage-rights-archive.github.io/salvage-rights-dig-digests/";
export const DIGESTS_REPOSITORY = "https://github.com/salvage-rights-archive/salvage-rights-dig-digests";
/** The page that lists the kept copies. */
export const STORED_PATH = "/settings/stored";
/** The shape of a digest file this app reads. */
const FORMAT = 1;
const FETCH_TIMEOUT_MS = 30_000;
/** A kept copy older than this is looked up again, after it has been shown. */
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

interface DigestFile {
  readonly format: typeof FORMAT;
  readonly id: string;
  readonly title: string;
  readonly data: unknown;
}

/** One digest in memory. */
export interface OpenDigest {
  readonly id: string;
  readonly title: string;
  readonly bytes: number;
  /** The page that last asked for it. */
  readonly place: string;
  readonly kept: boolean;
}

/** One copy kept on this device. */
export interface StoredDigest {
  readonly id: string;
  readonly title: string;
  readonly bytes: number;
  readonly keptOn: string;
}

/** Why a digest could not be shown, in words for the reader. */
export class DigestError extends Error {
  override name = "DigestError";
}
/** The words of a digest's failure; undefined for any other error. */
export const digestProblem = (error: unknown): string | undefined => (error instanceof DigestError ? error.message : undefined);

const ID = /^[a-z0-9]+(?:[/_-][a-z0-9_-]+)*$/;

async function fromNetwork(id: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${DIGESTS_URL}${id}.json`, { credentials: "omit", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  } catch {
    throw new DigestError("This part lives online, in the Dig Digests, and we could not reach it. Check your connection and try again. A copy you keep on this device also opens offline.");
  }
  if (!response.ok) throw new DigestError(`The Dig Digests did not give us this part (error ${String(response.status)}). Try again later.`);
  return response.text();
}

let source = fromNetwork;
/** Tests read the digests from disk. Called with nothing, it goes back to the network. */
export function setDigestSource(read?: (id: string) => Promise<string>): void {
  source = read ?? fromNetwork;
}

function parse(id: string, text: string): DigestFile {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new DigestError("This part of the Dig Digests arrived damaged. Try again.");
  }
  const { format, id: named, title } = (file ?? {}) as Partial<DigestFile>;
  if (format !== FORMAT) throw new DigestError("This part of the Dig Digests is newer than this copy of the app. Reload the app to get the new version.");
  if (named !== id || typeof title !== "string") throw new DigestError("This part of the Dig Digests arrived damaged. Try again.");
  return file as DigestFile;
}

// ---------------------------------------------------------------------------------------------------------------------
// The kept copies: a database of their own, so neither a reset of the app's files nor a backup of saved units touches them.
// ---------------------------------------------------------------------------------------------------------------------
let opened: Promise<Store> | undefined;
async function copies(): Promise<Store> {
  opened ??= openStore("digests");
  const store = await opened;
  // Storage that failed to open may open next time.
  if (!store.persistent) opened = undefined;
  return store;
}
const about = (id: string): string => `about:${id}`;
const body = (id: string): string => `text:${id}`;

async function save(id: string, title: string, text: string): Promise<void> {
  const store = await copies();
  if (!store.persistent) throw new Error("this browser keeps nothing");
  await store.set(body(id), text);
  const entry: StoredDigest = { id, title, bytes: sizeOf(text), keptOn: new Date().toISOString() };
  await store.set(about(id), entry);
}

const sizeOf = (text: string): number => new TextEncoder().encode(text).length;

/** Every kept copy, by title. */
export async function storedDigests(): Promise<StoredDigest[]> {
  const store = await copies();
  const entries = await Promise.all((await store.keys()).filter((key) => key.startsWith("about:")).map((key) => store.get<StoredDigest>(key)));
  return entries.filter((entry) => entry !== undefined).sort((a, b) => a.title.localeCompare(b.title, "en"));
}

/** Takes copies off this device. */
export async function removeStored(ids: readonly string[]): Promise<void> {
  const store = await copies();
  for (const id of ids) {
    await store.delete(about(id));
    await store.delete(body(id));
    held.delete(id);
  }
  changed();
}

// ---------------------------------------------------------------------------------------------------------------------
// What is open
// ---------------------------------------------------------------------------------------------------------------------
interface Held extends OpenDigest {
  readonly text: string;
  readonly file: DigestFile;
}
const held = new Map<string, Held>();
/** How many open pages show each digest. One on screen is not left, wherever its page was first opened. */
const shown = new Map<string, number>();
const coming = new Map<string, Promise<Held>>();
const listeners = new Set<() => void>();
let version = 0;
function changed(): void {
  version += 1;
  for (const listener of listeners) listener();
}

/** The page in the address bar: its path and what it shows. A change of view on the same page is not another place. */
export function digestPlace(): string {
  const params = new URLSearchParams(window.location.search);
  return `${window.location.pathname}?${params.get("id") ?? params.get("author") ?? ""}`;
}

async function bring(id: string): Promise<Held> {
  const store = await copies();
  const [entry, text] = await Promise.all([store.get<StoredDigest>(about(id)), store.get<string>(body(id))]);
  if (entry !== undefined && text !== undefined) {
    try {
      const file = parse(id, text);
      if (Date.now() - Date.parse(entry.keptOn) > REFRESH_AFTER_MS) void refresh(id);
      return { id, title: file.title, bytes: entry.bytes, place: "", kept: true, text, file };
    } catch {
      // A copy this app cannot read is fetched again below.
    }
  }
  const fresh = await source(id);
  const file = parse(id, fresh);
  return { id, title: file.title, bytes: sizeOf(fresh), place: "", kept: false, text: fresh, file };
}

/** Renews a kept copy for the next time it is opened. Offline, the old one stays. */
async function refresh(id: string): Promise<void> {
  try {
    const text = await source(id);
    await save(id, parse(id, text).title, text);
  } catch {
    // The copy in hand still works.
  }
}

/** One digest's data: from memory, else the copy on this device, else the Dig Digests. Throws a DigestError that says what went wrong.
 * `has` says whether the data holds what the reader is after: a copy kept before that was dug up does not, so it is fetched anew. Offline, the old copy is what there is. */
export async function loadDigest<T>(id: string, has?: (data: T) => boolean): Promise<T> {
  if (!ID.test(id)) throw new DigestError("The Dig Digests have no such part.");
  const place = digestPlace();
  let entry = held.get(id);
  if (entry === undefined) {
    let request = coming.get(id);
    if (request === undefined) {
      request = bring(id).finally(() => coming.delete(id));
      coming.set(id, request);
    }
    entry = await request;
  }
  if (entry.kept && has !== undefined && !has(entry.file.data as T)) {
    await refresh(id);
    entry = await bring(id);
    held.delete(id);
  }
  held.set(id, { ...(held.get(id) ?? entry), place });
  changed();
  return entry.file.data as T;
}

const left = (entry: Held): boolean => !shown.has(entry.id) && entry.place !== digestPlace();

/** The digests whose reader has left the page that showed them, and that are not kept. */
export const leftDigests = (): OpenDigest[] => [...held.values()].filter((entry) => !entry.kept && left(entry));

/** Keeps copies on this device. Throws when the browser does not let us. */
export async function keepDigests(ids: readonly string[]): Promise<void> {
  for (const id of ids) {
    const entry = held.get(id);
    if (entry === undefined) continue;
    await save(id, entry.title, entry.text);
    held.set(id, { ...entry, kept: true });
  }
  forgetLeft();
  changed();
}

/** Lets digests go: the memory is free again, and nothing is stored. */
export function dropDigests(ids: readonly string[]): void {
  for (const id of ids) held.delete(id);
  changed();
}

/** A kept digest nobody is reading needs no second copy in memory. */
function forgetLeft(): void {
  for (const [id, entry] of held) if (entry.kept && left(entry)) held.delete(id);
}

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
/** Draws the caller again whenever a digest is opened, kept or let go. */
export const useDigestChanges = (): number => useSyncExternalStore(subscribe, () => version);

// ---------------------------------------------------------------------------------------------------------------------
// Ask, or not
// ---------------------------------------------------------------------------------------------------------------------
export type KeepChoice = "ask" | "always" | "never";
const CHOICE_KEY = "sr-digests-keep";
export function keepChoice(): KeepChoice {
  try {
    const saved = localStorage.getItem(CHOICE_KEY);
    return saved === "always" || saved === "never" ? saved : "ask";
  } catch {
    return "ask";
  }
}
export function setKeepChoice(choice: KeepChoice): void {
  try {
    localStorage.setItem(CHOICE_KEY, choice);
  } catch {
    // Without storage nothing can be kept either, so asking is as good as any choice.
  }
  changed();
}

// ---------------------------------------------------------------------------------------------------------------------
// For pages
// ---------------------------------------------------------------------------------------------------------------------
export interface DigestView<T> {
  readonly data?: T;
  readonly problem?: string;
  retry(): void;
}

/** A digest for a page: its data once here, or what went wrong. With no id it asks for nothing. */
export function useDigest<T>(id: string | undefined): DigestView<T> {
  const [attempt, setAttempt] = useState(0);
  const [got, setGot] = useState<{ id: string; attempt: number; data?: T; problem?: string }>();
  useEffect(() => {
    if (id === undefined) return;
    let live = true;
    shown.set(id, (shown.get(id) ?? 0) + 1);
    loadDigest<T>(id).then(
      (data) => {
        if (live) setGot({ id, attempt, data });
      },
      (error: unknown) => {
        if (live) setGot({ id, attempt, problem: digestProblem(error) ?? "This part could not be read." });
      },
    );
    return () => {
      live = false;
      const others = (shown.get(id) ?? 1) - 1;
      if (others > 0) shown.set(id, others);
      else shown.delete(id);
      changed();
    };
  }, [id, attempt]);
  const current = got !== undefined && got.id === id && got.attempt === attempt ? got : undefined;
  return {
    data: current?.data,
    problem: current?.problem,
    retry: () => {
      setAttempt((n) => n + 1);
    },
  };
}

/** "14 kB", "1.2 MB". */
export const sizeText = (bytes: number): string => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${String(Math.max(1, Math.round(bytes / 1000)))} kB`);
