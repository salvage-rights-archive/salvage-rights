// The vehicle sheet under the two books that print their own (the Manual's pp. 91-92, the Compendium's pp. 142-143 by PDF page): chosen by the record's
// edition, drawn with the book's blocks, boxes and labels, and carrying the record's own figures. Fixtures are made up.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import type { MotiveId } from "../../data/vehicle";
import type { VehicleMount, VehicleRecord } from "../../rules/vehicle/vehicle";
import { pipGrid } from "./BookVehicleSheet";
import VehicleSheet from "./VehicleSheet";

afterEach(cleanup);
const catalog = await loadCatalog();
const mount = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: catalog.byId(equipmentId)?.name ?? equipmentId, location });
const unit = (editionId: string, motive: string, patch: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "v1", chassis: "Anvil", model: "A1", editionId, year: null, rulesLevel: "standard", motive: motive as MotiveId, tons: motive === "vtol" ? 20 : 50, cruise: 3 }),
  armor: { type: "standard", tons: 5, points: { f: 20, l: 15, r: 14, b: 12, t: 8, rot: 2 } },
  turret: motive !== "vtol",
  mounts: [mount("m1", "medium-laser-is", "f"), mount("m2", "medium-laser-is", "f")],
  ...patch,
});
const svg = (container: HTMLElement) => container.querySelector("svg.bt-book-sheet");
const texts = (container: HTMLElement) => [...container.querySelectorAll("svg.bt-book-sheet text")].map((t) => t.textContent ?? "");

describe("the Manual's vehicle sheet (p. 91)", () => {
  it("is chosen by the edition and prints the book's title and block labels", () => {
    const { container } = render(<VehicleSheet record={unit("manual-1987", "tracked")} catalog={catalog} />);
    expect(svg(container)?.getAttribute("data-sheet-kind")).toBe("ground");
    const t = texts(container);
    for (const label of ["VEHICLE RECORD SHEET", "Unit Type:", "Movement Type:", "Cruise Speed", "Flank Speed", "Tonnage:", "Engine Rating:", "Fusion", "I.C.E.", "Control Tonnage:", "Lift Equipment:", "Power Amplifier:", "Heat Sinks:", "Internal Structure:", "Turret:", "Points:", "Front:", "Left/Right Side:", "Back:", "Driving Skill:", "Gunnery Skill:", "Weapons and Ammo"]) {
      expect(t, label).toContain(label);
    }
  });

  it("has nine unnumbered weapon rows, carrying the unit's weapons", () => {
    const { container } = render(<VehicleSheet record={unit("manual-1987", "tracked")} catalog={catalog} />);
    expect(container.querySelectorAll("[data-weapon-row]")).toHaveLength(9);
    expect(container.querySelector('[data-weapon-row="1"] text')?.textContent).toMatch(/^2 Medium Laser/);
    // The Manual numbers nothing: a row's only text is its weapon.
    expect(container.querySelector('[data-weapon-row="2"] text')).toBeNull();
  });

  it("draws one circle for each armor point in each area of the diagram, and the areas the book names", () => {
    const { container } = render(<VehicleSheet record={unit("manual-1987", "tracked")} catalog={catalog} />);
    const pips = (area: string) => container.querySelectorAll(`[data-area="${area}"] [data-pip]`).length;
    expect([pips("front"), pips("left"), pips("right"), pips("rear"), pips("turret")]).toEqual([20, 15, 14, 12, 8]);
    const t = texts(container);
    for (const label of ["Front Armor", "Left Side Armor", "Right Side Armor", "Rear Armor", "Turret Armor"]) expect(t).toContain(label);
  });

  it("ticks the fusion box for a fusion engine and the I.C.E. box for an internal combustion one", () => {
    const fusion = render(<VehicleSheet record={unit("manual-1987", "tracked")} catalog={catalog} />);
    expect(fusion.container.querySelector('[data-engine-box="fusion"]')?.getAttribute("fill")).toBe("#000");
    expect(fusion.container.querySelector('[data-engine-box="ice"]')?.getAttribute("fill")).toBe("#fff");
    cleanup();
    const ice = render(<VehicleSheet record={unit("manual-1987", "tracked", { engine: { type: "ice" } })} catalog={catalog} />);
    expect(ice.container.querySelector('[data-engine-box="ice"]')?.getAttribute("fill")).toBe("#000");
  });

  it("keeps the text copy of the sheet below the drawing", () => {
    render(<VehicleSheet record={unit("manual-1987", "tracked")} catalog={catalog} />);
    expect(screen.getByText("Weapons and equipment inventory")).toBeTruthy();
    expect(screen.getByRole("img", { name: /vehicle record sheet/i })).toBeTruthy();
  });

  it("prints the VTOL sheet with a Turn and an Elevation track of 17 rows, and no turret", () => {
    const { container } = render(<VehicleSheet record={unit("manual-1987", "vtol")} catalog={catalog} />);
    expect(svg(container)?.getAttribute("data-sheet-kind")).toBe("vtol");
    expect(texts(container)).toContain("VTOL RECORD SHEET");
    expect(texts(container)).toContain("Turn");
    expect(texts(container)).toContain("Elevation");
    expect(container.querySelectorAll('[data-block="track"] g')).toHaveLength(17);
    expect(container.querySelectorAll("[data-weapon-row]")).toHaveLength(10);
    expect(container.querySelector('[data-area="turret"]')).toBeNull();
    expect(container.querySelectorAll('[data-area="rotor"] [data-pip]')).toHaveLength(2);
  });

  it("prints the naval sheet with a Turn and a Depth track", () => {
    const { container } = render(<VehicleSheet record={unit("manual-1987", "naval")} catalog={catalog} />);
    expect(svg(container)?.getAttribute("data-sheet-kind")).toBe("naval");
    expect(texts(container)).toContain("NAVAL RECORD SHEET");
    expect(texts(container)).toContain("Depth");
    expect(texts(container)).toContain("TURRET");
  });
});

