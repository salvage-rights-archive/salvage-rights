// A fight between people: a boarding corridor, a bridge, a back alley on Nepenthe. It is the character-scale
// counterpart to the tabletop attack, built on the same 2D6, the same Defence figure the sheet prints, and the
// same edge bonus. Cover raises the target rather than lowering the roll, so the printed Defence stays the number a
// player can see. Damage is dealt to Wounds; Composure is the nerve track and is checked separately.
import {
  check,
  clampTargetNumber,
  type CheckResult,
  type Rng,
  defaultRng,
} from "./dice";
import {
  checkBonus,
  derivedStats,
  skillRating,
  type Character,
  type SkillId,
} from "../data/rpg";

export type CoverId = "none" | "light" | "heavy";

export interface Cover {
  readonly id: CoverId;
  readonly name: string;
  /** Added to the defender's Defence. */
  readonly defence: number;
  readonly blurb: string;
}

export const COVERS: readonly Cover[] = [
  {
    id: "none",
    name: "In the open",
    defence: 0,
    blurb: "Standing in a corridor with nothing to hide behind.",
  },
  {
    id: "light",
    name: "Light cover",
    defence: 2,
    blurb: "A bulkhead edge, a crate, a door frame.",
  },
  {
    id: "heavy",
    name: "Heavy cover",
    defence: 4,
    blurb: "A blast door, a vehicle hull, a stone wall.",
  },
];

const COVERS_BY_ID: ReadonlyMap<string, Cover> = new Map(
  COVERS.map((cover) => [cover.id, cover]),
);

export const coverById = (id: CoverId): Cover | undefined =>
  COVERS_BY_ID.get(id);

/** The two skills that can be used to hurt someone; anything else is a scene's own check, not an attack. */
export type AttackSkillId = Extract<SkillId, "shooting" | "melee">;

export interface AttackOptions {
  readonly skill?: AttackSkillId;
  readonly cover?: CoverId;
}

/** The number the attacker's 2D6 must reach: the defender's Defence plus cover, less the attacker's training. */
export const personalAttackTargetNumber = (
  attacker: Character,
  defender: Character,
  options: AttackOptions = {},
): number => {
  const skillId: AttackSkillId = options.skill ?? "shooting";
  const cover = coverById(options.cover ?? "none")?.defence ?? 0;
  const defence = derivedStats(defender).defence + cover;
  const characteristic =
    attacker.characteristics[skillId === "shooting" ? "agility" : "fitness"];
  return clampTargetNumber(
    defence - characteristic - skillRating(attacker, skillId),
  );
};

/** Damage rises with the margin of success: a clean hit, a good hit, and a hit that ends the fight. */
export const woundsFromMargin = (margin: number): number =>
  margin >= 5 ? 4 : margin >= 3 ? 3 : 2;

export interface PersonalAttackResult {
  readonly check: CheckResult;
  readonly hit: boolean;
  /** Wounds dealt; 0 on a miss. */
  readonly wounds: number;
  readonly skillId: AttackSkillId;
}

export const personalAttack = (
  attacker: Character,
  defender: Character,
  options: AttackOptions = {},
  rng: Rng = defaultRng,
): PersonalAttackResult => {
  const skillId: AttackSkillId = options.skill ?? "shooting";
  const result = check(
    personalAttackTargetNumber(attacker, defender, options),
    checkBonus(attacker, skillId),
    rng,
  );
  return {
    check: result,
    hit: result.success,
    wounds: result.success ? woundsFromMargin(result.margin) : 0,
    skillId,
  };
};

/** The defender's Wounds are the character's own figure; this only answers the one question a fight asks. */
export const isDown = (character: Character, woundsTaken: number): boolean =>
  woundsTaken >= derivedStats(character).wounds;

/**
 * Nerve. A fight tests Composure when something worse than gunfire happens — a hull breach, a friend hit, an order
 * that will kill people. A failed check costs one Composure; a bad failure costs two.
 */
export const nerveCheck = (
  character: Character,
  difficulty = 0,
  rng: Rng = defaultRng,
): { readonly check: CheckResult; readonly composure: number } => {
  const result = check(
    clampTargetNumber(
      8 +
        difficulty -
        character.characteristics.resolve -
        skillRating(character, "willpower"),
    ),
    checkBonus(character, "willpower"),
    rng,
  );
  return {
    check: result,
    composure: result.success ? 0 : result.margin <= -3 ? 2 : 1,
  };
};
