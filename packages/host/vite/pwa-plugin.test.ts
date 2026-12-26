import { describe, expect, it, vi } from "vitest";
import { CACHE_PREFIX, cacheVersion, gameCachePrefix, manifestJson, precacheFiles, serviceWorkerSource } from "./pwa-plugin";

describe("precacheFiles", () => {
  it("keeps the app's files, in order with forward slashes, and leaves out the worker, maps and the 404 page", () => {
    const files = precacheFiles([
      "sw.js",
      "404.html",
      "index.html",
      "assets\\app-1.js",
      "assets/app-1.js.map",
      "assets/font.woff2",
      "icon-512.png",
    ]);
    expect(files).toEqual(["assets/app-1.js", "assets/font.woff2", "icon-512.png", "index.html"]);
  });

  it("leaves out the games in folders of their own, and only those", () => {
    expect(precacheFiles(["index.html", "mek/index.html", "mek/assets/a.js", "mek.png", "mek-two/index.html"], ["mek"])).toEqual(["index.html", "mek-two/index.html", "mek.png"]);
  });
});

describe("cacheVersion", () => {
  const first = { file: "index.html", content: "a" };
  const second = { file: "assets/x.js", content: "b" };
  it("is the same for the same files in any order, and changes when a file's bytes or name change", () => {
    const same = cacheVersion([first, second]);
    expect(cacheVersion([second, first])).toBe(same);
    expect(same).toMatch(/^[0-9a-f]{12}$/);
    expect(cacheVersion([first, { file: "assets/x.js", content: "c" }])).not.toBe(same);
    expect(cacheVersion([first, { file: "assets/y.js", content: "b" }])).not.toBe(same);
  });
});

describe("serviceWorkerSource", () => {
  it("is valid script that names the versioned cache and lists every url under the base", () => {
    const source = serviceWorkerSource("abc123", "/salvage-rights/", [
      "/salvage-rights/index.html",
      "/salvage-rights/assets/x.js",
    ]);
    expect(() => new Function(source)).not.toThrow();
    expect(source).toContain('"sr-shell-abc123"');
    expect(source).toContain('"/salvage-rights/assets/x.js"');
    // Another origin is never answered by the worker.
    expect(source).toContain("url.origin !== self.location.origin");
  });
});

describe("two apps on one site", () => {
  it("no app's cache prefix covers another's", () => {
    const prefixes = [CACHE_PREFIX, gameCachePrefix("mek"), gameCachePrefix("mek-two")];
    for (const a of prefixes) for (const b of prefixes) expect(`${b}abc123`.startsWith(a)).toBe(a === b);
  });

  it("the wrapper's worker leaves a game's addresses alone, and answers its own", () => {
    type FetchEvent = { request: { method: string; url: string; mode: string }; respondWith: (answer: Promise<Response>) => void };
    const listeners = new Map<string, (event: FetchEvent) => void>();
    const worker = {
      addEventListener: (type: string, listener: (event: FetchEvent) => void) => listeners.set(type, listener),
      location: { origin: "https://example.test" },
    };
    const caches = { open: () => Promise.resolve({ match: () => Promise.resolve(new Response("shell")) }) };
    const build = new Function("self", "caches", "fetch", "Response", serviceWorkerSource("abc123", "/salvage-rights/", [], { games: ["mek"] }));
    build(worker, caches, () => Promise.reject(new Error("no network")), Response);
    const answers = (path: string) => {
      let answered = false;
      listeners.get("fetch")?.({
        request: { method: "GET", url: `https://example.test${path}`, mode: "navigate" },
        respondWith: () => {
          answered = true;
        },
      });
      return answered;
    };
    for (const path of ["/salvage-rights/mek", "/salvage-rights/mek/", "/salvage-rights/mek/a/deep/link?x=1"]) expect(answers(path), path).toBe(false);
    for (const path of ["/salvage-rights/", "/salvage-rights/battletech/home", "/salvage-rights/mek-two/"]) expect(answers(path), path).toBe(true);
  });
});

