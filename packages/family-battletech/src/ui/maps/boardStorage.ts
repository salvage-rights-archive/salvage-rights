// Where a map's units live on this device: one entry per map, under `board:<map name>`, in the family store. Nothing is
// sent anywhere: this phase keeps the board on the device. A stored board that cannot be read is reported as a sentence,
// never thrown, and a unit that no longer fits its map is dropped and counted.
import { openStore } from "@salvage-rights/shared";
import type { MapFile } from "../../maps/format";
import { readBoard, type BoardUnit } from "../../maps/units";

const PREFIX = "board:";

/** What reading a saved board gives: the units that could be read, and a sentence when something was lost. */
export interface BoardRead {
  units: BoardUnit[];
  problem?: string;
}

export interface BoardStorage {
  /** False where the browser keeps nothing across a reload. */
  persistent: boolean;
  load(map: MapFile): Promise<BoardRead>;
  save(map: MapFile, units: readonly BoardUnit[]): Promise<void>;
  clear(map: MapFile): Promise<void>;
}

const keyOf = (map: MapFile): string => PREFIX + map.name;

/** The board store, opened on the family's own store so a player's 'Mechs and boards sit together. */
export async function openBoardStorage(): Promise<BoardStorage> {
  const store = await openStore("battletech");
  return {
    persistent: store.persistent,
    load: async (map) => {
      const stored = await store.get<unknown>(keyOf(map));
      if (stored === undefined) return { units: [] };
      const read = readBoard(map, stored);
      if (read.dropped === 0) return { units: read.units };
      return {
        units: read.units,
        problem: `This board lost ${String(read.dropped)} unit${read.dropped === 1 ? "" : "s"}: it no longer fits the map.`,
      };
    },
    save: (map, units) => store.set(keyOf(map), { units: units.map((unit) => ({ ...unit })), savedAt: new Date().toISOString() }),
    clear: (map) => store.delete(keyOf(map)),
  };
}
