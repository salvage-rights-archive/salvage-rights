/**
 * The war packs as a shared table: one seat for each player side of the pack, so a pack that plays five sides
 * seats five people. The rules stay in war-packs.ts; this module adds the seats, the order of the sides, and the
 * checks that only the side whose turn it is may act.
 */
import { warPackById, type WarPackId } from "./war-pack-data";
import {
  actingSide,
  createWarPack,
  warPackAction,
  warPackView,
  type WarPackAction,
  type WarPackState,
  type WarPackView,
} from "./war-packs";
import { playComputer } from "./war-pack-npc";

export interface WarPackTableState extends WarPackState {
  /** One name for each player side, in pack order. An empty string is a seat nobody has taken. */
  seats: string[];
}

export interface WarPackTableSeat {
  seat: number;
  name: string;
  sideId: string;
  sideName: string;
  active: boolean;
  joined: boolean;
}

export interface WarPackTableView {
  game: WarPackView;
  seats: WarPackTableSeat[];
  yourSideId: string | null;
  yourSideName: string | null;
  activeSeat: number;
  canAct: boolean;
  note: string;
}

export interface WarPackTableResult {
  state?: WarPackTableState;
  error?: string;
}

/** The sides people play, in turn order. The sides a pack runs itself (Terra, ComStar in some wars) are not seats. */
export function warPackPlayerSides(packId: WarPackId): readonly { id: string; name: string }[] {
  return warPackById(packId).sides.filter((side) => side.player);
}

/** How many people a pack seats: one for each player side. */
export function warPackSeatCount(packId: WarPackId): number {
  return warPackPlayerSides(packId).length;
}

/** A new table for one pack. Seat 0 is the side that moves first. */
export function createWarPackTable(packId: WarPackId, names: readonly string[], seed?: number): WarPackTableState {
  const state = createWarPack(packId, seed);
  return { ...state, seats: warPackPlayerSides(packId).map((_, index) => names[index] ?? "") };
}

/** The same table with the seats named, for a player who has just joined. Nothing played is changed. */
export function warPackTableRename(state: WarPackTableState, names: readonly string[]): WarPackTableState {
  return {
    ...state,
    seats: warPackPlayerSides(state.packId).map((_, index) => names[index] ?? state.seats[index] ?? ""),
  };
}

function sideName(state: WarPackTableState, id: string): string {
  return warPackById(state.packId).sides.find((side) => side.id === id)?.name ?? id;
}

/** What one seat sees: the same map and sides for everyone, and the seats with their sides. */
export function warPackTableView(state: WarPackTableState, seat: number): WarPackTableView {
  const game = warPackView(state);
  const sides = warPackPlayerSides(state.packId);
  const seats: WarPackTableSeat[] = sides.map((side, index) => {
    const name = state.seats[index] ?? "";
    return {
      seat: index,
      name,
      sideId: side.id,
      sideName: side.name,
      active: side.id === state.activeSide,
      joined: name !== "",
    };
  });
  const yourSide = sides[seat];
  const activeSeat = sides.findIndex((side) => side.id === state.activeSide);
  const acting = actingSide(state);
  const canAct = state.winner === null && yourSide !== undefined && yourSide.id === acting;
  const note = state.winner !== null
    ? `${game.winnerName ?? "A side"} has won.`
    : canAct
      ? game.note
      : game.battle?.step === "defender"
        ? `Waiting for ${sideName(state, acting)} to retreat or stand at ${game.battle.toName}.`
        : `It is ${sideName(state, state.activeSide)}'s turn.`;
  return {
    game,
    seats,
    yourSideId: yourSide?.id ?? null,
    yourSideName: yourSide?.name ?? null,
    activeSeat,
    canAct,
    note,
  };
}

/**
 * One action from one seat. The side that belongs to the seat must be the side to move; the rest of the rules are
 * warPackAction's. The seats travel with the state, so a rename is never lost by a move.
 */
export function warPackTableAction(
  state: WarPackTableState,
  seat: number,
  action: WarPackAction,
): WarPackTableResult {
  const sides = warPackPlayerSides(state.packId);
  const side = sides[seat];
  if (side === undefined) return { error: "There is no such seat at this pack." };
  if (state.winner === null && side.id !== actingSide(state)) {
    return actingSide(state) === state.activeSide
      ? { error: `It is ${sideName(state, state.activeSide)}'s turn.` }
      : { error: `It is for ${sideName(state, actingSide(state))} to choose now.` };
  }
  const result = warPackAction(state, action);
  if (result.error !== undefined) return { error: result.error };
  if (result.state === undefined) return { error: "That action did not change the table." };
  // The computer plays every side nobody has taken, until the choice comes back to a person.
  const nobody = (id: string): boolean => (state.seats[sides.findIndex((row) => row.id === id)] ?? "") === "";
  return { state: playComputer({ ...result.state, seats: state.seats }, nobody) };
}
