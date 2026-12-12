// The mobile structure on the shelf, in the editor and on the record sheet (Tactical Operations: Advanced Units & Equipment pp. 75-86). The structure is made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mobileStructure } from "../../rules/building/fixtures";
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
const saved = async () => {
  const r = mobileStructure({ classification: "fortress", type: "medium", cf: 30, levels: 3, hexes: 4, motive: "ground", power: "ice", mp: 1.25, armor: 20, mobile: { rangeKm: 500 } });
  r.id = "walker";
  r.name = { chassis: "Test Walker", model: "" };
  await (await openBuildingStorage()).save(r);
};

describe("a mobile structure", () => {
  it("is started from the shelf with the mobile box: two hexes at least, with motive, power and MP", async () => {
    at("/home", <BuildingShelf />, "/home");
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Building name"), "Skybase");
    await user.click(screen.getByLabelText(/Mobile structure \(it moves/));
    await user.selectOptions(screen.getByLabelText("Building classification"), "hangar");
    // The button stays disabled until the shelf has opened its storage.
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Create building" }).disabled).toBe(false));
    await user.click(screen.getByRole("button", { name: "Create building" }));
    await waitFor(async () => {
      const list = await (await openBuildingStorage()).list();
      const s = list[0]?.record?.structure;
      expect(s?.classification).toBe("hangar");
      expect(s?.mobile).toMatchObject({ motive: "ground", power: "fusion", mp: 1 });
      expect(s?.hexes.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("shows its motive system, power system and MP in the editor, with the weights and no error", async () => {
    await saved();
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=walker`);
    expect(await screen.findByRole("heading", { level: 1, name: /Test Walker/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Motive and power systems" })).toBeTruthy();
    expect((screen.getByLabelText("Maximum MP") as HTMLInputElement).value).toBe("1.25");
    expect((screen.getByLabelText("Operating range, km") as HTMLInputElement).value).toBe("500");
    expect(document.body.textContent).toMatch(/Mobile structure \(Fortress\)/);
    expect(document.body.textContent).toMatch(/the procedure printed for mobile structures/);
    expect(document.body.textContent).toMatch(/Movement: 1.25 MP maximum/);
    expect(screen.queryByLabelText("Power generator")).toBeNull();
  });

  it("changes MP in the editor and holds it to the motive system's most", async () => {
    await saved();
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=walker`);
    const user = userEvent.setup();
    const mp = (await screen.findByLabelText("Maximum MP")) as HTMLInputElement;
    await user.clear(mp);
    await user.type(mp, "2");
    await waitFor(() => {
      expect((screen.getByLabelText("Maximum MP") as HTMLInputElement).value).toBe("2");
    });
    expect(document.body.textContent).not.toMatch(/moves at most/);
    // A fortress cannot fly: the list of motive systems has no air (TO:AUE p. 76).
    expect([...(screen.getByLabelText("Motive system") as HTMLSelectElement).options].map((o) => o.value)).toEqual(["ground", "naval", "submersible"]);
    await user.selectOptions(screen.getByLabelText("Motive system"), "naval");
    await waitFor(() => {
      expect((screen.getByLabelText("Motive system") as HTMLSelectElement).value).toBe("naval");
    });
    expect((screen.getByLabelText("Maximum MP") as HTMLInputElement).value).toBe("2");
  });

  it("refuses a MegaMek download, with the reason, and writes no file", async () => {
    await saved();
    const made = vi.spyOn(URL, "createObjectURL");
    at(BUILDING_EDITOR, <BuildingEditorPage />, `${BUILDING_EDITOR}?id=walker`);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Download for MegaMekLab (.blk)" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/no mobile structures/);
    expect(made).not.toHaveBeenCalled();
  });

  it("prints its motive type and maximum MP on the record sheet", async () => {
    await saved();
    at(BUILDING_SHEET, <BuildingSheetPage />, `${BUILDING_SHEET}?id=walker`);
    expect(await screen.findByRole("img", { name: /record sheet/ })).toBeTruthy();
    const text = document.querySelector("svg.bt-sheet")?.textContent ?? "";
    expect(text).toMatch(/Motive type: Ground/);
    expect(text).toMatch(/MP: 1.25/);
    expect(text).toMatch(/Mobile structure: Fortress/);
    expect(text).toMatch(/Power: Internal combustion/);
  });
});
