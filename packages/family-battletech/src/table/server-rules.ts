/**
 * The rules as the table server runs them. A device sends only what its player chose; the server checks it against
 * the table it holds, rolls the dice and keeps the result, so no device can write a state of its own.
 */
import { randomSeed } from "@salvage-rights/shared";
import type { TableActionRequest, TableGameId, TableRoomGameId, TableStateBase } from "@salvage-rights/shared";
import { playBoardRoom, startBoardRoom } from "./board-room";
import { TABLE_GAMES } from "./games";
import type { ClassicState } from "./games/classic";
import { WAR_PACKS, type WarPackId } from "./games/war-pack-data";
import type { WarPackAction } from "./games/war-packs";
import {
  createWarPackTable,
  warPackPlayerSides,
  warPackSeatCount,
  warPackTableAction,
  warPackTableRename,
  type WarPackTableState,
} from "./games/war-pack-table";
import { playComputer } from "./games/war-pack-npc";

export interface StartedTable {
  state: TableStateBase;
  seats: number;
}

const two = (names: readonly string[]): [string, string] => [names[0] || "Player 1", names[1] || "Player 2"];

/** A game of the card tables that the room's game keeps its table as: the map board keeps Classic's, with a board in it. */
const tableGame = (game: Exclude<TableRoomGameId, "war-packs">): TableGameId => (game === "classic-board" ? "classic" : game);

/** A new table, or null when the server has no such game, pack or map. */
export function startTable(game: TableRoomGameId, names: readonly string[], options: unknown): StartedTable | null {
  if (game === "war-packs") {
    const wanted = (options as { packId?: unknown } | null | undefined)?.packId;
    const pack = WAR_PACKS.find((row) => row.id === wanted);
    if (pack === undefined) return null;
    const packId: WarPackId = pack.id;
    return { state: createWarPackTable(packId, names, randomSeed()), seats: warPackSeatCount(packId) };
  }
  if (game === "classic-board") {
    const state = startBoardRoom(two(names), options);
    return state === null ? null : { state, seats: 2 };
  }
  const runtime = TABLE_GAMES[game];
  return runtime === undefined ? null : { state: runtime.create(two(names)), seats: 2 };
}

/** The same table with the players' names in it. Nothing is played. */
export function nameTable(game: TableRoomGameId, state: TableStateBase, names: readonly string[]): TableStateBase {
  if (game === "war-packs") return warPackTableRename(state as WarPackTableState, names);
  return TABLE_GAMES[tableGame(game)].rename(state, two(names));
}

/** One seat's choice, checked and played. The dice are rolled here, from a seed no device has seen. */
export function playTable(
  game: TableRoomGameId,
  state: TableStateBase,
  seat: number,
  action: TableActionRequest,
): { state: TableStateBase } | { error: string } {
  const seeded = { ...state, seed: randomSeed() };
  if (game === "war-packs") {
    const order = action.order as WarPackAction | null | undefined;
    if (typeof order !== "object" || order === null) return { error: "That is not an order." };
    const result = warPackTableAction(seeded as WarPackTableState, seat, order);
    return result.state === undefined ? { error: result.error ?? "That order cannot be taken." } : { state: result.state };
  }
  if (game === "classic-board") return playBoardRoom(state as ClassicState, seat, action.order);
  const runtime = TABLE_GAMES[game];
  const offered = runtime
    .view(state, seat)
    .actions.some((row) => row.id === action.id && row.target === action.target && row.value === action.value);
  if (!offered) return { error: "That action is not open to this seat now." };
  return runtime.act(seeded, { seat, id: action.id, target: action.target, value: action.value });
}

/** The games the computer can play. The other card tables only keep score of dice rolled by hand. */
export function hasComputer(game: TableRoomGameId): boolean {
  return game === "war-packs" || game === "succession-wars";
}

/** Plays every turn that falls to a seat the computer holds, up to the next person's. */
export function computerTurns(game: TableRoomGameId, state: TableStateBase, seats: readonly number[]): TableStateBase {
  if (seats.length === 0) return state;
  if (game === "war-packs") {
    const table = state as WarPackTableState;
    const sides = warPackPlayerSides(table.packId);
    const emptied = { ...table, seed: randomSeed(), seats: table.seats.map((name, seat) => (seats.includes(seat) ? "" : name)) };
    return playComputer(emptied, (side) => seats.includes(sides.findIndex((row) => row.id === side)));
  }
  if (game !== "succession-wars") return state;
  const runtime = TABLE_GAMES[game];
  let now = state;
  // Each turn spends points and ends, so this returns to a person or to a winner long before the stop.
  for (let i = 0; i < 500; i += 1) {
    const seat = (now as TableStateBase & { active: number }).active;
    if (!seats.includes(seat)) break;
    const offered = runtime.view(now, seat).actions;
    const pick = offered.find((row) => row.id === "attack") ?? offered.find((row) => row.id === "reinforce") ?? offered[0];
    if (pick === undefined) break;
    const result = runtime.act({ ...now, seed: randomSeed() }, { seat, id: pick.id, target: pick.target, value: pick.value });
    if ("error" in result) break;
    now = result.state;
  }
  return now;
}
