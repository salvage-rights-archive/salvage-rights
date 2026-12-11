import { describe, expect, it } from "vitest";
import { emptyMap, setHex } from "./format";
import { facingBetween, legalSteps, moveUnit, remaining, resetMovement, stepCost, turnSides } from "./move";
import type { BoardUnit } from "./units";

/** A flat 4 by 4 map of clear ground, with a unit on column 1, row 1 facing north. */
const map = emptyMap("Test ground", 4, 4);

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
  move: 5,
  spent: 0,
  ...patch,
});

describe("the facing a move leaves by", () => {
  it("names the side of the hex the unit goes out of", () => {
    expect(facingBetween({ column: 1, row: 1 }, { column: 1, row: 2 })).toBe(3);
    expect(facingBetween({ column: 1, row: 1 }, { column: 2, row: 1 })).toBe(1);
    expect(facingBetween({ column: 1, row: 1 }, { column: 2, row: 2 })).toBe(2);
  });

  it("counts the sides turned the short way round", () => {
    expect(turnSides(0, 0)).toBe(0);
    expect(turnSides(0, 1)).toBe(1);
    expect(turnSides(0, 4)).toBe(2);
    expect(turnSides(0, 3)).toBe(3);
    expect(turnSides(3, 0)).toBe(3);
    expect(turnSides(1, 5)).toBe(2);
  });
});

describe("the cost of one step", () => {
  it("charges the ground's cost and one point for each side turned", () => {
    // Clear ground is one point; the unit faces north and turns three sides to face south.
    const south = stepCost(map, [unit()], unit(), { column: 1, row: 2 });
    expect(south).toEqual({ ok: true, cost: 4, facing: 3 });

    // North-east is one side away, so two points.
    const northEast = stepCost(map, [unit()], unit(), { column: 2, row: 1 });
    expect(northEast).toEqual({ ok: true, cost: 2, facing: 1 });
  });

  it("charges the ground's own cost: woods cost two points", () => {
    const wooded = setHex(map, 2, 2, { terrain: "woods" });
    const step = stepCost(wooded, [unit()], unit(), { column: 2, row: 2 });
    expect(step).toEqual({ ok: true, cost: 4, facing: 2 });
  });

  it("charges one point for each level climbed, and nothing for going down", () => {
    const hill = setHex(map, 2, 1, { elevation: 2 });
    expect(stepCost(hill, [unit()], unit(), { column: 2, row: 1 })).toEqual({ ok: true, cost: 4, facing: 1 });

    const high = setHex(map, 1, 1, { elevation: 2 });
    const down = stepCost(high, [unit()], unit({ facing: 1 }), { column: 2, row: 1 });
    expect(down).toEqual({ ok: true, cost: 1, facing: 1 });
  });

  it("refuses ground a unit cannot stand on, and a hex another unit holds", () => {
    const river = setHex(map, 2, 1, { terrain: "water" });
    expect(stepCost(river, [unit()], unit(), { column: 2, row: 1 })).toEqual({
      ok: false,
      problem: "A unit cannot enter water.",
    });

    const held = unit({ id: "m2", name: "Locust LCT-1V", column: 2, row: 2 });
    expect(stepCost(map, [unit(), held], unit(), { column: 2, row: 2 })).toEqual({
      ok: false,
      problem: "Column 2, row 2 already holds Locust LCT-1V.",
    });
  });

  it("refuses a hex that is not beside the unit, and a step it cannot pay for", () => {
    expect(stepCost(map, [unit()], unit(), { column: 3, row: 3 })).toEqual({
      ok: false,
      problem: "A unit moves one hex at a time, to a hex that shares an edge.",
    });

    const tired = unit({ spent: 4 });
    expect(stepCost(map, [tired], tired, { column: 2, row: 1 })).toEqual({
      ok: false,
      problem: "That move costs 2 movement points; Marauder MAD-3R has 1 left.",
    });
  });

  it("lists the hexes a unit may move to now", () => {
    const steps = legalSteps(map, [unit()], unit());
    expect(steps.map((step) => `${String(step.place.column)},${String(step.place.row)}:${String(step.cost)}`)).toEqual([
      "1,2:4",
      "2,1:2",
      "2,2:3",
    ]);
  });
});

describe("moving a unit", () => {
  it("puts the unit on the new hex, facing the way it went, with the points spent", () => {
    const before = unit();
    const step = stepCost(map, [before], before, { column: 2, row: 1 });
    if (!step.ok) throw new Error(step.problem);
    const [after] = moveUnit([before], before, { column: 2, row: 1 }, step);
    expect(after).toMatchObject({ column: 2, row: 1, facing: 1, spent: 2 });
    expect(remaining(after!)).toBe(3);
    // The list it came from is left as it was.
    expect(before).toMatchObject({ column: 1, row: 1, spent: 0 });
  });

  it("gives every unit its movement points back for a new turn", () => {
    const list = resetMovement([unit({ spent: 3 }), unit({ id: "m2", column: 2, row: 2, spent: 1 })]);
    expect(list.map((held) => held.spent)).toEqual([0, 0]);
  });
});
