import "fake-indexeddb/auto";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openFamilyStorage } from "../storage";
import type { MordelListRow } from "../mordel-client";
import MordelUnits from "./MordelUnits";
import { forgetMordelList, mordelImportHref, mordelOfficial, searchMordel, storedMordelList } from "./mordel-list";

const PAGE_ONE = [
  { unit_type_short: "bm", id: 30, name: "Locust LCT-1E", tons: 20, year: 2811, designer: "Catalyst Game Labs", canon: true, mul_id: 1897 },
  { unit_type_short: "bm", id: 900, name: "Locust LCT-X Homebrew", tons: 20, year: 3150, designer: "A member", canon: false, mul_id: null },
];
const PAGE_TWO = [{ unit_type_short: "cv", id: 12, name: "Locust Hover Tank", tons: 30, year: 3060, designer: "Catalyst Game Labs", canon: true, mul_id: null }];

const answer = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

beforeEach(() => {
  fetchMock = vi.fn<typeof fetch>((input) =>
    Promise.resolve(String(input).includes("cursor=") ? answer({ status: "OK", units: PAGE_TWO, next_cursor: null }) : answer({ status: "OK", units: PAGE_ONE, next_cursor: "bm-901" })),
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(async () => {
  cleanup();
  vi.unstubAllGlobals();
  await forgetMordelList();
  await (await openFamilyStorage()).clearKey();
});

const show = (words: string[]) =>
  render(
    <MemoryRouter>
      <MordelUnits words={words} />
    </MemoryRouter>,
  );

describe("mordel.net's designs in the list of every unit", () => {
  it("asks for the player's own key on the import page, and reads nothing without one", async () => {
    show(["locust"]);
    expect((await screen.findByRole("link", { name: "Enter it on the import page" })).getAttribute("href")).toBe("/battletech/classic/import");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads the whole list with the player's key, keeps it, marks the official designs and links the MUL where it has them", async () => {
    await (await openFamilyStorage()).setKey("player-key-not-real");
    const user = userEvent.setup();
    show(["locust"]);
    await user.click(await screen.findByRole("button", { name: "Read the list from mordel.net" }));
    expect(await screen.findByText(/: 3 designs, 2 of them official\.$/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get("X-API-Key")).toBe("player-key-not-real");
    expect((await storedMordelList())?.rows).toHaveLength(3);

    const list = screen.getByRole("list", { name: "Designs on mordel.net" });
    const items = within(list).getAllByRole("listitem");
    // Official designs first.
    expect(items.map((item) => item.querySelector(".ft-entry__name")?.firstChild?.textContent)).toEqual(["Locust Hover Tank", "Locust LCT-1E", "Locust LCT-X Homebrew"]);
    expect(items.map((item) => item.querySelector(".ft-official")?.textContent ?? "")).toEqual(["Official", "Official", ""]);
    expect(within(list).getByRole("link", { name: "Locust LCT-1E in the Master Unit List" }).getAttribute("href")).toBe("https://masterunitlist.info/Unit/Details/1897");
    expect(within(list).queryByRole("link", { name: "Locust Hover Tank in the Master Unit List" })).toBeNull();
    expect(within(list).getByRole("link", { name: "Import Locust LCT-X Homebrew" }).getAttribute("href")).toBe("/battletech/classic/import?ref=bm%20900");
    expect(within(list).getByRole("link", { name: "Locust LCT-X Homebrew on mordel.net" }).getAttribute("href")).toBe("https://www.mordel.net/tro.php?a=vt&ut=bm&id=900");

    await user.selectOptions(screen.getByLabelText("Show"), "fan");
    expect(within(screen.getByRole("list", { name: "Designs on mordel.net" })).getAllByRole("listitem")).toHaveLength(1);
  });

  it("opens the kept list without asking mordel.net again", async () => {
    await (await openFamilyStorage()).setKey("player-key-not-real");
    const user = userEvent.setup();
    show([]);
    await user.click(await screen.findByRole("button", { name: "Read the list from mordel.net" }));
    expect(await screen.findByText("Search above to find designs in mordel.net's list.")).toBeTruthy();
    cleanup();
    fetchMock.mockClear();
    show(["hover"]);
    expect(await screen.findByRole("button", { name: "Read the list again" })).toBeTruthy();
    expect(screen.getByText("1 design matches.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says what went wrong when mordel.net refuses the key", async () => {
    await (await openFamilyStorage()).setKey("player-key-not-real");
    fetchMock.mockImplementation(() => Promise.resolve(new Response("", { status: 401 })));
    const user = userEvent.setup();
    show(["locust"]);
    await user.click(await screen.findByRole("button", { name: "Read the list from mordel.net" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/did not accept that key/);
    expect(await storedMordelList()).toBeUndefined();
  });

  it("finds by every word, official designs first, at most the limit, and treats a MUL number alone as official", () => {
    const rows: MordelListRow[] = [
      { unitType: "bm", id: 1, name: "Atlas Homebrew", tons: 100, year: 3150, designer: "Me" },
      { unitType: "bm", id: 2, name: "Atlas AS7-D", tons: 100, year: 2755, designer: "CGL", mulId: 140 },
      { unitType: "cv", id: 3, name: "Atlas Truck", tons: 20, year: 3000, designer: "Me" },
    ];
    expect(mordelOfficial(rows[1] ?? {})).toBe(true);
    expect(searchMordel(rows, ["atlas", "100"]).shown.map((row) => row.id)).toEqual([2, 1]);
    expect(searchMordel(rows, ["atlas"], "all", 1)).toMatchObject({ total: 3, shown: [{ id: 2 }] });
    expect(searchMordel(rows, ["vehicle"], "official").total).toBe(0);
    expect(searchMordel(rows, []).total).toBe(0);
    expect(mordelImportHref({ unitType: "pm", id: 7 })).toBe("/battletech/classic/import?ref=pm%207");
  });
});
