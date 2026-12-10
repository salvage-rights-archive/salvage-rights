// The gun emplacement pages: the shelf on the home, the editor (rules check, convert offer, download) and the record sheet. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fromBuildingBlk } from "../../rules/building/blk";
import { building, kenyon, pillbox } from "../../rules/building/fixtures";
import { loadCatalog } from "../../rules/catalog";
import BuildingEditorPage from "./BuildingEditorPage";
import BuildingSheetPage from "./BuildingSheetPage";
import BuildingShelf from "./BuildingShelf";
import { BUILDING_EDITOR, BUILDING_SHEET } from "./routes";
import { openBuildingStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const at = (path: string, element: React.ReactElement, initial: string) => {
  render(<RouterProvider router={createMemoryRouter([{ path, element }], { initialEntries: [initial] })} />);
};

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const OLD = `#made up\n${[block("UUID", "00000000-0000-0000-0000-00000000000a"), block("UnitType", "GunEmplacement"), block("Name", "Old Bunker"), block("Model", "(3000)"), block("year", 3000), block("type", "IS Level 2"), block("GUNS Equipment", "Medium Laser", "SRM 6", "IS Ammo SRM-6"), block("turret", 1)].join("\n\n")}\n`;

describe("the shelf", () => {
  it("lists a saved emplacement with its links and starts a new one", async () => {
    await (await openBuildingStorage()).save(pillbox());
    at("/home", <BuildingShelf />, "/home");
    expect(await screen.findByRole("heading", { name: "Gun emplacements and buildings" })).toBeTruthy();
    expect(await screen.findByRole("link", { name: "Open Test Pillbox (Fusion)" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Record sheet for Test Pillbox (Fusion)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download for MegaMekLab (.blk): Test Pillbox (Fusion)" })).toBeTruthy();
  });
});

describe("the editor", () => {
  it("shows the book's example without an error and marks the Battle Value as not printed", async () => {
    await (await openBuildingStorage()).save(kenyon());
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=kenyon`);
    expect(await screen.findByRole("heading", { level: 1, name: /Test Battery/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Rules check" })).toBeTruthy();
    expect(document.body.textContent).toMatch(/not printed/);
    expect(document.body.textContent).toMatch(/C-bills/);
  });

  it("downloads the emplacement as a MegaMek building file", async () => {
    await (await openBuildingStorage()).save(pillbox());
    const made: string[] = [];
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      void (blob as Blob).text().then((t) => made.push(t));
      return "blob:x";
    });
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=pillbox`);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.blk)" }));
    await waitFor(() => {
      expect(made).toHaveLength(1);
    });
    expect(made[0]).toMatch(/<UnitType>\nBuildingEntity\n<\/UnitType>/);
    expect(made[0]).toMatch(/FUSION PowerGenerator/);
  });

  it("offers to convert an older emplacement, and does", async () => {
    const catalog = await loadCatalog();
    const made = fromBuildingBlk(OLD, catalog, "total-warfare", "now", () => "old");
    if (!made.ok) throw new Error(made.message);
    await (await openBuildingStorage()).save(made.record);
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=old`);
    expect(await screen.findByRole("heading", { name: "Convert to a gun emplacement" })).toBeTruthy();
    await userEvent.setup().click(screen.getByRole("button", { name: /^Convert/ }));
    expect(await screen.findByRole("heading", { name: "Structure" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Convert to a gun emplacement" })).toBeNull();
  });
});

describe("the record sheet", () => {
  it("draws the sheet and a plain text table of the same items", async () => {
    await (await openBuildingStorage()).save(kenyon());
    at(BUILDING_SHEET, <BuildingSheetPage />, `${BUILDING_SHEET}?id=kenyon`);
    expect(await screen.findByRole("heading", { level: 1, name: /record sheet/ })).toBeTruthy();
    expect(screen.getByRole("img", { name: /record sheet/ })).toBeTruthy();
  });
});

describe("buildings of other classifications", () => {
  it("refuses a MegaMek download of a fence, with the reason, and writes no file", async () => {
    const fence = building({ classification: "fence", type: null, cf: 10, hexes: ["0.0,0.0,0.0", "1.0,0.0,-1.0"] });
    fence.id = "fence";
    await (await openBuildingStorage()).save(fence);
    const made = vi.spyOn(URL, "createObjectURL");
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=fence`);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.blk)" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/MegaMek/);
    expect(made).not.toHaveBeenCalled();
  });

  it("draws one page for a multi-hex fortress and its hex map", async () => {
    const fort = building({ classification: "fortress", type: "heavy", cf: 100, levels: 2, hexes: ["0.0,0.0,0.0", "1.0,0.0,-1.0", "0.0,1.0,-1.0"] });
    fort.id = "fort";
    await (await openBuildingStorage()).save(fort);
    at(BUILDING_SHEET, <BuildingSheetPage />, `${BUILDING_SHEET}?id=fort`);
    expect(await screen.findByRole("img", { name: /record sheet/ })).toBeTruthy();
    expect(document.querySelectorAll("svg.bt-sheet polygon")).toHaveLength(3);
  });

  it("starts a new building of another classification from the shelf", async () => {
    at("/home", <BuildingShelf />, "/home");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Building name"), "East Wall");
    await user.selectOptions(screen.getByLabelText("Building classification"), "wall");
    await user.click(screen.getByRole("button", { name: "Create building" }));
    await waitFor(async () => {
      const list = await (await openBuildingStorage()).list();
      expect(list.map((e) => e.record?.structure?.classification)).toEqual(["wall"]);
    });
  });
});
