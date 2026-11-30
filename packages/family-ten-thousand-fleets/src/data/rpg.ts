// The roleplaying layer's character record. Everything is built on a human baseline of 3 in each of six
// characteristics; the other peoples are modifiers on that baseline, not separate tables. Skills add to a
// characteristic on a 2D6 check, and derived figures (wounds, composure, defence) are computed, never stored, so a
// sheet cannot drift from its own numbers.
// The characteristics and modifiers are ours, drawn from the species notes; they are proposal and await playtest.
import { check, clampTargetNumber, type CheckResult, type Rng } from "../rules/dice";
import { traitsFor, type PilotRaceId } from "./pilots";

export type CharacteristicId = "fitness" | "agility" | "intellect" | "presence" | "resolve" | "perception";

export interface Characteristic {
  readonly id: CharacteristicId;
  readonly name: string;
  readonly blurb: string;
}

export const CHARACTERISTICS: readonly Characteristic[] = [
  { id: "fitness", name: "Fitness", blurb: "Wind, strength, and the ability to take a hit." },
  { id: "agility", name: "Agility", blurb: "Balance, reflexes, and fine control." },
  { id: "intellect", name: "Intellect", blurb: "Memory, analysis, and technical work." },
  { id: "presence", name: "Presence", blurb: "Command, persuasion, and force of personality." },
  { id: "resolve", name: "Resolve", blurb: "Nerve, focus, and resistance to fear." },
  { id: "perception", name: "Perception", blurb: "Awareness, senses, and reading a situation." },
];

export type Characteristics = Readonly<Record<CharacteristicId, number>>;

/**
 * The human baseline: 3 in everything. A 2D6 check with no training therefore averages 10, which clears a routine
 * task (8) more often than not; every other people is a modifier on this row.
 */
export const HUMAN_BASELINE: Characteristics = {
  fitness: 3,
  agility: 3,
  intellect: 3,
  presence: 3,
  resolve: 3,
  perception: 3,
};

const NO_MODIFIER: Characteristics = { fitness: 0, agility: 0, intellect: 0, presence: 0, resolve: 0, perception: 0 };

/**
 * Race modifiers, applied to the human baseline. Each non-human people is one point up overall, and specialises:
 * Toreans are quick and light, Alu'kan are strong and heavy, LeShaii are aware and imposing. Humans take no
 * characteristic bonus, and get an extra skill point instead (see `startingSkillPoints`).
 */
export const RACE_MODIFIERS: Readonly<Record<PilotRaceId, Characteristics>> = {
  human: NO_MODIFIER,
  torean: { ...NO_MODIFIER, fitness: -1, agility: 2 },
  alukan: { ...NO_MODIFIER, fitness: 2, agility: -1 },
  leshii: { ...NO_MODIFIER, fitness: -1, perception: 1, presence: 1 },
};

export const STARTING_POINTS = 4;
export const HUMAN_SKILL_BONUS = 1;
export const MAX_START_CHARACTERISTIC = 6;
export const STARTING_SKILL_POINTS = 4;
export const MAX_START_SKILL = 2;

/** The racial base before any creation points are spent. */
export const characteristicBase = (raceId: PilotRaceId): Characteristics => {
  const modifier = RACE_MODIFIERS[raceId];
  const base = {} as Record<CharacteristicId, number>;
  for (const { id } of CHARACTERISTICS) base[id] = HUMAN_BASELINE[id] + modifier[id];
  return base;
};

/** Humans are the generalists: one more skill point than the specialists. */
export const startingSkillPoints = (raceId: PilotRaceId): number =>
  STARTING_SKILL_POINTS + (raceId === "human" ? HUMAN_SKILL_BONUS : 0);

export type SkillId =
  | "athletics"
  | "stealth"
  | "shooting"
  | "melee"
  | "pilot"
  | "tech"
  | "medicine"
  | "command"
  | "persuade"
  | "insight"
  | "survival"
  | "willpower";

export interface Skill {
  readonly id: SkillId;
  readonly name: string;
  readonly characteristic: CharacteristicId;
}

export const SKILLS: readonly Skill[] = [
  { id: "athletics", name: "Athletics", characteristic: "fitness" },
  { id: "melee", name: "Melee", characteristic: "fitness" },
  { id: "stealth", name: "Stealth", characteristic: "agility" },
  { id: "shooting", name: "Shooting", characteristic: "agility" },
  { id: "pilot", name: "Pilot", characteristic: "agility" },
  { id: "tech", name: "Tech", characteristic: "intellect" },
  { id: "medicine", name: "Medicine", characteristic: "intellect" },
  { id: "command", name: "Command", characteristic: "presence" },
  { id: "persuade", name: "Persuade", characteristic: "presence" },
  { id: "insight", name: "Insight", characteristic: "perception" },
  { id: "survival", name: "Survival", characteristic: "perception" },
  { id: "willpower", name: "Willpower", characteristic: "resolve" },
];

