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
export const RECORDED = ["the target movement modifier (Attack Modifiers Table, p. 33)"] as const;

/** The figures of the printed attack that are not entered, so the board does not roll them or stand in for them. */
export const NOT_ENTERED = [
  "the base to-hit number by range",
  "the range band modifiers",
  "the attacker's movement modifiers",
  "terrain and cover modifiers",
  "the pilot's Gunnery and Piloting",
  "the Cluster Hits Table",
  "the 'Mech hit location table",
] as const;

/** One line for the board: what a shot uses, and what it leaves out. */
export const playLine = (): string =>
  `A shot uses ${RECORDED.join(", ")}. Not entered, so not rolled and not stood in for: ${NOT_ENTERED.join(", ")}.`;
