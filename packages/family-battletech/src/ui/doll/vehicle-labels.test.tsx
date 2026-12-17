// Salvage Rights paper doll engine. GPL-3.0-or-later.
// The vehicle doll's tandem-rotor hull, and the labels that must clear a drawing at any size: a single turret's name, which stands in two lines
// between the turret and the rear plate, and a side's name in a front corner of the drawing, which stands over a track, a tire or a skirt.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { figurePlates, type IFigureUnit, type IFigureUnitLocation } from "./figure-doll";
import type { IDollFrame } from "./geometry";
import { TANDEM_ROTORS, VEHICLE_HULLS, type VehicleMotive } from "./parts-vehicle";
import { edgeDistance, insideShape } from "./shape-bubbles";
import VehicleDoll, { fitVehicleDoll, TANDEM_VTOL_LAYOUT, VEHICLE_LAYOUT_IDS, vehicleLayout } from "./vehicle-doll";

const FRAME: IDollFrame = { centerX: 400, top: 0, scale: 1 };
/** The room the vehicle record sheet leaves its doll and its label size there (ui/vehicle/VehicleSheet.tsx, VehicleDiagram.tsx); the editor's; a small one. */
const ROOMS: [string, number, number, number][] = [["the sheet", 770, 720, 26], ["the editor", 760, 900, 30], ["a small room", 420, 420, 26]];

const at = (code: string, armor: number, structure?: number): IFigureUnitLocation => ({ code, name: code.toUpperCase(), armor, structure });
const unitOf = (layout: string, points: Record<string, number>, structure?: number): IFigureUnit => ({ layout, locations: Object.entries(points).map(([code, armor]) => at(code, armor, structure)) });

type Ring = { x: number; y: number; outer: number };

const hostOf = (unit: IFigureUnit, frame: IDollFrame, use: "armor" | "structure" = "armor", labelSize?: number): HTMLElement => {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><VehicleDoll unit={unit} use={use} frame={frame} suffix="t" {...(labelSize === undefined ? {} : { labelSize })} /></svg>);
  return host;
};

const ringsOf = (host: HTMLElement, code: string): Ring[] => [...host.querySelectorAll(`g[data-bubbles=${code}] circle`)].map((circle) => ({
  x: Number(circle.getAttribute("cx")),
  y: Number(circle.getAttribute("cy")),
  outer: Number(circle.getAttribute("r")) + Number(circle.getAttribute("stroke-width")) / 2,
}));

/** What is wrong with a location's bubbles: too few, one outside its plates, two touching, or closer together than `minPitch`. */
const problemsOf = (unit: IFigureUnit, use: "armor" | "structure", minPitch: number): string[] => {
  const layout = vehicleLayout(unit), host = hostOf(unit, FRAME, use), problems: string[] = [];
  for (const location of layout.locations) {
    const wanted = unit.locations.find((each) => each.code === location.code);
    if (!wanted) continue;
    const own = ringsOf(host, location.code), count = use === "armor" ? wanted.armor : wanted.structure ?? 0;
    if (own.length !== count) problems.push(`${location.code} draws ${String(own.length)} of ${String(count)}`);
    const plates = figurePlates(location, FRAME);
    own.forEach((ring, i) => {
      if (!plates.some((plate) => insideShape(plate, [ring.x, ring.y]) && edgeDistance(plate, [ring.x, ring.y]) >= ring.outer - 0.5)) problems.push(`${location.code} bubble outside its plate`);
      for (const other of own.slice(i + 1)) {
        const apart = Math.hypot(ring.x - other.x, ring.y - other.y);
        if (apart < ring.outer + other.outer - 0.2) problems.push(`${location.code} bubbles overlap`);
        if (apart < minPitch - 0.2) problems.push(`${location.code} bubbles ${apart.toFixed(1)} apart`);
      }
    });
  }
  return [...new Set(problems)];
};

/** A label's lines on the sheet: where its capitals begin, where its brackets end, and how wide its longest line is, a little generously. */
const labelSpan = (host: HTMLElement, code: string): { top: number; bottom: number; left: number; right: number; lines: string[] } => {
  const lines = [...host.querySelectorAll(`text[data-label=${code}]`)];
  const first = lines[0], last = lines[lines.length - 1];
  if (!first || !last) throw new Error(`no ${code} label`);
  const size = Number(first.getAttribute("font-size")), x = Number(first.getAttribute("x")), anchor = first.getAttribute("text-anchor");
  const width = Math.max(...lines.map((line) => (line.textContent ?? "").length)) * size * 0.64;
  const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  return { top: Number(first.getAttribute("y")) - size * 0.72, bottom: Number(last.getAttribute("y")) + size * 0.22, left, right: left + width, lines: lines.map((line) => line.textContent ?? "") };
};

