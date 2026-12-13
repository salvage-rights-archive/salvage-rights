import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { TableStateBase } from "@salvage-rights/shared";
import { rulesetOf } from "../data/rulesets";
import { emptyMap } from "../maps/format";
import { SAMPLE_MAPS } from "../maps/sample-maps";
import { testMech } from "../maps/test-mech";
import { loadCatalog } from "../rules/catalog";
import { readyMadeBuilder } from "../rules/ready-made";
import { mechChoices, unitFromChoice } from "../ui/maps/unitChoices";
import type { ClassicBoard, ClassicState } from "./games/classic";
import { hasComputer, nameTable, playTable, startTable } from "./server-rules";
import { weaponTable } from "./weapon-table";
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

describe("the Classic map board at a table", () => {
  const sample = SAMPLE_MAPS[0]!;
  const redHex = sample.deploy[0].hexes[0]!;
  const laser = weaponTable().get("Medium Laser")![0]!;
  const unit = testMech({ id: "f", name: "Fresh", side: 0, weapons: [laser] });
  const board = (state: unknown): ClassicBoard => (state as ClassicState).board!;
  const start = (options: unknown = { map: sample.name }) => startTable("classic-board", ["Alice", "Bob"], options);
  const made = () => {
    const table = start();
    if (table === null) throw new Error("no table");
    return table;
  };
  const order = (state: TableStateBase, ordered: unknown, seat = 0) => playTable("classic-board", state, seat, { seat, id: "board", order: ordered });

  it("starts in setup on the map asked for, with the players named", () => {
    const table = made();
    expect(table.seats).toBe(2);
    expect(board(table.state)).toMatchObject({ map: sample.name, phase: "setup", accepted: [false, false], units: [] });
    expect((table.state as ClassicState).sides.map((side) => side.name)).toEqual(["Alice", "Bob"]);
    const mine = emptyMap("Mine", 4, 3);
    const custom = start({ map: "Mine", mapFile: mine, edition: "third-edition", options: { enabled: ["low-gravity"], settings: {} } });
    expect(board(custom!.state)).toMatchObject({ map: "Mine", mapFile: mine, edition: "third-edition", options: { enabled: ["low-gravity"] } });
    expect(hasComputer("classic-board")).toBe(false);
  });

  it("starts nothing for a map it cannot read", () => {
    expect(start({ map: "Nowhere" })).toBeNull();
    expect(start({ map: "Mine", mapFile: { name: "Mine" } })).toBeNull();
    expect(startTable("classic-board", ["Alice"], undefined)).toBeNull();
    expect(start({ map: 4 })).toBeNull();
  });

  it("plays an order, and says why it refuses one", () => {
    const table = made();
    const placed = order(table.state, { kind: "place", unit, at: redHex, facing: 0 });
    expect("state" in placed && board(placed.state).units).toHaveLength(1);
    expect(order(table.state, { kind: "place", unit, at: redHex, facing: 0 }, 1)).toEqual({ error: "Your seat places Blue units." });
    expect(order(table.state, { kind: "initiative" })).toEqual({ error: "The game has not started: both players must accept the forces." });
  });

  it("keeps the players' names when they join", () => {
    const named = nameTable("classic-board", made().state, ["Alice", "Cara"]);
    expect((named as ClassicState).sides[1]?.name).toBe("Cara");
    expect(board(named).phase).toBe("setup");
  });

  it("refuses what is not an order", () => {
    const table = made();
    const forged: unknown[] = [
      "x",
      null,
      undefined,
      { kind: "wipe" },
      { kind: "move" },
      { kind: "move", from: redHex, to: { column: "1", row: 1 }, jump: false },
      { kind: "place", unit: "Atlas", at: redHex, facing: 0 },
      { kind: "place", unit: { ...unit, weapons: "all" }, at: redHex, facing: 0 },
      { kind: "place", unit: { ...unit, weapons: [null] }, at: redHex, facing: 0 },
      { kind: "place", unit: { ...unit, move: undefined }, at: redHex, facing: 0 },
      { kind: "place", unit, at: redHex, facing: 9 },
      { kind: "twist", at: redHex, value: 5 },
      { kind: "turn", at: redHex, sides: 3 },
      { kind: "accept", on: "yes" },
    ];
    for (const ordered of forged) expect([ordered, order(table.state, ordered)]).toEqual([ordered, { error: "That is not an order." }]);
    expect(order({ ...table.state, board: undefined } as TableStateBase, { kind: "clear" })).toEqual({ error: "That is not an order." });
  });

  it("holds a board of twelve 'Mechs within the server's limit", async () => {
    const catalog = await loadCatalog();
    const build = readyMadeBuilder("third-edition")!;
    const units = (rulesetOf("third-edition").rules?.readyMade ?? []).flatMap((design) => {
      const record = build(design.id, catalog);
      return "motive" in record || "configurations" in record ? [] : mechChoices([{ id: design.id, kind: "mech", game: "classic", record } as never], catalog);
    });
    // The twelve largest of the edition's own designs.
    const largest = units.map((choice) => unitFromChoice(choice, 0, redHex, 0)).sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length).slice(0, 12);
    expect(largest).toHaveLength(12);
    expect(largest.every((one) => one.slots !== undefined && one.locations !== undefined)).toBe(true);
    const state = made().state as ClassicState;
    const full = { ...state, board: { ...state.board!, units: largest, log: Array.from({ length: 30 }, () => "A line of the log, about as long as a shot's line usually is, with its dice and pages (pp. 106, 118).") } };
    const limit = /const MAX_STATE = (\d+) \* 1024;/.exec(readFileSync("deploy/sites/worker.js", "utf8"));
    expect(limit).not.toBeNull();
    expect(new TextEncoder().encode(JSON.stringify(full)).length * 2).toBeLessThanOrEqual(Number(limit![1]) * 1024);
  });
});
