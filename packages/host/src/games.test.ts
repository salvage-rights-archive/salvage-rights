import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openStore, storedNamespaces } from "@salvage-rights/shared";
import { addGame, carryOver, removeGame, setGameStates, startGames, updateGame, useGames } from "./games";
import { testGame } from "./test-games";

class Worker extends EventTarget {
  state = "installing";
  /** Whether it can fetch its files again. */
  refills = false;
  postMessage = vi.fn((message: string, ports: MessagePort[] = []) => {
    if (message === "SKIP_WAITING") this.go("activated");
    if (message === "KEEP_FILES") {
      if (this.refills) cacheNames.push("sr-app:mek:1");
      ports[0]?.postMessage(this.refills);
    }
  });
  go(state: string) {
    this.state = state;
    this.dispatchEvent(new Event("statechange"));
  }
}
interface Registration extends EventTarget {
  scope: string;
  installing: Worker | null;
  waiting: Worker | null;
  active: Worker | null;
}

const game = testGame("mek", { storage: { name: "mek", privateKeys: [], downloads: ["mek-books"], localKeys: ["mek-", "old-mek:"] } });
const ORIGIN = "http://localhost:3000";
let registrations: Map<string, Registration>;
let cacheNames: string[];
/** What happens to the worker of a game that is added. */
let install: (worker: Worker) => void;

