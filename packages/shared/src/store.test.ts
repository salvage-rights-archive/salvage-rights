import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteStore, openStore, storedNamespaces } from "./store";

let counter = 0;
const ns = () => `test-${String(++counter)}`;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("openStore with IndexedDB", () => {
  it("sets and gets a value", async () => {
    const store = await openStore(ns());
    await store.set("a", { n: 1 });
    expect(await store.get("a")).toEqual({ n: 1 });
    expect(store.persistent).toBe(true);
  });

  it("returns undefined for a missing key", async () => {
    const store = await openStore(ns());
    expect(await store.get("nope")).toBeUndefined();
  });

  it("deletes a key", async () => {
    const store = await openStore(ns());
    await store.set("a", 1);
    await store.delete("a");
    expect(await store.get("a")).toBeUndefined();
  });

  it("lists keys", async () => {
    const store = await openStore(ns());
    await store.set("a", 1);
    await store.set("b", 2);
    expect((await store.keys()).sort()).toEqual(["a", "b"]);
  });

  it("keeps namespaces apart and persists across opens", async () => {
    const one = ns();
    const a = await openStore(one);
    const b = await openStore(ns());
    await a.set("x", 1);
    expect(await b.keys()).toEqual([]);
    const again = await openStore(one);
    expect(await again.get("x")).toBe(1);
  });

  it("rejects when a write fails after opening", async () => {
    const store = await openStore(ns());
    await expect(store.set("a", () => 1)).rejects.toBeDefined();
  });
});

interface FakeRequest {
  result?: unknown;
  onsuccess?: () => void;
  onblocked?: () => void;
}

/** Makes indexedDB.open return a request the test settles by hand. */
function fakeRequest(): FakeRequest {
  const request: FakeRequest = {};
  vi.spyOn(indexedDB, "open").mockReturnValue(request as unknown as IDBOpenDBRequest);
  return request;
}

describe("openStore fallback", () => {
  async function checkMemory() {
    const store = await openStore(ns());
    expect(store.persistent).toBe(false);
    await store.set("a", 1);
    expect(await store.get("a")).toBe(1);
    expect(await store.keys()).toEqual(["a"]);
    await store.delete("a");
    expect(await store.get("a")).toBeUndefined();
  }

  it("uses memory when indexedDB is missing", async () => {
    const saved = globalThis.indexedDB;
    // @ts-expect-error simulating an environment without IndexedDB
    delete globalThis.indexedDB;
    try {
      await checkMemory();
    } finally {
      globalThis.indexedDB = saved;
    }
  });

  it("uses memory when the open never settles, and closes a late connection", async () => {
    const request = fakeRequest();
    const store = await openStore(ns(), { timeoutMs: 20 });
    expect(store.persistent).toBe(false);
    const close = vi.fn();
    request.result = { close };
    request.onsuccess?.();
    expect(close).toHaveBeenCalledOnce();
  });

  it("keeps waiting after a blocked open and ends persistent", async () => {
    const request = fakeRequest();
    const pending = openStore(ns(), { timeoutMs: 1000 });
    request.onblocked?.();
    const db = { close: vi.fn(), onversionchange: null as unknown };
    request.result = db;
    request.onsuccess?.();
    const store = await pending;
    expect(store.persistent).toBe(true);
    expect(typeof db.onversionchange).toBe("function");
  });

  it("uses memory when indexedDB.open throws", async () => {
    vi.spyOn(indexedDB, "open").mockImplementation(() => {
      throw new Error("blocked");
    });
    await checkMemory();
  });
});

describe("storedNamespaces", () => {
  it("names our databases on this device and nobody else's", async () => {
    const mine = ns();
    await openStore(mine);
    await new Promise((done) => {
      indexedDB.open("someone-elses", 1).onsuccess = done;
    });
    const found = await storedNamespaces();
    expect(found).toContain(mine);
    // Other test files share this worker and its databases, so only the stranger is ruled out.
    expect(found.filter((name) => name.includes("someone"))).toEqual([]);
  });

  it("is empty when the browser cannot list its databases", async () => {
    vi.spyOn(indexedDB, "databases").mockRejectedValue(new Error("not here"));
    expect(await storedNamespaces()).toEqual([]);
  });
});

describe("deleteStore", () => {
  it("deletes one database, even while a page of ours has it open, and leaves the others", async () => {
    const [mine, other] = [ns(), ns()];
    await (await openStore(mine)).set("a", 1);
    await (await openStore(other)).set("a", 1);
    expect(await deleteStore(mine)).toBe(true);
    const left = await storedNamespaces();
    expect(left).not.toContain(mine);
    expect(left).toContain(other);
  });

  it("gives up when another connection does not close", async () => {
    const name = ns();
    const held = await new Promise<IDBDatabase>((done) => {
      const request = indexedDB.open(`salvage-rights:${name}`, 1);
      request.onsuccess = () => {
        done(request.result);
      };
    });
    expect(await deleteStore(name, { timeoutMs: 20 })).toBe(false);
    held.close();
  });
});
