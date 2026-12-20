// What is fetched from the Dig Digests: shown while it is read, asked about when its reader has left, kept or let go, and listed on a page of its own.
import "fake-indexeddb/auto";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import { DigestStatus, dropDigests, keepDigests, leftDigests, loadDigest, removeStored, setDigestSource, setKeepChoice, storedDigests, useDigest } from "@salvage-rights/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DigestBar } from "./components/DigestBar";
import { Stored } from "./pages/Stored";

const TITLES: Record<string, string> = { "armory/one": "First Armory", "armory/two": "Second Armory" };
let reads: string[] = [];
let online = true;
const IDS = Object.keys(TITLES);

beforeEach(async () => {
  reads = [];
  online = true;
  setDigestSource((id) => {
    reads.push(id);
    if (!online) return fetchFails();
    return Promise.resolve(JSON.stringify({ format: 1, id, title: TITLES[id], data: { words: `what ${id} holds` } }));
  });
  setKeepChoice("ask");
  dropDigests(IDS);
  await removeStored(IDS);
  window.history.replaceState(null, "", "/start");
});
afterEach(cleanup);

/** The real network reader, with no network behind it. */
async function fetchFails(): Promise<string> {
  const real = globalThis.fetch;
  globalThis.fetch = () => Promise.reject(new TypeError("offline"));
  try {
    setDigestSource();
    return await loadDigest<never>("armory/unreachable");
  } finally {
    globalThis.fetch = real;
  }
}

function Reader({ id }: { id: string }) {
  const { data, problem, retry } = useDigest<{ words: string }>(id);
  return data === undefined ? <DigestStatus what="it" problem={problem} retry={retry} /> : <p>{data.words}</p>;
}
const show = () =>
  render(
    <BrowserRouter>
      <DigestBar />
      <Link to="/armory?id=one">armory</Link>
      <Link to="/sheet?id=a">its sheet</Link>
      <Link to="/other">other</Link>
      <Link to="/settings/stored">stored</Link>
      <Routes>
        <Route path="/armory" element={<Reader id="armory/one" />} />
        <Route path="/sheet" element={<Reader id="armory/one" />} />
        <Route path="/settings/stored" element={<Stored />} />
        <Route path="*" element={<p>elsewhere</p>} />
      </Routes>
    </BrowserRouter>,
  );
const go = async (name: string) => {
  await userEvent.setup().click(screen.getByRole("link", { name }));
};
const ask = () => screen.findByText(/^Keep “First Armory” on this device\?/);
const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));

