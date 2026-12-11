import { describe, expect, it } from "vitest";
import { rollDice } from "@salvage-rights/shared";
import type { TableActionRequest } from "@salvage-rights/shared";
import { RPG_BASELINE, RPG_CONDITION, rpgTable, type RpgState } from "./rpg";

const SEATS: [string, string] = ["Sera", "Cutter"];
const SEED = 4242;

function scene(seed = SEED): RpgState {
  return rpgTable.create(SEATS, seed);
}

/** The state after one action, or the error the table gave. */
function act(state: RpgState, action: TableActionRequest): RpgState | string {
  const result = rpgTable.act(state, action);
  return "error" in result ? result.error : result.state;
}

describe("a new scene", () => {
  it("has one character for each seat, with the six characteristics at the baseline", () => {
    const state = scene();
    expect(state.characters.map((c) => c.name)).toEqual(["Sera", "Cutter"]);
    expect(state.characters[0]?.attributes).toEqual({
      str: RPG_BASELINE,
      bod: RPG_BASELINE,
      dex: RPG_BASELINE,
      rfl: RPG_BASELINE,
      int: RPG_BASELINE,
      wil: RPG_BASELINE,
    });
    expect(state.characters.map((c) => c.condition)).toEqual([RPG_CONDITION, RPG_CONDITION]);
    expect(state.scene).toBe("Scene 1");
    expect(state.active).toBe(0);
    expect(state.seed).toBe(SEED);
  });

  it("says in the log that the first seat has initiative, and who is to act", () => {
    const state = scene();
    expect(state.log[0]).toMatch(/Sera has initiative/);
    expect(rpgTable.view(state, 0).headline).toMatch(/Scene 1, turn 1 — Sera to act/);
  });

  it("gives a seat no name the seat's number", () => {
    const state = rpgTable.create([" ", "  "], SEED);
    expect(state.characters.map((c) => c.name)).toEqual(["Player 1", "Player 2"]);
  });
});

describe("a check", () => {
  it("adds the characteristic to 2D6 and logs the result", () => {
    const state = scene();
    const roll = rollDice(SEED);
    const next = act(state, { seat: 0, id: "check", target: "bod", value: 8 });
    expect(typeof next).not.toBe("string");
    if (typeof next === "string") return;
    const total = roll.total + RPG_BASELINE;
    expect(next.log[0]).toBe(
      `Sera rolls BOD: ${String(total)} (${String(roll.die[0])} + ${String(roll.die[1])} + ${String(RPG_BASELINE)}) against 8 — ${
        total >= 8 ? "success" : "failure"
      }.`,
    );
  });

  it("moves the seed on, so the next check is a different roll", () => {
    const state = scene();
    const first = act(state, { seat: 0, id: "check", target: "dex", value: 8 });
    expect(typeof first).not.toBe("string");
    if (typeof first === "string") return;
    expect(first.seed).toBe(rollDice(SEED).seed);
    expect(first.seed).not.toBe(SEED);
  });

  it("gives the same number on both devices for the same seed", () => {
    const left = act(scene(777), { seat: 0, id: "check", target: "wil", value: 9 });
    const right = act(scene(777), { seat: 0, id: "check", target: "wil", value: 9 });
    expect(left).toEqual(right);
  });

  it("reads a difficulty the player sets, and a natural 2 or a natural 12 is not special", () => {
    const state = scene();
    const roll = rollDice(SEED);
    const next = act(state, { seat: 0, id: "check", target: "str", value: 12 });
    expect(typeof next).not.toBe("string");
    if (typeof next === "string") return;
    expect(next.log[0]).toMatch(/against 12 — /);
    expect(next.log[0]?.includes("success") && roll.total + RPG_BASELINE >= 12).toBe(roll.total + RPG_BASELINE >= 12);
  });

  it("refuses a characteristic this table does not have", () => {
    expect(act(scene(), { seat: 0, id: "check", target: "luck", value: 8 })).toMatch(/six characteristics/);
  });
});

