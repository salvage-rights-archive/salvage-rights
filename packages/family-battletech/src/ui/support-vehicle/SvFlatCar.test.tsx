// Flat cars on the Support Vehicle pages: chosen in the editor for a rail car with no engine, saved, and named on the record sheet. The unit is made up.
import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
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

const car = (more: Partial<SupportVehicleRecord> = {}): SupportVehicleRecord => ({
  ...newSvRecord({ id: "car", chassis: "Testline Flat", model: "F-1", motive: "rail", tons: 100, year: 3060, rulesLevel: "advanced" }),
  cruise: 0,
  structure: { rating: "D", mods: ["trailer"] },
  engine: { type: "none", rating: "D" },
  ...more,
});

async function open(path: string, record: SupportVehicleRecord) {
  await (await openSvStorage()).save(record);
  const router = createMemoryRouter([{ path: SV_EDITOR, element: <SvEditorPage /> }, { path: SV_SHEET, element: <SvSheetPage /> }], { initialEntries: [`${path}?id=car`] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1, name: /Testline Flat/ });
}

const saved = async () => (await (await openSvStorage()).get("car"))?.record;

describe("flat cars in the Support Vehicle pages", () => {
  it("designates a car with no engine a flat car and saves it", async () => {
    await open(SV_EDITOR, car());
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: /^Flat car/ }));
    expect(screen.queryByRole("checkbox", { name: /^Environmental sealing/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await saved())?.flatCar).toBe(true);
    });
  });

  it("marks a flat car MagLev, drawing its power through the hitch", async () => {
    await open(SV_EDITOR, car({ flatCar: true }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: /^MagLev flat car/ }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(async () => {
      expect((await saved())?.maglevCoupler).toBe(true);
    });
  });

  it("offers a wheeled trailer with no engine a flatbed", async () => {
    await open(SV_EDITOR, car({ motive: "wheeled", tons: 50 }));
    expect(screen.getByRole("checkbox", { name: /^Flatbed/ })).toBeTruthy();
    expect(screen.queryByRole("checkbox", { name: /^MagLev flat car/ })).toBeNull();
  });

  it("offers no flat car to a car with an engine", async () => {
    await open(SV_EDITOR, car({ cruise: 4, engine: { type: "ice", rating: "D" } }));
    expect(screen.queryByRole("checkbox", { name: /^Flat car/ })).toBeNull();
  });

  it("names it on the record sheet", async () => {
    await open(SV_SHEET, car({ flatCar: true }));
    expect(screen.getByRole("img", { name: "Testline Flat F-1 record sheet" }).textContent).toContain("Rail, medium, flat car");
  });
});
