// Flatbeds on the Combat Vehicle pages: chosen in the editor, saved, and named on the record sheet. The unit is made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { newVehicleRecord, setFlatbed } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import VehicleEditorPage from "./VehicleEditorPage";
import VehicleSheetPage from "./VehicleSheetPage";
import { VEHICLE_EDITOR, VEHICLE_SHEET } from "./routes";
import { openVehicleStorage } from "./storage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  localStorage.clear();
});
afterEach(cleanup);

const truck = (): VehicleRecord => newVehicleRecord({ id: "bed", chassis: "Testbed Hauler", model: "H-1", motive: "wheeled", tons: 20, year: 3060, rulesLevel: "advanced" });

async function open(path: string, record: VehicleRecord) {
  await (await openVehicleStorage()).save(record);
  const router = createMemoryRouter([{ path: VEHICLE_EDITOR, element: <VehicleEditorPage /> }, { path: VEHICLE_SHEET, element: <VehicleSheetPage /> }], { initialEntries: [`${path}?id=bed`] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1, name: /Testbed Hauler/ });
}

const saved = async () => (await (await openVehicleStorage()).get("bed"))?.record as VehicleRecord | undefined;

describe("flatbeds in the Combat Vehicle pages", () => {
  it("makes a wheeled vehicle a flatbed trailer and saves it", async () => {
    await open(VEHICLE_EDITOR, truck());
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: /^Flatbed/ }));
    expect((screen.getByRole("combobox", { name: "Engine" }) as HTMLSelectElement).value).toBe("none");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await saved())?.flatbed).toBe(true);
    });
    expect((await saved())?.cruise).toBe(0);
  });

  it("offers no flatbed to a hover vehicle", async () => {
    await open(VEHICLE_EDITOR, { ...truck(), motive: "hover" });
    expect(screen.queryByRole("checkbox", { name: /^Flatbed/ })).toBeNull();
  });

  it("names it on the record sheet", async () => {
    const record = truck();
    setFlatbed(record, true);
    await open(VEHICLE_SHEET, record);
    expect(screen.getByRole("img", { name: "Testbed Hauler H-1 record sheet" }).textContent).toContain("Wheeled, flatbed");
  });
});
