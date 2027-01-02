import { describe, expect, it, vi } from "vitest";
import { CACHE_PREFIX, cacheVersion, gameCachePrefix, manifestJson, precacheFiles, serviceWorkerSource, fileHash, type KeptFile } from "./pwa-plugin";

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
      ["/salvage-rights/index.html", "aa"],
      ["/salvage-rights/assets/x.js", "bb"],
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

describe("the worker's download", () => {
  /** Runs the install of a worker with two files against `fetch`. */
  async function install(fetch: (request: Request) => Promise<Response>) {
    vi.useFakeTimers();
    const kept = new Map<string, Response>();
    let work: Promise<unknown> = Promise.resolve();
    const worker = {
      addEventListener: (type: string, listener: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => {
        if (type === "install") listener({ waitUntil: (promise) => (work = promise) });
      },
    };
    const cache = {
      put: (url: string, answer: Response) => {
        kept.set(url, answer);
        return Promise.resolve();
      },
      match: (url: string) => Promise.resolve(kept.get(url)),
    };
    const caches = {
      keys: () => Promise.resolve([]),
      open: () => Promise.resolve(cache),
      delete: () => {
        kept.clear();
        return Promise.resolve(true);
      },
    };
    const Asked = function (this: { url: string; signal: AbortSignal }, url: string, { signal }: { signal: AbortSignal }) {
      this.url = url;
      this.signal = signal;
    };
    new Function("self", "caches", "fetch", "Request", serviceWorkerSource("new", "/", [["/a.js", "aa"], ["/index.html", "bb"]]))(worker, caches, fetch, Asked);
    const outcome = work.then(
      () => "installed",
      () => "failed",
    );
    await vi.runAllTimersAsync();
    vi.useRealTimers();
    return { outcome: await outcome, kept };
  }

  it("tries a file again when the connection drops", async () => {
    let drops = 2;
    const { outcome, kept } = await install(({ url }) => (url === "/a.js" && drops-- > 0 ? Promise.reject(new Error("dropped")) : Promise.resolve(new Response(url))));
    expect(outcome).toBe("installed");
    expect([...kept.keys()].sort()).toEqual(["/a.js", "/index.html"]);
  });

  it("asks again for a file whose answer never comes", async () => {
    let asked = 0;
    const { outcome, kept } = await install((request) => {
      if (request.url !== "/a.js" || asked++ > 0) return Promise.resolve(new Response(request.url));
      return new Promise((_done, fail) => {
        request.signal.addEventListener("abort", () => {
          fail(new Error("gave up"));
        });
      });
    });
    expect(outcome).toBe("installed");
    expect(asked).toBe(2);
    expect([...kept.keys()].sort()).toEqual(["/a.js", "/index.html"]);
  });

  it("keeps nothing when a file is not there", async () => {
    const { outcome, kept } = await install(({ url }) => Promise.resolve(new Response("", { status: url === "/a.js" ? 404 : 200 })));
    expect(outcome).toBe("failed");
    expect(kept.size).toBe(0);
  });

  it("keeps the front page as a plain answer, also from a host that redirects index.html", async () => {
    const { kept } = await install(({ url }) => Promise.resolve(Object.defineProperty(new Response(url), "redirected", { value: url === "/index.html" })));
    expect(kept.get("/index.html")?.redirected).toBe(false);
    expect(await kept.get("/index.html")?.text()).toBe("/index.html");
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

describe("an update", () => {
  /** Installs a worker for `files` on a device whose caches hold `before`, by cache name; says what it downloaded and what each cache holds after. */
  async function install(before: Record<string, Record<string, string>>, files: Record<string, string>, fetch = (url: string) => Promise.resolve(new Response(files[url]))) {
    const held = new Map(Object.entries(before).map(([name, copies]) => [name, new Map(Object.entries(copies).map(([url, text]) => [url, new Response(text)]))]));
    const caches = {
      keys: () => Promise.resolve([...held.keys()]),
      delete: (name: string) => Promise.resolve(held.delete(name)),
      open: (name: string) => {
        const copies = held.get(name) ?? new Map<string, Response>();
        held.set(name, copies);
        return Promise.resolve({
          match: (url: string) => Promise.resolve(copies.get(url)?.clone()),
          put: (url: string, answer: Response) => Promise.resolve(void copies.set(url, answer)),
        });
      },
    };
    let work: Promise<unknown> = Promise.resolve();
    const worker = {
      addEventListener: (type: string, listener: (event: { waitUntil: (promise: Promise<unknown>) => void }) => void) => {
        if (type === "install") listener({ waitUntil: (promise) => (work = promise) });
      },
    };
    const downloaded: string[] = [];
    const Asked = function (this: { url: string }, url: string) {
      this.url = url;
    };
    const list = Object.entries(files).map(([url, text]): KeptFile => [url, fileHash(text)]);
    new Function("self", "caches", "fetch", "Request", serviceWorkerSource("new", "/", list))(worker, caches, ({ url }: { url: string }) => (downloaded.push(url), fetch(url)), Asked);
    const outcome = await work.then(
      () => "installed",
      () => "failed",
    );
    const after = async (name: string) => Object.fromEntries(await Promise.all([...(held.get(name) ?? [])].map(async ([url, answer]) => [url, await answer.clone().text()] as const)));
    return { outcome, downloaded: downloaded.sort(), after };
  }
  const OLD = `${CACHE_PREFIX}old`;
  const NEW = `${CACHE_PREFIX}new`;

  it("downloads only the files that changed and takes the others from the version on the device", async () => {
    const files = { "/index.html": "page 2", "/a.js": "same", "/new.js": "n" };
    const { outcome, downloaded, after } = await install({ [OLD]: { "/index.html": "page 1", "/a.js": "same", "/gone.js": "g" } }, files);
    expect(outcome).toBe("installed");
    expect(downloaded).toEqual(["/index.html", "/new.js"]);
    expect(await after(NEW)).toEqual(files);
    expect(Object.keys(await after(OLD))).toContain("/gone.js"); // the running version keeps all of its files until the new one takes over
  });

  it("goes by a file's bytes, not its name, so a damaged copy is downloaded again", async () => {
    const { downloaded, after } = await install({ [OLD]: { "/a.js": "sam" } }, { "/index.html": "p", "/a.js": "same" });
    expect(downloaded).toEqual(["/a.js", "/index.html"]);
    expect((await after(NEW))["/a.js"]).toBe("same");
  });

  it("takes nothing from another app's cache", async () => {
    const { downloaded } = await install({ "sr-app:other:shell-1": { "/index.html": "p" } }, { "/index.html": "p" });
    expect(downloaded).toEqual(["/index.html"]);
  });

  it("leaves the version on the device as it was when a changed file cannot be had", async () => {
    const { outcome, after } = await install({ [OLD]: { "/index.html": "page 1", "/a.js": "same" } }, { "/index.html": "page 2", "/a.js": "same" }, () => Promise.resolve(new Response("", { status: 404 })));
    expect(outcome).toBe("failed");
    expect(await after(OLD)).toEqual({ "/index.html": "page 1", "/a.js": "same" });
    expect(await after(NEW)).toEqual({});
  });
});
