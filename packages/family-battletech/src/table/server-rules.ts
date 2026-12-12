/**
 * The rules as the table server runs them. A device sends only what its player chose; the server checks it against
 * the table it holds, rolls the dice and keeps the result, so no device can write a state of its own.
 */
import { randomSeed } from "@salvage-rights/shared";
import type { TableActionRequest, TableGameId, TableRoomGameId, TableStateBase } from "@salvage-rights/shared";
import { TABLE_GAMES } from "./games";
import { WAR_PACKS, type WarPackId } from "./games/war-pack-data";
import type { WarPackAction } from "./games/war-packs";
import {
  createWarPackTable,
  warPackSeatCount,
  warPackTableAction,
  warPackTableRename,
  type WarPackTableState,
} from "./games/war-pack-table";

export interface StartedTable {
  state: TableStateBase;
  seats: number;
}

const two = (names: readonly string[]): [string, string] => [names[0] || "Player 1", names[1] || "Player 2"];

/** A new table, or null when the server has no such game or pack. */
export function startTable(game: TableRoomGameId, names: readonly string[], options: unknown): StartedTable | null {
  if (game === "war-packs") {
    const wanted = (options as { packId?: unknown } | null | undefined)?.packId;
    const pack = WAR_PACKS.find((row) => row.id === wanted);
    if (pack === undefined) return null;
    const packId: WarPackId = pack.id;
    return { state: createWarPackTable(packId, names, randomSeed()), seats: warPackSeatCount(packId) };
  }
  const runtime = TABLE_GAMES[game as TableGameId];
  return runtime === undefined ? null : { state: runtime.create(two(names)), seats: 2 };
}

/** The same table with the players' names in it. Nothing is played. */
export function nameTable(game: TableRoomGameId, state: TableStateBase, names: readonly string[]): TableStateBase {
  if (game === "war-packs") return warPackTableRename(state as WarPackTableState, names);
  return TABLE_GAMES[game as TableGameId].rename(state, two(names));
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
  const runtime = TABLE_GAMES[game as TableGameId];
  const offered = runtime
    .view(state, seat)
    .actions.some((row) => row.id === action.id && row.target === action.target && row.value === action.value);
  if (!offered) return { error: "That action is not open to this seat now." };
  return runtime.act(seeded, { seat, id: action.id, target: action.target, value: action.value });
}
