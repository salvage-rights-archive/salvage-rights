import { describe, expect, it } from "vitest";
import { rollDice } from "@salvage-rights/shared";
import { act, alphaStrikeTable, newTable, view } from "./alpha-strike";
import type { AlphaStrikeState, AsTableUnit } from "./alpha-strike";

/** Applies an action the table must accept. */
function run(state: AlphaStrikeState, seat: number, id: string, target?: string, value?: number): AlphaStrikeState {
  const result = act(state, { seat, id, ...(target === undefined ? {} : { target }), ...(value === undefined ? {} : { value }) });
  if ("error" in result) throw new Error(`The table refused ${id}: ${result.error}`);
  return result.state;
}

/** The reason the table gives for refusing an action. */
function refusal(state: AlphaStrikeState, seat: number, id: string, target?: string, value?: number): string {
  const result = act(state, { seat, id, ...(target === undefined ? {} : { target }), ...(value === undefined ? {} : { value }) });
  return "error" in result ? result.error : "";
}

const start = (seed = 1234): AlphaStrikeState => newTable(["Red", "Blue"], seed);
function unit(state: AlphaStrikeState, side: 0 | 1, index: number): AsTableUnit {
  const found = state.sides[side].units[index];
  if (!found) throw new Error(`The table has no unit at ${String(side)}:${String(index)}`);
  return found;
}

describe("a new Alpha Strike table", () => {
  it("has two sides of two units, the same numbers on both, and the first seat to move", () => {
    const state = start();
    expect(state.turn).toBe(1);
    expect(state.active).toBe(0);
    expect(state.sides).toHaveLength(2);
    expect(state.sides[0].name).toBe("Red");
    expect(state.sides[1].name).toBe("Blue");
    expect(state.sides[0].units).toHaveLength(2);
    expect(state.sides[1].units).toHaveLength(2);
    expect(state.sides[0].units[0]).toEqual(state.sides[1].units[0]);
    expect(unit(state, 0, 0)).toMatchObject({ name: "Medium BattleMech", armor: 6, armorMax: 6, structure: 3, structureMax: 3, heat: 0, skill: 4 });
    expect(state.log[0]).toMatch(/A new Alpha Strike table: Red and Blue, turn 1\./);
  });
});

