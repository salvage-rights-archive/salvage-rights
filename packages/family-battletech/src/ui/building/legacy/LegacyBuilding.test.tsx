// The older-edition building pages: the shelf's form, the editor and the record sheet. The buildings are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newLegacyBuilding, setDesign } from "../../../rules/building/legacy";
import { mount } from "../../../rules/building/fixtures";
import BuildingEditorPage from "../BuildingEditorPage";
import BuildingSheetPage from "../BuildingSheetPage";
import BuildingShelf from "../BuildingShelf";
import { BUILDING_EDITOR, BUILDING_SHEET } from "../routes";
import { openBuildingStorage } from "../storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  cleanup();
});

const at = (path: string, element: React.ReactElement, initial: string) => {
  render(<RouterProvider router={createMemoryRouter([{ path, element }], { initialEntries: [initial] })} />);
};

async function save(edition: "second-edition" | "manual-1987" | "compendium-1990", id: string) {
  const r = newLegacyBuilding({ id, editionId: edition, chassis: "Test Nest", model: "A", emplacement: true, cf: 40, hexes: 2 });
  r.mounts = [mount("medium-laser-is", { turret: true }), mount("srm-4-is"), mount("ammo-srm-4-is")];
  setDesign(r, { engine: "fusion", sinks: 3, turretArmorTons: 1 });
  await (await openBuildingStorage()).save(r);
}

describe("the shelf", () => {
  it("starts a Manual building from the older-edition form and lists it without a MegaMek download", async () => {
    at("/home", <BuildingShelf />, "/home");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Older building name"), "Gate Tower");
    await user.clear(screen.getByLabelText("Older building CF"));
    await user.type(screen.getByLabelText("Older building CF"), "60");
    // The button stays disabled until the page's storage has opened; with instant typing the click can come first.
    const create = screen.getByRole("button", { name: "Create older building" });
    await waitFor(() => expect((create as HTMLButtonElement).disabled).toBe(false), { timeout: 15000 });
    await user.click(create);
    await waitFor(
      async () => {
        const list = await (await openBuildingStorage()).list();
        expect(list.map((e) => [e.record?.editionId, e.record?.structure?.cf, e.record?.structure?.type])).toEqual([["manual-1987", 60, "heavy"]]);
      },
      { timeout: 15000 },
    );
  });

  it("describes a saved older building and offers its sheet, never a MegaMek file", async () => {
    await save("compendium-1990", "c1");
    at("/home", <BuildingShelf />, "/home");
    expect(await screen.findByText(/Gun emplacement, medium, CF 40, 2 hexes, 1 level, The BattleTech Compendium \(1990\)/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Record sheet for Test Nest A" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /MegaMekLab/ })).toBeNull();
  });
});

describe("the editor", () => {
  it("shows the Manual's weight, cost and rules check and changes edition to CityTech, which prints none of them", async () => {
    await save("manual-1987", "m1");
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=m1`);
    expect(await screen.findByRole("heading", { level: 1, name: /Test Nest A/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Rules check" })).toBeTruthy();
    expect(document.body.textContent).toMatch(/of 80 tons/);
    expect(document.body.textContent).toMatch(/read per hex/);
    expect(document.body.textContent).toMatch(/C-bills/);
    expect(document.body.textContent).toMatch(/No Battle Value/);
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText("Edition"), "second-edition");
    expect(await screen.findByText(/prints no construction weights and no cost/)).toBeTruthy();
    expect(screen.queryByLabelText("Hexes")).toBeNull();
    expect(screen.getByLabelText("Type")).toBeTruthy();
  });

  it("adds a weapon from the edition's table and sets its arc", async () => {
    await save("manual-1987", "m2");
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=m2`);
    const user = userEvent.setup();
    await user.selectOptions(await screen.findByLabelText("Add an item"), "machine-gun-is");
    await user.click(screen.getByRole("button", { name: /^Add$/ }));
    const arc = await screen.findByLabelText("Machine Gun arc");
    await user.selectOptions(arc, "north");
    expect((arc as HTMLSelectElement).value).toBe("north");
    // The Manual's weapons table holds no LB-X autocannon.
    expect(within(screen.getByLabelText("Add an item")).queryByRole("option", { name: /LB 10-X/ })).toBeNull();
  });

  it("offers Clan equipment only under the Compendium", async () => {
    await save("compendium-1990", "c2");
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=c2`);
    const user = userEvent.setup();
    await user.selectOptions(await screen.findByLabelText("Technology base"), "clan");
    expect(await within(screen.getByLabelText("Add an item")).findByRole("option", { name: /ER Large Laser/ })).toBeTruthy();
  });
});

describe("the record sheet", () => {
  it("lists the fields of the book's Installation Record Sheet and the weapons", async () => {
    await save("manual-1987", "m3");
    at(BUILDING_SHEET, <BuildingSheetPage />, `${BUILDING_SHEET}?id=m3`);
    expect(await screen.findByRole("heading", { level: 1, name: "Test Nest A record sheet" })).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Construction Factor" }).nextElementSibling?.textContent).toBe("40");
    expect(screen.getByRole("rowheader", { name: "Framework (internal structure)" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Turret" })).toBeTruthy();
  });

  it("draws CityTech's smaller form without a power plant or armor line", async () => {
    await save("second-edition", "s1");
    at(BUILDING_SHEET, <BuildingSheetPage />, `${BUILDING_SHEET}?id=s1`);
    expect(await screen.findByRole("heading", { level: 1, name: "Test Nest A record sheet" })).toBeTruthy();
    expect(screen.queryByRole("rowheader", { name: "Power plant" })).toBeNull();
    expect(screen.getByRole("rowheader", { name: "Movement points to enter" }).nextElementSibling?.textContent).toBe("2");
  });
});