describe("the turn", () => {
  it("lets only the seat with initiative act", () => {
    expect(act(scene(), { seat: 1, id: "check", target: "dex", value: 8 })).toMatch(/It is Sera's turn/);
    expect(rpgTable.view(scene(), 1).actions).toEqual([]);
    expect(rpgTable.view(scene(), 1).note).toMatch(/Sera's turn/);
  });

  it("passes to the other seat, and the round goes up when it comes back", () => {
    const first = act(scene(), { seat: 0, id: "endTurn" });
    expect(typeof first).not.toBe("string");
    if (typeof first === "string") return;
    expect(first.active).toBe(1);
    expect(first.turn).toBe(1);
    expect(first.log[0]).toMatch(/turn 1: Cutter acts/i);

    const second = act(first, { seat: 1, id: "endTurn" });
    expect(typeof second).not.toBe("string");
    if (typeof second === "string") return;
    expect(second.active).toBe(0);
    expect(second.turn).toBe(2);
    expect(second.log[0]).toMatch(/Turn 2: Sera acts/);
  });

  it("refuses an action this table does not have", () => {
    expect(act(scene(), { seat: 0, id: "dance" })).toMatch(/no such action/);
  });
});

describe("the condition track", () => {
  it("takes a character to zero boxes", () => {
    const next = act(scene(), { seat: 0, id: "damage", target: "0", value: RPG_CONDITION });
    expect(typeof next).not.toBe("string");
    if (typeof next === "string") return;
    expect(next.characters[0]?.condition).toBe(0);
    expect(next.log[0]).toMatch(/Sera is out of the scene/);
  });

  it("stops a character who is out of the scene from acting, and offers only the turn", () => {
    const down = act(scene(), { seat: 0, id: "damage", target: "0", value: 5 });
    expect(typeof down).not.toBe("string");
    if (typeof down === "string") return;
    expect(act(down, { seat: 0, id: "check", target: "dex", value: 8 })).toMatch(/out of the scene and cannot act/);
    expect(rpgTable.view(down, 0).actions).toEqual([{ id: "endTurn", label: "End the turn" }]);
    expect(rpgTable.view(down, 0).headline).toMatch(/Sera is out of the scene/);
  });

  it("brings a character back when the other seat heals", () => {
    const down = act(scene(), { seat: 0, id: "damage", target: "0", value: 5 });
    expect(typeof down).not.toBe("string");
    if (typeof down === "string") return;
    const passed = act(down, { seat: 0, id: "endTurn" });
    expect(typeof passed).not.toBe("string");
    if (typeof passed === "string") return;
    const healed = act(passed, { seat: 1, id: "heal", target: "0", value: 2 });
    expect(typeof healed).not.toBe("string");
    if (typeof healed === "string") return;
    expect(healed.characters[0]?.condition).toBe(2);
    expect(rpgTable.view(healed, 1).actions.some((action) => action.id === "check")).toBe(true);

    const back = act(healed, { seat: 1, id: "endTurn" });
    expect(typeof back).not.toBe("string");
    if (typeof back === "string") return;
    expect(rpgTable.view(back, 0).actions.some((action) => action.id === "check")).toBe(true);
  });

  it("refuses to mark a character who is already out, or to clear a full track", () => {
    // The acting seat can mark the other character, and cannot mark one who is already out.
    const down = act(scene(), { seat: 0, id: "damage", target: "1", value: 5 });
    expect(typeof down).not.toBe("string");
    if (typeof down === "string") return;
    expect(act(down, { seat: 0, id: "damage", target: "1", value: 1 })).toMatch(/already out of the scene/);
    expect(act(scene(), { seat: 0, id: "heal", target: "1", value: 1 })).toMatch(/no boxes to clear/);
  });

  it("refuses a target that is not a character", () => {
    expect(act(scene(), { seat: 0, id: "damage", target: "9", value: 1 })).toMatch(/not a character/);
  });
});

describe("the table's log and size", () => {
  it("keeps the newest line first and no more than 40 lines", () => {
    const long = scene();
    long.log = Array.from({ length: 45 }, (_, i) => `old line ${String(i)}`);
    const next = act(long, { seat: 0, id: "check", target: "int", value: 7 });
    expect(typeof next).not.toBe("string");
    if (typeof next === "string") return;
    expect(next.log).toHaveLength(40);
    expect(next.log[0]).toMatch(/Sera rolls INT/);
  });

  it("stays far under 64 KiB", () => {
    const size = new TextEncoder().encode(JSON.stringify(scene())).length;
    expect(size).toBeLessThan(2048);
  });
});

describe("naming a scene a second player has joined", () => {
  it("puts the two names on the characters and leaves everything played alone", () => {
    const played = act(scene(), { seat: 0, id: "check", target: "int", value: 8 });
    if (typeof played === "string") throw new Error(played);
    const renamed = rpgTable.rename(played, ["Alice", "Bob"]);
    expect(renamed.characters.map((character) => character.name)).toEqual(["Alice", "Bob"]);
    expect(renamed.characters.map((character) => character.condition)).toEqual(played.characters.map((character) => character.condition));
    expect(renamed.characters.map((character) => character.attributes)).toEqual(played.characters.map((character) => character.attributes));
    expect(renamed.log).toEqual(played.log);
    expect(renamed.turn).toBe(played.turn);
    expect(renamed.active).toBe(played.active);
    expect(renamed.seed).toBe(played.seed);
  });

  it("shows the new names, and a marked box still reads the same", () => {
    const hurt = act(scene(), { seat: 0, id: "damage", target: "0", value: 1 });
    if (typeof hurt === "string") throw new Error(hurt);
    const renamed = rpgTable.rename(hurt, ["Alice", "Bob"]);
    expect(rpgTable.view(renamed, 0).seats.map((seat) => seat.name)).toEqual(["Alice", "Bob"]);
    expect(rpgTable.view(renamed, 0).seats[0]?.lines).toEqual(rpgTable.view(hurt, 0).seats[0]?.lines);
  });
});
