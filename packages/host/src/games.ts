// The games on this device. A game is added when its own offline worker is registered for its own folder; the game itself says the same thing the
// same way (docs/game-apps.md), so nothing else has to be kept in step. Adding registers that worker, which downloads the game. Removing takes the
// worker and the game's caches away again. Saved work is left alone unless the player asks.
import { useSyncExternalStore } from "react";
import { deleteStore } from "@salvage-rights/shared";
import type { PlacedGame } from "@salvage-rights/shared";
import { OFFLINE_READY_KEY, requestPersistence } from "./pwa";

const CHECK_EVERY_MS = 60 * 60 * 1000;
/** How long to wait for a new version to take over. */
const TAKEOVER_MS = 10_000;
/** How long a worker may take to fetch its files again. */
const REFILL_MS = 120_000;

export interface Progress {
  done: number;
  total: number;
}

export interface GameState {
  /** "unknown" until the browser has said; "unavailable" where it cannot keep a game. */
  copy: "unknown" | "unavailable" | "none" | "adding" | "added";
  /** A new version has been downloaded and is waiting. */
  updateReady: boolean;
  /** How far the download that is going on has come, in files. */
  progress?: Progress;
  busy?: "update" | "remove";
  /** What was asked for last and did not work. */
  failed?: "add" | "update" | "remove" | "delete";
}

const UNKNOWN: GameState = { copy: "unknown", updateReady: false };

let states: Readonly<Record<string, GameState>> = {};
const listeners = new Set<() => void>();
const watched = new WeakSet<ServiceWorkerRegistration>();

function set(id: string, patch: Partial<GameState>) {
  states = { ...states, [id]: { ...(states[id] ?? UNKNOWN), ...patch } };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** What is known of every game, by id. */
export function useGames(): (game: PlacedGame) => GameState {
  const now = useSyncExternalStore(subscribe, () => states);
  return (game) => now[game.id] ?? UNKNOWN;
}

/** The game's own registration. The browser answers with the closest one, which is this app's own when the game has none. */
async function registrationOf(game: PlacedGame): Promise<ServiceWorkerRegistration | undefined> {
  const scope = new URL(game.base, window.location.href).href;
  const registration = await navigator.serviceWorker.getRegistration(scope);
  return registration?.scope === scope ? registration : undefined;
}

/** Resolves true once the worker is in `state`, false when the browser gave up on it (a file it could not fetch, or no space). */
function reaches(worker: ServiceWorker, state: ServiceWorkerState): Promise<boolean> {
  return new Promise((done) => {
    const check = () => {
      if (worker.state === state) done(true);
      if (worker.state === "redundant") done(false);
    };
    worker.addEventListener("statechange", check);
    check();
  });
}

/**
 * Resolves true once a worker runs that has no older one to wait for. A version that was downloaded but still waiting when the browser was closed is
 * all the browser has afterwards, and by itself it starts only when a page of the game is opened. So it is told to start.
 */
function starts(worker: ServiceWorker): Promise<boolean> {
  const tell = () => {
    if (worker.state === "installed") worker.postMessage("SKIP_WAITING");
  };
  worker.addEventListener("statechange", tell);
  tell();
  return reaches(worker, "activated");
}

const heard = new Set<string>();
/** Listens to what the game's worker tells of its download (docs/game-apps.md). */
function listen(game: PlacedGame) {
  if (heard.has(game.id) || typeof BroadcastChannel === "undefined") return;
  heard.add(game.id);
  new BroadcastChannel(`sr-app:${game.id}:progress`).onmessage = (event: MessageEvent<Progress | null>) => {
    set(game.id, { progress: event.data ?? undefined });
  };
}

/** Has the worker fetch its files again; false when it could not, or does not know how. */
function refill(worker: ServiceWorker): Promise<boolean> {
  return new Promise((done) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (event: MessageEvent<unknown>) => {
      done(event.data === true);
    };
    worker.postMessage("KEEP_FILES", [channel.port2]);
    setTimeout(done, REFILL_MS, false);
  });
}

function watch(game: PlacedGame, registration: ServiceWorkerRegistration) {
  if (watched.has(registration)) return;
  watched.add(registration);
  const follow = (worker: ServiceWorker) => {
    if (registration.active === null) return;
    void reaches(worker, "installed").then(async (installed) => {
      set(game.id, { progress: undefined });
      if (!installed) return;
      set(game.id, { updateReady: true });
      // While no page of the game is open the browser lets the new version take over by itself.
      if (await reaches(worker, "activated")) set(game.id, { updateReady: false });
    });
  };
  if (registration.installing) follow(registration.installing);
  registration.addEventListener("updatefound", () => {
    if (registration.installing) follow(registration.installing);
  });
}

/** Looks at what the browser has, which a game's own page may have changed, and asks the site for a newer version. */
async function look(game: PlacedGame): Promise<void> {
  const { copy, busy } = states[game.id] ?? UNKNOWN;
  if (copy === "adding" || copy === "unavailable" || busy !== undefined) return;
  try {
    const registration = await registrationOf(game);
    if (registration === undefined) {
      set(game.id, { copy: "none", updateReady: false });
      return;
    }
    if (registration.active === null) {
      // Another page is adding it.
      const worker = registration.installing ?? registration.waiting;
      set(game.id, { copy: "adding" });
      const worked = worker !== null && (await starts(worker));
      set(game.id, { progress: undefined, copy: worked ? "added" : "none" });
      if (!worked) return;
    }
    set(game.id, { copy: "added", updateReady: registration.waiting !== null });
    watch(game, registration);
    void registration.update().catch(() => undefined);
  } catch {
    set(game.id, { copy: "unavailable" });
  }
}

