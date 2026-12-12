import { describe, expect, it } from "vitest";
import { nameTable, playTable, startTable } from "./server-rules";
import { TABLE_GAMES } from "./games";
import { WAR_PACKS } from "./games/war-pack-data";
import { actingSide } from "./games/war-packs";
import { computerOrder } from "./games/war-pack-npc";
import { warPackPlayerSides, type WarPackTableState } from "./games/war-pack-table";

const warTable = (packId: string, names = ["Alice"]) => {
  const made = startTable("war-packs", names, { packId });
  if (made === null) throw new Error("no table");
  return { ...made, state: made.state as WarPackTableState };
};

describe("the rules the table server runs", () => {
  it("makes a war pack with a seat for each side the pack plays, and nothing for a pack that is not there", () => {
    expect(warTable("shatteredfortress").seats).toBe(11);
    expect(warTable("serpent").seats).toBe(2);
    expect(startTable("war-packs", ["Alice"], { packId: "nope" })).toBeNull();
    expect(startTable("war-packs", ["Alice"], undefined)).toBeNull();
  });

  it("takes only an action the game offers that seat, and works out the result itself", () => {
    const made = startTable("classic", ["Alice", "Bob"], undefined);
    if (made === null) throw new Error("no table");
    const offered = TABLE_GAMES.classic.view(made.state, 0).actions[0];
    if (offered === undefined) throw new Error("no action");
    const action = { seat: 0, id: offered.id, target: offered.target, value: offered.value };
    expect("state" in playTable("classic", made.state, 0, action)).toBe(true);
    expect(playTable("classic", made.state, 0, { ...action, value: 20 })).toHaveProperty("error");
    expect(playTable("classic", made.state, 1, { ...action, seat: 1 })).toHaveProperty("error");
  });

  it("refuses a war pack order that breaks the rules", () => {
    const { state } = warTable("shatteredfortress", ["Alice", "Bob"]);
    const order = (value: unknown, seat = 0) => playTable("war-packs", state, seat, { seat, id: "x", order: value });
    expect(order({ type: "end-turn" }, 1)).toHaveProperty("error");
    expect(order({ type: "build", kind: "warship" })).toHaveProperty("error");
    expect(order({ type: "attack", from: "pool", to: "Terra", units: { mech: 0.5 } })).toHaveProperty("error");
    expect(order({ type: "conquer" })).toHaveProperty("error");
    expect(order(null)).toHaveProperty("error");
    expect(order("end-turn")).toHaveProperty("error");
  });

  it("names the seats without playing anything", () => {
    const { state } = warTable("serpent");
    const named = nameTable("war-packs", state, ["Alice", "Bob"]) as WarPackTableState;
    expect(named.seats).toEqual(["Alice", "Bob"]);
    expect(named.log).toEqual(state.log);
  });

  it("lets the computer play every side nobody has taken, back to the lone player, in every pack", () => {
    for (const pack of WAR_PACKS) {
      let { state } = warTable(pack.id);
      const mine = warPackPlayerSides(pack.id)[0]?.id ?? "";
      for (let i = 0; i < 400 && state.winner === null; i += 1) {
        expect(actingSide(state), pack.id).toBe(mine);
        const order = state.battle || state.trial ? computerOrder(state) : ({ type: "end-turn" } as const);
        const result = playTable("war-packs", state, 0, { seat: 0, id: order.type, order });
        if ("error" in result) throw new Error(`${pack.id}: ${result.error}`);
        state = result.state as WarPackTableState;
      }
      expect(state.winner, pack.id).not.toBeNull();
    }
  });
});
