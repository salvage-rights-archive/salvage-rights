import { describe, expect, it } from "vitest";
import { hexAt, setHex } from "./format";
import { haldenCrossing } from "./sample-maps";
import {
  FACINGS,
  addUnit,
  bodyOf,
  facingAngle,
  facingLabel,
  kindLabel,
  normaliseFacing,
  placementProblem,
  readBoard,
  startsOnSide,
  turn,
  turnUnit,
  unitAt,
  weightOf,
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
  role: "mech",
  move: 5,
  spent: 0,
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

describe("what a unit is", () => {
  it("reads a 'Mech's weight class from its tonnage, by the Classic ranges", () => {
    expect([20, 35, 40, 55, 60, 75, 80, 100].map(weightOf)).toEqual([
      "light",
      "light",
      "medium",
      "medium",
      "heavy",
      "heavy",
      "assault",
      "assault",
    ]);
  });

  it("reads a quad, a tripod and a LAM from the record's own words", () => {
    expect(bodyOf("quad")).toBe("quad");
    expect(bodyOf("Tripod")).toBe("tripod");
    expect(bodyOf("LAM")).toBe("lam");
    expect(bodyOf("biped")).toBe("biped");
    expect(bodyOf(undefined)).toBe("biped");
  });

  it("says a unit's kind in words, for the board and the list", () => {
    expect(kindLabel({ role: "mech", weight: "heavy", body: "quad" })).toBe("heavy quad 'Mech");
    expect(kindLabel({ role: "mech", weight: "light" })).toBe("light 'Mech");
    expect(kindLabel({ role: "vtol", weight: "light" })).toBe("light VTOL");
    expect(kindLabel({ role: "artillery", weight: "assault" })).toBe("assault artillery");
    expect(kindLabel({ role: "infantry" })).toBe("infantry");
  });

  it("keeps the role, weight and body it was given, and reads an old board as 'Mechs", () => {
    const kept = readBoard(map, { units: [{ ...unit(), role: "vehicle", weight: "assault", body: "lam" }] });
    expect(kept.units[0]).toMatchObject({ role: "vehicle", weight: "assault", body: "lam" });
    const old = { id: "m1", name: "Stinger STG-3R", tons: 20, side: 0, column: red.column, row: red.row, facing: 0 };
    expect(readBoard(map, { units: [old] }).units[0]).toMatchObject({ role: "mech" });
    expect(readBoard(map, { units: [{ ...unit(), role: "submarine" }] }).units[0]?.role).toBe("mech");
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

  it("keeps the damage a shared board carries: slots hit, the warrior, shutdown, waiting rolls, a vehicle's and a platoon's state", () => {
    const damaged = unit({
      slots: { HD: [{ kind: "cockpit", label: "Cockpit", hit: true }, { kind: "ammo", label: "AC/20 Ammo", mount: "a1", boom: 100, perShot: 20 }] },
      pilotHits: 2,
      unconscious: true,
      shutdown: true,
      phaseDamage: 12,
      pending: [{ label: "the gyro hit", modifier: 3 }, { label: "the left leg destroyed", modifier: 0, fall: true, pilotModifier: 0 }],
    });
    const tank = unit({
      id: "v1",
      column: blue.column,
      row: blue.row,
      side: 1,
      role: "vehicle",
      vehicle: { motive: "hover", fusion: false, cruise: 8, motiveHits: ["minor"], crits: ["Sensors"], stunned: true, immobile: true, ammo: 40, case: true },
    });
    const read = readBoard(map, JSON.parse(JSON.stringify({ units: [damaged, tank] })));
    expect(read.units[0]).toMatchObject(damaged);
    expect(read.units[1]?.vehicle).toEqual(tank.vehicle);
    const platoon = unit({ role: "infantry", troopers: { left: 20, full: 28, divisor: 2, mechanized: true } });
    expect(readBoard(map, { units: [platoon] }).units[0]?.troopers).toEqual(platoon.troopers);
  });

  it("reads nothing at all as an empty board, not a failure", () => {
    expect(readBoard(map, undefined)).toEqual({ units: [], dropped: 0 });
    expect(readBoard(map, { units: "none" })).toEqual({ units: [], dropped: 0 });
  });
});
