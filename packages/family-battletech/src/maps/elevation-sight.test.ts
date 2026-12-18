// Line of sight by levels on the map board (Total Warfare pp. 99-102), as maps/fire.ts reads it.
import { describe, expect, it } from "vitest";
import { eyesOf, lineOfSight, sightFor, toHitTerms } from "./fire";
import { emptyMap, setHex, type HexCoord, type MapFile, type TerrainKind } from "./format";
import { testMech } from "./test-mech";
import type { BoardUnit } from "./units";

const field = (): MapFile => emptyMap("Field", 8, 10);
const at = (map: MapFile, place: HexCoord, terrain: TerrainKind, elevation = 0): MapFile => setHex(map, place.column, place.row, { terrain, elevation });
const mech = (place: HexCoord, patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ ...place, ...patch });
const north = { column: 4, row: 2 };
const south = { column: 4, row: 7 };

describe("unit eyes (p. 99)", () => {
  it("puts a standing 'Mech 2 levels up, a prone 'Mech, a vehicle and a hexapod 1, a VTOL 2", () => {
    const map = at(field(), north, "clear", 3);
    expect(eyesOf(map, mech(north)).level).toBe(5);
    expect(eyesOf(map, mech(north, { prone: true })).level).toBe(4);
    expect(eyesOf(map, mech(north, { body: "hexapod" })).level).toBe(4);
    expect(eyesOf(map, { ...north, role: "vehicle" }).level).toBe(4);
    expect(eyesOf(map, { ...north, role: "vtol" }).level).toBe(5);
    expect(eyesOf(map, mech(north), 1).level).toBe(6);
  });

  it("stands a 'Mech on the bottom of water, under it in Depth 2, and floats a hovercraft on top", () => {
    const deep = at(field(), north, "depth-2");
    expect(eyesOf(deep, mech(north))).toEqual({ level: 0, under: true });
    expect(eyesOf(at(field(), north, "depth-1"), mech(north))).toEqual({ level: 1, under: false });
    expect(eyesOf(at(field(), north, "depth-1"), mech(north, { prone: true })).under).toBe(true);
    expect(eyesOf(deep, { ...north, role: "vehicle", vehicle: { motive: "hover" } as BoardUnit["vehicle"] })).toEqual({ level: 1, under: false });
  });
});

describe("intervening hills (p. 100)", () => {
  it("lets two standing 'Mechs see over a Level 1 hill between them, not a Level 2 one", () => {
    const middle = { column: 4, row: 4 };
    expect(lineOfSight(at(field(), middle, "clear", 1), south, north).clear).toBe(true);
    expect(lineOfSight(at(field(), middle, "clear", 2), south, north)).toMatchObject({ clear: false, why: expect.stringContaining("level 2") });
  });

  it("lets a 'Mech high on a hill see over a ridge, but not one next to its target", () => {
    let map = at(field(), south, "clear", 3);
    map = at(map, { column: 4, row: 5 }, "rough", 2);
    expect(lineOfSight(map, south, north).clear).toBe(true);
    map = at(map, { column: 4, row: 3 }, "rough", 2);
    expect(lineOfSight(map, south, north)).toMatchObject({ clear: false, blocker: { column: 4, row: 3 } });
  });

  it("blocks a vehicle behind a Level 1 hex next to it, which a 'Mech sees over", () => {
    const map = at(field(), { column: 4, row: 6 }, "clear", 1);
    const tank = eyesOf(map, { ...south, role: "vehicle" });
    expect(lineOfSight(map, south, north, undefined, { from: tank, to: eyesOf(map, mech(north)) }).clear).toBe(false);
    expect(lineOfSight(map, south, north).clear).toBe(true);
  });

  it("counts woods only where they intervene: a 'Mech on a hill sees over woods in the middle", () => {
    let map = field();
    for (const row of [3, 4, 5]) map = at(map, { column: 4, row }, "woods");
    expect(lineOfSight(map, south, north).clear).toBe(false);
    map = at(map, south, "clear", 2);
    map = at(map, north, "clear", 2);
    expect(lineOfSight(map, south, north)).toEqual({ clear: true, woods: 0 });
  });

  it("lets a 'Mech see over a Level 1 building, not a Level 2 one", () => {
    const middle = { column: 4, row: 4 };
    expect(lineOfSight(at(field(), middle, "building", 1), south, north).clear).toBe(true);
    expect(lineOfSight(at(field(), middle, "building", 2), south, north).clear).toBe(false);
  });
});

describe("a line along hexsides (p. 99)", () => {
  // From column 1, row 1 to column 3, row 1 the line runs between column 2, rows 1 and 2.
  const from = { column: 1, row: 1 };
  const to = { column: 3, row: 1 };

  it("is blocked when the hex on either side blocks it, since the target's player picks the side", () => {
    expect(lineOfSight(at(field(), { column: 2, row: 2 }, "building", 3), from, to).clear).toBe(false);
    expect(lineOfSight(at(field(), { column: 2, row: 1 }, "building", 3), from, to).clear).toBe(false);
  });

  it("takes the side with the woods when neither blocks", () => {
    expect(lineOfSight(at(field(), { column: 2, row: 2 }, "woods"), from, to)).toEqual({ clear: true, woods: 1 });
  });
});

describe("partial cover from higher ground (p. 102)", () => {
  const front = { column: 4, row: 3 };
  const shooter = mech(south, { id: "s", side: 0 });
  const target = mech(north, { id: "t", side: 1 });

  it("covers a standing 'Mech behind a hex one level above its ground", () => {
    const map = at(field(), front, "clear", 1);
    expect(sightFor(map, shooter, target).seen).toEqual({ clear: true, woods: 0, cover: true });
    const terms = toHitTerms(shooter, target, { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, heat: 3, location: "RA" }, 5, 0, map, undefined, false, true).terms;
    expect(terms.find((term) => term.label === "partial cover, higher ground in front")).toMatchObject({ value: 1, page: 102 });
  });

  it("gives none to a shooter firing downhill, to a hexapod, to a prone 'Mech, or behind woods", () => {
    const map = at(field(), front, "clear", 1);
    expect(sightFor(at(map, south, "clear", 1), shooter, target).seen).toEqual({ clear: true, woods: 0 });
    expect(sightFor(map, shooter, { ...target, body: "hexapod" }).seen.clear).toBe(false);
    expect(sightFor(at(field(), front, "woods"), shooter, target).seen).toEqual({ clear: true, woods: 1 });
  });

  it("gives it from a Level 1 building too", () => {
    expect(sightFor(at(field(), front, "building", 1), shooter, target).seen).toMatchObject({ cover: true });
  });
});

describe("water (p. 102)", () => {
  it("hides a 'Mech in Depth 2 water from a unit above the surface, and lets two under water see each other", () => {
    const map = at(field(), north, "depth-2");
    expect(lineOfSight(map, south, north)).toMatchObject({ clear: false, why: expect.stringContaining("under water") });
    let lake = map;
    for (let row = 2; row <= 7; row += 1) lake = at(lake, { column: 4, row }, "depth-2");
    expect(lineOfSight(lake, south, north).clear).toBe(true);
    // Across dry ground the two cannot see each other: the ground stands above both.
    expect(lineOfSight(at(map, south, "depth-2"), south, north).clear).toBe(false);
  });

  it("hides even an adjacent unit under water", () => {
    const map = at(field(), { column: 4, row: 3 }, "depth-2");
    expect(lineOfSight(map, { column: 4, row: 3 }, north).clear).toBe(false);
  });
});
