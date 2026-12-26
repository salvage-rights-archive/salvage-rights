import "fake-indexeddb/auto";
import { act, cleanup, configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { MemoryRouter, RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { BS_CATALOG, bsDesignId } from "../../../data/battlespace-catalog";
import { loadCatalog } from "../../../rules/catalog";
import type { Catalog } from "../../../rules/catalog";
import { newAeroRecord } from "../../../rules/aero";
import type { AeroRecord } from "../../../rules/aero";
import { aeroReadyMadeBuilder } from "../../../rules/aero-ready-made";
import { bsRecordOf } from "../../../rules/battlespace-ready-made";
import { typeReady } from "../edit";
import AeroEditorPage from "../AeroEditorPage";
import AeroHomePage from "../AeroHomePage";
import AeroReadyMadeList from "../AeroReadyMadeList";
import AeroSheetPage from "../AeroSheetPage";
import { AERO_EDITOR, AERO_HOME, AERO_SHEET } from "../routes";
import { openAeroStorage } from "../storage";
import { everyDesign } from "../../fourth-edition/every-design";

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
  it("lists the 90 under five headings and the magazines' twelve and Sampson's eight under another, each OFFICIAL with its Sourcebook page but Sampson's (Fan-made) and the 15-ton Gadfly (too light for the book), the slips said in words", () => {
    const view = render(<AeroReadyMadeList editionId="battlespace" catalog={catalog} onAdd={() => undefined} />, { wrapper: MemoryRouter });
    expect(within(view.container).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Fighters", "DropShips", "JumpShips", "WarShips", "Space stations", "More designs for this edition"]);
    const rows = everyDesign(within(view.container).getAllByRole("listitem"));
    expect(rows).toHaveLength(110);
    expect(rows.filter((row) => row.textContent?.includes("Licensed non-canon here, not OFFICIAL")).map((row) => row.textContent?.split(",")[0])).toEqual(["GDF-L4 Gadfly"]);
    const sampson = rows.filter((row) => row.textContent?.includes("Fan-made, not OFFICIAL"));
    expect(sampson.map((row) => row.textContent?.split(" (")[0]?.slice(0, 9))).toEqual(["Star Fire", "Star Scre", "Arrow II ", "Arrow II ", "Conqueror", "Conqueror", "Conqueror", "Halifax E"]);
    for (const row of rows) expect(row.textContent, row.textContent ?? "").toContain("OFFICIAL");
    const fury = rows.find((row) => row.textContent?.startsWith("Fury"));
    expect(fury?.textContent).toContain("p. 42");
    expect(fury?.textContent).not.toContain("Kept as printed");
    const sparrowhawk = rows.find((row) => row.textContent?.startsWith("SPR-H5 SPARROWHAWK"));
    expect(sparrowhawk?.textContent).toMatch(/Corrected from the original print: .*printed as 1/);
    expect(sparrowhawk?.textContent).not.toContain("Kept as printed");
    const vengeance = rows.find((row) => row.textContent?.startsWith("Vengeance"));
    expect(vengeance?.textContent).toMatch(/Kept as printed: .*undetermined/i);
    expect(new Set(rows.map((row) => row.querySelector("button")?.textContent)).size).toBe(110);
  });

  it("takes one into the player's units under an id of its own, as the design with its section", async () => {
    const user = userEvent.setup();
    const add = vi.fn<(made: AeroRecord) => void>();
    render(<AeroReadyMadeList editionId="battlespace" catalog={catalog} onAdd={add} />, { wrapper: MemoryRouter });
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
    // The page opens its storage in an effect and ignores a click until that is done; opening the same store here waits behind it.
    await act(async () => {
      await openAeroStorage();
    });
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

describe("a new BattleSpace fighter in the editor", () => {
  it("is offered as a new unit: the aerospace fighter, and not the conventional fighter, which BattleSpace does not print", () => {
    expect(typeReady("battlespace", "aerospace-fighter")).toBe(true);
    expect(typeReady("battlespace", "conventional-fighter")).toBe(false);
  });

  it("keeps Maximum Thrust and fuel points with Safe Thrust and fuel, sets the Armor Value from AeroTech points, and builds a bay from a weapon with its mounts", async () => {
    const user = userEvent.setup();
    const record = newAeroRecord({ id: "ftr", chassis: "Test Sabre", unitType: "aerospace-fighter", tons: 25, safeThrust: 11, year: 2519 }, "battlespace");
    await (await openAeroStorage()).save(record);
    const router = createMemoryRouter([{ path: AERO_EDITOR, element: <AeroEditorPage /> }, { path: AERO_HOME, element: <h1>home</h1> }], { initialEntries: [`${AERO_EDITOR}?id=ftr`] });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Test Sabre" })).toBeTruthy();
    expect((screen.getByRole("textbox", { name: "Maximum Thrust" }) as HTMLInputElement).value).toBe("17");
    const safe = screen.getByRole("textbox", { name: "Safe Thrust" });
    await user.clear(safe);
    await user.type(safe, "6");
    expect((screen.getByRole("textbox", { name: "Maximum Thrust" }) as HTMLInputElement).value).toBe("9");
    const fuel = screen.getByRole("textbox", { name: "Fuel (tons)" });
    await user.clear(fuel);
    await user.type(fuel, "4");
    expect((screen.getByRole("textbox", { name: "Fuel (thrust points)" }) as HTMLInputElement).value).toBe("60");
    await user.type(screen.getByRole("textbox", { name: "AeroTech armor points (all but the cockpit)" }), "80");
    await user.click(screen.getByRole("button", { name: "Set the Armor Value from these points" }));
    expect((screen.getByRole("textbox", { name: "Armor Value" }) as HTMLInputElement).value).toBe("2");
    await user.click(screen.getByRole("button", { name: "Add a bay built from weapons" }));
    await user.selectOptions(screen.getByLabelText("Add a weapon to line 1"), "is-medium-laser");
    expect(screen.getByText(/built from the Master Weapons Table.*heat 3; Short 1/)).toBeTruthy();
    expect(screen.getByText(/The Rulebook prints no cost for a fighter/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      const saved = (await (await openAeroStorage()).get("ftr"))?.record;
      expect([saved?.bs?.weapons[0]?.heat, saved?.bs?.weapons[0]?.mounts, saved?.bs?.armorValue, saved?.bs?.maxThrust, saved?.bs?.fuelPoints]).toEqual([3, 1, 2, 9, 60]);
    });
  });
});

describe("a magazine craft with eight armor sections", () => {
  it("shows one row for each section the page prints, edits the eighth, and the check asks for no facing the book would", async () => {
    const user = userEvent.setup();
    const record = { ...aeroReadyMadeBuilder("battlespace")?.("battletechnology-12-fst", catalog), id: "fst" } as AeroRecord;
    await (await openAeroStorage()).save(record);
    const sheetRouter = createMemoryRouter([{ path: AERO_SHEET, element: <AeroSheetPage /> }, { path: AERO_HOME, element: <h1>home</h1> }], { initialEntries: [`${AERO_SHEET}?id=fst`] });
    render(<RouterProvider router={sheetRouter} />);
    const sheet = await screen.findByRole("article", { name: /BattleSpace record sheet of Falconhurst/ });
    expect(within(sheet).getAllByRole("group", { name: /armor, \d+(, the first 400)? boxes( drawn)?$/ })).toHaveLength(8);
    expect(within(sheet).getByRole("group", { name: "Engine (Aft) armor, 720, the first 400 boxes drawn" })).toBeTruthy();
    cleanup();
    const editorRouter = createMemoryRouter([{ path: AERO_EDITOR, element: <AeroEditorPage /> }, { path: AERO_HOME, element: <h1>home</h1> }], { initialEntries: [`${AERO_EDITOR}?id=fst`] });
    render(<RouterProvider router={editorRouter} />);
    const aft = (await screen.findByLabelText("Armor, Engine (Aft)")) as HTMLInputElement;
    expect(aft.value).toBe("720");
    await user.clear(aft);
    await user.type(aft, "700");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await (await openAeroStorage()).get("fst"))?.record?.bs?.armor?.["Engine (Aft)"]).toBe(700);
    });
    expect(screen.queryByText(/No armor value is set/)).toBeNull();
  });
});
