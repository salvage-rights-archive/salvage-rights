import { describe, expect, it } from "vitest";
import { hexAt, setHex } from "./format";
import { haldenCrossing } from "./sample-maps";
import {
  FACINGS,
  addUnit,
  facingAngle,
  facingLabel,
  normaliseFacing,
  placementProblem,
  readBoard,
  startsOnSide,
  turn,
  turnUnit,
  unitAt,
  withoutUnit,
  type BoardUnit,
} from "./units";

const map = haldenCrossing();
// The starting hexes come from the map itself, so a changed sample map cannot make a test lie.
const red = map.deploy[0].hexes[0]!;
const blue = map.deploy[1].hexes[0]!;

const unit = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: red.column,
  row: red.row,
  facing: 0,
  ...patch,
});

describe("a unit's facing", () => {
  it("names the six sides of a flat-topped hex, clockwise from the top of the board", () => {
    expect(FACINGS).toEqual(["North", "North-east", "South-east", "South", "South-west", "North-west"]);
    expect(facingLabel(0)).toBe("North");
    expect(facingLabel(3)).toBe("South");
    // North points up the drawing and south points down it.
    expect(facingAngle(0)).toBe(270);
    expect(facingAngle(3)).toBe(90);
  });

  it("turns by a side and stays on the six, whichever way it is turned", () => {
    expect(turn(0, 1)).toBe(1);
    expect(turn(0, -1)).toBe(5);
    expect(turn(5, 1)).toBe(0);
    expect(turn(2, 3)).toBe(5);
    expect(normaliseFacing(7)).toBe(1);
    expect(normaliseFacing(-1)).toBe(5);
    expect(normaliseFacing(2.7)).toBe(2);
  });
});

describe("putting a 'Mech on the board", () => {
  it("allows a hex of its own side, and says why it refuses the others", () => {
    expect(placementProblem(map, [], 0, red.column, red.row)).toBeNull();
    expect(placementProblem(map, [], 0, blue.column, blue.row)).toMatch(/is not a Red starting hex\.$/);
    expect(placementProblem(map, [], 0, map.columns + 1, 1)).toBe("That hex is off the map.");
    expect(placementProblem(map, [unit()], 0, red.column, red.row)).toBe(
      `Column ${String(red.column)}, row ${String(red.row)} already holds Marauder MAD-3R.`,
    );
  });

  it("says no to ground a 'Mech cannot stand on, even when its zone lists the hex", () => {
    const wet = setHex(map, red.column, red.row, { terrain: "water" });
    expect(placementProblem(wet, [], 0, red.column, red.row)).toMatch(/cannot start on water at column/);
    expect(hexAt(wet, red.column, red.row)?.terrain).toBe("water");
  });

  it("keeps one unit to a hex and finds the unit on a hex", () => {
    const first = unit();
    const second = unit({ id: "m2", name: "Locust LCT-1V", tons: 20 });
    const list = addUnit(addUnit([], first), second);
    expect(list).toHaveLength(1);
    expect(list[0]?.name).toBe("Locust LCT-1V");
    expect(unitAt(list, red.column, red.row)?.id).toBe("m2");
    expect(unitAt(list, blue.column, blue.row)).toBeUndefined();
  });

  it("takes a unit off one hex and turns only that unit", () => {
    const a = unit();
    const b = unit({ id: "m2", column: blue.column, row: blue.row, side: 1 });
    const list = [a, b];
    expect(turnUnit(list, blue.column, blue.row, 1).map((one) => one.facing)).toEqual([0, 1]);
    // Turning a hex with no unit on it changes nothing.
    expect(turnUnit(list, red.column, red.row + 1, 1)).toEqual([a, b]);
    expect(withoutUnit(list, red.column, red.row)).toEqual([b]);
  });

  it("names a side's starting hexes from the map", () => {
    expect(startsOnSide(map, 0, red.column, red.row)).toBe(true);
    expect(startsOnSide(map, 0, blue.column, blue.row)).toBe(false);
    expect(startsOnSide(map, 1, blue.column, blue.row)).toBe(true);
  });
});

describe("reading a board kept on the device", () => {
  it("reads a good board as it was saved", () => {
    const saved = { units: [unit({ facing: 4 }), unit({ id: "m2", column: blue.column, row: blue.row, side: 1 })] };
    const read = readBoard(map, saved);
    expect(read.dropped).toBe(0);
    expect(read.units.map((one) => [one.id, one.facing])).toEqual([["m1", 4], ["m2", 0]]);
  });

  it("drops what no longer fits the map, what shares a hex, and what is not a unit, and counts them", () => {
    const saved = {
      units: [
        unit(),
        unit({ id: "twin" }),
        unit({ id: "off", column: 99 }),
        { id: "bad", name: "No facing", tons: 20, side: 0, column: red.column, row: red.row, facing: "north" },
        "not a unit",
      ],
    };
    const read = readBoard(map, saved);
    expect(read.units).toHaveLength(1);
    expect(read.dropped).toBe(4);
  });

  it("reads nothing at all as an empty board, not a failure", () => {
    expect(readBoard(map, undefined)).toEqual({ units: [], dropped: 0 });
    expect(readBoard(map, { units: "none" })).toEqual({ units: [], dropped: 0 });
  });
});
