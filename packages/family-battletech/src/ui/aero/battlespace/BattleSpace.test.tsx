import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { BS_CATALOG, bsDesignId } from "../../../data/battlespace-catalog";
import { loadCatalog } from "../../../rules/catalog";
import type { Catalog } from "../../../rules/catalog";
import type { AeroRecord } from "../../../rules/aero";
import { bsRecordOf } from "../../../rules/battlespace-ready-made";
import AeroEditorPage from "../AeroEditorPage";
import AeroHomePage from "../AeroHomePage";
import AeroReadyMadeList from "../AeroReadyMadeList";
import AeroSheetPage from "../AeroSheetPage";
import { AERO_EDITOR, AERO_HOME, AERO_SHEET } from "../routes";
import { openAeroStorage } from "../storage";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

const design = (name: string) => {
  const found = BS_CATALOG.find((d) => d.name === name);
  if (found === undefined) throw new Error(name);
  return found;
};
const savedFury = async (): Promise<AeroRecord> => {
  const record = { ...bsRecordOf(design("Fury")), id: "fury" };
  await (await openAeroStorage()).save(record);
  return record;
};

describe("BattleSpace's list of printed designs", () => {
  it("lists the 90 under six headings, each OFFICIAL with its Sourcebook page, the slips said in words", () => {
    const view = render(<AeroReadyMadeList editionId="battlespace" catalog={catalog} onAdd={() => undefined} />);
    expect(within(view.container).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Fighters", "DropShips", "JumpShips", "WarShips", "Space stations"]);
    const rows = within(view.container).getAllByRole("listitem");
    expect(rows).toHaveLength(90);
    for (const row of rows) expect(row.textContent, row.textContent ?? "").toContain("OFFICIAL");
    const fury = rows.find((row) => row.textContent?.startsWith("Fury"));
    expect(fury?.textContent).toContain("p. 42");
    expect(fury?.textContent).not.toContain("Kept as printed");
    const sparrowhawk = rows.find((row) => row.textContent?.startsWith("SPR-H5 SPARROWHAWK"));
    expect(sparrowhawk?.textContent).toMatch(/Kept as printed: .*misprint/);
    expect(new Set(within(view.container).getAllByRole("button", { name: /^Add / }).map((b) => b.textContent)).size).toBe(90);
  });

  it("takes one into the player's units under an id of its own, as the design with its section", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: AeroRecord) => void>();
    render(<AeroReadyMadeList editionId="battlespace" catalog={catalog} onAdd={add} />);
    await user.click(screen.getByRole("button", { name: "Add Fury" }));
    await user.click(screen.getByRole("button", { name: "Add Fury" }));
    const [first, second] = add.mock.calls.map((call) => call[0]);
    expect([first?.editionId, first?.name.chassis, first?.official?.page, first?.bs?.weapons.length]).toEqual(["battlespace", "Fury", 42, 8]);
    expect(first?.id).not.toBe(second?.id);
    expect(first?.id).not.toBe(bsDesignId(design("Fury")));
  });
});

describe("the BattleSpace pages", () => {
  it("offers the list on the home under BattleSpace, adds a design, and opens its sheet", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter([{ path: AERO_HOME, element: <AeroHomePage /> }, { path: "*", element: <h1>elsewhere</h1> }], { initialEntries: [AERO_HOME] });
    render(<RouterProvider router={router} />);
    await screen.findByRole("heading", { level: 1, name: "BattleTech: AeroTech" });
    await user.click(screen.getByRole("button", { name: "Build a unit under BattleSpace (1993)" }));
    const list = (await screen.findByRole("heading", { name: "The book’s ready-made units" })).closest("div");
    await user.click(within(list as HTMLElement).getByRole("button", { name: "Add Fury" }));
    expect(await screen.findByText("Added Fury to your AeroTech units.")).toBeTruthy();
    const group = await screen.findByRole("group", { name: "BattleSpace (1993)" });
    expect(within(group).getByRole("link", { name: "Open Fury" })).toBeTruthy();
    expect(within(group).getByRole("link", { name: "Record sheet of Fury" })).toBeTruthy();
  });

  it("shows the sheet: unit data, the weapon table line for line, armor boxes by facing", async () => {
    await savedFury();
    const router = createMemoryRouter([{ path: AERO_SHEET, element: <AeroSheetPage /> }, { path: AERO_EDITOR, element: <AeroEditorPage /> }, { path: AERO_HOME, element: <h1>home</h1> }], { initialEntries: [`${AERO_SHEET}?id=fury`] });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Fury record sheet" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
    const sheet = screen.getByRole("article", {
      name: "BattleSpace record sheet of Fury",
    });
    expect(
      within(
        within(sheet).getByRole("region", { name: "Weapon data" }),
      ).getAllByRole("row"),
    ).toHaveLength(1 + 8);
    expect(
      within(sheet).getByRole("table", { name: /critical damage/i }),
    ).toBeTruthy();
    expect(
      within(sheet).getByRole("group", { name: "Left Side armor, 12 boxes" }),
    ).toBeTruthy();
    expect(
      within(sheet).getByRole("group", { name: "Fore armor, 13 boxes" }),
    ).toBeTruthy();
    expect(
      within(sheet).getByRole("group", { name: "Heat sinks, 78" }),
    ).toBeTruthy();
  });

  it("edits a weapons line and a facing, reads the check, and adds and removes a line", async () => {
    const user = userEvent.setup();
    await savedFury();
    const router = createMemoryRouter([{ path: AERO_EDITOR, element: <AeroEditorPage /> }, { path: AERO_HOME, element: <h1>home</h1> }], { initialEntries: [`${AERO_EDITOR}?id=fury`] });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Fury" })).toBeTruthy();
    expect(screen.getByText("Built under: BattleSpace (1993)")).toBeTruthy();
    expect(screen.getAllByRole("listitem", { name: /^Line \d+:/ })).toHaveLength(8);
    const heat = screen.getByRole("textbox", { name: "Line 1 heat" }) as HTMLInputElement;
    expect(heat.value).toBe("6");
    await user.clear(heat);
    await user.type(heat, "9");
    const armor = screen.getByLabelText("Armor, Fore") as HTMLInputElement;
    expect(armor.value).toBe("13");
    await user.clear(armor);
    await user.type(armor, "14");
    await user.click(screen.getByRole("button", { name: "Add a weapons line" }));
    expect(screen.getAllByRole("listitem", { name: /^Line \d+:/ })).toHaveLength(9);
    await user.click(screen.getByRole("button", { name: /^Remove line 9/ }));
    expect(screen.getAllByRole("listitem", { name: /^Line \d+:/ })).toHaveLength(8);
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      const saved = (await (await openAeroStorage()).get("fury"))?.record;
      expect([saved?.bs?.weapons[0]?.heat, saved?.bs?.armor?.["Fore"]]).toEqual([9, 14]);
    });
    // The arc totals follow the table, and the construction figures are one click away.
    expect(screen.getByRole("table", { name: /Each arc taken together/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Show the figures" }));
    expect(screen.getByText("Engine").nextSibling?.textContent).toBe("481 tons");
  });
});
