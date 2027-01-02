import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import type { Plugin } from "vite";

/** The files of the service worker and of the manifest, both at the root of the build. */
export const SERVICE_WORKER_FILE = "sw.js";
export const MANIFEST_FILE = "manifest.webmanifest";
/** Every cache this app makes starts with this, so "reset" can clear ours and nobody else's. */
export const CACHE_PREFIX = "sr-shell-";
/** What the wrapper kept while BattleTech was part of it: the card reader's files, several megabytes. BattleTech keeps its own now, so the wrapper clears these. */
const OLD_CACHE_PREFIX = "sr-ocr-";
/**
 * The cache prefix of a game that is an app of its own on this site. It does not start with the wrapper's prefix, because a wrapper that updates
 * deletes everything that does. The colons keep "mek" from matching "mek-two": an id has none.
 */
export const gameCachePrefix = (id: string): string => `sr-app:${id}:`;

/** Files that are never precached: the worker itself, source maps, and the Pages fallback (the worker replaces it). */
const NOT_PRECACHED = [SERVICE_WORKER_FILE, "404.html", ".nojekyll"];

export interface PwaOptions {
  /** Name shown under the icon. */
  name: string;
  shortName: string;
  base: string;
  themeColor: string;
  backgroundColor: string;
}

/**
 * Build files to precache: everything except the worker, maps, the 404 page and the games placed in folders of their own (`games`), which each keep
 * their own files. Sorted, with `/` separators.
 */
export function precacheFiles(files: string[], games: readonly string[] = []): string[] {
  return files
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => !file.endsWith(".map") && !NOT_PRECACHED.includes(file))
    .filter((file) => !games.some((id) => file.startsWith(`${id}/`)))
    .sort();
}

/** The cache's version: the same files with the same bytes always give the same one; any change gives a new one. */
export function cacheVersion(entries: { file: string; content: Uint8Array | string }[]): string {
  const hash = createHash("sha256");
  for (const { file, content } of [...entries].sort((a, b) => a.file.localeCompare(b.file))) {
    hash.update(`${file}\0`).update(content).update("\0");
  }
  return hash.digest("hex").slice(0, 12);
}

export function manifestJson(options: PwaOptions): string {
  const icon = (file: string, size: number, purpose: "any" | "maskable") => ({
    src: `${options.base}${file}`,
    sizes: `${String(size)}x${String(size)}`,
    type: "image/png",
    purpose,
  });
  return `${JSON.stringify(
    {
      name: options.name,
      short_name: options.shortName,
      description: "Battlefield recovery and salvage for mecha tabletop games. Works offline once installed.",
      id: options.base,
      start_url: options.base,
      scope: options.base,
      display: "standalone",
      theme_color: options.themeColor,
      background_color: options.backgroundColor,
      icons: [
        icon("icon-192.png", 192, "any"),
        icon("icon-512.png", 512, "any"),
        icon("icon-maskable-512.png", 512, "maskable"),
      ],
    },
    null,
    2,
  )}\n`;
}

/** What tells one content of a file from another: enough of its SHA-256 to compare a player's copy with. The worker works out the same. */
export const fileHash = (content: Uint8Array | string): string => createHash("sha256").update(content).digest("hex").slice(0, 20);

/** A file the worker keeps: its address and its fileHash. */
export type KeptFile = readonly [url: string, hash: string];

/**
 * The service worker, written out by hand (no library). The page URLs are absolute paths under the base. Behaviour:
 * install fills a cache named for the version, with the older version's copy of each file that has not changed and a fresh
 * download of the others; the new worker then waits until the page asks
 * it to take over; activation deletes the older caches; same-origin GETs come from the cache; a page navigation is
 * answered with the app shell (the SPA decides what to show), so deep links work offline. Everything else is left
 * to the network untouched. So is every address of a game with a folder of its own (`games`, by id): the game's
 * own worker answers it once the game is on the device. A game that uses this worker passes its own `prefix`.
 */
