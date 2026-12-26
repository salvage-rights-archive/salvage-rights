import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openStore } from "@salvage-rights/shared";
import type { BackupFile } from "@salvage-rights/shared";
import { testGame } from "../test-games";
import { BackupEverything } from "./BackupEverything";

const GAMES = [
  testGame("alpha", { storage: { name: "alpha", privateKeys: ["key"], downloads: ["digests"] } }),
  testGame("beta", { storage: { name: "beta", privateKeys: ["token"] } }),
];

let saved: Blob | undefined;
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  saved = undefined;
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    saved = blob as Blob;
    return "blob:backup";
  });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function put(namespace: string, entries: Record<string, unknown>) {
  const store = await openStore(namespace);
  for (const [key, value] of Object.entries(entries)) await store.set(key, value);
}

describe("Back up everything", () => {
  it("holds every game's work on the device, without private keys or what a game only downloaded", async () => {
    await put("alpha", { a: 1, key: "secret" });
    await put("beta", { b: 2, token: "secret" });
    await put("long-gone-game", { c: 3 });
    await put("digests", { "text:x": "a copy" });
    render(<BackupEverything modules={GAMES} />);
    expect(await screen.findByText(/games that are not on this site is included too: Long Gone Game\./)).toBeDefined();
    await userEvent.setup().click(screen.getByRole("button", { name: "Back up everything" }));
    await screen.findByText("Backup started.");
    const file = JSON.parse((await saved?.text()) ?? "") as BackupFile;
    expect(Object.fromEntries(file.stores.map((part) => [part.namespace, part.entries]))).toEqual({ host: {}, alpha: { a: 1 }, beta: { b: 2 }, "long-gone-game": { c: 3 } });
  });

  it("says nothing of other games when there are none", async () => {
    await put("alpha", { a: 1 });
    render(<BackupEverything modules={GAMES} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Back up everything" }));
    await screen.findByText("Backup started.");
    expect(screen.queryByText(/not on this site/)).toBeNull();
  });

  it("restores a game that is not on this site, but never a game's downloads, a private key or a strange name", async () => {
    vi.spyOn(window.location, "reload").mockImplementation(() => undefined);
    const part = (namespace: string, entries: Record<string, unknown>) => ({ app: "salvage-rights", version: 1, namespace, exportedAt: "", entries });
    const backup = {
      app: "salvage-rights", version: 1, kind: "backup", exportedAt: "",
      stores: [part("alpha", { a: 1, key: "theirs" }), part("long-gone-game", { c: 3 }), part("digests", { d: 4 }), part("../odd", { e: 5 })],
    };
    render(<BackupEverything modules={GAMES} />);
    const user = userEvent.setup();
    await user.upload(screen.getByLabelText("Restore a backup"), new File([JSON.stringify(backup)], "backup.json", { type: "application/json" }));
    await user.click(await screen.findByRole("button", { name: "Restore it" }));
    await waitFor(async () => {
      expect(await (await openStore("long-gone-game")).get("c")).toBe(3);
    });
    expect(await (await openStore("alpha")).get("key")).toBeUndefined();
    const names = (await indexedDB.databases()).map(({ name }) => name);
    expect(names).not.toContain("salvage-rights:digests");
    expect(names).not.toContain("salvage-rights:../odd");
  });
});
