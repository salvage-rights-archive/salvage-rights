import { describe, expect, it } from "vitest";
import { hexDistance, lineOfSight, pointToHex, shotProblem, shotsOpen, armourLeft, shoot, isOut } from "./fire";
import { centreOf, emptyMap, setHex } from "./format";
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";

/** A flat 8 by 8 map of clear ground, so a shot test is about the shot and not the ground. */
const map = emptyMap("Test ground", 8, 8);

/** A medium laser: 5 points, and nine hexes of reach. */
const laser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };

/** A small laser: 3 points, and three hexes of reach. */
const small: BoardWeapon = { name: "Small Laser", short: 1, medium: 2, long: 3, damage: 3 };

/** An LRM 20: twenty missiles of 1 point, in clusters of five. */
const lrm: BoardWeapon = { name: "LRM 20", short: 7, medium: 14, long: 21, damage: 1, missiles: 20 };

const unit = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: 1,
  row: 1,
  facing: 0,
  role: "mech",
  weight: "heavy",
  move: 4,
  spent: 0,
  armour: 45,
  damage: 0,
  weapons: [laser],
  ...patch,
});

const scout = (patch: Partial<BoardUnit> = {}): BoardUnit =>
  unit({ id: "s1", name: "Stinger STG-3R", tons: 20, side: 1, column: 3, row: 1, armour: 12, ...patch });

describe("the range between two hexes", () => {
  it("counts one per step, along the way a unit walks", () => {
    expect(hexDistance({ column: 1, row: 1 }, { column: 1, row: 2 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 2, row: 1 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 2, row: 2 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 1, row: 4 })).toBe(3);
    expect(hexDistance({ column: 1, row: 1 }, { column: 4, row: 1 })).toBe(3);
    expect(hexDistance({ column: 2, row: 2 }, { column: 2, row: 2 })).toBe(0);
  });

  it("finds the hex a point on the board falls in", () => {
    for (const place of [{ column: 1, row: 1 }, { column: 2, row: 3 }, { column: 5, row: 4 }]) {
      const middle = centreOf(place.column, place.row, 1);
      expect(pointToHex(middle.x, middle.y)).toEqual(place);
    }
  });
});

describe("the line of sight", () => {
  it("is clear over open ground, and the two ends are left out of it", () => {
    expect(lineOfSight(map, { column: 1, row: 1 }, { column: 1, row: 4 })).toEqual({ clear: true });
    expect(lineOfSight(map, { column: 1, row: 1 }, { column: 5, row: 5 })).toEqual({ clear: true });
  });

  it("is stopped by a building on the way, and says which hex", () => {
    const town = setHex(map, 1, 2, { terrain: "building" });
    expect(lineOfSight(town, { column: 1, row: 1 }, { column: 1, row: 4 })).toEqual({
      clear: false,
      blocker: { column: 1, row: 2 },
      why: "Building at column 1, row 2 blocks the line of sight.",
    });
    // A target standing in a building may still be fired at: the hex it holds does not block its own shot.
    expect(lineOfSight(town, { column: 1, row: 2 }, { column: 1, row: 4 })).toEqual({ clear: true });
  });

  it("is stopped by a cliff, and not by woods", () => {
    expect(lineOfSight(setHex(map, 1, 3, { terrain: "cliff" }), { column: 1, row: 1 }, { column: 1, row: 4 }).clear).toBe(false);
    expect(lineOfSight(setHex(map, 1, 3, { terrain: "woods" }), { column: 1, row: 1 }, { column: 1, row: 4 }).clear).toBe(true);
  });
});