describe("the Compendium's vehicle sheet (p. 142)", () => {
  it("numbers its weapon rows 1 to 9 and words its labels as that book does", () => {
    const { container } = render(<VehicleSheet record={unit("compendium-1990", "tracked")} catalog={catalog} />);
    const t = texts(container);
    expect(t).toContain("Vehicle Record Sheet");
    expect(t).toContain("Weapons & Ammo");
    expect(t).toContain("Left/Right side:");
    for (let n = 1; n <= 9; n += 1) expect(container.querySelector(`[data-weapon-row="${String(n)}"] text`)?.textContent).toBe(String(n));
  });

  it("prints a naval sheet with ten rows and the Compendium's own area names", () => {
    const { container } = render(<VehicleSheet record={unit("compendium-1990", "naval")} catalog={catalog} />);
    expect(texts(container)).toContain("Naval Record Sheet");
    expect(texts(container)).toContain("Front Armor");
    expect(container.querySelectorAll('[data-block="track"] g')).toHaveLength(10);
  });
});

describe("the other editions", () => {
  it("keep the sheet they had", () => {
    const { container } = render(<VehicleSheet record={unit("master-rules-revised", "tracked")} catalog={catalog} />);
    expect(svg(container)).toBeNull();
    expect(container.querySelector("svg.bt-sheet")).not.toBeNull();
  });
});

describe("the pip grid", () => {
  it("draws every point, none outside its room, however many there are", () => {
    for (const count of [1, 7, 40, 150, 400]) {
      const grid = pipGrid(count, 200, 150);
      expect(grid.at).toHaveLength(count);
      for (const [x, y] of grid.at) {
        expect(x - grid.r).toBeGreaterThanOrEqual(-0.01);
        expect(x + grid.r).toBeLessThanOrEqual(200.01);
        expect(y + grid.r).toBeLessThanOrEqual(150.01);
      }
    }
    expect(pipGrid(0, 200, 150).at).toHaveLength(0);
  });
});
