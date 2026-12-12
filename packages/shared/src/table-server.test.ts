import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CUSTOM_SERVER_KEY,
  applyServerParam,
  checkOrigin,
  clearCustomServer,
  hostOf,
  probeTableServer,
  readCustomServer,
  setCustomServer,
  tableJoinAddress,
  validOrigin,
} from "./table-server";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the address a player may name for a table server", () => {
  it("is an https address, kept as its origin", () => {
    expect(validOrigin("https://tables.example.org")).toBe("https://tables.example.org");
    expect(validOrigin("  https://tables.example.org/  ")).toBe("https://tables.example.org");
    expect(validOrigin("https://tables.example.org:8443")).toBe("https://tables.example.org:8443");
  });

  it("allows plain http only on this computer", () => {
    expect(validOrigin("http://localhost:8787")).toBe("http://localhost:8787");
    expect(validOrigin("http://127.0.0.1:8787")).toBe("http://127.0.0.1:8787");
    expect(checkOrigin("http://tables.example.org")).toEqual({ ok: false, reason: expect.stringContaining("https://") });
  });

  it("refuses a user name or a password in the address", () => {
    const checked = checkOrigin("https://me:secret@tables.example.org");
    expect(checked.ok).toBe(false);
    expect(!checked.ok && checked.reason).toContain("user name or a password");
    expect(validOrigin("https://me@tables.example.org")).toBeNull();
  });

  it("refuses a path, a query and a fragment, and says so", () => {
    for (const bad of ["https://tables.example.org/api", "https://tables.example.org/?a=1", "https://tables.example.org/#x"]) {
      const checked = checkOrigin(bad);
      expect(checked.ok, bad).toBe(false);
      expect(!checked.ok && checked.reason, bad).toContain("nothing after the host name");
    }
  });

  it("refuses junk and other kinds of address, each with a reason a person can act on", () => {
    for (const bad of ["", "   ", "tables.example.org", "ftp://tables.example.org", "javascript:alert(1)", "wss://tables.example.org", null, 5]) {
      const checked = checkOrigin(bad);
      expect(checked.ok, String(bad)).toBe(false);
      expect(!checked.ok && checked.reason.length, String(bad)).toBeGreaterThan(10);
      expect(validOrigin(bad), String(bad)).toBeNull();
    }
  });

  it("is read as a host a person can say", () => {
    expect(hostOf("https://tables.example.org")).toBe("tables.example.org");
    expect(hostOf("http://localhost:8787")).toBe("localhost:8787");
  });
});

describe("the server this device keeps", () => {
  it("is saved under one key, read back, and reset to our free server", () => {
    expect(readCustomServer()).toBeNull();
    expect(setCustomServer("https://tables.example.org")).toBe(true);
    expect(localStorage.getItem(CUSTOM_SERVER_KEY)).toBe("https://tables.example.org");
    expect(readCustomServer()).toBe("https://tables.example.org");
    clearCustomServer();
    expect(readCustomServer()).toBeNull();
    expect(localStorage.getItem(CUSTOM_SERVER_KEY)).toBeNull();
  });

  it("ignores a stored value that is not an address the app may use", () => {
    localStorage.setItem(CUSTOM_SERVER_KEY, "http://tables.example.org");
    expect(readCustomServer()).toBeNull();
  });

  it("says when the browser would not keep it", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => undefined,
    });
    expect(setCustomServer("https://tables.example.org")).toBe(false);
    expect(readCustomServer()).toBeNull();
  });
});

describe("a link that names the server", () => {
  it("keeps the server it names, for every game", () => {
    expect(applyServerParam("?code=ABCDE&server=https%3A%2F%2Flink-one.example.org")).toEqual({ kind: "set", origin: "https://link-one.example.org" });
    expect(readCustomServer()).toBe("https://link-one.example.org");
  });

  it("takes the player's server away for ?server=none", () => {
    setCustomServer("https://tables.example.org");
    expect(applyServerParam("?server=none")).toEqual({ kind: "cleared" });
    expect(readCustomServer()).toBeNull();
  });

  it("ignores an address the app may not use, and a link with no server", () => {
    setCustomServer("https://tables.example.org");
    expect(applyServerParam("?server=http%3A%2F%2Fevil.example.org")).toEqual({ kind: "none" });
    expect(applyServerParam("?code=ABCDE")).toEqual({ kind: "none" });
    expect(readCustomServer()).toBe("https://tables.example.org");
  });

  it("is read once for an address, so a server saved in the box afterwards is not undone", () => {
    expect(applyServerParam("?server=none&x=once")).toEqual({ kind: "cleared" });
    setCustomServer("https://after.example.org");
    // The same address read again changes nothing.
    expect(applyServerParam("?server=none&x=once")).toEqual({ kind: "cleared" });
    expect(readCustomServer()).toBe("https://after.example.org");
  });
});

describe("the join link", () => {
  const page = "https://salvage-rights-archive.github.io/salvage-rights/battletech/classic/shared-table";

  it("carries the room code and the player's own server", () => {
    const link = tableJoinAddress(page, "ABCDE", "https://tables.example.org");
    const query = new URL(link).searchParams;
    expect(link.startsWith(`${page}?`)).toBe(true);
    expect(query.get("code")).toBe("ABCDE");
    expect(query.get("server")).toBe("https://tables.example.org");
  });

  it("says none when the table is on our free server, so a friend with a server of their own is brought back to it", () => {
    expect(new URL(tableJoinAddress(page, "ABCDE", null)).searchParams.get("server")).toBe("none");
  });

  it("is read by the friend's page: the code, and the server kept on their device", () => {
    const link = tableJoinAddress(page, "K7M2P", "https://friend-group.example.org");
    const search = new URL(link).search;
    expect(new URLSearchParams(search).get("code")).toBe("K7M2P");
    expect(applyServerParam(search)).toEqual({ kind: "set", origin: "https://friend-group.example.org" });
    expect(readCustomServer()).toBe("https://friend-group.example.org");
  });
});

describe("testing a server", () => {
  it("is reachable when it answers as a table server", async () => {
    const fetcher = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ ok: true, tables: true }), { status: 200 })));
    vi.stubGlobal("fetch", fetcher);
    await expect(probeTableServer("https://tables.example.org")).resolves.toBe(true);
    expect(fetcher).toHaveBeenCalledWith("https://tables.example.org/api/table/health", expect.objectContaining({ cache: "no-store" }));
  });

  it("is not reachable when the answer is not a table server's, an error, or nothing", async () => {
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 })));
    await expect(probeTableServer("https://a.example.org")).resolves.toBe(false);
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("<html></html>", { status: 200 })));
    await expect(probeTableServer("https://b.example.org")).resolves.toBe(false);
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(JSON.stringify({ tables: false }), { status: 503 })));
    await expect(probeTableServer("https://c.example.org")).resolves.toBe(false);
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("blocked")));
    await expect(probeTableServer("https://d.example.org")).resolves.toBe(false);
  });

  it("gives up on a server that never answers", async () => {
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener("abort", () => { reject(new Error("aborted")); });
    }));
    await expect(probeTableServer("https://slow.example.org", 20)).resolves.toBe(false);
  });
});