describe("whether a shot may be taken", () => {
  it("lets a unit fire at an enemy its weapon reaches, with a clear line", () => {
    expect(shotProblem(map, [unit(), scout()], unit(), scout())).toBeNull();
  });

  it("refuses a unit on the same side, and a unit out of the fight", () => {
    const friend = scout({ side: 0 });
    expect(shotProblem(map, [unit(), friend], unit(), friend)).toBe("Stinger STG-3R is on your own side.");
    expect(shotProblem(map, [unit(), scout({ damage: 12 })], unit(), scout({ damage: 12 }))).toBe("Stinger STG-3R is already out of the fight.");
  });

  it("refuses a target beyond the reach of every weapon on the unit, and says how far each goes", () => {
    const far = scout({ column: 1, row: 8 });
    expect(shotProblem(map, [unit({ weapons: [small] }), far], unit({ weapons: [small] }), far)).toBe(
      "Stinger STG-3R is 7 hexes away. The longest weapon on Marauder MAD-3R reaches 3 hexes.",
    );
    // The medium laser reaches nine hexes, so the same target is a shot for that unit when its arms are flipped.
    expect(shotProblem(map, [unit({ armsFlipped: true }), far], unit({ armsFlipped: true }), far)).toBeNull();
  });

  it("fires from the flank into that side's column of the hit location table", () => {
    // The target faces north on 5,5, so the hex on 6,6 is its right side.
    const target = scout({ column: 5, row: 5, facing: 0 });
    const shooter = unit({ column: 6, row: 6 });
    expect(shotProblem(map, [shooter, target], shooter, target)).toBeNull();
    expect(shoot([shooter, target], shooter, target, 5, map).line).toMatch(/right arc/);
  });

  it("fires from behind only with flipped arms", () => {
    // The shooter on 5,5 faces north, so the enemy on 5,6 stands behind it.
    const target = scout({ column: 5, row: 6, facing: 0 });
    const shooter = unit({ column: 5, row: 5 });
    expect(shotProblem(map, [shooter, target], shooter, target)).toBe(
      "Stinger STG-3R is behind Marauder MAD-3R. A 'Mech fires into its rear arc only with flipped arms.",
    );
    const flipped = unit({ column: 5, row: 5, armsFlipped: true, weapons: [small] });
    expect(shotProblem(map, [flipped, target], flipped, target)).toBeNull();
  });

  it("names the arc on a miss as well as on a hit, so the table reads the same sentence either way", () => {
    const target = scout({ column: 5, row: 5, facing: 0 });
    const shooter = unit({ column: 6, row: 6 });
    for (const seed of [1, 5, 9, 13]) {
      expect(shoot([shooter, target], shooter, target, seed, map).line).toMatch(/right arc/);
    }
  });

  it("refuses a shot into the rear arc unless the 'Mech has flipped its arms (p. 98)", () => {
    const behind = scout({ column: 1, row: 8 });
    expect(shotProblem(map, [unit(), behind], unit(), behind)).toBe(
      "Stinger STG-3R is behind Marauder MAD-3R. A 'Mech fires into its rear arc only with flipped arms.",
    );
  });

  it("refuses a unit with no weapon the board can read, and a unit that has fired", () => {
    expect(shotProblem(map, [unit({ weapons: [] }), scout()], unit({ weapons: [] }), scout())).toBe(
      "Marauder MAD-3R carries no weapon the board can read.",
    );
    expect(shotProblem(map, [unit({ fired: true }), scout()], unit({ fired: true }), scout())).toBe("Marauder MAD-3R has fired this turn.");
  });

  it("refuses a shot through a building, and says what stops it", () => {
    const town = setHex(map, 1, 2, { terrain: "building" });
    const behind = scout({ column: 1, row: 4 });
    expect(shotProblem(town, [unit(), behind], unit(), behind)).toBe("Building at column 1, row 2 blocks the line of sight.");
  });

  it("lists the enemies a unit may fire at now", () => {
    const near = scout({ column: 2, row: 2 });
    const far = scout({ id: "s2", column: 1, row: 8 });
    expect(shotsOpen(map, [unit({ weapons: [small] }), near, far], unit({ weapons: [small] })).map((target) => target.id)).toEqual(["s1"]);
  });
});

describe("a shot that rolls the attack", () => {
  /** The dice decide, so a test finds a hit and a miss by trying seeds. */
  const shots = (weapons = [laser]) => Array.from({ length: 40 }, (_, i) => shoot([unit({ weapons }), scout()], unit({ weapons }), scout(), i + 1));

  it("rolls Gunnery 4 plus the range and movement rows, and can miss", () => {
    const all = shots();
    const hit = all.find((one) => one.line.includes("a hit"));
    const miss = all.find((one) => one.line.includes("a miss"));
    expect(hit?.line).toContain("Gunnery 4 + short range 0 (p. 118) + movement 0 (p. 117) = 4; rolled");
    expect(hit?.line).toContain("5 points in groups of five: ");
    expect(miss?.line).toMatch(/rolled \d+, a miss\./);
    expect(hit?.units[0]).toMatchObject({ fired: true });
  });

  it("adds the target's movement and the woods of its hex", () => {
    const moved = scout({ spent: 5 });
    const town = setHex(map, 3, 1, { terrain: "woods" });
    const shot = shoot([unit(), moved], unit(), moved, 5, town);
    expect(shot.line).toContain("+ movement 2 (p. 117) + woods 1 (p. 117) = 7;");
  });

  it("reads a launcher's tubes on the Cluster Hits Table (p. 113)", () => {
    const hit = shots([lrm]).find((one) => one.line.includes("tubes hit (p. 113)"));
    expect(hit?.line).toMatch(/\d+ of 20 tubes hit \(p\. 113\)\. \d+ points in groups of five: /);
  });

  it("adds the heat row of p. 118, and carries the shot's heat to the next one", () => {
    const hotLaser = { ...laser, heat: 3 };
    const hot = unit({ heat: 8, weapons: [hotLaser] });
    const shot = shoot([hot, scout()], hot, scout(), 4);
    expect(shot.line).toContain("+ heat 8 1 (p. 118)");
    // A medium laser adds 3 heat, so the shooter carries 11 into its next shot.
    expect(shot.units[0]?.heat).toBe(11);
  });

  it("refuses a rack whose cluster column is not entered", () => {
    const odd = { ...lrm, name: "MRM 3", missiles: 3 };
    const shot = shoot([unit({ weapons: [odd] }), scout()], unit({ weapons: [odd] }), scout(), 5);
    expect(shot.line).toBe("MRM 3 carries 3 tubes, and the board has no column for that rack on the Cluster Hits Table (p. 113). Entered racks: 2, 4, 5, 6, 8, 10, 15, 20, 30 and 40.");
    expect(shot.units[1]).toMatchObject({ damage: 0 });
  });

  it("takes a unit out when its damage reaches its armour", () => {
    const hurt = scout({ damage: 9 });
    const hit = Array.from({ length: 40 }, (_, i) => shoot([unit(), hurt], unit(), hurt, i + 1)).find((one) => one.line.includes("a hit"));
    expect(isOut(hit?.units[1] ?? hurt)).toBe(true);
    expect(hit?.line).toContain("is out of the fight.");
  });

  it("reads a board kept before damage was tracked as unhurt", () => {
    const old: BoardUnit = { id: "m1", name: "Old 'Mech", tons: 50, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 4, spent: 0 };
    expect(isOut(old)).toBe(false);
    expect(armourLeft(old)).toBe(30);
  });
});
