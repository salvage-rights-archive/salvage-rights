/**
 * The Classic play figures the map board holds, and the ones it does not.
 *
 * One figure of the printed Classic rules is recorded in this project: the target movement modifier, by the hexes the
 * target moved this turn. It is `TARGET_MOVEMENT` in data/bv1.ts, the Attack Modifiers Table (p. 33), read through
 * `movementModifier` in rules/bv1.ts.
 *
 * Every other figure a printed attack needs is not in this repository, and the board must not stand another game's
 * table in for it. `NOT_ENTERED` names them, and the board prints the list beside the turn so a player is never told
 * that a shot follows a rule it does not.
 */
import { movementModifier } from "../rules/bv1";

/** The Attack Modifiers Table (p. 33): the modifier a target earns by moving this many hexes. */
export const movementFor = (hexes: number): number => movementModifier(hexes);

/** The figures of the printed attack that the project has recorded, with their page. */
export const RECORDED = [
  "Gunnery 4 and the range row (Total Warfare, pp. 117-118)",
  "the target movement and woods modifiers (Total Warfare, p. 117)",
  "the Cluster Hits Table (Total Warfare, p. 113)",
  "the 'Mech Hit Location Table (Total Warfare, p. 119)",
] as const;

/** The figures of the printed attack that are not entered, so the board does not roll them or stand in for them. */
export const NOT_ENTERED = [
  "heat, which the board does not track",
  "the pilot's own Gunnery, which is a regular 4",
  "partial cover and the arcs, so every shot rolls the front arc",
  "pilot skill rolls",
] as const;

/** One line for the board: what a shot uses, and what it leaves out. */
export const playLine = (): string =>
  `A shot rolls 2D6 against Gunnery + range + target movement + woods. It reads ${RECORDED.join("; ")}. Not rolled: ${NOT_ENTERED.join(", ")}.`;