const register = (id: string, patch: Partial<Registration> = {}) => {
  const scope = `${ORIGIN}/${id}`;
  const registration = Object.assign(new EventTarget(), {
    scope, installing: null, waiting: null, active: Object.assign(new Worker(), { state: "activated" }), update: () => Promise.resolve(),
    unregister: () => Promise.resolve(registrations.delete(scope)), ...patch,
  }) as Registration;
  registrations.set(scope, registration);
  return registration;
};
const stateOf = () => renderHook(() => useGames()).result.current(game);

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  registrations = new Map();
  cacheNames = ["sr-shell-1", "sr-app:mek-two:1"];
  install = (worker) => {
    cacheNames.push("sr-app:mek:1");
    worker.go("activated");
  };
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.stubGlobal("location", Object.assign(new URL(`${ORIGIN}/`), { reload: () => undefined }));
  vi.stubGlobal("caches", {
    keys: () => Promise.resolve([...cacheNames]),
    delete: (name: string) => {
      cacheNames = cacheNames.filter((other) => other !== name);
      return Promise.resolve(true);
    },
  });
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {
      // The browser answers with the closest registration, which may be the wrapper's.
      getRegistration: (scope: string) => Promise.resolve([...registrations.values()].filter((one) => scope.startsWith(one.scope)).sort((a, b) => b.scope.length - a.scope.length)[0]),
      register: (_url: string, { scope }: { scope: string }) => {
        const worker = new Worker();
        const registration = register(scope.slice(1), { installing: worker, active: null });
        setTimeout(() => {
          install(worker);
        });
        return Promise.resolve(registration);
      },
    },
  });
  setGameStates();
  register("");
});
afterEach(() => {
  setGameStates();
  localStorage.clear();
  sessionStorage.clear();
  Reflect.deleteProperty(navigator, "serviceWorker");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("which games are here", () => {
  it("counts a game as added only when it has a worker of its own", async () => {
    await startGames([game], true);
    expect(stateOf().copy).toBe("none");
    register("mek/");
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() => {
      expect(stateOf().copy).toBe("added");
    });
  });

  it("says when a new version waits, and that no game can be kept where there are no workers", async () => {
    register("mek/", { waiting: Object.assign(new Worker(), { state: "installed" }) });
    await startGames([game], true);
    expect(stateOf()).toMatchObject({ copy: "added", updateReady: true });
    await startGames([game], false);
    expect(stateOf().copy).toBe("unavailable");
  });
});

describe("adding and updating", () => {
  it("adds a game", async () => {
    expect(await addGame(game)).toBe(true);
    expect(stateOf()).toMatchObject({ copy: "added" });
  });

  it.each([
    ["the download fails", (worker: Worker) => { cacheNames.push("sr-app:mek:1"); worker.go("redundant"); }],
    ["the worker kept no files", (worker: Worker) => { worker.go("activated"); }],
  ])("leaves nothing behind when %s", async (_why, fail) => {
    install = fail;
    expect(await addGame(game)).toBe(false);
    expect(stateOf()).toMatchObject({ copy: "none", failed: "add" });
    expect(cacheNames).toEqual(["sr-shell-1", "sr-app:mek-two:1"]);
    expect([...registrations.keys()]).toEqual([`${ORIGIN}/`]);
  });

  it("has a worker that lost its files fetch them again", async () => {
    install = (worker) => {
      worker.refills = true;
      worker.go("activated");
    };
    expect(await addGame(game)).toBe(true);
    expect(cacheNames).toContain("sr-app:mek:1");
  });

  it("starts a version that was still waiting when the browser closed, for no older one runs", async () => {
    const waiting = Object.assign(new Worker(), { state: "installed" });
    register("mek/", { waiting, active: null });
    await startGames([game], true);
    expect(waiting.postMessage).toHaveBeenCalledWith("SKIP_WAITING");
    expect(stateOf().copy).toBe("added");
  });

  it("knows how far the download is, until it is over", async () => {
    await startGames([game], true);
    const worker = new BroadcastChannel("sr-app:mek:progress");
    worker.postMessage({ done: 3, total: 4 });
    await vi.waitFor(() => {
      expect(stateOf().progress).toEqual({ done: 3, total: 4 });
    });
    worker.postMessage(null);
    await vi.waitFor(() => {
      expect(stateOf().progress).toBeUndefined();
    });
    worker.close();
  });

  it("lets the waiting version take over", async () => {
    const waiting = Object.assign(new Worker(), { state: "installed" });
    register("mek/", { waiting });
    await startGames([game], true);
    expect(await updateGame(game)).toBe(true);
    expect(waiting.postMessage).toHaveBeenCalledWith("SKIP_WAITING");
    expect(stateOf()).toMatchObject({ copy: "added", updateReady: false });
  });
});

describe("removing", () => {
  beforeEach(async () => {
    await addGame(game);
    for (const name of ["mek", "mek-books", "mek-two", "host"]) await (await openStore(name)).set("a", 1);
    for (const key of ["mek-table", "old-mek:1", "other", "sr-moved:mek"]) localStorage.setItem(key, "1");
    sessionStorage.setItem("mek-draft", "1");
  });

  it("takes the files and the downloads, and keeps the saved work", async () => {
    expect(await removeGame(game, { savedWork: false })).toBe(true);
    expect(stateOf().copy).toBe("none");
    expect(cacheNames).toEqual(["sr-shell-1", "sr-app:mek-two:1"]);
    expect(await storedNamespaces()).toEqual(["host", "mek", "mek-two"]);
    expect(localStorage.getItem("mek-table")).toBe("1");
  });

  it("takes the saved work too when asked, and nothing of another app", async () => {
    expect(await removeGame(game, { savedWork: true })).toBe(true);
    expect(await storedNamespaces()).toEqual(["host", "mek-two"]);
    expect(Object.keys(localStorage).sort()).toEqual(["other", "sr-moved:mek"]);
    expect(sessionStorage.length).toBe(0);
  });
});

describe("a game that was part of this app before", () => {
  const moved = testGame("mek", { wasBuiltIn: true });
  const run = async (hadCopy: boolean, hidden: string[] = [], worked = true) => {
    const add = vi.fn(() => Promise.resolve(worked));
    await carryOver([moved, testGame("new")], hadCopy, hidden, add);
    return add.mock.calls.length;
  };

  it("is added once on a device that kept the app", async () => {
    expect([await run(true), await run(true)]).toEqual([1, 0]);
  });

  it("is tried again next time when the download failed", async () => {
    expect([await run(true, [], false), await run(true)]).toEqual([1, 1]);
  });

  it("is not added for a new visitor, then or later, nor for a player who had hidden it", async () => {
    expect([await run(false), await run(true)]).toEqual([0, 0]);
    localStorage.clear();
    expect(await run(true, ["mek"])).toBe(0);
  });
});
