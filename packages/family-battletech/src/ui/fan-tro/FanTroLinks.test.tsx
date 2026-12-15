import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import EditorPage from "../EditorPage";
import SheetPage from "../SheetPage";
import AsUnitPage from "../as/AsUnitPage";
import { openAsStorage } from "../as/storage";
import { openFamilyStorage } from "../storage";
import VehicleEditorPage from "../vehicle/VehicleEditorPage";
import VehicleSheetPage from "../vehicle/VehicleSheetPage";
import AeroEditorPage from "../aero/AeroEditorPage";
import { openAeroStorage } from "../aero/storage";
import { openVehicleStorage } from "../vehicle/storage";

const MECH = PLEIADES_DESIGNS.find((spec): spec is PleiadesMechSpec => spec.family === "mech");
const VEHICLE = PLEIADES_DESIGNS.find((spec): spec is PleiadesVehicleSpec => spec.family === "vehicle");
if (MECH === undefined || VEHICLE === undefined) throw new Error("Pleiades designs are missing");

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(cleanup);

describe("Pleiades design links", () => {
  it("opens a BattleMech in Classic as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = pleiadesDesignId(MECH);
    const router = createMemoryRouter(
      [
        { path: "/battletech/classic/editor", element: <EditorPage /> },
        { path: "/battletech/classic/sheet", element: <SheetPage /> },
      ],
      { initialEntries: [`/battletech/classic/editor?id=${id}`] },
    );
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: MECH.name })).toBeTruthy();
    expect(await screen.findByText("This 'Mech is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(await (await openFamilyStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      expect((await (await openFamilyStorage()).get(id))?.record).toBeTruthy();
    });
  });

  it("prints a Pleiades BattleMech record sheet from its id before it is saved", async () => {
    const id = pleiadesDesignId(MECH);
    const router = createMemoryRouter([{ path: "/battletech/classic/sheet", element: <SheetPage /> }], {
      initialEntries: [`/battletech/classic/sheet?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: `${MECH.name} record sheet` })).toBeTruthy();
  });

  it("opens a Pleiades vehicle in Classic as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = pleiadesDesignId(VEHICLE);
    const router = createMemoryRouter(
      [
        { path: "/battletech/classic/vehicle-editor", element: <VehicleEditorPage /> },
        { path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> },
      ],
      { initialEntries: [`/battletech/classic/vehicle-editor?id=${id}`] },
    );
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: VEHICLE.name })).toBeTruthy();
    expect(await screen.findByText("This vehicle is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(await (await openVehicleStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      expect((await (await openVehicleStorage()).get(id))?.record).toBeTruthy();
    });
  });

  it("prints a Pleiades vehicle record sheet from its id before it is saved", async () => {
    const id = pleiadesDesignId(VEHICLE);
    const router = createMemoryRouter([{ path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> }], {
      initialEntries: [`/battletech/classic/vehicle-sheet?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: `${VEHICLE.name} record sheet` })).toBeTruthy();
  });

  it("opens a team 'Mech sample in Classic as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = "team-buttress-bts-1-mech";
    const router = createMemoryRouter(
      [
        { path: "/battletech/classic/editor", element: <EditorPage /> },
        { path: "/battletech/classic/sheet", element: <SheetPage /> },
      ],
      { initialEntries: [`/battletech/classic/editor?id=${id}`] },
    );
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Buttress BTS-1" })).toBeTruthy();
    expect(await screen.findByText("This 'Mech is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(await (await openFamilyStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      expect((await (await openFamilyStorage()).get(id))?.record).toBeTruthy();
    });
  });

  it("opens a team vehicle sample in Classic as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = "team-palisade-pls-1-hover";
    const router = createMemoryRouter(
      [
        { path: "/battletech/classic/vehicle-editor", element: <VehicleEditorPage /> },
        { path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> },
      ],
      { initialEntries: [`/battletech/classic/vehicle-editor?id=${id}`] },
    );
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Palisade PLS-1" })).toBeTruthy();
    expect(await screen.findByText("This vehicle is not saved yet. Review it, then press Save.")).toBeTruthy();
    expect(await (await openVehicleStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      const saved = (await (await openVehicleStorage()).get(id))?.record;
      expect(saved?.motive).toBe("hover");
    });
  });

  it("opens a team aerospace sample in Classic as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = "team-redoubt-rdt-1-shuttle";
    const router = createMemoryRouter([{ path: "/battletech/aerotech/editor", element: <AeroEditorPage /> }], {
      initialEntries: [`/battletech/aerotech/editor?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Redoubt RDT-1" })).toBeTruthy();
    expect(await (await openAeroStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      expect((await (await openAeroStorage()).get(id))?.record).toBeTruthy();
    });
  });

  it("opens a team sample Alpha Strike card as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = "team-gabion-gbn-2s";
    const router = createMemoryRouter([{ path: "/battletech/alpha-strike/unit", element: <AsUnitPage /> }], {
      initialEntries: [`/battletech/alpha-strike/unit?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Gabion GBN-2S" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Card preview" })).toBeTruthy();
    expect(await (await openAsStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      const saved = (await (await openAsStorage()).get(id))?.unit;
      expect(saved?.card.type).toBe("CV");
    });
  });

  it("opens a Pleiades BattleMech Alpha Strike card as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = pleiadesDesignId(MECH);
    const router = createMemoryRouter([{ path: "/battletech/alpha-strike/unit", element: <AsUnitPage /> }], {
      initialEntries: [`/battletech/alpha-strike/unit?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: MECH.name })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Card preview" })).toBeTruthy();
    expect(await (await openAsStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      expect((await (await openAsStorage()).get(id))?.unit).toBeTruthy();
    });
  });

  it("opens a Pleiades vehicle Alpha Strike card as an unsaved preview, and saves it only on Save", async () => {
    const user = userEvent.setup();
    const id = pleiadesDesignId(VEHICLE);
    const router = createMemoryRouter([{ path: "/battletech/alpha-strike/unit", element: <AsUnitPage /> }], {
      initialEntries: [`/battletech/alpha-strike/unit?id=${id}`],
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { level: 1, name: VEHICLE.name })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Card preview" })).toBeTruthy();
    expect(await (await openAsStorage()).get(id)).toBeUndefined();
    const save = screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
    expect(save.disabled).toBe(false);
    await user.click(save);
    await waitFor(async () => {
      const saved = (await (await openAsStorage()).get(id))?.unit;
      expect(saved?.card.type).toBe("CV");
    });
  });
});