export const skillById = (id: SkillId): Skill | undefined => SKILLS.find((skill) => skill.id === id);

export type BackgroundId = "cadet" | "marine" | "corpsman" | "technician" | "officer" | "scout" | "noble";

export interface Background {
  readonly id: BackgroundId;
  readonly name: string;
  /** The skill this background starts at 1, on top of the bought points. */
  readonly skillId: SkillId;
  readonly blurb: string;
}

export const BACKGROUNDS: readonly Background[] = [
  { id: "cadet", name: "Academy cadet", skillId: "pilot", blurb: "Four years of Hard Burn and simulators." },
  { id: "marine", name: "Marine", skillId: "shooting", blurb: "Boarding actions and ground assaults." },
  { id: "corpsman", name: "Corpsman", skillId: "medicine", blurb: "Casualty care in a moving mech bay." },
  { id: "technician", name: "Technician", skillId: "tech", blurb: "The people who keep the machines running." },
  { id: "officer", name: "Fleet officer", skillId: "command", blurb: "A bridge watch and a crew to answer to." },
  { id: "scout", name: "Scout", skillId: "survival", blurb: "Weeks in country with what you can carry." },
  { id: "noble", name: "Imperial noble", skillId: "persuade", blurb: "A name that opens doors, and closes others." },
];

export const backgroundById = (id: BackgroundId): Background | undefined =>
  BACKGROUNDS.find((background) => background.id === id);

export interface Character {
  readonly id: string;
  readonly name: string;
  readonly raceId: PilotRaceId;
  readonly backgroundId: BackgroundId;
  /** Final values, base plus what the player bought. */
  readonly characteristics: Characteristics;
  /** Points bought, before the background's automatic 1. */
  readonly skills: Readonly<Partial<Record<SkillId, number>>>;
  readonly notes?: string;
}

export interface Derived {
  /** 6 + Fitness x 2: what a character can take before going down. */
  readonly wounds: number;
  /** 4 + Resolve x 2: nerve and focus. */
  readonly composure: number;
  readonly initiative: number;
  /** Hexes per turn. */
  readonly move: number;
  /** The number an attacker's check must reach. */
  readonly defence: number;
  /** Kilograms carried without a check. */
  readonly load: number;
  /** LeShaii only: Presence + Resolve. */
  readonly psi?: number;
}

export const derivedStats = (character: Character): Derived => {
  const c = character.characteristics;
  return {
    wounds: 6 + c.fitness * 2,
    composure: 4 + c.resolve * 2,
    initiative: c.agility + c.perception,
    move: 3 + c.agility,
    defence: 8 + c.agility,
    load: c.fitness * 10,
    ...(character.raceId === "leshii" ? { psi: c.presence + c.resolve } : {}),
  };
};

/** Points spent above the racial base. */
export const characteristicPointsSpent = (character: Character): number => {
  const base = characteristicBase(character.raceId);
  return CHARACTERISTICS.reduce(
    (sum, { id }) => sum + Math.max(0, character.characteristics[id] - base[id]),
    0,
  );
};

export const skillPointsSpent = (character: Character): number =>
  Object.values(character.skills).reduce((sum, value) => sum + Math.max(0, value ?? 0), 0);

/** Purchased points plus the background's free level. */
export const skillRating = (character: Character, id: SkillId): number => {
  const bought = character.skills[id] ?? 0;
  const background = backgroundById(character.backgroundId);
  return bought + (background?.skillId === id ? 1 : 0);
};

export interface CharacterFinding {
  readonly code: "characteristic" | "points" | "skill" | "skills";
  readonly message: string;
}