/** Every corner of a location's plates on the sheet. */
const cornersOf = (unit: IFigureUnit, code: string, frame: IDollFrame): [number, number][] => {
  const location = vehicleLayout(unit).locations.find((each) => each.code === code);
  if (!location) throw new Error(`no ${code} location`);
  return figurePlates(location, frame).flat();
};

const fitted = (unit: IFigureUnit, width: number, height: number, labelSize: number): IDollFrame => {
  const fit = fitVehicleDoll(unit, "armor", width, height, labelSize);
  if (!fit) throw new Error("the doll fits no room");
  return { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale };
};

describe("the hull of a VTOL with a tandem rotor", () => {
  // The team's Barbican (data/team-samples.ts): 60 tons, a super-heavy VTOL.
  const barbican = unitOf(TANDEM_VTOL_LAYOUT, { f: 44, l: 36, r: 36, b: 26, rot: 2 }, 6);

  it("is a layout of its own beside the motive types' hulls, with two rotor heads for the one rotor location", () => {
    expect(VEHICLE_LAYOUT_IDS).not.toContain(TANDEM_VTOL_LAYOUT);
    const tandem = vehicleLayout(barbican), single = vehicleLayout({ ...barbican, layout: "vtol" });
    expect(tandem.id).toBe(TANDEM_VTOL_LAYOUT);
    expect(single.id).toBe("vtol");
    expect(tandem.locations.find((location) => location.code === "rot")?.part.plates).toHaveLength(2);
    expect(single.locations.find((location) => location.code === "rot")?.part.plates).toHaveLength(1);
    expect(hostOf(barbican, FRAME).querySelector("[data-testid=vehicle-doll]")?.getAttribute("data-layout")).toBe(TANDEM_VTOL_LAYOUT);
  });

  it("holds the Barbican's armor and structure, and the most a 60-ton VTOL can carry, shared out or all in one location", () => {
    expect(problemsOf(barbican, "armor", 12)).toEqual([]);
    expect(problemsOf(barbican, "structure", 20)).toEqual([]);
    // 3.5 points a ton plus 40 (TechManual p. 105), on a super-heavy VTOL of 60 tons.
    const most = Math.floor(3.5 * 60 + 40), plated = ["f", "l", "r", "b"];
    expect(problemsOf(unitOf(TANDEM_VTOL_LAYOUT, { f: 62, l: 62, r: 62, b: 62, rot: 2 }), "armor", 12)).toEqual([]);
    for (const code of plated) expect(problemsOf(unitOf(TANDEM_VTOL_LAYOUT, { f: 0, l: 0, r: 0, b: 0, rot: 2, [code]: most }), "armor", 0), code).toEqual([]);
  });

  it("puts the rotor's two points one on the middle of each head, and packs more points than that into both heads", () => {
    const two = ringsOf(hostOf(barbican, FRAME), "rot").sort((a, b) => a.y - b.y);
    expect(two.map((ring) => [ring.x, ring.y])).toEqual([[FRAME.centerX, TANDEM_ROTORS.fore], [FRAME.centerX, TANDEM_ROTORS.aft]]);
    const one = ringsOf(hostOf(unitOf(TANDEM_VTOL_LAYOUT, { f: 10, l: 10, r: 10, b: 10, rot: 1 }), FRAME), "rot");
    expect(one.map((ring) => [ring.x, ring.y])).toEqual([[FRAME.centerX, TANDEM_ROTORS.fore]]);
    // Six points of structure on a 60-ton VTOL's rotor: three a head.
    const six = ringsOf(hostOf(barbican, FRAME, "structure"), "rot");
    expect(six).toHaveLength(6);
    expect(six.filter((ring) => ring.y < (TANDEM_ROTORS.fore + TANDEM_ROTORS.aft) / 2)).toHaveLength(3);
  });

  it("names its sides beside the cabin, its rotors between the heads and its rear under the stern, clear of one another", () => {
    // At the sheet's size and the editor's: a room much smaller than those leaves the type, which keeps its size, no column to stand in.
    for (const [where, width, height, labelSize] of ROOMS.slice(0, 2)) {
      const frame = fitted(barbican, width, height, labelSize), host = hostOf(barbican, frame, "armor", labelSize);
      const sheetY = (y: number): number => frame.top + y * frame.scale;
      const platesOf = (code: string) => cornersOf(barbican, code, frame);
      const rotors = labelSpan(host, "rot");
      expect(rotors.lines, where).toEqual(["ROTORS", "[2]"]);
      // Between the two heads, each some 58 units from its middle to its collar's edge.
      expect(rotors.top, `${where}: under the fore head`).toBeGreaterThan(sheetY(TANDEM_ROTORS.fore + 58));
      expect(rotors.bottom, `${where}: over the aft head`).toBeLessThan(sheetY(TANDEM_ROTORS.aft - 58));
      // Between the side plates' inner edges.
      expect(rotors.left, `${where}: right of the left side`).toBeGreaterThan(Math.max(...platesOf("l").map(([x]) => x)));
      expect(rotors.right, `${where}: left of the right side`).toBeLessThan(Math.min(...platesOf("r").map(([x]) => x)));
      expect(labelSpan(host, "l").right, `${where}: the left side's name`).toBeLessThan(Math.min(...platesOf("l").map(([x]) => x)));
      expect(labelSpan(host, "r").left, `${where}: the right side's name`).toBeGreaterThan(Math.max(...platesOf("r").map(([x]) => x)));
      expect(labelSpan(host, "b").top, `${where}: the rear's name`).toBeGreaterThan(Math.max(...platesOf("b").map(([, y]) => y)));
    }
  });
});