describe("damage", () => {
  it("soaks armor first, then structure", () => {
    const hit = run(start(), 0, "damage", "1:0", 8);
    expect(unit(hit, 1, 0)).toMatchObject({ armor: 0, structure: 1, destroyed: false });
    const more = run(hit, 0, "damage", "1:0", 1);
    expect(unit(more, 1, 0)).toMatchObject({ armor: 0, structure: 0, destroyed: true });
    expect(more.log[0]).toMatch(/Blue's Medium BattleMech takes 1 damage: ARM 0\/6, S 0\/3 — destroyed\./);
  });

  it("says a destroyed unit takes no more damage", () => {
    const state = run(start(), 0, "damage", "1:0", 20);
    expect(unit(state, 1, 0).destroyed).toBe(true);
    expect(refusal(state, 0, "damage", "1:0", 1)).toMatch(/already destroyed/);
  });

  it("refuses a hit with no unit or no useful number", () => {
    const state = start();
    expect(refusal(state, 0, "damage", "4:0", 1)).toMatch(/Choose a unit/);
    expect(refusal(state, 0, "damage", "1:0", 0)).toMatch(/1 to 20 points/);
    expect(refusal(state, 0, "damage", "1:0", 1.5)).toMatch(/1 to 20 points/);
  });
});

describe("heat", () => {
  it("stays on the 0 to 4 scale", () => {
    let state = start();
    state = run(state, 0, "heat", "0:0", 1);
    state = run(state, 0, "heat", "0:0", 1);
    expect(unit(state, 0, 0).heat).toBe(2);
    state = run(state, 0, "heat", "0:0", -1);
    state = run(state, 0, "heat", "0:0", -1);
    state = run(state, 0, "heat", "0:0", -1);
    expect(unit(state, 0, 0).heat).toBe(0);
    expect(state.log[0]).toMatch(/stays at heat 0/);
  });

  it("is tracked by a 'Mech only, and by its own seat", () => {
    const state = start();
    expect(refusal(state, 0, "heat", "0:1", 1)).toMatch(/does not track heat/);
    expect(refusal(state, 0, "heat", "1:0", 1)).toMatch(/your own units only/);
    expect(refusal(state, 0, "heat", "0:0", 2)).toMatch(/up by 1 or down by 1/);
  });

  it("rolls the shutdown check at heat 4 and keeps the same roll for the same seed", () => {
    const first = [0, 1, 2, 3].reduce((state) => run(state, 0, "heat", "0:0", 1), start(4321));
    const second = [0, 1, 2, 3].reduce((state) => run(state, 0, "heat", "0:0", 1), start(4321));
    expect(unit(first, 0, 0).heat).toBe(4);
    expect(first.log[0]).toMatch(/shutdown check/);
    expect(second.log[0]).toBe(first.log[0]);
    expect(second.seed).toBe(first.seed);
  });

  it("shuts a unit down on a low check, and the unit restarts at heat 0 at the end of the turn", () => {
    const seed = Array.from({ length: 500 }, (_, i) => i).find((value) => rollDice(value).total < 4);
    expect(seed).toBeDefined();
    let state = [0, 1, 2, 3].reduce((next) => run(next, 0, "heat", "0:0", 1), start(seed ?? 0));
    expect(unit(state, 0, 0).shutdown).toBe(true);
    expect(state.log[0]).toMatch(/it shuts down/);
    state = run(state, 0, "endTurn");
    expect(unit(state, 0, 0)).toMatchObject({ heat: 0, shutdown: false });
    expect(state.log.some((line) => /restarts at heat 0/.test(line))).toBe(true);
  });

  it("lets a player shut down a unit at heat 4 on purpose", () => {
    const seed = Array.from({ length: 500 }, (_, i) => i).find((value) => rollDice(value).total >= 4);
    let state = [0, 1, 2, 3].reduce((next) => run(next, 0, "heat", "0:0", 1), start(seed ?? 0));
    expect(unit(state, 0, 0).shutdown).toBe(false);
    state = run(state, 0, "shutdown", "0:0");
    expect(unit(state, 0, 0).shutdown).toBe(true);
    expect(state.log[0]).toMatch(/shuts down at heat 4/);
    expect(refusal(state, 0, "shutdown", "0:1")).toMatch(/Only a unit at heat 4/);
  });
});

describe("a pilot", () => {
  it("is a Skill from 0 to 8, and a hit raises it", () => {
    const state = run(start(), 0, "skill", "0:0", 5);
    expect(unit(state, 0, 0).skill).toBe(5);
    expect(state.log[0]).toMatch(/is a Skill 5 pilot now/);
    expect(refusal(state, 0, "skill", "0:0", 9)).toMatch(/Skill runs from 0 to 8/);
  });
});

describe("the turn", () => {
  it("passes to the other seat, cools the side that just moved, and leaves the other side's heat alone", () => {
    let state = start();
    state = run(state, 0, "heat", "0:0", 1);
    state = run(state, 0, "heat", "0:0", 1);
    state = run(state, 0, "endTurn");
    expect(state.turn).toBe(2);
    expect(state.active).toBe(1);
    expect(unit(state, 0, 0).heat).toBe(1);
    expect(unit(state, 1, 0).heat).toBe(0);
    expect(state.log[0]).toMatch(/Turn 2: Blue moves\./);
  });

  it("refuses an action from the seat that is not moving", () => {
    const state = start();
    expect(refusal(state, 1, "endTurn")).toMatch(/It is Red's turn, not yours/);
    expect(refusal(state, 1, "damage", "0:0", 1)).toMatch(/not yours/);
    expect(refusal(state, 0, "dance")).toMatch(/no action called "dance"/);
  });
});

describe("the table as a page shows it", () => {
  it("gives the moving seat its actions, and tells the other seat to wait", () => {
    const state = start();
    const moving = view(state, 0);
    const waiting = view(state, 1);
    expect(moving.headline).toBe("Alpha Strike — turn 1, Red");
    expect(moving.seats).toHaveLength(2);
    expect(moving.note).toBeUndefined();
    expect(moving.actions.some((action) => action.id === "damage" && action.target === "1:0" && action.value === 1)).toBe(true);
    expect(moving.actions.some((action) => action.id === "endTurn")).toBe(true);
    expect(waiting.actions).toEqual([]);
    expect(waiting.note).toMatch(/It is Red's turn/);
    expect(view(state, -1).note).toMatch(/watching this table/);
  });

  it("prints a line for each unit, and keeps the newest log line first", () => {
    const state = run(start(), 0, "damage", "1:1", 2);
    const shown = view(state, 0);
    expect(shown.seats[1]?.lines[1]).toBe("Light Vehicle: ARM 1/3, S 2/2, skill 4");
    expect(shown.log[0]).toMatch(/Blue's Light Vehicle takes 2 damage/);
    expect(JSON.stringify(state).length).toBeLessThan(64 * 1024);
  });
});

describe("naming a table a second player has joined", () => {
  it("puts the two names on the sides and leaves everything played alone", () => {
    const played = run(start(), 0, "damage", "1:0", 8);
    const renamed = alphaStrikeTable.rename(played, ["Alice", "Bob"]);
    expect(renamed.sides.map((side) => side.name)).toEqual(["Alice", "Bob"]);
    expect(renamed.sides.map((side) => side.units)).toEqual(played.sides.map((side) => side.units));
    expect(renamed.log).toEqual(played.log);
    expect(renamed.turn).toBe(played.turn);
    expect(renamed.active).toBe(played.active);
    expect(renamed.seed).toBe(played.seed);
  });

  it("shows the new names, and the unit lines still read the same", () => {
    const played = run(start(), 0, "damage", "1:0", 8);
    const renamed = alphaStrikeTable.rename(played, ["Alice", "Bob"]);
    // The view marks the side whose turn it is, so the moving side's name carries that word.
    expect(view(renamed, 0).seats.map((seat) => seat.name)).toEqual(["Alice (moving)", "Bob"]);
    expect(view(renamed, 0).seats.map((seat) => seat.lines)).toEqual(view(played, 0).seats.map((seat) => seat.lines));
  });
});
