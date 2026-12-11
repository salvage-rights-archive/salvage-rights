/**
 * Whose turn it is on the map board.
 *
 * A board plays in turns, and a turn belongs to one side. That side moves and fires; the other side watches. Initiative
 * is rolled with two dice for each side, and the higher total acts first in the turn. Both devices see the same dice
 * because the roll comes from the board's seed, and the seed moves on with every roll.
 */
import { randomSeed, rollDice } from "@salvage-rights/shared";

/** The turn a board is in. */
export interface BoardTurn {
  /** The turn number, from 1. */
  turn: number;
  /** The side whose turn it is: 0 or 1. */
  active: 0 | 1;
  /** The dice seed for initiative and for missile shots. */
  seed: number;
  /** The two initiative rolls for this turn, until the next roll. */
  initiative: { red: number; blue: number } | null;
}

/** A board's first turn: turn one, Red to act, and no initiative rolled yet. */
export function startTurn(seed: number = randomSeed()): BoardTurn {
  return { turn: 1, active: 0, seed, initiative: null };
}

/** Reads a turn kept beside a board. Anything that cannot be read starts the board again at turn one. */
export function readTurn(value: unknown): BoardTurn {
  if (typeof value !== "object" || value === null) return startTurn();
  const { turn, active, seed, initiative } = value as Record<string, unknown>;
  if (typeof turn !== "number" || !Number.isFinite(turn) || turn < 1) return startTurn();
  if (active !== 0 && active !== 1) return startTurn();
  if (typeof seed !== "number" || !Number.isFinite(seed)) return startTurn();
  let read: BoardTurn["initiative"] = null;
  if (typeof initiative === "object" && initiative !== null) {
    const { red, blue } = initiative as Record<string, unknown>;
    if (typeof red === "number" && typeof blue === "number" && Number.isFinite(red) && Number.isFinite(blue)) read = { red, blue };
  }
  return { turn, active, seed, initiative: read };
}

/** Two dice for each side. The higher total acts; a tie keeps the turn with the side that did not have it. */
export function rollInitiative(turn: BoardTurn): BoardTurn {
  const red = rollDice(turn.seed);
  const blue = rollDice(red.seed);
  const active: 0 | 1 = red.total > blue.total ? 0 : blue.total > red.total ? 1 : turn.active;
  return { ...turn, seed: blue.seed, active, initiative: { red: red.total, blue: blue.total } };
}

/** The turn passes to the other side, and the initiative roll starts again. */
export function endTurn(turn: BoardTurn): BoardTurn {
  return { ...turn, turn: turn.turn + 1, active: turn.active === 0 ? 1 : 0, initiative: null };
}

/** The side whose turn it is, as the page names it. */
export const turnLabel = (turn: BoardTurn, names: readonly [string, string]): string => `${names[turn.active]}'s turn, turn ${String(turn.turn)}.`;

/** The initiative line under the turn: the two rolls, or a word that none has been rolled. */
export function initiativeLine(turn: BoardTurn, names: readonly [string, string]): string {
  if (turn.initiative === null) return "Initiative has not been rolled this turn.";
  const { red, blue } = turn.initiative;
  const winner = red === blue ? "A tie, so the turn stays where it was." : `${names[red > blue ? 0 : 1]} won the initiative.`;
  return `${names[0]} rolled ${String(red)}, ${names[1]} rolled ${String(blue)}. ${winner}`;
}
