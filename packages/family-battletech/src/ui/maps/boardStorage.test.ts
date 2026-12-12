import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { openStore } from "@salvage-rights/shared";
import { haldenCrossing, ridgeLine } from "../../maps/sample-maps";
import { NO_SELECTION, withOption, withSetting } from "../../maps/play-options";
import { startTurn } from "../../maps/turn";
import type { BoardUnit } from "../../maps/units";
import { openBoardStorage, openMapStorage } from "./boardStorage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

const map = haldenCrossing();
const other = ridgeLine();
const red = map.deploy[0].hexes[0]!;
const marauder: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2, role: "mech", weight: "heavy", move: 4, spent: 0, armour: 45, damage: 0 };

describe("the board store", () => {
  it("keeps a board for a map and gives it back with its facings", async () => {
    const storage = await openBoardStorage();
    expect((await storage.load(map)).units).toEqual([]);
    await storage.save(map, { units: [marauder], turn: startTurn(7) });
    const reopened = await openBoardStorage();
    const read = await reopened.load(map);
    expect(read.units).toEqual([marauder]);
    expect(read.turn).toEqual(startTurn(7));
  });

  it("keeps the optional rules switched on with the board, and reads an older board as having none", async () => {
    const storage = await openBoardStorage();
    const options = withSetting(withOption(NO_SELECTION, "low-gravity-0103-b", true), "low-gravity-0103-b", "gravity", 0.12);
    await storage.save(map, { units: [marauder], turn: startTurn(7), options });
    expect((await (await openBoardStorage()).load(map)).options).toEqual(options);
    await storage.save(other, { units: [marauder], turn: startTurn(7) });
    expect((await storage.load(other)).options).toEqual(NO_SELECTION);
    const store = await openStore("battletech");
    await store.set(`board:${map.name}`, { units: [marauder], options: { enabled: ["extended-range-0103-a", 5], settings: "junk" } });
    expect((await storage.load(map)).options).toEqual({ enabled: ["extended-range-0103-a"], settings: {} });
  });

  it("keeps each map's board apart", async () => {
    const storage = await openBoardStorage();
    await storage.save(map, { units: [marauder], turn: startTurn(7) });
    expect((await storage.load(other)).units).toEqual([]);
  });

  it("drops a unit that no longer fits its map, and says so in a sentence", async () => {
    const store = await openStore("battletech");
    await store.set(`board:${map.name}`, { units: [{ ...marauder, column: 99 }, marauder] });
    const read = await (await openBoardStorage()).load(map);
    expect(read.units).toEqual([marauder]);
    expect(read.problem).toBe("This board lost 1 unit: it no longer fits the map.");
  });

  it("clears one map's board", async () => {
    const storage = await openBoardStorage();
    await storage.save(map, { units: [marauder], turn: startTurn(7) });
    await storage.clear(map);
    expect((await storage.load(map)).units).toEqual([]);
  });
});

describe("the map file store", () => {
  it("keeps a map the player loaded, and reads it back whole", async () => {
    const storage = await openMapStorage();
    expect(await storage.list()).toEqual({ maps: [], dropped: 0 });
    await storage.save(map);
    const read = await (await openMapStorage()).list();
    expect(read.maps.map((one) => one.name)).toEqual(["Crossing at Halden"]);
    expect(read.maps[0]?.hexes).toHaveLength(map.hexes.length);
    expect(read.maps[0]?.deploy).toEqual(map.deploy);
  });

  it("counts a map file it cannot read instead of throwing", async () => {
    const store = await openStore("battletech");
    await store.set("map:Broken", { name: "Broken", columns: 2, rows: 2, hexes: [], deploy: [] });
    const read = await (await openMapStorage()).list();
    expect(read.maps).toEqual([]);
    expect(read.dropped).toBe(1);
  });

  it("takes a map off the device", async () => {
    const storage = await openMapStorage();
    await storage.save(map);
    await storage.remove(map.name);
    expect((await storage.list()).maps).toEqual([]);
  });
});
