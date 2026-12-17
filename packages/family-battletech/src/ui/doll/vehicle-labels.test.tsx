// Salvage Rights paper doll engine. GPL-3.0-or-later.
// The vehicle doll's tandem-rotor hull, and the labels that must clear a drawing at any size: a single turret's name, which stands in two lines
// between the turret and the rear plate; a side's name in a front corner of the drawing, which stands over a track, a tire or a skirt; the names
// under the hull and a rotor's, which hang from their own tops; and a front and a rear turret's, which stand beside the hull. Also here: the
// outriggers and recoil spades of a vehicle that locks down to fire (docs/house-rule-lockdown-artillery.md).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { figurePlates, type IFigureUnit, type IFigureUnitLocation } from "./figure-doll";
import type { IDollFrame } from "./geometry";
import { TANDEM_ROTORS, VEHICLE_HULLS, type VehicleMotive } from "./parts-vehicle";
import { edgeDistance, insideShape } from "./shape-bubbles";
import VehicleDoll, { EMPLACEMENT_FITTING, fitVehicleDoll, TANDEM_VTOL_LAYOUT, VEHICLE_LAYOUT_IDS, vehicleLayout } from "./vehicle-doll";

const FRAME: IDollFrame = { centerX: 400, top: 0, scale: 1 };
/** The room the vehicle record sheet leaves its doll and its label size there (ui/vehicle/VehicleSheet.tsx, VehicleDiagram.tsx); the editor's; a small one. */
const ROOMS: [string, number, number, number][] = [["the sheet", 770, 720, 26], ["the editor", 760, 900, 30], ["a small room", 420, 420, 26]];

const at = (code: string, armor: number, structure?: number): IFigureUnitLocation => ({ code, name: code.toUpperCase(), armor, structure });
const unitOf = (layout: string, points: Record<string, number>, structure?: number): IFigureUnit => ({ layout, locations: Object.entries(points).map(([code, armor]) => at(code, armor, structure)) });
/** The same vehicle with emplacement gear fitted. */
const emplaced = (unit: IFigureUnit): IFigureUnit => ({ ...unit, fittings: [EMPLACEMENT_FITTING] });

