import { describe, expect, it } from "vitest";
import { MAX_STATE_BYTES, stateSize } from "@salvage-rights/shared";
import type { TableActionRequest } from "@salvage-rights/shared";
import { act, armourLeft, classicTable, create, HEAT_MAX, view } from "./classic";
import type { ClassicState } from "./classic";

const OPEN_SEED = 4242;
const open = (): ClassicState => create(["Red Lance", "Blue Lance"], OPEN_SEED);

const run = (state: ClassicState, action: TableActionRequest): ClassicState => {
  const result = act(state, action);
  if ("error" in result) throw new Error(`Expected an action, got: ${result.error}`);
  return result.state;
};

const refuse = (state: ClassicState, action: TableActionRequest): string => {
  const result = act(state, action);
  if (!("error" in result)) throw new Error("Expected the action to be refused.");
  return result.error;
};

const mech = (state: ClassicState, side: number, index: number) => {
  const found = state.sides[side]?.mechs[index];
  if (!found) throw new Error("No such 'Mech in the test state.");
  return found;
};

describe("a new Classic table", () => {
  it("has two sides with the same two 'Mechs and the first side to move", () => {
    const state = open();
    expect(state.turn).toBe(1);
    expect(state.active).toBe(0);
    expect(state.sides.map((side) => side.name)).toEqual(["Red Lance", "Blue Lance"]);
    expect(state.sides.map((side) => side.mechs.map((m) => m.name))).toEqual([
      ["Medium 'Mech", "Heavy 'Mech"],
      ["Medium 'Mech", "Heavy 'Mech"],
    ]);
    expect(armourLeft(mech(state, 0, 0))).toBe(armourLeft(mech(state, 1, 0)));
    expect(state.log[0]).toMatch(/Table opened/);
  });

  it("says which seat may act", () => {
    const state = open();
    expect(view(state, 0).actions.length).toBeGreaterThan(10);
    expect(view(state, 1).actions).toEqual([]);
    expect(view(state, 1).note).toMatch(/Red Lance's turn/);
    expect(view(state, 5).note).toMatch(/Watching/);
  });
});

describe("damage", () => {
  it("takes the armour first, and the structure behind it only when the armour is gone", () => {
    const state = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 5 });
    expect(mech(state, 1, 0).armour.CT).toBe(15);
    expect(mech(state, 1, 0).structure.CT).toBe(14);
    expect(state.seed).toBe(OPEN_SEED); // no roll: the armour held
  });

  it("reaches the torso behind a rear place", () => {
    const state = run(open(), { seat: 0, id: "damage", target: "1:0:CTR", value: 10 });
    expect(mech(state, 1, 0).armour.CTR).toBe(0);
    expect(mech(state, 1, 0).structure.CT).toBe(10);
  });

  it("takes the 'Mech out when the head is destroyed", () => {
    const state = run(open(), { seat: 0, id: "damage", target: "1:0:H", value: 25 });
    expect(mech(state, 1, 0).destroyed).toBe(true);
    expect(state.log[0]).toMatch(/loses its head/);
  });

  it("takes the 'Mech out when the centre torso is destroyed", () => {
    const state = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 40 });
    expect(mech(state, 1, 0).structure.CT).toBe(0);
    expect(mech(state, 1, 0).destroyed).toBe(true);
    expect(state.log[0]).toMatch(/centre torso/);
  });

  it("refuses a hit on a 'Mech already out of the fight", () => {
    const broken = run(open(), { seat: 0, id: "damage", target: "1:0:H", value: 25 });
    expect(refuse(broken, { seat: 0, id: "damage", target: "1:0:CT", value: 5 })).toMatch(/out of the fight/);
  });

  it("refuses a place that is not on a 'Mech, and a damage that is not a whole number", () => {
    const state = open();
    expect(refuse(state, { seat: 0, id: "damage", target: "1:0:XX", value: 5 })).toMatch(/not a place/);
    expect(refuse(state, { seat: 0, id: "damage", target: "1:0:CT", value: 0 })).toMatch(/1 to 50/);
    expect(refuse(state, { seat: 0, id: "damage", target: "1:0:CT", value: 2.5 })).toMatch(/1 to 50/);
  });

  it("rolls the same critical on both devices, from the same seed", () => {
    const first = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 40 });
    const second = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 40 });
    expect(second).toEqual(first);
    expect(first.seed).not.toBe(OPEN_SEED);
  });
});