export function serviceWorkerSource(version: string, base: string, files: readonly KeptFile[], options: { games?: readonly string[]; prefix?: string } = {}): string {
  const prefix = options.prefix ?? CACHE_PREFIX;
  const cacheName = `${prefix}${version}`;
  return `// Salvage Rights service worker, written by the build (vite/pwa-plugin.ts). Do not edit.
const VERSION = ${JSON.stringify(version)};
const CACHE = ${JSON.stringify(cacheName)};
const PREFIXES = ${JSON.stringify(options.prefix === undefined ? [CACHE_PREFIX, OLD_CACHE_PREFIX] : [prefix])};
const BASE = ${JSON.stringify(base)};
const SHELL = BASE + "index.html";
const FILES = ${JSON.stringify(files)};
const PROGRESS = ${JSON.stringify(`${prefix}progress`)};
/* How long a download may send nothing, and how many run at once. */
const STALL_MS = 30000;
const LANES = 24;
const GAMES = ${JSON.stringify((options.games ?? []).map((id) => `${base}${id}`))};

// A page that navigates away cancels its own loads, and the browser then rejects the fetch this handler answers. Firefox reports the
// rejection as the worker's own error ("A ServiceWorker intercepted the request and encountered an unexpected error", its run of the
// Fourth Edition spec). A network error says what the rejection said, without turning a cancelled image into a worker failure.
function networkError() {
  return Response.error();
}

// The caches of the version that is on this device now, from which an update takes every file that has not changed.
async function olderCaches() {
  const names = (await caches.keys()).filter((name) => name.startsWith(PREFIXES[0]));
  return Promise.all(names.map((name) => caches.open(name)));
}

// The same file as in this version, going by its bytes and not by its name: "hash" is what the build wrote down for it.
async function keptCopy(older, url, hash) {
  for (const cache of older) {
    const copy = await cache.match(url);
    if (!copy) continue;
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await copy.clone().arrayBuffer()));
    const hex = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (hex.startsWith(hash)) return copy;
  }
  return undefined;
}

// Downloads one file into the cache, and gives up on a connection that has sent nothing for a while: without that, one lost answer holds up the
// whole app until the browser stops the worker, minutes later. Every piece that arrives starts the wait again, so a slow connection is no problem.
// "reload" skips the browser's own HTTP cache, so a half-finished deploy cannot fill the cache with old files.
async function download(cache, url) {
  const stop = new AbortController();
  let timer;
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(() => stop.abort(), STALL_MS);
  };
  wait();
  try {
    const response = await fetch(new Request(url, { cache: "reload", signal: stop.signal }));
    if (!response.ok) throw new Error(url + " answered " + response.status);
    const body = response.body?.pipeThrough(
      new TransformStream({
        transform(piece, out) {
          wait();
          out.enqueue(piece);
        },
      }),
    );
    await cache.put(url, new Response(body, { status: response.status, headers: response.headers }));
  } finally {
    clearTimeout(timer);
  }
}

// Tells the open pages how far the download is, once for each percent, and null when it is over.
function tell(progress) {
  const channel = new BroadcastChannel(PROGRESS);
  channel.postMessage(progress);
  channel.close();
}

// A phone's connection drops a request now and then, so each file gets three tries.
async function keepFile(cache, older, [url, hash]) {
  // A copy that cannot be read is no reason to fail: the file is downloaded instead.
  const copy = await keptCopy(older, url, hash).catch(() => undefined);
  if (copy) return cache.put(url, copy);
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await download(cache, url);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((done) => setTimeout(done, attempt * 500));
    }
  }
}

async function keepFiles() {
  const cache = await caches.open(CACHE);
  try {
    const older = await olderCaches();
    const todo = [...FILES];
    let done = 0;
    const percent = () => Math.floor((done / FILES.length) * 100);
    // A few at a time, so that each of them keeps moving on a slow connection.
    const lane = async () => {
      for (let file = todo.shift(); file !== undefined; file = todo.shift()) {
        await keepFile(cache, older, file);
        const before = percent();
        done += 1;
        if (percent() !== before) tell({ done, total: FILES.length });
      }
    };
    await Promise.all(Array.from({ length: LANES }, lane)).finally(() => {
      todo.length = 0;
      tell(null);
    });
  } catch (error) {
    // All of it or none: half a copy would only take up room.
    await caches.delete(CACHE);
    throw error;
  }
  // Some hosts redirect index.html to its folder, and a browser refuses a redirected answer when it opens a page. A copy has no such mark.
  const shell = await cache.match(SHELL);
  if (shell?.redirected) await cache.put(SHELL, new Response(await shell.blob(), { headers: shell.headers }));
}

self.addEventListener("install", (event) => {
  // If any file fails, the install fails and the old worker stays in charge.
  event.waitUntil(keepFiles());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => PREFIXES.some((prefix) => name.startsWith(prefix)) && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") void self.skipWaiting();
  if (event.data === "GET_VERSION" && event.ports[0]) event.ports[0].postMessage(VERSION);
  // An app that is removed and added again while one of its pages is open gets this same worker back, without its files.
  if (event.data === "KEEP_FILES" && event.ports[0]) {
    const answer = (kept) => event.ports[0].postMessage(kept);
    event.waitUntil(keepFiles().then(() => answer(true), () => answer(false)));
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (GAMES.some((game) => url.pathname === game || url.pathname.startsWith(game + "/"))) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then(async (cache) => {
        const exact = await cache.match(url.pathname === BASE ? SHELL : url.pathname);
        if (exact) return exact;
        if (request.mode === "navigate") return (await cache.match(SHELL)) || fetch(request);
        return fetch(request);
      })
      .catch(networkError),
  );
});
`;
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

/** Writes the worker of the finished build in `dir`, served at `base`. */
export function writeServiceWorker(dir: string, base: string, options: { games?: readonly string[]; prefix?: string } = {}): void {
  const files = precacheFiles(
    listFiles(dir).map((file) => relative(dir, file)),
    options.games,
  );
  const entries = files.map((file) => ({ file, content: readFileSync(join(dir, file)) }));
  const kept = entries.map(({ file, content }): KeptFile => [`${base}${file}`, fileHash(content)]);
  writeFileSync(join(dir, SERVICE_WORKER_FILE), serviceWorkerSource(cacheVersion(entries), base, kept, options));
}

/**
 * Writes the manifest and the service worker. The manifest is a normal build asset; the
 * worker is written last, after every other file (including the public ones) is in the build folder, so its list and
 * version cover the whole build. In the dev server only the manifest is served; no worker runs there.
 */
export function pwaPlugin(options: PwaOptions, games: readonly string[] = []): Plugin {
  let outDir = "";
  return {
    name: "salvage-rights-pwa",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(`${options.base}${MANIFEST_FILE}`, (_request, response) => {
        response.setHeader("content-type", "application/manifest+json");
        response.end(manifestJson(options));
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: MANIFEST_FILE, source: manifestJson(options) });
    },
    closeBundle: {
      order: "post",
      handler() {
        if (outDir === "") return;
        writeServiceWorker(outDir, options.base, { games });
      },
    },
  };
}
