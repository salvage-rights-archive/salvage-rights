import "fake-indexeddb/auto";
import { act, cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import type { AeroRecord } from "../../rules/aero";
import AeroHomePage from "./AeroHomePage";
import AeroReadyMadeList from "./AeroReadyMadeList";
import { AERO_HOME } from "./routes";
import { openAeroStorage } from "./storage";
import { everyDesign } from "../fourth-edition/every-design";

// What is in a tab that is not open counts too: the tabs have tests of their own.
configure({ defaultHidden: true });

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

describe("the AeroTech printed designs, as the list shows them", () => {
  it("lists AeroTech (1986)'s ten under Fighters and DropShips, each OFFICIAL with its page, the slips said in words", () => {
    const view = render(<AeroReadyMadeList editionId="aerotech-1986" catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    expect(within(view.container).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Fighters", "DropShips"]);
    const rows = within(view.container).getAllByRole("listitem");
    expect(rows).toHaveLength(10);
    for (const row of rows) expect(row.textContent, row.textContent ?? "").toContain("OFFICIAL");
    const sabre = rows.find((row) => row.textContent?.startsWith("Sabre"));
    expect(sabre?.textContent).toContain("p. 34");
    // The Sabre's engine is a correction, shown on its own line and not under "Kept as printed"; the Vulcan's armor stays as printed, undetermined.
    expect(sabre?.textContent).toMatch(/Corrected from the original print: .*250/);
    expect(sabre?.textContent).not.toContain("Kept as printed");
    expect(rows.find((row) => row.textContent?.startsWith("Vulcan"))?.textContent).toMatch(/Kept as printed: .*228.*undetermined/);
    expect(rows.find((row) => row.textContent?.startsWith("Overlord"))?.textContent).not.toContain("Kept as printed");
    const names = within(view.container).getAllByRole("button", { name: /^Add / }).map((button) => button.textContent);
    expect(new Set(names).size).toBe(10);
  });

  it("offers each edition its own designs, and the Manual of 1987, which prints none, the magazine fighters of its year", () => {
    const at2 = render(<AeroReadyMadeList editionId="aerotech2" catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    // The book's own worked fighter, then the Record Sheets' designs under headings that name the readout they came from, then Sampson Mechanized Industries' eight (Fan-made).
    const rows = everyDesign(within(at2.container).getAllByRole("listitem")).map((row) => row.textContent);
    expect(rows).toHaveLength(81);
    expect(rows.filter((row) => row?.includes("Fan-made, not OFFICIAL"))).toHaveLength(8);
    expect(rows[0]).toContain("EST-R3 Eisensturm, p. 49, OFFICIAL");
    expect(rows.find((row) => row?.startsWith("SYD Z1 Seydlitz"))).toContain("p. 18, OFFICIAL");
    expect(within(at2.container).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Fighters", "Record Sheets, from TRO 3025: Conventional fighters", "Record Sheets, from TRO 3025: Fighters", "Record Sheets, from TRO 3025: DropShips", "Record Sheets, from AeroTech 2: Conventional fighters", "Record Sheets, from TRO 3026: Conventional fighters", "Record Sheets, from AeroTech (1986): Fighters", "Record Sheets, from AeroTech 2: Fighters", "More designs for this edition"]);
    cleanup();
    const revised = render(<AeroReadyMadeList editionId="aerotech2-revised" catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    expect(within(revised.container).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Fighters", "WarShips", "More designs for this edition"]);
    cleanup();
    const manual = render(<AeroReadyMadeList editionId="manual-1987" catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    const fromMagazine = everyDesign(within(manual.container).getAllByRole("listitem")).map((row) => row.textContent ?? "");
    expect(fromMagazine).toHaveLength(7);
    for (const row of fromMagazine) expect(row).toContain("OFFICIAL");
  });

  it("lists BattleTechnology's designs OFFICIAL in the FASA-era editions and Licensed non-canon, not OFFICIAL, in the later ones, with the slips said in words", () => {
    const rowsOf = (edition: string) => {
      const view = render(<AeroReadyMadeList editionId={edition} catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
      const rows = everyDesign(within(view.container).getAllByRole("listitem")).map((row) => row.textContent ?? "");
      cleanup();
      return rows;
    };
    const compendium = rowsOf("compendium-1990");
    expect(compendium).toHaveLength(10);
    for (const row of compendium) expect(row).toContain("OFFICIAL");
    expect(compendium.find((row) => row.includes("Wildcat"))).toMatch(/Corrected from the original print/);
    expect(compendium.find((row) => row.includes("Cerberus"))).toMatch(/Kept as printed: .*undetermined/);
    // The current rules also list Sampson Mechanized Industries' four fighters and four large craft (the Archaeology-TRO) and Pleiades Mechworks' DropShip, Fan-made.
    const current = rowsOf("tw-tm-so").filter((row) => !row.includes("Fan-made"));
    expect(current).toHaveLength(15);
    expect(rowsOf("tw-tm-so").filter((row) => row.includes("Fan-made, not OFFICIAL"))).toHaveLength(9);
    for (const row of current) expect(row).toContain("Licensed non-canon here, not OFFICIAL");
    expect(rowsOf("aerotech2-revised").filter((row) => row.includes("Licensed non-canon"))).toHaveLength(15);
  });

  it("takes one into the player's units as a design of this edition under an id of its own, OFFICIAL as printed", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: AeroRecord) => void>();
    render(<AeroReadyMadeList editionId="aerotech-1986" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole("button", { name: "Add Thunderbird" }));
    await user.click(screen.getByRole("button", { name: "Add Thunderbird" }));
    expect(add).toHaveBeenCalledTimes(2);
    const [first, second] = add.mock.calls.map((call) => call[0]);
    expect([first?.editionId, first?.name.chassis, first?.tons, first?.official?.status, first?.official?.page]).toEqual(["aerotech-1986", "Thunderbird", 100, "official", 34]);
    expect(first?.id).not.toBe(second?.id);
    expect(first?.id).not.toContain("printed");
  });
});

describe("the AeroTech home", () => {
  it("offers an edition's printed designs once that edition is chosen, saves one and opens its sheet", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }, { path: "*", element: <h1>elsewhere</h1> }], { initialEntries: [AERO_HOME] });
    render(<RouterProvider router={router} />);
    await screen.findByRole("heading", { level: 1, name: "BattleTech: AeroTech" });
    // The page opens its storage in an effect and ignores a click until that is done; opening the same store here waits behind it.
    await act(async () => {
      await openAeroStorage();
    });
    expect(screen.queryByRole("heading", { name: "The book’s ready-made units" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Build a unit under AeroTech (1986)" }));
    const list = (await screen.findByRole("heading", { name: "The book’s ready-made units" })).closest("div");
    expect(list).not.toBeNull();
    await user.click(within(list as HTMLElement).getByRole("button", { name: "Add Eagle" }));
    expect(await screen.findByText("Added Eagle to your AeroTech units.")).toBeTruthy();
    const saved = await (await openAeroStorage()).list();
    expect(saved.map((entry) => [entry.record?.name.chassis, entry.record?.editionId])).toEqual([["Eagle", "aerotech-1986"]]);
    const group = await screen.findByRole("group", { name: "AeroTech (1986)" });
    expect(within(group).getByRole("link", { name: "Record sheet of Eagle" })).toBeTruthy();
    expect(within(group).getByRole("link", { name: "Open Eagle" })).toBeTruthy();
    // A DropShip of this edition opens in the editor and has no sheet, as the edition prints none.
    await user.click(within(list as HTMLElement).getByRole("button", { name: "Add Union" }));
    await waitFor(() => { expect(within(group).getByRole("link", { name: "Open Union" })).toBeTruthy(); });
    expect(within(group).queryByRole("link", { name: "Record sheet of Union" })).toBeNull();
    // Another edition lists its own designs, and the current rules only the magazine's.
    await user.click(screen.getByRole("button", { name: "Build a unit under AeroTech 2 Revised (2004)" }));
    expect(await screen.findByRole("button", { name: "Add Mjolnir" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add Eagle" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Build a unit under Total Warfare / TechManual / Strategic Operations" }));
    await waitFor(() => { expect(screen.queryByRole("button", { name: "Add Mjolnir" })).toBeNull(); });
    // The magazines' thirteen, Sampson Mechanized Industries' eight (four fighters and four large craft) and Pleiades Mechworks' DropShip, Fan-made.
    const shown = (await screen.findByRole("heading", { name: "Ready-made units" })).closest("div");
    expect(everyDesign([...(shown?.querySelectorAll("li") ?? [])]).filter((row) => row.querySelector("button")?.textContent.startsWith("Add "))).toHaveLength(24);
  });
});
