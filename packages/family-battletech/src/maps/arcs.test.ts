import { describe, expect, it } from "vitest";
import { attackDirection, firingArcOf, hitColumn, weaponArcs, weaponCovers } from "./arcs";
import type { BoardUnit } from "./units";

/** A unit facing north (0) on column 5, row 5. Its six neighbours: (5,4) N, (6,5) NE, (6,6) SE, (5,6) S, (4,6) SW, (4,5) NW. */
const at = { column: 5, row: 5, facing: 0 } as const;

const mech = (extra: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m",
  name: "Mech",
  tons: 50,
  side: 0,
  role: "mech",
  move: 4,
  spent: 0,
  ...at,
  ...extra,
});

describe("the firing arcs (p. 105)", () => {
  it("gives three neighbours to the front, one to each side and one to the rear", () => {
    expect([firingArcOf(at, { column: 5, row: 4 }), firingArcOf(at, { column: 6, row: 5 }), firingArcOf(at, { column: 4, row: 5 })]).toEqual(["front", "front", "front"]);
    expect(firingArcOf(at, { column: 6, row: 6 })).toBe("right");
    expect(firingArcOf(at, { column: 4, row: 6 })).toBe("left");
    expect(firingArcOf(at, { column: 5, row: 6 })).toBe("rear");
  });

  it("draws its lines at 60 and 120 degrees", () => {
    // Two hexes over on the same row lies at 90 degrees: a side arc.
    expect(firingArcOf(at, { column: 7, row: 5 })).toBe("right");
    // A hex at 79 degrees is in the side arc, and one at 139 degrees in the rear arc.
    expect(firingArcOf(at, { column: 8, row: 5 })).toBe("right");
    expect(firingArcOf(at, { column: 7, row: 7 })).toBe("rear");
  });
});

describe("the attack direction (p. 119)", () => {
  it("gives the neighbours as the firing arcs do: front three, one side each, rear one", () => {
    expect(attackDirection(at, { column: 6, row: 5 })).toBe("front");
    expect(attackDirection(at, { column: 6, row: 6 })).toBe("right");
    expect(attackDirection(at, { column: 4, row: 6 })).toBe("left");
    expect(attackDirection(at, { column: 5, row: 6 })).toBe("rear");
  });

  it("draws its lines at 90 and 150 degrees, not at the firing arcs' 60 and 120", () => {
    // 79 degrees: the front hit zone, though it is a side firing arc.
    expect(attackDirection(at, { column: 8, row: 5 })).toBe("front");
    // 139 degrees: a side hit zone, though it is the rear firing arc.
    expect(attackDirection(at, { column: 7, row: 7 })).toBe("right");
    // 161 degrees: the rear hit zone.
    expect(attackDirection(at, { column: 6, row: 8 })).toBe("rear");
  });

  it("gives a hex on a white line to the zone a defender would pick (our reading)", () => {
    // Exactly 90 degrees: front. Exactly 150 degrees: side.
    expect(attackDirection(at, { column: 7, row: 5 })).toBe("front");
    expect(attackDirection(at, { column: 6, row: 7 })).toBe("right");
  });

  it("takes the feet, never the torso twist", () => {
    expect(attackDirection({ ...at }, { column: 5, row: 6 })).toBe("rear");
    expect(attackDirection({ ...mech({ twist: 1 }) }, { column: 6, row: 6 })).toBe("right");
  });

  it("reads the front column for a rear shot, because the table prints them together", () => {
    expect(hitColumn("rear")).toBe("front");
    expect(hitColumn("left")).toBe("left");
    expect(hitColumn("right")).toBe("right");
  });
});

describe("a weapon's own arcs (pp. 105-106)", () => {
  it("fires a torso weapon forward only, an arm weapon forward and to its side, a rear weapon rearward", () => {
    expect(weaponArcs(mech(), { location: "CT" }).arcs).toEqual(["front"]);
    expect(weaponArcs(mech(), { location: "LA" }).arcs).toEqual(["front", "left"]);
    expect(weaponArcs(mech(), { location: "RA" }).arcs).toEqual(["front", "right"]);
    expect(weaponArcs(mech(), { location: "CT", rear: true }).arcs).toEqual(["rear"]);
    expect(weaponCovers(mech(), { location: "RT" }, { column: 6, row: 6 })).toBe(false);
    expect(weaponCovers(mech(), { location: "RA" }, { column: 6, row: 6 })).toBe(true);
  });

  it("turns the upper body with a torso twist, and never the legs", () => {
    expect(weaponCovers(mech({ twist: 1 }), { location: "RT" }, { column: 6, row: 6 })).toBe(true);
    expect(weaponCovers(mech({ twist: 1 }), { location: "LL" }, { column: 6, row: 6 })).toBe(false);
  });

  it("fires flipped arms rearward instead of forward (p. 106)", () => {
    expect(weaponCovers(mech({ armsFlipped: true }), { location: "LA" }, { column: 5, row: 6 })).toBe(true);
    expect(weaponCovers(mech({ armsFlipped: true }), { location: "LA" }, { column: 5, row: 4 })).toBe(false);
    expect(weaponCovers(mech({ armsFlipped: true }), { location: "CT" }, { column: 5, row: 6 })).toBe(false);
  });

  it("fires a turret along the turret, and infantry all round", () => {
    const tank = mech({ role: "vehicle", turret: 3 });
    expect(weaponCovers(tank, { location: "t" }, { column: 5, row: 6 })).toBe(true);
    expect(weaponCovers(tank, { location: "f" }, { column: 5, row: 6 })).toBe(false);
    expect(weaponCovers(mech({ role: "infantry" }), {}, { column: 5, row: 6 })).toBe(true);
  });
});
