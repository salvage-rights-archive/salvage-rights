// Where a map's units live on this device: one entry per map, under `board:<map name>`, in the family store. Nothing is
// sent anywhere: this phase keeps the board on the device. A stored board that cannot be read is reported as a sentence,
// never thrown, and a unit that no longer fits its map is dropped and counted.
import { openStore } from "@salvage-rights/shared";
import { parseMapFile, type MapFile } from "../../maps/format";
import { readSelection, type PlayOptionSelection } from "../../maps/play-options";
import { readTurn, startTurn, type BoardTurn } from "../../maps/turn";
import { readBoard, type BoardUnit } from "../../maps/units";

const PREFIX = "board:";
/** The key prefix of a map file the player loaded, kept apart from the maps the app ships. */
const MAP_PREFIX = "map:";

/** What reading a saved board gives: the units that could be read, the turn, and a sentence when something was lost. */
export interface BoardRead {
  units: BoardUnit[];
  turn: BoardTurn;
  /** The optional rules switched on for this board (maps/play-options.ts). A board saved before they existed has none. */
  options: PlayOptionSelection;
  problem?: string;
}

/** A board as the device keeps it: the units on the map and whose turn it is. */
export interface SavedBoard {
  units: readonly BoardUnit[];
  turn: BoardTurn;
  options?: PlayOptionSelection;
}

export interface BoardStorage {
  /** False where the browser keeps nothing across a reload. */
  persistent: boolean;
  load(map: MapFile): Promise<BoardRead>;
  save(map: MapFile, board: SavedBoard): Promise<void>;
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
      if (stored === undefined) return { units: [], turn: startTurn(), options: readSelection(undefined) };
      const read = readBoard(map, stored);
      const turn = readTurn((stored as { turn?: unknown }).turn);
      const options = readSelection((stored as { options?: unknown }).options);
      if (read.dropped === 0) return { units: read.units, turn, options };
      return {
        units: read.units,
        turn,
        options,
        problem: `This board lost ${String(read.dropped)} unit${read.dropped === 1 ? "" : "s"}: it no longer fits the map.`,
      };
    },
    save: (map, board) =>
      store.set(keyOf(map), { units: board.units.map((unit) => ({ ...unit })), turn: board.turn, options: board.options ?? readSelection(undefined), savedAt: new Date().toISOString() }),
    clear: (map) => store.delete(keyOf(map)),
  };
}

/** What reading the player's own map files gives: the maps that could be read, and how many could not. */
export interface MapRead {
  maps: MapFile[];
  dropped: number;
}

export interface MapStorage {
  persistent: boolean;
  /** The player's own maps, by name. A file that cannot be read is counted, not thrown. */
  list(): Promise<MapRead>;
  /** Keeps a map under its name, so it is offered again on the next visit. */
  save(map: MapFile): Promise<void>;
  remove(name: string): Promise<void>;
}

/**
 * The goal store's second half: the map files a player loads. A map is kept as the app holds it, under `map:<name>` in the
 * family store, so loading the same sheet again replaces it rather than making a second entry.
 */
export async function openMapStorage(): Promise<MapStorage> {
  const store = await openStore("battletech");
  return {
    persistent: store.persistent,
    list: async () => {
      const keys = (await store.keys()).filter((key) => key.startsWith(MAP_PREFIX));
      const maps: MapFile[] = [];
      let dropped = 0;
      for (const key of keys) {
        try {
          maps.push(parseMapFile(await store.get<unknown>(key)));
        } catch {
          dropped += 1;
        }
      }
      return { maps: maps.sort((a, b) => a.name.localeCompare(b.name)), dropped };
    },
    save: (map) => store.set(MAP_PREFIX + map.name, map),
    remove: (name) => store.delete(MAP_PREFIX + name),
  };
}