export const validateCharacter = (character: Character): CharacterFinding[] => {
  const findings: CharacterFinding[] = [];
  const base = characteristicBase(character.raceId);
  for (const { id, name } of CHARACTERISTICS) {
    const value = character.characteristics[id];
    if (value < base[id]) findings.push({ code: "characteristic", message: `${name} is below the ${character.raceId} base of ${String(base[id])}.` });
    if (value > MAX_START_CHARACTERISTIC) findings.push({ code: "characteristic", message: `${name} is above ${String(MAX_START_CHARACTERISTIC)} at the start.` });
  }
  const spent = characteristicPointsSpent(character);
  if (spent > STARTING_POINTS) {
    findings.push({ code: "points", message: `${String(spent)} characteristic points spent of ${String(STARTING_POINTS)}.` });
  }
  const skills = skillPointsSpent(character);
  if (skills > startingSkillPoints(character.raceId)) {
    findings.push({ code: "skills", message: `${String(skills)} skill points spent of ${String(startingSkillPoints(character.raceId))}.` });
  }
  for (const [id, value] of Object.entries(character.skills)) {
    if ((value ?? 0) > MAX_START_SKILL) {
      findings.push({ code: "skill", message: `${skillById(id as SkillId)?.name ?? id} is above ${String(MAX_START_SKILL)} at the start.` });
    }
  }
  return findings;
};

/** The number to roll against: 8 + difficulty − characteristic − skill, kept inside 2-12. */
export const skillTargetNumber = (character: Character, id: SkillId, difficulty = 0): number => {
  const skill = skillById(id);
  if (!skill) return clampTargetNumber(8 + difficulty);
  return clampTargetNumber(8 + difficulty - character.characteristics[skill.characteristic] - skillRating(character, id));
};

/** The same 2D6 check the tabletop game uses, with a deterministic RNG when one is supplied. */
export const rollSkill = (character: Character, id: SkillId, difficulty = 0, rng?: Rng): CheckResult =>
  check(skillTargetNumber(character, id, difficulty), 0, rng);

export type Difficulty = "routine" | "demanding" | "hard" | "extreme";

export const DIFFICULTIES: readonly { readonly id: Difficulty; readonly name: string; readonly modifier: number }[] = [
  { id: "routine", name: "Routine", modifier: 0 },
  { id: "demanding", name: "Demanding", modifier: 2 },
  { id: "hard", name: "Hard", modifier: 4 },
  { id: "extreme", name: "Extreme", modifier: 6 },
];

/** A character with the human baseline, no points spent, and the cadet background. */
export const blankCharacter = (id: string = crypto.randomUUID()): Character => ({
  id,
  name: "",
  raceId: "human",
  backgroundId: "cadet",
  characteristics: HUMAN_BASELINE,
  skills: {},
});

export interface CharacterInput {
  readonly id?: string;
  readonly name: string;
  readonly raceId: PilotRaceId;
  readonly backgroundId: BackgroundId;
  readonly characteristics?: Partial<Record<CharacteristicId, number>>;
  readonly skills?: Partial<Record<SkillId, number>>;
  readonly notes?: string;
}

/** Builds a record, filling anything absent from the racial base. Values are not corrected: validation reports them. */
export const createCharacter = (input: CharacterInput): Character => {
  const base = characteristicBase(input.raceId);
  const characteristics = {} as Record<CharacteristicId, number>;
  for (const { id } of CHARACTERISTICS) characteristics[id] = input.characteristics?.[id] ?? base[id];
  return {
    id: input.id ?? crypto.randomUUID(),
    name: input.name,
    raceId: input.raceId,
    backgroundId: input.backgroundId,
    characteristics,
    skills: input.skills ?? {},
    ...(input.notes === undefined ? {} : { notes: input.notes }),
  };
};

/** The racial edges, which are the same proposal traits the tabletop pilots carry. */
export const racialEdges = (raceId: PilotRaceId): string[] =>
  traitsFor(raceId).map((trait) => `${trait.name} — ${trait.effect} (proposal)`);

/** The lines a printed character card carries. */
export const characterSummary = (character: Character): string[] => {
  const derived = derivedStats(character);
  const lines = [
    `${character.name.trim() === "" ? "Unnamed character" : character.name} — ${character.raceId}`,
    `Background: ${backgroundById(character.backgroundId)?.name ?? character.backgroundId}`,
    CHARACTERISTICS.map(({ id, name }) => `${name} ${String(character.characteristics[id])}`).join(", "),
    `Wounds ${String(derived.wounds)}, Composure ${String(derived.composure)}, Initiative ${String(derived.initiative)}, Move ${String(derived.move)}, Defence ${String(derived.defence)}`,
  ];
  const trained = SKILLS.filter((skill) => skillRating(character, skill.id) > 0).map(
    (skill) => `${skill.name} ${String(skillRating(character, skill.id))}`,
  );
  if (trained.length > 0) lines.push(`Skills: ${trained.join(", ")}`);
  if (derived.psi !== undefined) lines.push(`Psi ${String(derived.psi)} — one power per game`);
  return lines;
};