/** The points of a hull whose sides are one location each, and of one whose sides are two. */
const WHOLE: Record<string, number> = { f: 30, l: 24, r: 24, b: 20 }, SPLIT: Record<string, number> = { f: 30, fl: 20, fr: 20, bl: 20, br: 20, b: 120 };
/** The motive types whose middle column takes a turret or two (a VTOL's is its rotor's). */
const TURRETED: VehicleMotive[] = ["tracked", "wheeled", "hover", "wige", "naval", "hydrofoil", "submarine"];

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
  it.each<VehicleMotive>(TURRETED)("stands in two lines between the turret and the rear plate of a %s hull, inside the middle column", (motive) => {
    // A hull whose sides are two locations each is drawn smaller, for the names in its four corners, and leaves the name a taller strip.
    for (const points of [WHOLE, SPLIT]) {
      const unit = unitOf(motive, { ...points, t: 24 }, 3), [left, right] = "l" in points ? [["l"], ["r"]] : [["fl", "bl"], ["fr", "br"]];
      for (const [where, width, height, labelSize] of ROOMS.slice(0, 2)) {
        const frame = fitted(unit, width, height, labelSize), host = hostOf(unit, frame, "armor", labelSize);
        const platesOf = (...codes: string[]) => codes.flatMap((code) => cornersOf(unit, code, frame));
        const name = labelSpan(host, "t");
        expect(name.lines, where).toEqual(["TURRET", "[24]"]);
        // The turret's shell is drawn some 9 units outside its plate.
        expect(name.top, `${where}: under the turret`).toBeGreaterThan(Math.max(...platesOf("t").map(([, y]) => y)) + 9 * frame.scale);
        expect(name.bottom, `${where}: over the rear plate`).toBeLessThan(Math.min(...platesOf("b").map(([, y]) => y)));
        expect(name.left, `${where}: right of the left side`).toBeGreaterThan(Math.max(...platesOf(...(left ?? [])).map(([x]) => x)));
        expect(name.right, `${where}: left of the right side`).toBeLessThan(Math.min(...platesOf(...(right ?? [])).map(([x]) => x)));
      }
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

describe("the names under a hull", () => {
  it.each<VehicleMotive>([...TURRETED])("hang under everything a %s hull draws at its stern, at any size and with any turrets", (motive) => {
    const hull = VEHICLE_HULLS[motive];
    for (const points of [WHOLE, SPLIT]) {
      for (const turrets of [{}, { t: 24 }, { ft: 24, bt: 20 }] as Record<string, number>[]) {
        const unit = unitOf(motive, { ...points, ...turrets }, 3);
        for (const [where, width, height, labelSize] of ROOMS) {
          const frame = fitted(unit, width, height, labelSize), host = hostOf(unit, frame, "armor", labelSize);
          const lowest = frame.top + hull.bottom * frame.scale;
          expect(labelSpan(host, "b").top, `${where}: the rear's name`).toBeGreaterThanOrEqual(lowest);
          // A tank's tow hooks reach 10 units under the corners of its stern.
          if ("bl" in points) for (const code of ["bl", "br"]) expect(labelSpan(host, code).top, `${where}: ${code}`).toBeGreaterThanOrEqual(lowest + 10 * frame.scale);
        }
      }
    }
  });

  it("hang a helicopter's rotor name under the collar of its rotor head, at any size", () => {
    for (const points of [{ ...WHOLE, rot: 2 }, { ...WHOLE, rot: 2, t: 12 }]) {
      const unit = unitOf("vtol", points, 3);
      for (const [where, width, height, labelSize] of ROOMS) {
        const frame = fitted(unit, width, height, labelSize), name = labelSpan(hostOf(unit, frame, "armor", labelSize), "rot");
        expect(name.lines, where).toEqual(["ROTOR", "[2]"]);
        // The head's collar is drawn 17 units outside its plate.
        expect(name.top, `${where}: under the collar`).toBeGreaterThan(Math.max(...cornersOf(unit, "rot", frame).map(([, y]) => y)) + 17 * frame.scale);
      }
    }
  });
});

describe("the names of a front and a rear turret", () => {
  const overlap = (a: ReturnType<typeof labelSpan>, b: ReturnType<typeof labelSpan>): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  it.each<VehicleMotive>(TURRETED)("stand in three lines beside a %s hull, each level with its turret, clear of the hull and of every other name", (motive) => {
    const hull = VEHICLE_HULLS[motive];
    for (const points of [WHOLE, SPLIT]) {
      const unit = unitOf(motive, { ...points, ft: 30, bt: 24 }, 3);
      for (const [where, width, height, labelSize] of ROOMS.slice(0, 2)) {
        const fit = fitVehicleDoll(unit, "armor", width, height, labelSize);
        if (!fit) throw new Error("the doll fits no room");
        const frame = { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }, host = hostOf(unit, frame, "armor", labelSize);
        const front = labelSpan(host, "ft"), rear = labelSpan(host, "bt");
        expect(front.lines, where).toEqual(["FRONT", "TURRET", "[30]"]);
        expect(rear.lines, where).toEqual(["REAR", "TURRET", "[24]"]);
        // The front turret's on the left and the rear one's on the right, beyond everything drawn beside the hull, and inside the fitted box.
        expect(front.right, `${where}: left of the hull`).toBeLessThan(frame.centerX - hull.reach * frame.scale);
        expect(rear.left, `${where}: right of the hull`).toBeGreaterThan(frame.centerX + hull.reach * frame.scale);
        expect(front.left, `${where}: inside the box`).toBeGreaterThanOrEqual(0);
        expect(rear.right, `${where}: inside the box`).toBeLessThanOrEqual(fit.box.width);
        for (const [name, code] of [[front, "ft"], [rear, "bt"]] as const) {
          const ys = cornersOf(unit, code, frame).map(([, y]) => y), middle = (name.top + name.bottom) / 2;
          expect(middle, `${where}: ${code} level with its turret`).toBeGreaterThan(Math.min(...ys));
          expect(middle, `${where}: ${code} level with its turret`).toBeLessThan(Math.max(...ys));
          for (const other of unit.locations.filter((each) => each.code !== code)) expect(overlap(name, labelSpan(host, other.code)), `${where}: ${code} over ${other.code}`).toBe(false);
        }
        // Two turrets share the column with nothing but each other's barrel: each holds its points.
        expect(problemsOf(unit, "armor", 0), where).toEqual([]);
      }
    }
  });
});

describe("the emplacement gear of a vehicle that locks down to fire", () => {
  const gearOf = (unit: IFigureUnit) => vehicleLayout(unit).extras?.find((extra) => extra.id === EMPLACEMENT_FITTING);

  it("is drawn around a tracked and a wheeled hull that has the fitting, under its plates, and around no other", () => {
    for (const motive of VEHICLE_LAYOUT_IDS) {
      const unit = unitOf(motive, motive === "vtol" ? { ...WHOLE, rot: 2 } : { ...WHOLE, t: 24 }, 3);
      expect(gearOf(unit), `${motive} without the fitting`).toBeUndefined();
      const gear = gearOf(emplaced(unit));
      if (motive !== "tracked" && motive !== "wheeled") {
        expect(gear, motive).toBeUndefined();
        continue;
      }
      expect(gear?.behind, motive).toBe(true);
      // The hull is still its motive type's: the gear is a fitting, not a layout.
      expect(vehicleLayout(emplaced(unit)).id).toBe(motive);
      const host = hostOf(emplaced(unit), FRAME), drawn = host.querySelector(`[data-decor=${EMPLACEMENT_FITTING}]`);
      expect(host.querySelector("[data-testid=vehicle-doll]")?.getAttribute("data-layout")).toBe(motive);
      // Four outriggers, each to a jack pad with its ring; two recoil spades, each a hatched blade on its leg.
      const pads = [...(drawn?.querySelectorAll("circle") ?? [])].map((circle) => [Number(circle.getAttribute("cx")), Number(circle.getAttribute("cy"))]);
      expect(pads, motive).toHaveLength(4);
      expect(pads.filter(([x]) => (x ?? 0) < 0), motive).toHaveLength(2);
      expect(new Set(pads.map(([, y]) => y)).size, motive).toBe(2);
      for (const [x] of pads) expect(Math.abs(x ?? 0), `${motive}: a pad stands outside the running gear`).toBeGreaterThan(VEHICLE_HULLS[motive].reach);
      expect(drawn?.querySelectorAll("g > path[fill^=url]"), motive).toHaveLength(2);
    }
    expect(gearOf(emplaced(unitOf(TANDEM_VTOL_LAYOUT, { ...WHOLE, rot: 2 }, 3)))).toBeUndefined();
  });

  it.each<VehicleMotive>(["tracked", "wheeled"])("is inside the box a %s doll is fitted by, with every name clear of it", (motive) => {
    const hull = VEHICLE_HULLS[motive], blades = hull.sternY + 78, pads = hull.reach + 62;
    for (const points of [WHOLE, SPLIT]) {
      for (const turrets of [{}, { t: 24 }, { ft: 24, bt: 20 }] as Record<string, number>[]) {
        const unit = emplaced(unitOf(motive, { ...points, ...turrets }, 3));
        const bounds = gearOf(unit)?.decor.bounds ?? [];
        expect(Math.max(...bounds.map(([x]) => x))).toBe(pads);
        expect(Math.max(...bounds.map(([, y]) => y))).toBe(blades);
        for (const [where, width, height, labelSize] of ROOMS.slice(0, 2)) {
          const fit = fitVehicleDoll(unit, "armor", width, height, labelSize);
          if (!fit) throw new Error("the doll fits no room");
          const frame = { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }, host = hostOf(unit, frame, "armor", labelSize);
          expect(frame.centerX - pads * frame.scale, `${where}: the left pads`).toBeGreaterThanOrEqual(0);
          expect(frame.centerX + pads * frame.scale, `${where}: the right pads`).toBeLessThanOrEqual(fit.box.width);
          expect(frame.top + blades * frame.scale, `${where}: the blades`).toBeLessThanOrEqual(fit.box.height);
          const rear = labelSpan(host, "b");
          if ("ft" in turrets) {
            // Two turrets' names beside the pads have the hull drawn small: the rear's name hangs under the blades, and the turrets' stand beyond the pads.
            expect(rear.top, `${where}: the rear's name under the blades`).toBeGreaterThanOrEqual(frame.top + blades * frame.scale);
            expect(labelSpan(host, "ft").right, `${where}: the front turret's name`).toBeLessThan(frame.centerX - pads * frame.scale);
            expect(labelSpan(host, "bt").left, `${where}: the rear turret's name`).toBeGreaterThan(frame.centerX + pads * frame.scale);
          } else {
            // Between the two blades, whose inner edges are 142 units either side of the center line, and under the stern.
            expect(rear.top, `${where}: the rear's name under the stern`).toBeGreaterThanOrEqual(frame.top + hull.bottom * frame.scale);
            expect(rear.left, `${where}: the rear's name right of the left blade`).toBeGreaterThan(frame.centerX - 142 * frame.scale);
            expect(rear.right, `${where}: the rear's name left of the right blade`).toBeLessThan(frame.centerX + 142 * frame.scale);
          }
          if ("bl" in points) for (const code of ["bl", "br"]) expect(labelSpan(host, code).top, `${where}: ${code} under the blades`).toBeGreaterThanOrEqual(frame.top + blades * frame.scale);
          for (const location of unit.locations) {
            const span = labelSpan(host, location.code);
            expect(span.top, `${where}: ${location.code}`).toBeGreaterThanOrEqual(0);
            expect(span.bottom, `${where}: ${location.code}`).toBeLessThanOrEqual(fit.box.height);
          }
        }
      }
    }
  });
});