describe("heat and movement", () => {
  it("keeps heat between 0 and 30", () => {
    let state = open();
    for (let i = 0; i < 4; i += 1) state = run(state, { seat: 0, id: "heat", target: "0:1", value: 10 });
    expect(mech(state, 0, 1).heat).toBe(HEAT_MAX);
    state = run(state, { seat: 0, id: "heat", target: "0:1", value: -10 });
    expect(mech(state, 0, 1).heat).toBe(HEAT_MAX - 10);
    for (let i = 0; i < 3; i += 1) state = run(state, { seat: 0, id: "heat", target: "0:1", value: -10 });
    expect(mech(state, 0, 1).heat).toBe(0);
  });

  it("keeps used movement between none and the walking rate", () => {
    let state = open();
    for (let i = 0; i < 7; i += 1) state = run(state, { seat: 0, id: "spend", target: "0:0", value: 1 });
    expect(mech(state, 0, 0).spent).toBe(5);
    for (let i = 0; i < 7; i += 1) state = run(state, { seat: 0, id: "spend", target: "0:0", value: -1 });
    expect(mech(state, 0, 0).spent).toBe(0);
  });
});

describe("the turn", () => {
  it("is the moving side's alone: the other seat is refused", () => {
    const state = open();
    expect(refuse(state, { seat: 1, id: "damage", target: "0:0:CT", value: 5 })).toMatch(/Red Lance's turn/);
    expect(refuse(state, { seat: 1, id: "endTurn" })).toMatch(/Red Lance's turn/);
  });

  it("passes to the other side, clears movement and cools every 'Mech by 4", () => {
    let state = run(open(), { seat: 0, id: "heat", target: "0:0", value: 10 });
    state = run(state, { seat: 0, id: "spend", target: "0:0", value: 1 });
    state = run(state, { seat: 0, id: "endTurn" });
    expect(state.turn).toBe(2);
    expect(state.active).toBe(1);
    expect(mech(state, 0, 0).spent).toBe(0);
    expect(mech(state, 0, 0).heat).toBe(6);
    expect(view(state, 1).actions.some((action) => action.id === "endTurn")).toBe(true);
    expect(state.log[0]).toMatch(/Turn 2: Blue Lance moves/);
  });
});

describe("the table's record", () => {
  it("puts the newest line first", () => {
    const state = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 5 });
    expect(state.log[0]).toMatch(/takes 5 to the CT/);
    expect(state.log[1]).toMatch(/Table opened/);
  });

  it("stays small enough for a room", () => {
    let state = open();
    for (let i = 0; i < 12; i += 1) {
      state = run(state, { seat: state.active, id: "damage", target: `${String(1 - state.active)}:0:${i % 2 === 0 ? "CT" : "LT"}`, value: 3 });
      state = run(state, { seat: state.active, id: "endTurn" });
    }
    expect(stateSize(state)).toBeLessThan(MAX_STATE_BYTES);
  });

  it("is the Classic BattleTech table, ready for a room", () => {
    expect(classicTable.id).toBe("classic");
    expect(classicTable.title).toBe("Classic BattleTech");
  });
});

describe("naming a table a second player has joined", () => {
  it("puts the two names on the sides and leaves everything played alone", () => {
    const played = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 7 });
    const renamed = classicTable.rename(played, ["Alice", "Bob"]);
    expect(renamed.sides.map((side) => side.name)).toEqual(["Alice", "Bob"]);
    expect(renamed.log).toEqual(played.log);
    expect(renamed.turn).toBe(played.turn);
    expect(renamed.active).toBe(played.active);
    expect(renamed.seed).toBe(played.seed);
    expect(armourLeft(mech(renamed, 1, 0))).toBe(armourLeft(mech(played, 1, 0)));
    expect(mech(renamed, 0, 1).heat).toBe(mech(played, 0, 1).heat);
  });

  it("shows the new names, and the damage already taken still reads the same", () => {
    const played = run(open(), { seat: 0, id: "damage", target: "1:0:CT", value: 7 });
    const renamed = classicTable.rename(played, ["Alice", "Bob"]);
    expect(view(renamed, 0).seats.map((seat) => seat.name)).toEqual(["Alice", "Bob"]);
    expect(view(renamed, 0).seats[1]?.lines).toEqual(view(played, 0).seats[1]?.lines);
  });
});
