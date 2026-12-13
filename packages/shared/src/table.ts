/**
 * A shared table: seats, one saved game state, and the rules that turn an action into the next state.
 * Each game supplies one module of this shape (`family-battletech/src/table/games/`). The same module runs on
 * both devices, so a table shared between them stays the same on both. A state carries a seed, so both devices
 * roll the same dice: the seed advances with every roll.
 */

/** The games that can share a table. */
export type TableGameId = "classic" | "alpha-strike" | "mechwarrior-rpg" | "succession-wars";

export const TABLE_GAME_IDS: readonly TableGameId[] = ["classic", "alpha-strike", "mechwarrior-rpg", "succession-wars"];

/**
 * The games a room can hold. The war packs have their own page, because a pack seats one player for each of its
 * player sides, but they use the same rooms and the same server.
 */
export type TableRoomGameId = TableGameId | "war-packs" | "classic-board";

/** The usual table: two players. A third visitor can read the table, but takes no action. */
export const TABLE_SEATS = 2;

/** The most seats a room may hold. The Shattered Fortress has eleven player sides, and it is the largest pack. */
export const MAX_TABLE_SEATS = 11;

/** Every game's state carries these two fields. */
export interface TableStateBase {
  /** The dice seed. It changes with every roll, so the two devices agree on the numbers. */
  seed: number;
  /** The newest line is first. A game keeps the table's history short. */
  log: string[];
}

export interface TableActionRequest {
  /** The seat that acts: 0 or 1. */
  seat: number;
  /** The id of one of the actions the view offered. */
  id: string;
  /** An optional unit, world or character the action applies to. */
  target?: string;
  /** An optional number the action needs (a damage value, for example). */
  value?: number;
  /** The whole order, for a game whose orders carry more than a target and a number (the war packs). */
  order?: unknown;
}

export type TableResult<S> = { state: S } | { error: string };

/** One action a seat may take now. */
export interface TableAction {
  id: string;
  label: string;
  /** The unit, world or character the action applies to, when the action needs one. */
  target?: string;
  /** The number the action carries, when it needs one. */
  value?: number;
}

/** One seat as the page shows it. */
export interface TableSeatView {
  name: string;
  /** Short lines: armour, points, heat, worlds held. The page prints them as they are. */
  lines: string[];
}

export interface TableView {
  /** One line at the top: whose turn it is and what the table is doing. */
  headline: string;
  /** An optional line of help under the headline. */
  note?: string;
  seats: TableSeatView[];
  /** The actions this seat may take now. Empty when it is not this seat's turn. */
  actions: TableAction[];
  /** Newest first. */
  log: string[];
}

export interface TableGame<S extends TableStateBase = TableStateBase> {
  id: TableGameId;
  /** The name on the page and in the room list. */
  title: string;
  blurb: string;
  /** A new table with nothing played yet. */
  create(seats: [string, string], seed?: number): S;
  /** What the given seat sees now. */
  view(state: S, seat: number): TableView;
  /** The next state, or why the action cannot be taken. */
  act(state: S, action: TableActionRequest): TableResult<S>;
  /**
   * The same table carrying the two seats' names, so a player who joins late is named on the table without a new
   * game. Only the names change: the log, the turn and every number stay as they were. A game that does not name
   * its seats may leave it out.
   */
  rename?(state: S, seats: [string, string]): S;
}

export function isTableGameId(value: unknown): value is TableGameId {
  return typeof value === "string" && (TABLE_GAME_IDS as readonly string[]).includes(value);
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}

/** mulberry32: one small step of a seeded generator. Returns the next seed and a 32-bit value. */
function step(seed: number): [number, number] {
  const next = (seed + 0x6d2b79f5) | 0;
  let r = Math.imul(next ^ (next >>> 15), 1 | next);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return [next, (r ^ (r >>> 14)) >>> 0];
}

/** Two six-sided dice from the seed, and the seed to keep for the next roll. */
export function rollDice(seed: number): { die: [number, number]; total: number; seed: number } {
  const [afterFirst, first] = step(seed);
  const [afterSecond, second] = step(afterFirst);
  const die: [number, number] = [(first % 6) + 1, (second % 6) + 1];
  return { die, total: die[0] + die[1], seed: afterSecond };
}

/** A number from the seed, for a game that needs more than dice. */
export function rollValue(seed: number, count: number): { value: number; seed: number } {
  const [next, value] = step(seed);
  return { value: count > 0 ? value % count : 0, seed: next };
}

/** The table's history with the new line in front, short enough to keep a room's state small. */
export function addLog(log: string[], line: string, limit = 40): string[] {
  return [line, ...log].slice(0, limit);
}