describe("the worker's copy of the front page", () => {
  it("is a plain answer, also from a host that redirects index.html", async () => {
    const redirected = Object.defineProperty(new Response("shell"), "redirected", { value: true });
    const put = vi.fn<(url: string, answer: Response) => Promise<void>>(() => Promise.resolve());
    let work: Promise<unknown> = Promise.resolve();
    const worker = {
      addEventListener: (type: string, listener: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => {
        if (type === "install") listener({ waitUntil: (promise) => (work = promise) });
      },
    };
    const cache = { addAll: () => Promise.resolve(), match: () => Promise.resolve(redirected), put };
    new Function("self", "caches", serviceWorkerSource("new", "/", []))(worker, { open: () => Promise.resolve(cache) });
    await work;
    const [url, answer] = put.mock.calls[0] ?? [];
    expect(url).toBe("/index.html");
    expect([answer?.redirected, await answer?.text()]).toEqual([false, "shell"]);
  });
});

describe("the worker's clean-up", () => {
  /** What is left of these caches once a worker written with these options has taken over. */
  async function left(options: { prefix?: string }, names: string[]) {
    const kept = new Set(names);
    let work: Promise<unknown> = Promise.resolve();
    const worker = {
      addEventListener: (type: string, listener: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => {
        if (type === "activate") listener({ waitUntil: (promise) => (work = promise) });
      },
      clients: { claim: () => undefined },
    };
    const caches = { keys: () => Promise.resolve([...kept]), delete: (name: string) => Promise.resolve(kept.delete(name)) };
    new Function("self", "caches", serviceWorkerSource("new", "/", [], options))(worker, caches);
    await work;
    return [...kept];
  }
  const names = ["sr-shell-new", "sr-shell-old", "sr-ocr-1", "sr-app:mek:new", "sr-app:mek:old", "someone-elses"];

  it("clears the wrapper's old copies and nothing of a game's", async () => {
    expect(await left({}, names)).toEqual(["sr-shell-new", "sr-app:mek:new", "sr-app:mek:old", "someone-elses"]);
  });

  it("clears only its own when a game uses it", async () => {
    expect(await left({ prefix: gameCachePrefix("mek") }, names)).toEqual(["sr-shell-new", "sr-shell-old", "sr-ocr-1", "sr-app:mek:new", "someone-elses"]);
  });
});

describe("the worker's fetch handler", () => {
  it("answers a load the network fails with a network error, never a rejection", async () => {
    // A page that navigates away cancels its own loads; Firefox reports the rejected handler as the worker's error, so the promise
    // handed to respondWith must resolve to a network error instead.
    type FetchEvent = { request: { method: string; url: string; mode: string }; respondWith: (answer: Promise<Response>) => void };
    const listeners = new Map<string, (event: FetchEvent) => void>();
    const worker = {
      addEventListener: (type: string, listener: (event: FetchEvent) => void) => listeners.set(type, listener),
      location: { origin: "https://example.test" },
      clients: { claim: () => Promise.resolve() },
      skipWaiting: () => Promise.resolve(),
    };
    const caches = { open: () => Promise.resolve({ match: () => Promise.resolve(undefined) }) };
    const failedNetwork = () => Promise.reject(new TypeError("NetworkError when attempting to fetch resource."));
    // The names the worker global gives a service worker are passed in, so the test stands in for them.
    const build = new Function("self", "caches", "fetch", "Response", serviceWorkerSource("abc123", "/salvage-rights/", []));
    build(worker, caches, failedNetwork, Response);
    let answer: Promise<Response> | undefined;
    listeners.get("fetch")?.({
      request: { method: "GET", url: "https://example.test/salvage-rights/assets/x.png", mode: "no-cors" },
      respondWith: (promise) => {
        answer = promise;
      },
    });
    expect(answer).toBeDefined();
    expect((await answer)?.type).toBe("error");
  });
});

describe("manifestJson", () => {
  it("puts the start page, scope and icons under the base path and has a maskable icon", () => {
    const manifest = JSON.parse(
      manifestJson({
        name: "Salvage Rights",
        shortName: "Salvage Rights",
        base: "/salvage-rights/",
        themeColor: "#171a19",
        backgroundColor: "#1c1f1e",
      }),
    ) as { start_url: string; scope: string; display: string; icons: { src: string; purpose: string }[] };
    expect(manifest.start_url).toBe("/salvage-rights/");
    expect(manifest.scope).toBe("/salvage-rights/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.every((icon) => icon.src.startsWith("/salvage-rights/"))).toBe(true);
    expect(manifest.icons.map((icon) => icon.purpose)).toContain("maskable");
  });
});
