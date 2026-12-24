import { describe, expect, it } from "vitest";
import { emptyMap, setHex } from "./format";
import { endOfTurn, facingBetween, heatAfter, jumpProblem, jumpingMP, legalSteps, moveHeat, moveMode, moveUnit, payTurn, remaining, resetMovement, runningMP, stepCost, stuckProblem, turnProblem, turnSides, walkingMP } from "./move";
import { testMech, withHits } from "./test-mech";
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

describe("movement after damage and heat (pp. 122, 126-128, 159)", () => {
  it("halves the Walking MP for a hip, takes 1 for each other leg actuator, and takes heat's share", () => {
    expect(walkingMP(testMech())).toBe(4);
    expect(walkingMP(withHits(testMech({ move: 5 }), "LL", 0))).toBe(3);
    expect(walkingMP(withHits(testMech({ move: 5 }), "LL", 0, 3))).toBe(2);
    expect(walkingMP(withHits(withHits(testMech(), "LL", 0), "RL", 0))).toBe(0);
    expect(walkingMP(withHits(testMech(), "RL", 1, 2))).toBe(2);
    expect(walkingMP(testMech({ heat: 10 }))).toBe(2);
    expect(runningMP(testMech({ heat: 10 }))).toBe(3);
  });

  it("leaves a 'Mech with a leg destroyed 1 MP and no running, and none with both (p. 122)", () => {
    const one = testMech({ move: 6, locations: { ...testMech().locations, LL: { armor: 0, structure: 0 } } });
    expect(walkingMP(one)).toBe(1);
    expect(runningMP(one)).toBe(1);
    const both = { ...one, locations: { ...one.locations, RL: { armor: 0, structure: 0 } } };
    expect(walkingMP(both)).toBe(0);
  });

  it("stops a shut-down 'Mech, an unconscious warrior and an immobile vehicle (pp. 41, 160, 193)", () => {
    expect(remaining(testMech({ shutdown: true }))).toBe(0);
    expect(stuckProblem(testMech({ unconscious: true }))).toContain("unconscious");
    expect(stepCost(map, [], testMech({ column: 1, row: 1, shutdown: true }), { column: 1, row: 2 })).toMatchObject({ ok: false });
    const tank = unit({ role: "vehicle", vehicle: { motive: "tracked", fusion: true, cruise: 4, immobile: true } });
    expect(remaining(tank)).toBe(0);
  });

  it("counts the jump jets left (p. 127)", () => {
    expect(jumpingMP(testMech())).toBe(1);
    expect(jumpingMP(withHits(testMech(), "RT", 3))).toBe(0);
    expect(jumpProblem(withHits(testMech(), "RT", 3))).toContain("no jump jets left");
  });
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

  it("charges one point for each level changed, up or down, at most two a hex for a 'Mech (p. 48)", () => {
    const hill = setHex(map, 2, 1, { elevation: 2 });
    expect(stepCost(hill, [unit()], unit(), { column: 2, row: 1 })).toEqual({ ok: true, cost: 4, facing: 1 });

    const high = setHex(map, 1, 1, { elevation: 2 });
    const down = stepCost(high, [unit()], unit({ facing: 1 }), { column: 2, row: 1 });
    expect(down).toEqual({ ok: true, cost: 3, facing: 1 });

    const cliff = setHex(map, 2, 1, { elevation: 3 });
    expect(stepCost(cliff, [unit()], unit({ facing: 1 }), { column: 2, row: 1 })).toEqual({
      ok: false,
      problem: "That hex is 3 levels away; Marauder MAD-3R may change at most 2 levels a hex (p. 48).",
    });
  });

  it("charges water its cost and its depth as levels (pp. 48, 52), and keeps a running unit out of it (p. 53)", () => {
    const ford = setHex(map, 2, 1, { terrain: "depth-1" });
    // 1 base + 1 for Depth 1 + 1 level down.
    expect(stepCost(ford, [unit({ facing: 1 })], unit({ facing: 1 }), { column: 2, row: 1 })).toEqual({ ok: true, cost: 3, facing: 1 });
    const pool = setHex(map, 2, 1, { terrain: "depth-2" });
    // 1 base + 3 for Depth 2 + 2 levels down: a 'Mech must walk all 6, as a running one may not enter.
    const strider = unit({ facing: 1, move: 6 });
    expect(stepCost(pool, [strider], strider, { column: 2, row: 1 })).toEqual({ ok: true, cost: 6, facing: 1 });
    expect(stepCost(pool, [unit({ facing: 1 })], unit({ facing: 1 }), { column: 2, row: 1 })).toMatchObject({ ok: false });
    const running = unit({ facing: 1, spent: 4 });
    expect(stepCost(ford, [running], running, { column: 2, row: 1 })).toEqual({
      ok: false,
      problem: "That step would make Marauder MAD-3R run, and a running unit may not enter water of Depth 1 or deeper (p. 53).",
    });
  });

  it("jumps one point a hex whatever the ground, and never mixes a jump with a walk (p. 53)", () => {
    const jumper = unit({ jump: 3 });
    const wooded = setHex(map, 1, 2, { terrain: "woods" });
    expect(stepCost(wooded, [jumper], jumper, { column: 1, row: 2 }, true)).toEqual({ ok: true, cost: 1, facing: 3 });
    expect(jumpProblem(unit())).toBe("Marauder MAD-3R has no Jumping MP.");
    expect(jumpProblem(unit({ jump: 3, spent: 1 }))).toContain("may not combine movement modes (p. 53)");
    const landed = unit({ jump: 3, spent: 1, jumped: true });
    expect(stepCost(map, [landed], landed, { column: 2, row: 1 })).toEqual({
      ok: false,
      problem: "Marauder MAD-3R jumped this turn, and a unit may not combine movement modes (p. 53).",
    });
    expect(remaining(landed)).toBe(2);
    expect(moveMode(landed)).toBe("jumped");
  });

  it("names the movement mode from the points spent: walking up to the Walking MP, running past it", () => {
    expect(runningMP(unit())).toBe(8);
    expect(moveMode(unit())).toBe("stationary");
    expect(moveMode(unit({ spent: 5 }))).toBe("walked");
    expect(moveMode(unit({ spent: 6 }))).toBe("ran");
  });

  it("charges 1 point a hexside to turn in place, free after a jump (pp. 50, 53)", () => {
    expect(turnProblem(unit())).toBeNull();
    expect(turnProblem(unit({ spent: 8 }))).toContain("costs 1 MP per hexside (p. 50)");
    expect(payTurn([unit()], unit())[0]?.spent).toBe(1);
    expect(payTurn([unit({ jumped: true, jump: 3, spent: 3 })], unit({ jumped: true, jump: 3, spent: 3 }))[0]?.spent).toBe(3);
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

    const tired = unit({ spent: 7 });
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
    // Walking MP 5 gives Running MP 8 (p. 53).
    expect(remaining(after!)).toBe(6);
    // The list it came from is left as it was.
    expect(before).toMatchObject({ column: 1, row: 1, spent: 0 });
  });

  it("builds heat by the way a 'Mech moved (p. 159)", () => {
    expect(moveHeat(unit())).toBe(0);
    expect(moveHeat(unit({ spent: 3 }))).toBe(1);
    expect(moveHeat(unit({ spent: 7 }))).toBe(2);
    expect(moveHeat(unit({ jump: 5, spent: 2, hexes: 2, jumped: true }))).toBe(3);
    expect(moveHeat(unit({ jump: 5, spent: 5, hexes: 5, jumped: true }))).toBe(5);
    expect(moveHeat(unit({ role: "vehicle", spent: 3 }))).toBe(0);
  });

  it("builds more heat with an XXL engine and less with improved jump jets; together the two cancel out (TO:AUE, Total Warfare)", () => {
    const jumped = (hexes: number, patch: Partial<BoardUnit>) => moveHeat(unit({ jump: 8, spent: hexes, hexes, jumped: true, ...patch }));
    const hot = { hotEngine: true };
    expect([moveHeat(unit(hot)), moveHeat(unit({ ...hot, spent: 3 })), moveHeat(unit({ ...hot, spent: 7 }))]).toEqual([2, 4, 6]);
    expect([jumped(2, hot), jumped(5, hot)]).toEqual([6, 10]);
    const improved = { improvedJets: true };
    expect([jumped(2, improved), jumped(7, improved), jumped(8, improved)]).toEqual([3, 4, 4]);
    expect([jumped(2, { ...hot, ...improved }), jumped(5, { ...hot, ...improved })]).toEqual([3, 5]);
    expect(moveHeat(unit({ ...improved, spent: 7 }))).toBe(2);
    expect(heatAfter(unit({ ...hot, spent: 7, heat: 10, sinks: 10, shutdown: true }))).toBe(0);
  });

  it("ends one side's turn: its heat less its sinks, its torso forward; the other side moves and fires afresh", () => {
    const ending = unit({ spent: 7, heat: 4, heatBuilt: 10, sinks: 10, twist: 1, armsFlipped: true, hexes: 3 });
    const starting = unit({ id: "m2", side: 1, column: 3, row: 3, spent: 4, hexes: 2, jumped: true, fired: true });
    const [first, second] = endOfTurn([ending, starting], 0);
    // 4 carried + 10 from fire + 2 for running - 10 sinks.
    expect(first).toMatchObject({ heat: 6, twist: 0, armsFlipped: false, spent: 7, hexes: 3 });
    expect(first?.heatBuilt).toBeUndefined();
    expect(second).toMatchObject({ spent: 0, jumped: false, fired: false });
    expect(second?.hexes).toBeUndefined();
  });

  it("adds a damaged engine's heat and leaves out the heat sinks destroyed; a shut-down 'Mech builds none (pp. 127, 159-160)", () => {
    const engine = withHits(testMech({ heat: 0, sinks: 10 }), "CT", 0);
    expect(heatAfter(engine)).toBe(0);
    expect(heatAfter({ ...engine, heatBuilt: 8 })).toBe(3);
    const sinks = withHits(testMech({ heat: 0, sinks: 10, heatBuilt: 10 }), "RT", 2);
    expect(heatAfter(sinks)).toBe(2);
    expect(heatAfter({ ...engine, heat: 20, heatBuilt: 8, shutdown: true })).toBe(10);
  });

  it("clears a vehicle's stunned crew and jammed weapons at the end of its own turn (our reading of p. 195)", () => {
    const tank = unit({ role: "vehicle", vehicle: { motive: "tracked", fusion: true, cruise: 4, stunned: true, crits: ["Turret Jam", "Sensors"] }, weapons: [{ name: "AC/10", short: 5, medium: 10, long: 15, damage: 10, jammed: true }] });
    const [after] = endOfTurn([tank], 0);
    expect(after?.vehicle).toEqual({ motive: "tracked", fusion: true, cruise: 4, crits: ["Sensors"] });
    expect(after?.weapons?.[0]?.jammed).toBeUndefined();
  });

  it("gives every unit its movement points back for a new turn", () => {
    const list = resetMovement([unit({ spent: 3 }), unit({ id: "m2", column: 2, row: 2, spent: 1 })]);
    expect(list.map((held) => held.spent)).toEqual([0, 0]);
  });
});
