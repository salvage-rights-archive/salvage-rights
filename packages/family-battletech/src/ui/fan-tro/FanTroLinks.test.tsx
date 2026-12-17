import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IDBFactory } from "fake-indexeddb";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import EditorPage from "../EditorPage";
import SheetPage from "../SheetPage";
import AeroSheetPage from "../aero/AeroSheetPage";
import AsUnitPage from "../as/AsUnitPage";
import { TANDEM_VTOL_LAYOUT } from "../doll/vehicle-doll";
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
  it("opens the Piranha IIC as an OmniMech: each configuration and the base on one sheet page, and the editor's preview saved as one chassis", async () => {
    const user = userEvent.setup();
    const routes = [
      { path: "/battletech/classic/editor", element: <EditorPage /> },
      { path: "/battletech/classic/sheet", element: <SheetPage /> },
    ];
    const view = render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/battletech/classic/sheet?id=pleiades-piranha-iic&c=l"] })} />);
    const nav = await screen.findByRole("navigation", { name: "Configurations" });
    expect(within(nav).getAllByRole("link").map((link) => [link.textContent, link.getAttribute("aria-current")])).toEqual([["Prime", null], ["L", "page"], ["Base", null]]);
    await user.click(within(nav).getByRole("link", { name: "Base" }));
    await waitFor(() => { expect(screen.getByRole("link", { name: "Base" }).getAttribute("aria-current")).toBe("page"); });
    view.unmount();
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/battletech/classic/editor?id=pleiades-piranha-iic&c=l"] })} />);
    await user.click(await screen.findByRole("button", { name: "Save" }));
    await waitFor(async () => {
      const saved = await (await openFamilyStorage()).get("pleiades-piranha-iic");
      expect(saved?.chassis?.configurations.map((one) => one.code)).toEqual(["Prime", "L"]);
    });
  });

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

  it("prints the Moat's one record sheet, with its submarine mode on the modes page, before it is saved", async () => {
    for (const [id, mode, motive, cruise, flank, cost] of [["team-moat-dvb-1-hydrofoil", "Hydrofoil", "hydrofoil", "8", "12", "940,625 C-bills"]] as const) {
      const router = createMemoryRouter([{ path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> }], {
        initialEntries: [`/battletech/classic/vehicle-sheet?id=${id}`],
      });
      render(<RouterProvider router={router} />);
      expect(await screen.findByRole("heading", { level: 1, name: "Moat DVB-1 record sheet" })).toBeTruthy();
      const sheet = screen.getByRole("img", { name: "Moat DVB-1 record sheet" });
      const row = (label: string): string | null | undefined => screen.queryByText(label, { selector: "dt" })?.nextElementSibling?.textContent;
      expect(row("Type")).toBe(`Naval (${motive}), with a turret`);
      expect(row("Tonnage")).toBe("30 tons");
      expect(row("Cruising MP")).toBe(cruise);
      expect(row("Flank MP")).toBe(flank);
      expect(row("Armor")).toBe("Standard, 8 tons");
      expect(row("Structure")).toBe("3 points a location");
      expect(row("Crew")).toBe("2");
      expect(row("Weight used")).toBe("30 of 30 tons");
      expect(row("Cost")).toBe(cost);
      const drawn = [...sheet.querySelectorAll("text")].map((t) => t.textContent ?? "").join(" ");
      expect(drawn).toContain(`${mode} mode. Dive boat: water-only, operating only in water Depth 1+`);
      expect(drawn).toContain("NOT OFFICIAL");
      expect(drawn).not.toContain("OFFICIAL:");
      const other = screen.getByRole("region", { name: "Submarine mode" });
      expect(other.textContent).toContain("Cruising MP4");
      expect(other.textContent).toContain("Flanking MP6");
      expect(await (await openVehicleStorage()).get(id)).toBeUndefined();
      cleanup();
    }
  });

  it("prints the Gabion, Ravelin, Bartizan and Glacis record sheets from their ids before they are saved", async () => {
    const vehicles = [
      ["team-gabion-gbn-2s", "Gabion GBN-2S", 80, "Tracked, with a turret", 4, 6, 18, 8, 6, "Emplacement vehicle."],
      ["team-bartizan-btz-1-vtol", "Bartizan BTZ-1", 30, "VTOL", 8, 12, 8, 3, 1, "VTOL mode. Rotor-wing vehicle:"],
    ] as const;
    for (const [id, title, tons, type, cruise, flank, armorTons, structure, crew, note] of vehicles) {
      const router = createMemoryRouter([{ path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> }], {
        initialEntries: [`/battletech/classic/vehicle-sheet?id=${id}`],
      });
      render(<RouterProvider router={router} />);
      expect(await screen.findByRole("heading", { level: 1, name: `${title} record sheet` })).toBeTruthy();
      const sheet = screen.getByRole("img", { name: `${title} record sheet` });
      const row = (label: string): string | null | undefined => screen.queryByText(label, { selector: "dt" })?.nextElementSibling?.textContent;
      expect(row("Type"), id).toBe(type);
      expect(row("Tonnage"), id).toBe(`${String(tons)} tons`);
      expect(row("Cruising MP"), id).toBe(String(cruise));
      expect(row("Flank MP"), id).toBe(String(flank));
      expect(row("Armor"), id).toBe(`Standard, ${String(armorTons)} tons`);
      expect(row("Structure"), id).toBe(`${String(structure)} points a location`);
      expect(row("Crew"), id).toBe(String(crew));
      expect(row("Weight used"), id).toBe(`${String(tons)} of ${String(tons)} tons`);
      if (id === "team-bartizan-btz-1-vtol") expect(screen.getByRole("region", { name: "WiGE mode" }).textContent).toContain("Cruising MP6");
      const drawn = [...sheet.querySelectorAll("text")].map((t) => t.textContent ?? "").join(" ");
      expect(drawn, id).toContain(note);
      expect(drawn, id).toContain("NOT OFFICIAL");
      expect(screen.queryByText(/rules error/), id).toBeNull();
      expect(await (await openVehicleStorage()).get(id), id).toBeUndefined();
      cleanup();
    }
    for (const [id, title] of [["team-ravelin-rvl-1-mech", "Ravelin RVL-1"], ["team-glacis-glc-1-mech", "Glacis GLC-1"]] as const) {
      const router = createMemoryRouter([{ path: "/battletech/classic/sheet", element: <SheetPage /> }], {
        initialEntries: [`/battletech/classic/sheet?id=${id}`],
      });
      render(<RouterProvider router={router} />);
      expect(await screen.findByRole("heading", { level: 1, name: `${title} record sheet` })).toBeTruthy();
      const sheet = screen.getByRole("img", { name: `${title} record sheet` });
      const drawn = [...sheet.querySelectorAll("text")].map((t) => t.textContent ?? "").join(" ");
      expect(drawn, id).toContain("Medium Laser");
      expect(drawn, id).toContain("Conversion Gear");
      expect(drawn, id).toContain("NOT OFFICIAL");
      // One sheet in every mode: the VTOL mode's movement, its rotor box and where its hits land are on the modes page.
      const page = screen.getByRole("region", { name: `${title}: transformable modes` });
      expect(page.textContent, id).toContain("played as a Land-Air 'Mech");
      expect(screen.getByRole("region", { name: "VTOL mode" }).textContent, id).toContain("Rotor box");
      expect(page.textContent, id).toContain("Hits in VTOL mode");
      expect(page.textContent, id).toContain("Critical hits by mode");
      expect(screen.queryByText(/rules error/), id).toBeNull();
      expect(await (await openFamilyStorage()).get(id), id).toBeUndefined();
      cleanup();
    }
  });

  it("prints every team sample record sheet with its paper doll or armor diagram", async () => {
    const routes = [
      { path: "/battletech/classic/sheet", element: <SheetPage /> },
      { path: "/battletech/classic/vehicle-sheet", element: <VehicleSheetPage /> },
      { path: "/battletech/aerotech/sheet", element: <AeroSheetPage /> },
    ];
    for (const spec of TEAM_SAMPLES.filter((one) => one.recordSheet === true)) {
      const route = spec.family === "mech" ? "/battletech/classic/sheet" : spec.family === "vehicle" ? "/battletech/classic/vehicle-sheet" : "/battletech/aerotech/sheet";
      const router = createMemoryRouter(routes, { initialEntries: [`${route}?id=${encodeURIComponent(spec.id)}`] });
      render(<RouterProvider router={router} />);
      expect(await screen.findByRole("heading", { level: 1, name: `${spec.name} record sheet` }), spec.id).toBeTruthy();
      expect(screen.queryByText(/rules error/), spec.id).toBeNull();
      const page = document.querySelector(".bt-sheetpage") ?? document.body;
      if (spec.family === "mech") {
        const doll = page.querySelector('[data-testid="mech-doll"]');
        expect(doll, spec.id).not.toBeNull();
        expect(doll?.getAttribute("data-layout"), spec.id).toBe(spec.configuration === "tripod" ? "tripod" : "biped");
        if (spec.paperDoll === "vtolam") expect(page.querySelector('[data-decor="rotor"]'), spec.id).not.toBeNull();
        if (spec.id === "team-buttress-bts-1-mech") expect(page.querySelector('[data-loc="cl"]'), spec.id).not.toBeNull();
        // The Buttress mounts tracks on all three legs: a track unit is drawn under each foot.
        if (spec.id === "team-buttress-bts-1-mech") expect(page.querySelectorAll('[data-diagram="armor"] [data-decor^="pod-"]'), spec.id).toHaveLength(3);
      } else if (spec.family === "vehicle") {
        const doll = page.querySelector('[data-testid="vehicle-doll"]');
        expect(doll, spec.id).not.toBeNull();
        // The Barbican mounts the tandem rotor: its hull has a rotor head fore and aft in place of the helicopter's tail boom.
        expect(doll?.getAttribute("data-layout"), spec.id).toBe(spec.id === "team-barbican-brb-1" ? TANDEM_VTOL_LAYOUT : spec.motive);
      } else {
        expect(page.querySelector('[data-diagram=""]'), spec.id).not.toBeNull();
      }
      cleanup();
    }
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
