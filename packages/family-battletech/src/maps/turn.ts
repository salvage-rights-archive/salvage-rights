/**
 * Whose turn it is on the map board.
 *
 * A board plays in turns, and a turn belongs to one side. That side moves and fires; the other side watches. Initiative
 * is rolled with two dice for each side, and the higher total acts first in the turn. Both devices see the same dice
 * because the roll comes from the board's seed, and the seed moves on with every roll.
 */
import { randomSeed, rollDice } from "@salvage-rights/shared";

/** The air strikes of the two sides (maps/air-strikes.ts), first side first. */
export interface AirSupport {
  /** How many strikes each side has called. */
  made: [number, number];
  /** The tons of fighters a side has yet to choose after its call, else null. */
  calls: [number | null, number | null];
  /** The fighters on their way or over the field: the board turn each arrives on. */
  wings: { side: 0 | 1; id: string; bombs: number; due: number }[];
}

export const NO_AIR: AirSupport = { made: [0, 0], calls: [null, null], wings: [] };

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
  /** Present once a side has called an air strike. */
  air?: AirSupport;
}

/** A board's first turn: turn one, Red to act, and no initiative rolled yet. */
export function startTurn(seed: number = randomSeed()): BoardTurn {
  return { turn: 1, active: 0, seed, initiative: null };
}

const whole = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** Reads the air strikes kept with a turn; what cannot be read is left out. */
function readAir(value: unknown): AirSupport | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { made, calls, wings } = value as Record<string, unknown>;
  const pair = (list: unknown, side: number): unknown => (Array.isArray(list) ? (list as unknown[])[side] : undefined);
  const count = (side: number): number => {
    const one = pair(made, side);
    return whole(one) ? one : 0;
  };
  const tons = (side: number): number | null => {
    const one = pair(calls, side);
    return whole(one) ? one : null;
  };
  const read = (Array.isArray(wings) ? (wings as unknown[]) : []).flatMap((wing): AirSupport["wings"][number][] => {
    if (typeof wing !== "object" || wing === null) return [];
    const { side, id, bombs, due } = wing as Record<string, unknown>;
    return (side === 0 || side === 1) && typeof id === "string" && whole(bombs) && whole(due) ? [{ side, id, bombs, due }] : [];
  });
  return { made: [count(0), count(1)], calls: [tons(0), tons(1)], wings: read };
}

/** Reads a turn kept beside a board. Anything that cannot be read starts the board again at turn one. */
export function readTurn(value: unknown): BoardTurn {
  if (typeof value !== "object" || value === null) return startTurn();
  const { turn, active, seed, initiative, air } = value as Record<string, unknown>;
  if (typeof turn !== "number" || !Number.isFinite(turn) || turn < 1) return startTurn();
  if (active !== 0 && active !== 1) return startTurn();
  if (typeof seed !== "number" || !Number.isFinite(seed)) return startTurn();
  let read: BoardTurn["initiative"] = null;
  if (typeof initiative === "object" && initiative !== null) {
    const { red, blue } = initiative as Record<string, unknown>;
    if (typeof red === "number" && typeof blue === "number" && Number.isFinite(red) && Number.isFinite(blue)) read = { red, blue };
  }
  const support = readAir(air);
  return { turn, active, seed, initiative: read, ...(support === undefined ? {} : { air: support }) };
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
