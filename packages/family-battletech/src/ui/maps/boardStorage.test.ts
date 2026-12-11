import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { openStore } from "@salvage-rights/shared";
import { haldenCrossing, ridgeLine } from "../../maps/sample-maps";
import type { BoardUnit } from "../../maps/units";
import { openBoardStorage } from "./boardStorage";

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});

const map = haldenCrossing();
const other = ridgeLine();
const red = map.deploy[0].hexes[0]!;
const marauder: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: red.column, row: red.row, facing: 2 };

describe("the board store", () => {
  it("keeps a board for a map and gives it back with its facings", async () => {
    const storage = await openBoardStorage();
    expect(await storage.load(map)).toEqual({ units: [] });
    await storage.save(map, [marauder]);
    const reopened = await openBoardStorage();
    expect((await reopened.load(map)).units).toEqual([marauder]);
  });

  it("keeps each map's board apart", async () => {
    const storage = await openBoardStorage();
    await storage.save(map, [marauder]);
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
    await storage.save(map, [marauder]);
    await storage.clear(map);
    expect((await storage.load(map)).units).toEqual([]);
  });
});
