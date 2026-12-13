/**
 * The state of a map board that two devices share: how a new one starts, which map it is played on, and its log.
 * Everything here is pure, because the table server runs it as well as the page.
 */
import type { ClassicBoard } from "../table/games/classic";
import { validateMap, type MapFile } from "./format";
import type { PlayOptionSelection } from "./play-options";
import { SAMPLE_MAPS } from "./sample-maps";
import { startTurn } from "./turn";

/** How many lines of what happened a board keeps. */
export const BOARD_LOG_MAX = 30;

/** A map file came from another device, so one the checker cannot even read is as bad as one it rejects. */
const sound = (map: MapFile): boolean => {
  try {
    return validateMap(map).length === 0;
  } catch {
    return false;
  }
};

/** The board's own map file when it has a sound one, else the sample map it names; null when neither can be read. */
export function boardMap(board: ClassicBoard): MapFile | null {
  // A board with no phase is on this device, and plays on the map the page shows, which the page has already read.
  if (board.mapFile !== undefined) return board.phase === undefined || sound(board.mapFile) ? board.mapFile : null;
  return SAMPLE_MAPS.find((map) => map.name === board.map) ?? null;
}

export interface NewBoard {
  map: string;
  mapFile?: MapFile;
  edition?: string;
  options?: PlayOptionSelection;
  scenario?: string;
}

/** A shared board before play: both players set up their forces, and neither has accepted them. */
export function newBoard(init: NewBoard, seed: number): ClassicBoard {
  return { ...init, units: [], phase: "setup", accepted: [false, false], turn: startTurn(seed), log: [] };
}

/** The same board with these lines at the end of its log, the oldest dropped. */
export function withLog(board: ClassicBoard, lines: readonly string[]): ClassicBoard {
  return { ...board, log: [...(board.log ?? []), ...lines].slice(-BOARD_LOG_MAX) };
}