describe("a digest", () => {
  it("is fetched once, and asked about only after its reader has left", async () => {
    show();
    await go("armory");
    await screen.findByText("what armory/one holds");
    await wait(1700);
    expect(screen.queryByText(/on this device\?/)).toBeNull();
    await go("other");
    await ask();
    expect(reads).toEqual(["armory/one"]);
    expect(await storedDigests()).toEqual([]);
  });

  it("is fetched anew where the kept copy lacks what its reader is after, and the old copy serves offline", async () => {
    await loadDigest("armory/one");
    await keepDigests(["armory/one"]);
    dropDigests(["armory/one"]);
    const has = (data: { words: string; more?: string }) => data.more !== undefined;
    online = false;
    expect(await loadDigest("armory/one", has)).toEqual({ words: "what armory/one holds" });
    dropDigests(["armory/one"]);
    setDigestSource((id) => Promise.resolve(JSON.stringify({ format: 1, id, title: "First Armory", data: { words: "new", more: "dug up since" } })));
    expect(await loadDigest("armory/one", has)).toEqual({ words: "new", more: "dug up since" });
  });

  it("is not asked about on the way from an armory to one of its sheets", async () => {
    show();
    await go("armory");
    await screen.findByText("what armory/one holds");
    await go("its sheet");
    await wait(1700);
    expect(screen.queryByText(/on this device\?/)).toBeNull();
    expect(reads).toEqual(["armory/one"]);
  });

  it("leaves nothing behind on No: not in memory, not on the device", async () => {
    show();
    await go("armory");
    await screen.findByText("what armory/one holds");
    await go("other");
    await ask();
    await userEvent.setup().click(screen.getByRole("button", { name: "No, thanks" }));
    expect(screen.queryByText(/on this device\?/)).toBeNull();
    expect(leftDigests()).toEqual([]);
    expect(await storedDigests()).toEqual([]);
    await go("armory");
    await screen.findByText("what armory/one holds");
    expect(reads).toEqual(["armory/one", "armory/one"]);
  });

  it("is stored on Keep, and then opens without a connection", async () => {
    show();
    await go("armory");
    await screen.findByText("what armory/one holds");
    await go("other");
    await ask();
    await userEvent.setup().click(screen.getByRole("button", { name: "Keep a copy" }));
    await waitFor(async () => {
      expect((await storedDigests()).map((one) => one.title)).toEqual(["First Armory"]);
    });
    online = false;
    await go("armory");
    await screen.findByText("what armory/one holds");
    expect(reads).toEqual(["armory/one"]);
    await go("other");
    await wait(1700);
    expect(screen.queryByText(/on this device\?/)).toBeNull();
  });

  it("says so when it cannot be reached, and comes on a second try", async () => {
    online = false;
    show();
    await go("armory");
    expect((await screen.findByRole("alert")).textContent).toContain("we could not reach it");
    online = true;
    setDigestSource((id) => Promise.resolve(JSON.stringify({ format: 1, id, title: TITLES[id], data: { words: "back" } })));
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText("back");
  });

  it("is refused when it is of a newer format, damaged or of a strange name", async () => {
    setDigestSource((id) => Promise.resolve(JSON.stringify({ format: 2, id, title: "x", data: {} })));
    await expect(loadDigest("armory/one")).rejects.toThrow("newer than this copy of the app");
    setDigestSource(() => Promise.resolve("<html>"));
    await expect(loadDigest("armory/one")).rejects.toThrow("damaged");
    await expect(loadDigest("../secrets")).rejects.toThrow("no such part");
  });

  it("is kept or let go without a question when the reader chose that", async () => {
    setKeepChoice("always");
    show();
    await go("armory");
    await screen.findByText("what armory/one holds");
    await go("other");
    await waitFor(async () => {
      expect(await storedDigests()).toHaveLength(1);
    });
    await removeStored(IDS);
    act(() => {
      setKeepChoice("never");
    });
    await go("armory");
    await screen.findByText("what armory/one holds");
    await go("other");
    await waitFor(() => {
      expect(leftDigests()).toEqual([]);
    });
    expect(await storedDigests()).toEqual([]);
    expect(screen.queryByText(/on this device\?/)).toBeNull();
  });
});

describe("the page of stored copies", () => {
  it("lists every copy with its size, and removes only the unticked ones", async () => {
    for (const id of IDS) await loadDigest(id);
    await keepDigests(IDS);
    show();
    await go("stored");
    const user = userEvent.setup();
    const first = await screen.findByRole("checkbox", { name: /^First Armory \(1 kB, stored / });
    expect((screen.getByRole("checkbox", { name: /^Second Armory/ }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("button", { name: "Remove unticked copies" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(first);
    await user.click(screen.getByRole("button", { name: /^Remove 1 copy and free/ }));
    await screen.findByText(/^Removed 1 copy/);
    await waitFor(() => {
      expect(screen.queryByRole("checkbox", { name: /^First Armory/ })).toBeNull();
    });
    expect((await storedDigests()).map((one) => one.id)).toEqual(["armory/two"]);
    await user.click(screen.getByRole("button", { name: "Untick all" }));
    await user.click(screen.getByRole("button", { name: /^Remove 1 copy and free/ }));
    await screen.findByText("No copies are stored on this device.");
  });
});
