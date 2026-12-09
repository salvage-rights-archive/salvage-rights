// Design quirks on the Support Vehicle pages: chosen in the editor and saved, and named on the record sheet. The units are made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newSvRecord } from "../../rules/support-vehicle/sv";
import type { SupportVehicleRecord } from "../../rules/support-vehicle/sv";
import SvEditorPage from "./SvEditorPage";
import SvSheetPage from "./SvSheetPage";
import { SV_EDITOR, SV_SHEET } from "./routes";
import { openSvStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
});
afterEach(cleanup);

const truck = (more: Partial<SupportVehicleRecord> = {}): SupportVehicleRecord => ({
  ...newSvRecord({ id: "truck", chassis: "Testbed Truck", model: "T-1", motive: "wheeled", tons: 10, year: 3000 }),
  mounts: [{ id: "a", equipmentId: "machine-gun-is", name: "Machine Gun", location: "f" }],
  ...more,
});

async function open(path: string, record: SupportVehicleRecord) {
  await (await openSvStorage()).save(record);
  const router = createMemoryRouter([{ path: SV_EDITOR, element: <SvEditorPage /> }, { path: SV_SHEET, element: <SvSheetPage /> }], { initialEntries: [`${path}?id=truck`] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1, name: /Testbed Truck/ });
}

const saved = async () => (await (await openSvStorage()).get("truck"))?.record;

describe("quirks in the Support Vehicle editor", () => {
  it("saves a unit quirk and a weapon quirk, and offers no Combat Vehicle quirk", async () => {
    await open(SV_EDITOR, truck());
    const user = userEvent.setup();
    const panel = screen.getByRole("region", { name: "Quirks" });
    await user.click(within(panel).getByText("Choose quirks"));
    expect(within(panel).queryByRole("checkbox", { name: /^Searchlight/ })).toBeNull();
    await user.click(within(panel).getByRole("checkbox", { name: /^Easy to Maintain/ }));
    await user.click(within(panel).getByText("Weapon quirks"));
    await user.selectOptions(within(panel).getByRole("combobox", { name: "Add a quirk to Machine Gun (Front)" }), "accurate");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await saved())?.quirks).toEqual([{ id: "easy_maintain" }]);
    });
    expect((await saved())?.mounts[0]?.quirks).toEqual(["accurate"]);
  });

  it("offers an airship the aerospace quirks, not the ground ones", async () => {
    await open(SV_EDITOR, truck({ motive: "airship", mounts: [] }));
    const panel = screen.getByRole("region", { name: "Quirks" });
    await userEvent.setup().click(within(panel).getByText("Choose quirks"));
    expect(within(panel).getByRole("checkbox", { name: /^Atmospheric Flyer \(3 points/ })).toBeTruthy();
    expect(within(panel).queryByRole("checkbox", { name: /^Weak Undercarriage/ })).toBeNull();
    expect(within(panel).queryByRole("checkbox", { name: /^Narrow\/Low Profile/ })).toBeNull();
  });

  it("drops a custom definition when the weapon that used it is removed", async () => {
    const custom = { id: "custom_a", name: "Cup Holders", kind: "positive" as const, scope: "weapon" as const, effect: "Holds cups." };
    await open(SV_EDITOR, truck({ customQuirks: [custom], mounts: [{ id: "a", equipmentId: "machine-gun-is", name: "Machine Gun", location: "f", quirks: ["custom_a"] }] }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Remove Machine Gun" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await saved())?.mounts).toEqual([]);
    });
    expect((await saved())?.customQuirks).toBeUndefined();
  });
});

describe("quirks on the Support Vehicle record sheet", () => {
  it("names them in the drawing and the text, and adds their page when quirks are in play", async () => {
    await open(SV_SHEET, truck({ quirks: [{ id: "easy_maintain" }] }));
    const drawing = screen.getByRole("img", { name: "Testbed Truck T-1 record sheet" });
    expect(drawing.querySelector("[data-quirks]")?.textContent).toBe("Quirks: Easy to Maintain");
    expect(screen.getByText("Quirks", { selector: "dt" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Testbed Truck T-1: quirks in play" })).toBeNull();
    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Quirks in play" }));
    expect(screen.getByRole("region", { name: "Testbed Truck T-1: quirks in play" })).toBeTruthy();
    expect(screen.getByText(/^Prints on two or more pages/)).toBeTruthy();
  });

  it("has no quirk line or switch without quirks", async () => {
    await open(SV_SHEET, truck());
    expect(document.querySelector("[data-quirks]")).toBeNull();
    expect(screen.queryByRole("checkbox", { name: "Quirks in play" })).toBeNull();
  });
});