const cachesOf = async (game: PlacedGame): Promise<string[]> => (await caches.keys()).filter((name) => name.startsWith(`sr-app:${game.id}:`));

async function clearCopy(game: PlacedGame): Promise<void> {
  await (await registrationOf(game))?.unregister();
  await Promise.all((await cachesOf(game)).map((name) => caches.delete(name)));
}

/** Downloads the game to this device. False when that did not work: then nothing of it is left behind. */
export async function addGame(game: PlacedGame): Promise<boolean> {
  set(game.id, { copy: "adding", failed: undefined });
  try {
    const registration = await navigator.serviceWorker.register(`${game.base}sw.js`, { scope: game.base });
    const worker = registration.installing ?? registration.waiting ?? registration.active;
    if (worker === null || !(await (registration.active === null ? starts(worker) : reaches(worker, "activated")))) throw new Error("the worker did not start");
    // A page of the game that was open while the game was removed keeps the old worker alive, without its files.
    if ((await cachesOf(game)).length === 0 && !(await refill(worker))) throw new Error("the worker kept no files");
    watch(game, registration);
    set(game.id, { copy: "added", updateReady: false, progress: undefined });
    void requestPersistence();
    return true;
  } catch (error) {
    console.warn(`${game.name} could not be added.`, error);
    await clearCopy(game).catch(() => undefined);
    set(game.id, { copy: "none", failed: "add", progress: undefined });
    return false;
  }
}

/** Lets the new version that is waiting take over. */
export async function updateGame(game: PlacedGame): Promise<boolean> {
  set(game.id, { busy: "update", failed: undefined });
  let worked = false;
  try {
    const waiting = (await registrationOf(game))?.waiting;
    if (waiting) {
      waiting.postMessage("SKIP_WAITING");
      worked = await Promise.race([reaches(waiting, "activated"), new Promise<boolean>((done) => setTimeout(done, TAKEOVER_MS, false))]);
    } else worked = true; // A page of the game took the new version meanwhile.
  } catch {
    // Said below.
  }
  set(game.id, { busy: undefined, ...(worked ? { updateReady: false } : { failed: "update" }) });
  return worked;
}

function clearLocalKeys(starts: readonly string[]): void {
  for (const storage of [localStorage, sessionStorage]) {
    for (const key of Object.keys(storage)) if (starts.some((start) => key.startsWith(start))) storage.removeItem(key);
  }
}

/** Takes the game's files off this device, with the copies it downloaded later. The saved work goes only when `savedWork` says so. */
export async function removeGame(game: PlacedGame, options: { savedWork: boolean }): Promise<boolean> {
  set(game.id, { busy: "remove", failed: undefined });
  try {
    await clearCopy(game);
  } catch {
    set(game.id, { busy: undefined, failed: "remove" });
    return false;
  }
  const { name, downloads = [], localKeys = [] } = game.storage;
  const deleted = await Promise.all([...downloads, ...(options.savedWork ? [name] : [])].map((store) => deleteStore(store)));
  if (options.savedWork) clearLocalKeys(localKeys);
  const worked = deleted.every(Boolean);
  set(game.id, { copy: "none", updateReady: false, busy: undefined, failed: worked ? undefined : "delete" });
  return worked;
}

/** Set, by this app or by the game, once a game that was part of this app has been dealt with on a device that had the old copy. */
const movedKey = (id: string) => `sr-moved:${id}`;

/** Did this device keep the app for offline use before? Asked before the worker starts, which writes the same note for a new visitor. */
export function hadOfflineCopy(): boolean {
  try {
    return localStorage.getItem(OFFLINE_READY_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * A device that kept this app for offline use kept the games built into it. When such a game gets an app of its own, it is added once without
 * asking, unless the player had hidden it. For a new visitor nothing is added.
 */
export async function carryOver(games: readonly PlacedGame[], hadCopy: boolean, hidden: readonly string[], add: (game: PlacedGame) => Promise<boolean> = addGame): Promise<void> {
  for (const game of games.filter(({ wasBuiltIn }) => wasBuiltIn)) {
    try {
      if (localStorage.getItem(movedKey(game.id)) !== null) continue;
      const settled = !hadCopy || hidden.includes(game.id) || states[game.id]?.copy === "added" || (await add(game));
      if (settled) localStorage.setItem(movedKey(game.id), "1");
    } catch {
      // Without storage there was no copy to carry over.
    }
  }
}

/** Finds out which games are here and keeps watch. `offline` is false where no worker can run (the dev server, an old browser). */
export async function startGames(games: readonly PlacedGame[], offline: boolean): Promise<void> {
  if (!offline) {
    for (const game of games) set(game.id, { copy: "unavailable" });
    return;
  }
  games.forEach(listen);
  const lookAtAll = () => Promise.all(games.map(look));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void lookAtAll();
  });
  setInterval(() => void lookAtAll(), CHECK_EVERY_MS);
  await lookAtAll();
}

/** For tests: forgets what is known, or sets it. */
export function setGameStates(next: Readonly<Record<string, GameState>> = {}): void {
  states = next;
  for (const listener of listeners) listener();
}
