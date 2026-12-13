import { describe, expect, it } from "vitest";
import { WAR_PACKS, warPackById } from "./war-pack-data";
import {
  createWarPackTable,
  warPackSeatCount,
  warPackTableAction,
  warPackTableRename,
  warPackTableView,
} from "./war-pack-table";

const names = (count: number): string[] => Array.from({ length: count }, (_, index) => `Player ${String(index + 1)}`);

describe("the seats of a war pack", () => {
  it("seats one player for each player side, up to the eleven of the Shattered Fortress", () => {
    expect(warPackSeatCount("reunification")).toBe(5);
    expect(warPackSeatCount("clan-invasion")).toBe(7);
    expect(warPackSeatCount("shatteredfortress")).toBe(11);
    expect(warPackSeatCount("serpent")).toBe(2);
    expect(warPackSeatCount("ilclan")).toBe(3);
    expect(warPackSeatCount("jihad")).toBe(7);
    expect(WAR_PACKS.every((pack) => warPackSeatCount(pack.id) >= 2 && warPackSeatCount(pack.id) <= 11)).toBe(true);
  });

  it("names each seat after its side, and leaves a seat empty until a player takes it", () => {
    const table = createWarPackTable("reunification", ["Alice", "Bob"], 7);
    const view = warPackTableView(table, 0);
    expect(view.seats).toHaveLength(5);
    expect(view.seats[0]).toMatchObject({ name: "Alice", sideName: "Star League", joined: true, active: true });
    expect(view.seats[1]).toMatchObject({ name: "Bob", sideName: "Taurian Concordat", joined: true });
    expect(view.seats[4]).toMatchObject({ name: "", sideName: "Rim Worlds Republic", joined: false, active: false });
  });

  it("renames the seats without changing anything played", () => {
    const table = createWarPackTable("reunification", ["Alice"], 11);
    const renamed = warPackTableRename(table, ["Alice", "Bob", "Cara", "Dan", "Eve"]);
    expect(renamed.seats).toEqual(["Alice", "Bob", "Cara", "Dan", "Eve"]);
    expect(renamed.turn).toBe(table.turn);
    expect(renamed.activeSide).toBe(table.activeSide);
    expect(renamed.regions).toEqual(table.regions);
    expect(renamed.log).toEqual(table.log);
  });
});

describe("turns at a war pack table", () => {
  it("lets only the side whose turn it is act", () => {
    const table = createWarPackTable("reunification", names(5), 21);
    const outOfTurn = warPackTableAction(table, 1, { type: "end-turn" });
    expect(outOfTurn.error).toMatch(/Star League's turn/);
    expect(outOfTurn.state).toBeUndefined();

    const first = warPackTableAction(table, 0, { type: "end-turn" });
    expect(first.error).toBeUndefined();
    expect(first.state?.activeSide).toBe("taurian-concordat");
    expect(first.state?.seats).toEqual(table.seats);
  });

  it("goes round every seat and brings the first side back at the next turn", () => {
    let table = createWarPackTable("first-succession", names(5), 3);
    for (let seat = 0; seat < 5; seat += 1) {
      const result = warPackTableAction(table, seat, { type: "end-turn" });
      expect(result.error).toBeUndefined();
      expect(result.state).toBeDefined();
      table = result.state as typeof table;
      expect(warPackTableView(table, seat).canAct).toBe(false);
    }
    expect(table.activeSide).toBe(warPackTableView(table, 0).seats[0]?.sideId);
    expect(table.turn).toBe(2);
    expect(warPackTableView(table, 0).canAct).toBe(true);
  });

  it("takes an attack from the side to move and keeps the seats", () => {
    const table = createWarPackTable("reunification", names(5), 5);
    const result = warPackTableAction(table, 0, { type: "attack", from: "pool", to: "Taurus" });
    expect(result.error).toBeUndefined();
    expect(result.state?.log[0]).toContain("attacks Taurus");
    expect(result.state?.log[0]).toContain("Star League");
    expect(result.state?.seats).toEqual(table.seats);
  });

  it("refuses a seat that the pack does not have", () => {
    const table = createWarPackTable("serpent", names(2), 9);
    expect(warPackTableAction(table, 2, { type: "end-turn" }).error).toMatch(/no such seat/);
  });
});

describe("a battle at a shared table", () => {
  const sides = warPackById("serpent").sides.filter((side) => side.player).map((side) => side.id);

  /** Operation Serpent with a second world for the Jaguars, so they have somewhere to retreat to. */
  function fought(names: string[]) {
    const table = createWarPackTable("serpent", names, 7);
    const borders = warPackById("serpent").regions.find((row) => row.id === "Huntress")?.borders ?? [];
    const ready = {
      ...table,
      pools: { ...table.pools, "star-league": { mech: 0, conventional: 0, militia: 40, money: 0 } },
      regions: table.regions.map((region) => {
        if (region.id === "Huntress") return { ...region, mech: 0, conventional: 0, militia: 40 };
        return region.id === borders[0] ? { ...region, owner: "smoke-jaguar" } : region;
      }),
    };
    const result = warPackTableAction(ready, 0, { type: "attack", from: "pool", to: "Huntress" });
    if (result.state?.battle === undefined || result.state.battle === null) throw new Error("no battle");
    return result.state;
  }

  it("asks the defender's seat once the attacker stays", () => {
    expect(sides).toEqual(["star-league", "smoke-jaguar"]);
    const stayed = warPackTableAction(fought(["Alice", "Bob"]), 0, { type: "fight-on" }).state;
    if (stayed === undefined) throw new Error("no state");
    expect(warPackTableView(stayed, 1).canAct).toBe(true);
    expect(warPackTableView(stayed, 0).canAct).toBe(false);
    expect(warPackTableView(stayed, 0).note).toContain("Smoke Jaguar");
    expect(warPackTableAction(stayed, 0, { type: "hold" }).error).toBeDefined();
    expect(warPackTableAction(stayed, 1, { type: "hold" }).state).toBeDefined();
  });

  it("stands and fights for a defender whose seat nobody has taken", () => {
    const stayed = warPackTableAction(fought(["Alice"]), 0, { type: "fight-on" }).state;
    expect(stayed?.battle?.step).not.toBe("defender");
  });
});