describe("a single turret's name", () => {
  it.each<VehicleMotive>(["tracked", "wheeled", "hover", "naval", "hydrofoil", "submarine"])("stands in two lines between the turret and the rear plate of a %s hull, inside the middle column", (motive) => {
    const unit = unitOf(motive, { f: 30, l: 24, r: 24, b: 20, t: 24 }, 3);
    for (const [where, width, height, labelSize] of ROOMS.slice(0, 2)) {
      const frame = fitted(unit, width, height, labelSize), host = hostOf(unit, frame, "armor", labelSize);
      const platesOf = (code: string) => cornersOf(unit, code, frame);
      const name = labelSpan(host, "t");
      expect(name.lines, where).toEqual(["TURRET", "[24]"]);
      // The turret's shell is drawn some 9 units outside its plate.
      expect(name.top, `${where}: under the turret`).toBeGreaterThan(Math.max(...platesOf("t").map(([, y]) => y)) + 9 * frame.scale);
      expect(name.bottom, `${where}: over the rear plate`).toBeLessThan(Math.min(...platesOf("b").map(([, y]) => y)));
      expect(name.left, `${where}: right of the left side`).toBeGreaterThan(Math.max(...platesOf("l").map(([x]) => x)));
      expect(name.right, `${where}: left of the right side`).toBeLessThan(Math.min(...platesOf("r").map(([x]) => x)));
    }
  });
});

describe("a side's name in a front corner of the drawing", () => {
  it.each<VehicleMotive>(["tracked", "wheeled", "hover"])("stands over what a %s hull draws there, at any size", (motive) => {
    const shoulder = VEHICLE_HULLS[motive].shoulder;
    if (shoulder === undefined) throw new Error("this hull has no shoulder");
    const whole: Record<string, number> = { f: 30, l: 24, r: 24, b: 20, t: 24 }, split: Record<string, number> = { f: 30, fl: 20, fr: 20, bl: 20, br: 20, b: 20 };
    for (const points of [whole, split]) {
      const unit = unitOf(motive, points, 3);
      for (const [where, width, height, labelSize] of ROOMS) {
        const frame = fitted(unit, width, height, labelSize), host = hostOf(unit, frame, "armor", labelSize);
        for (const code of "l" in points ? ["l", "r"] : ["fl", "fr"]) {
          expect(labelSpan(host, code).bottom, `${where}: ${code}`).toBeLessThanOrEqual(frame.top + shoulder * frame.scale + 0.5);
        }
      }
    }
  });

  it("is inside the box the doll is fitted by, wherever its lines go", () => {
    for (const motive of VEHICLE_LAYOUT_IDS) {
      const unit = unitOf(motive, motive === "vtol" ? { f: 30, l: 24, r: 24, b: 20, rot: 2 } : { f: 30, l: 24, r: 24, b: 20, t: 24 }, 3);
      const fit = fitVehicleDoll(unit, "armor", 770, 720, 26);
      if (!fit) throw new Error("the doll fits no room");
      const host = hostOf(unit, { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }, "armor", 26);
      for (const location of unit.locations) {
        const span = labelSpan(host, location.code);
        expect(span.top, `${motive} ${location.code}`).toBeGreaterThanOrEqual(0);
        expect(span.bottom, `${motive} ${location.code}`).toBeLessThanOrEqual(fit.box.height);
      }
    }
  });
});
