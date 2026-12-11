import { describe, expect, it } from "vitest";
import { hexDistance, lineOfSight, pointToHex, shotProblem, shotsOpen, armourLeft, fireAt, isOut, SHOT_DAMAGE } from "./fire";
import { centreOf, emptyMap, setHex } from "./format";
import type { BoardUnit } from "./units";

/** A flat 8 by 8 map of clear ground, so a shot test is about the shot and not the ground. */
const map = emptyMap("Test ground", 8, 8);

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
  it("lets a unit fire at an enemy in range with a clear line", () => {
    expect(shotProblem(map, [unit(), scout()], unit(), scout())).toBeNull();
  });

  it("refuses a unit on the same side, and a unit out of the fight", () => {
    const friend = scout({ side: 0 });
    expect(shotProblem(map, [unit(), friend], unit(), friend)).toBe("Stinger STG-3R is on your own side.");
    expect(shotProblem(map, [unit(), scout({ damage: 12 })], unit(), scout({ damage: 12 }))).toBe("Stinger STG-3R is already out of the fight.");
  });

  it("refuses a target beyond six hexes, and says how far it is", () => {
    const far = scout({ column: 1, row: 8 });
    expect(shotProblem(map, [unit(), far], unit(), far)).toBe("Stinger STG-3R is 7 hexes away. A shot reaches 6 hexes.");
  });

  it("refuses a shot through a building, and says what stops it", () => {
    const town = setHex(map, 1, 2, { terrain: "building" });
    const behind = scout({ column: 1, row: 4 });
    expect(shotProblem(town, [unit(), behind], unit(), behind)).toBe("Building at column 1, row 2 blocks the line of sight.");
  });

  it("lists the enemies a unit may fire at now", () => {
    const near = scout({ column: 2, row: 2 });
    const far = scout({ id: "s2", column: 1, row: 8 });
    expect(shotsOpen(map, [unit(), near, far], unit()).map((target) => target.id)).toEqual(["s1"]);
  });
});

describe("a shot that lands", () => {
  it("takes five points from the target's armour, and adds up over shots", () => {
    const first = fireAt([unit(), scout()], unit(), scout());
    expect(first.units[1]).toMatchObject({ damage: SHOT_DAMAGE });
    expect(first.line).toBe("Marauder MAD-3R fires at Stinger STG-3R: 5 points. Stinger STG-3R has 7 of 12 armour left.");
    const hurt = first.units[1]!;
    const second = fireAt(first.units, unit(), hurt);
    expect(armourLeft(second.units[1]!)).toBe(2);
  });

  it("takes a unit out when its damage reaches its armour", () => {
    const hurt = scout({ damage: 9 });
    const shot = fireAt([unit(), hurt], unit(), hurt);
    expect(isOut(shot.units[1]!)).toBe(true);
    expect(shot.line).toBe("Marauder MAD-3R fires at Stinger STG-3R: 5 points. Stinger STG-3R is out of the fight.");
  });

  it("reads a board kept before damage was tracked as unhurt", () => {
    const old: BoardUnit = { id: "m1", name: "Old 'Mech", tons: 50, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 4, spent: 0 };
    expect(isOut(old)).toBe(false);
    expect(armourLeft(old)).toBe(30);
  });
});
