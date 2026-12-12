// The table client picks one server: the player's own when they have named one, otherwise the first of ours that answers.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CUSTOM_SERVER_KEY } from "@salvage-rights/shared";

const health = (tables = true) => new Response(JSON.stringify({ ok: tables, tables }), { status: tables ? 200 : 503 });
const room = new Response(JSON.stringify({ code: "ABCDE", seat: 0, token: "t" }), { status: 200 });

/** A fresh copy of the client for each test: it remembers the server it chose. */
async function client() {
  vi.resetModules();
  return import("./api");
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the server the table client uses", () => {
  it("is the player's own server, and no other, when they have named one", async () => {
    localStorage.setItem(CUSTOM_SERVER_KEY, "https://group.example.org");
    const asked: string[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      asked.push(url);
      return Promise.resolve(url.endsWith("/health") ? health() : room.clone());
    });
    const { createRoom, tableServerName } = await client();
    const result = await createRoom("classic", "Kai", { seed: 1, log: [] } as never);
    expect(result.ok).toBe(true);
    expect(asked).toEqual(["https://group.example.org/api/table/health", "https://group.example.org/api/table/new"]);
    expect(tableServerName()).toBe("group.example.org");
  });

  it("does not quietly fall back to our server when the player's own does not answer, and says so", async () => {
    localStorage.setItem(CUSTOM_SERVER_KEY, "https://down.example.org");
    const asked: string[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      asked.push(url);
      return Promise.reject(new TypeError("blocked"));
    });
    const { createRoom } = await client();
    const result = await createRoom("classic", "Kai", { seed: 1, log: [] } as never);
    expect(result).toEqual({ ok: false, error: expect.stringContaining("Your table server, down.example.org, did not answer"), status: 0 });
    expect(asked.every((url) => url.startsWith("https://down.example.org/"))).toBe(true);
  });

  it("is chosen again when the player changes the server, with no reload", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      asked.push(url);
      return Promise.resolve(url.endsWith("/health") ? health() : room.clone());
    });
    const { createRoom, tableServerName } = await client();
    await createRoom("classic", "Kai", { seed: 1, log: [] } as never);
    expect(asked[0]?.endsWith("/api/table/health")).toBe(true);
    expect(asked[0]?.startsWith("https://group.example.org")).toBe(false);
    localStorage.setItem(CUSTOM_SERVER_KEY, "https://group.example.org");
    asked.length = 0;
    await createRoom("classic", "Kai", { seed: 1, log: [] } as never);
    expect(asked[0]).toBe("https://group.example.org/api/table/health");
    expect(tableServerName()).toBe("group.example.org");
  });

  it("follows a join link that names a server", async () => {
    window.history.replaceState({}, "", "/shared-table?code=ABCDE&server=https%3A%2F%2Flinked.example.org");
    const asked: string[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      asked.push(url);
      return Promise.resolve(url.endsWith("/health") ? health() : room.clone());
    });
    const { joinRoom } = await client();
    await joinRoom("ABCDE", "Rin");
    expect(asked[0]).toBe("https://linked.example.org/api/table/health");
    expect(localStorage.getItem(CUSTOM_SERVER_KEY)).toBe("https://linked.example.org");
  });
});
