// Nerve: what a force does before the shooting starts, and whether it stays once the shooting does. The same two
// rolls serve both games. A reaction is 2D6 on a table and says how the other side opens; a morale check is 2D6 +
// quality against 8 + pressure and says whether a unit holds, shakes, or quits the field. Keeping them here means a
// tabletop unit and a creature in an RPG encounter answer the question the same way.
import {
  check,
  clampTargetNumber,
  roll2D6,
  type CheckResult,
  type Rng,
  defaultRng,
} from "./dice";
import type { Quality } from "./types";

export type MoraleState = "steady" | "shaken" | "broken";

export type ReactionBand =
  | "hostile"
  | "closes"
  | "watches"
  | "withdraws"
  | "ignores";

/** Morale is a quality check: green troops need more, elite troops need less. */
export const QUALITY_MORALE: Readonly<Record<Quality, number>> = {
  green: -1,
  regular: 0,
  veteran: 1,
  elite: 2,
};

export const qualityMorale = (quality: Quality): number =>
  QUALITY_MORALE[quality];

/** The base a morale check is rolled against; pressure is a casualty, a suppression hit, or a bad turn. */
export const MORALE_BASE = 8;

export const moraleTarget = (pressure = 0): number =>
  clampTargetNumber(MORALE_BASE + Math.max(0, Math.floor(pressure)));

/**
 * A morale check. Pressure raises the target, quality lowers it, so a veteran squad under a machine gun and a green
 * squad in the open can both be asked the same question and answer it differently.
 */
export const moraleCheck = (
  quality: Quality,
  pressure = 0,
  rng: Rng = defaultRng,
): CheckResult =>
  check(moraleTarget(pressure), qualityMorale(quality), rng);

/** The same check for a creature, whose nerve is a flat modifier rather than a troop quality. */
export const moraleCheckBonus = (
  bonus: number,
  pressure = 0,
  rng: Rng = defaultRng,
): CheckResult => check(moraleTarget(pressure), bonus, rng);

/**
 * What a check does to a unit's nerve. A success rallies a shaken unit; a failure by 1 or 2 shakes it; a failure by
 * 3 or more breaks it. A broken unit does not come back this game, however well it rolls.
 */
export const nextMorale = (
  current: MoraleState,
  result: CheckResult,
): MoraleState => {
  if (current === "broken") return "broken";
  if (result.success) return "steady";
  return result.margin <= -3 ? "broken" : "shaken";
};

export const MORALE_LABEL: Readonly<Record<MoraleState, string>> = {
  steady: "Steady",
  shaken: "Shaken",
  broken: "Broken",
};

export const MORALE_EFFECT: Readonly<Record<MoraleState, string>> = {
  steady: "It holds its ground and fires normally.",
  shaken:
    "It takes one less on attacks and may not advance; a success on a later check rallies it.",
  broken:
    "It quits the field and does not rally this game; remove it from the fight.",
};

/** The reaction table's bands, in the order a 2D6 bell curve meets them. */
export const REACTION_LABEL: Readonly<Record<ReactionBand, string>> = {
  hostile: "Hostile",
  closes: "Closes",
  watches: "Watches",
  withdraws: "Withdraws",
  ignores: "Ignores",
};

export const REACTION_DETAIL: Readonly<Record<ReactionBand, string>> = {
  hostile: "They mean to fight. Roll initiative; there is no parley.",
  closes: "They come on, testing you, but do not strike this turn.",
  watches: "They hold and wait for you to move first.",
  withdraws: "They give ground and look for a way out.",
  ignores: "They have no interest in you and go about their business.",
};

export const REACTION_TEXT: Readonly<Record<ReactionBand, string>> = {
  hostile: "Hostile — they mean to fight. Roll initiative; there is no parley.",
  closes: "Closes — they come on, testing you, but do not strike this turn.",
  watches: "Watches — they hold and wait for you to move first.",
  withdraws: "Withdraws — they give ground and look for a way out.",
  ignores: "Ignores — they have no interest in you and go about their business.",
};

export const reactionFor = (total: number): ReactionBand => {
  if (total <= 3) return "hostile";
  if (total <= 5) return "closes";
  if (total <= 8) return "watches";
  if (total <= 10) return "withdraws";
  return "ignores";
};

export interface ReactionInput {
  readonly quality?: Quality;
  /** More of them than of you. */
  readonly outnumbered?: boolean;
  /** They have already taken a hit this game. */
  readonly wounded?: boolean;
  /** Someone is talking rather than shooting. */
  readonly parley?: boolean;
}

export const reactionModifier = (input: ReactionInput = {}): number =>
  (input.quality === undefined ? 0 : qualityMorale(input.quality)) +
  (input.outnumbered === true ? -2 : 0) +
  (input.wounded === true ? -1 : 0) +
  (input.parley === true ? 2 : 0);

export interface ReactionResult {
  readonly die: number;
  readonly modifier: number;
  readonly total: number;
  readonly band: ReactionBand;
  readonly text: string;
}

/** Roll 2D6 + a modifier on the reaction table, for a table that has already worked the modifier out. */
export const rollReactionWith = (
  modifier = 0,
  rng: Rng = defaultRng,
): ReactionResult => {
  const die = roll2D6(rng);
  const total = die + modifier;
  const band = reactionFor(total);
  return { die, modifier, total, band, text: REACTION_TEXT[band] };
};

/** Roll 2D6 + modifiers on the reaction table. */
export const rollReaction = (
  input: ReactionInput = {},
  rng: Rng = defaultRng,
): ReactionResult => rollReactionWith(reactionModifier(input), rng);

/** Whether the other side has said, in so many words, that it is not fighting yet. */
export const isHoldingBack = (band: ReactionBand): boolean =>
  band === "watches" || band === "withdraws" || band === "ignores";
