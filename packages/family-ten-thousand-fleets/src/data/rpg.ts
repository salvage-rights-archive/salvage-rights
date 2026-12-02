// The roleplaying layer's character record. Everything is built on a human baseline of 3 in each of six
// characteristics; the other peoples are modifiers on that baseline, not separate tables. Skills add to a
// characteristic on a 2D6 check, and derived figures (wounds, composure, defence) are computed, never stored, so a
// sheet cannot drift from its own numbers.
// A character also carries a rank (the career ladder the serial follows), a speciality (the academy track that
// trained them), edges (talents that add to one skill), implants or psychic powers (never both), and experience.
// The characteristics and modifiers are ours, drawn from the species notes; they are proposal and await playtest.
import {
  check,
  clampTargetNumber,
  type CheckResult,
  type Rng,
} from "../rules/dice";
import {
  gToleranceFor,
  meetsSpaceTrack,
  SPACE_TRACK_MIN_G,
  raceById,
  traitsFor,
  type PilotRaceId,
  type PsychicPowerId,
} from "./pilots";

/**
 * Every table in this file is fixed at load, so one index built once beats a scan on every call — and the sheet,
 * the campaign and the advancement list all ask these lookups in loops.
 */
const indexById = <T extends { readonly id: string }>(
  items: readonly T[],
): ReadonlyMap<string, T> => new Map(items.map((item) => [item.id, item]));

export type CharacteristicId =
  "fitness" | "agility" | "intellect" | "presence" | "resolve" | "perception";

export interface Characteristic {
  readonly id: CharacteristicId;
  readonly name: string;
  readonly blurb: string;
}

export const CHARACTERISTICS: readonly Characteristic[] = [
  {
    id: "fitness",
    name: "Fitness",
    blurb: "Wind, strength, and the ability to take a hit.",
  },
  {
    id: "agility",
    name: "Agility",
    blurb: "Balance, reflexes, and fine control.",
  },
  {
    id: "intellect",
    name: "Intellect",
    blurb: "Memory, analysis, and technical work.",
  },
  {
    id: "presence",
    name: "Presence",
    blurb: "Command, persuasion, and force of personality.",
  },
  {
    id: "resolve",
    name: "Resolve",
    blurb: "Nerve, focus, and resistance to fear.",
  },
  {
    id: "perception",
    name: "Perception",
    blurb: "Awareness, senses, and reading a situation.",
  },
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

const NO_MODIFIER: Characteristics = {
  fitness: 0,
  agility: 0,
  intellect: 0,
  presence: 0,
  resolve: 0,
  perception: 0,
};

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
/** Implants a character may carry at the start. Psychic powers take their place for the LeShaii. */
export const MAX_START_IMPLANTS = 1;

/** The racial base before any creation points are spent. */
export const characteristicBase = (raceId: PilotRaceId): Characteristics => {
  const modifier = RACE_MODIFIERS[raceId];
  const base = {} as Record<CharacteristicId, number>;
  for (const { id } of CHARACTERISTICS)
    base[id] = HUMAN_BASELINE[id] + modifier[id];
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

const SKILLS_BY_ID = indexById(SKILLS);

export const skillById = (id: SkillId): Skill | undefined =>
  SKILLS_BY_ID.get(id);

export type BackgroundId =
  | "cadet"
  | "marine"
  | "corpsman"
  | "technician"
  | "officer"
  | "scout"
  | "noble";

export interface Background {
  readonly id: BackgroundId;
  readonly name: string;
  /** The skill this background starts at 1, on top of the bought points. */
  readonly skillId: SkillId;
  readonly blurb: string;
}

export const BACKGROUNDS: readonly Background[] = [
  {
    id: "cadet",
    name: "Academy cadet",
    skillId: "pilot",
    blurb: "Four years of Hard Burn and simulators.",
  },
  {
    id: "marine",
    name: "Marine",
    skillId: "shooting",
    blurb: "Boarding actions and ground assaults.",
  },
  {
    id: "corpsman",
    name: "Corpsman",
    skillId: "medicine",
    blurb: "Casualty care in a moving mech bay.",
  },
  {
    id: "technician",
    name: "Technician",
    skillId: "tech",
    blurb: "The people who keep the machines running.",
  },
  {
    id: "officer",
    name: "Fleet officer",
    skillId: "command",
    blurb: "A bridge watch and a crew to answer to.",
  },
  {
    id: "scout",
    name: "Scout",
    skillId: "survival",
    blurb: "Weeks in country with what you can carry.",
  },
  {
    id: "noble",
    name: "Imperial noble",
    skillId: "persuade",
    blurb: "A name that opens doors, and closes others.",
  },
];

const BACKGROUNDS_BY_ID = indexById(BACKGROUNDS);

export const backgroundById = (id: BackgroundId): Background | undefined =>
  BACKGROUNDS_BY_ID.get(id);

/**
 * The academy track. A speciality is the one skill its training leaves at 1 for free (on top of the bought points,
 * exactly like a background), and the role the character is qualified to lead in a lance. Two of them can carry
 * the same skill as a background; the levels stack, which is the point of choosing a speciality that matches.
 */
export type SpecialityId =
  "line" | "brawler" | "skirmisher" | "fire-support" | "recon" | "command";

export interface Speciality {
  readonly id: SpecialityId;
  readonly name: string;
  readonly skillId: SkillId;
  readonly role: string;
  readonly blurb: string;
}

export const SPECIALITIES: readonly Speciality[] = [
  {
    id: "line",
    name: "Line pilot",
    skillId: "pilot",
    role: "Trooper",
    blurb:
      "The standard lance: hold the line, take the ground, come back with the lance.",
  },
  {
    id: "brawler",
    name: "Brawler",
    skillId: "melee",
    role: "Breaker",
    blurb:
      "Close the distance under fire and finish it with the hands, not the guns.",
  },
  {
    id: "skirmisher",
    name: "Skirmisher",
    skillId: "stealth",
    role: "Flanker",
    blurb: "Arrive unannounced, hit the seam, leave before the reply lands.",
  },
  {
    id: "fire-support",
    name: "Fire support",
    skillId: "shooting",
    role: "Gunner",
    blurb:
      "The lance's long arm: missiles, indirect fire, and the shot that decides the field.",
  },
  {
    id: "recon",
    name: "Recon",
    skillId: "survival",
    role: "Pathfinder",
    blurb:
      "Find the route, read the ground, and bring the lance home by a road nobody else saw.",
  },
  {
    id: "command",
    name: "Command track",
    skillId: "command",
    role: "Lance lead",
    blurb:
      "The officer's path: orders, nerves, and the weight of other people's lives.",
  },
];

const SPECIALITIES_BY_ID = indexById(SPECIALITIES);

export const specialityById = (id: SpecialityId): Speciality | undefined =>
  SPECIALITIES_BY_ID.get(id);

/**
 * A talent. Each edge names one skill and adds its bonus to that skill's checks; the effect is one line a player
 * can apply without another lookup. Ours, not the setting's.
 */
export type EdgeId =
  | "steady-aim"
  | "cool-head"
  | "grease-monkey"
  | "bedside-manner"
  | "command-voice"
  | "pathfinder"
  | "quick-hands"
  | "hard-to-kill";

export interface Edge {
  readonly id: EdgeId;
  readonly name: string;
  readonly skillId: SkillId;
  readonly effect: string;
  readonly proposal: true;
}

export const EDGE_BONUS = 1;

export const EDGES: readonly Edge[] = [
  {
    id: "steady-aim",
    name: "Steady aim",
    skillId: "shooting",
    effect: "+1 to Shooting checks; the second shot is as calm as the first.",
    proposal: true,
  },
  {
    id: "cool-head",
    name: "Cool head",
    skillId: "willpower",
    effect: "+1 to Willpower checks; fear is information, not a verdict.",
    proposal: true,
  },
  {
    id: "grease-monkey",
    name: "Grease monkey",
    skillId: "tech",
    effect: "+1 to Tech checks; you have fixed worse with less.",
    proposal: true,
  },
  {
    id: "bedside-manner",
    name: "Bedside manner",
    skillId: "medicine",
    effect: "+1 to Medicine checks; hands steady, voice level.",
    proposal: true,
  },
  {
    id: "command-voice",
    name: "Command voice",
    skillId: "command",
    effect: "+1 to Command checks; people turn to you before they decide to.",
    proposal: true,
  },
  {
    id: "pathfinder",
    name: "Pathfinder",
    skillId: "survival",
    effect:
      "+1 to Survival checks; the country is a map you have already read.",
    proposal: true,
  },
  {
    id: "quick-hands",
    name: "Quick hands",
    skillId: "pilot",
    effect: "+1 to Pilot checks; the machine finishes the thought.",
    proposal: true,
  },
  {
    id: "hard-to-kill",
    name: "Hard to kill",
    skillId: "athletics",
    effect:
      "+1 to Athletics checks; you have been carried out before and walked back.",
    proposal: true,
  },
];

const EDGES_BY_ID = indexById(EDGES);

export const edgeById = (id: EdgeId): Edge | undefined => EDGES_BY_ID.get(id);

/**
 * Implants. They are the human, Torean and Alu'kan route to an edge; the LeShaii take psychic powers instead and
 * never a neural lace, which is the setting's rule and the reason `canTakeImplant` exists.
 */
export type ImplantId =
  | "neural-lace"
  | "reflex-governor"
  | "subdermal-weave"
  | "pain-editor"
  | "targeting-cortex";

export interface Implant {
  readonly id: ImplantId;
  readonly name: string;
  readonly skillId: SkillId;
  readonly effect: string;
  readonly proposal: true;
}

export const IMPLANTS: readonly Implant[] = [
  {
    id: "neural-lace",
    name: "Neural lace",
    skillId: "pilot",
    effect: "+1 to Pilot checks; the 'Mech reads as an extension of the body.",
    proposal: true,
  },
  {
    id: "reflex-governor",
    name: "Reflex governor",
    skillId: "shooting",
    effect: "+1 to Shooting checks; the trigger arm is ahead of the eye.",
    proposal: true,
  },
  {
    id: "subdermal-weave",
    name: "Subdermal weave",
    skillId: "athletics",
    effect: "+1 to Athletics checks; the skin under the skin does not tear.",
    proposal: true,
  },
  {
    id: "pain-editor",
    name: "Pain editor",
    skillId: "willpower",
    effect:
      "+1 to Willpower checks; pain is a reading, and readings can be ignored.",
    proposal: true,
  },
  {
    id: "targeting-cortex",
    name: "Targeting cortex",
    skillId: "insight",
    effect:
      "+1 to Insight checks; the firing solution arrives before the order does.",
    proposal: true,
  },
];

const IMPLANTS_BY_ID = indexById(IMPLANTS);

export const implantById = (id: ImplantId): Implant | undefined =>
  IMPLANTS_BY_ID.get(id);

/** Psychics never take cybernetics; the setting is explicit and the record enforces it. */
export const canTakeImplant = (raceId: PilotRaceId): boolean =>
  raceId !== "leshii";

/**
 * Every LeShaii is a psycher, and that is the only playable psychic origin here. Human psychers exist — the emperor
 * speaks of not researching them (ch. 18) — but the setting treats them as rare and unstudied, and a Navigator is a
 * scenario role, so neither is a character option at this table.
 */
export const canTakePower = (raceId: PilotRaceId): boolean =>
  raceId === "leshii";

/**
 * The career ladder. Experience is earned in play (see the campaign) and the rank follows it; David has described
 * the series as one volume per academy year and then one per rank, so the ladder is the story's spine as well as a
 * character's. Thresholds are ours and await playtest.
 */
export type RankId =
  | "cadet"
  | "ensign"
  | "lieutenant"
  | "captain"
  | "commander"
  | "commodore"
  | "admiral";

export interface Rank {
  readonly id: RankId;
  readonly name: string;
  readonly xp: number;
  readonly blurb: string;
}

export const RANKS: readonly Rank[] = [
  {
    id: "cadet",
    name: "Cadet",
    xp: 0,
    blurb: "Four years at the Imperial Mech Academy on Vidako.",
  },
  {
    id: "ensign",
    name: "Ensign",
    xp: 20,
    blurb: "A first billet, a lance that is not a simulator.",
  },
  {
    id: "lieutenant",
    name: "Lieutenant",
    xp: 50,
    blurb: "A lance of your own, and the names that go with it.",
  },
  {
    id: "captain",
    name: "Captain",
    xp: 100,
    blurb: "A ship, a crew, and a captain's responsibility.",
  },
  {
    id: "commander",
    name: "Commander",
    xp: 170,
    blurb: "A squadron, and orders that outlive the day.",
  },
  {
    id: "commodore",
    name: "Commodore",
    xp: 260,
    blurb: "A task force, and the politics that come with it.",
  },
  {
    id: "admiral",
    name: "Admiral",
    xp: 380,
    blurb: "Fleets. The war, seen whole.",
  },
];

const RANKS_BY_ID = indexById(RANKS);

export const rankById = (id: RankId): Rank | undefined => RANKS_BY_ID.get(id);

/** The highest rank whose threshold the experience has reached. */
export const rankForXp = (xp: number): Rank => {
  const reached = Math.max(0, xp);
  for (let index = RANKS.length - 1; index >= 0; index -= 1) {
    const rank = RANKS[index];
    if (rank !== undefined && rank.xp <= reached) return rank;
  }
  return RANKS[0]!;
};

/** The next rank up, or undefined at the top of the ladder. */
export const nextRank = (xp: number): Rank | undefined =>
  RANKS.find((rank) => rank.xp > Math.max(0, xp));

export interface Character {
  readonly id: string;
  readonly name: string;
  readonly raceId: PilotRaceId;
  readonly backgroundId: BackgroundId;
  /** Final values, base plus what the player bought. */
  readonly characteristics: Characteristics;
  /** Points bought, before the background's automatic 1. */
  readonly skills: Readonly<Partial<Record<SkillId, number>>>;
  readonly specialityId?: SpecialityId;
  readonly edges?: readonly EdgeId[];
  readonly implants?: readonly ImplantId[];
  readonly powers?: readonly PsychicPowerId[];
  readonly xp?: number;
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
    (sum, { id }) =>
      sum + Math.max(0, character.characteristics[id] - base[id]),
    0,
  );
};

export const skillPointsSpent = (character: Character): number =>
  Object.values(character.skills).reduce(
    (sum, value) => sum + Math.max(0, value ?? 0),
    0,
  );

/** The background and the speciality each add one free level; bought points sit on top of both. */
export const skillRating = (character: Character, id: SkillId): number => {
  const bought = character.skills[id] ?? 0;
  const background = backgroundById(character.backgroundId);
  const speciality =
    character.specialityId === undefined
      ? undefined
      : specialityById(character.specialityId);
  return (
    bought +
    (background?.skillId === id ? 1 : 0) +
    (speciality?.skillId === id ? 1 : 0)
  );
};

export const edgesOf = (character: Character): readonly EdgeId[] =>
  character.edges ?? [];
export const implantsOf = (character: Character): readonly ImplantId[] =>
  character.implants ?? [];
export const powersOf = (character: Character): readonly PsychicPowerId[] =>
  character.powers ?? [];
export const characterXp = (character: Character): number =>
  Math.max(0, character.xp ?? 0);

export const characterRank = (character: Character): Rank =>
  rankForXp(characterXp(character));

/** Every edge and implant that names this skill; the sum is the bonus added to the check. */
export const checkBonus = (character: Character, id: SkillId): number => {
  let bonus = 0;
  for (const edge of edgesOf(character)) {
    if (edgeById(edge)?.skillId === id) bonus += EDGE_BONUS;
  }
  for (const implant of implantsOf(character)) {
    if (implantById(implant)?.skillId === id) bonus += 1;
  }
  return bonus;
};

export interface CharacterFinding {
  readonly code:
    | "characteristic"
    | "points"
    | "skill"
    | "skills"
    | "implant"
    | "power"
    | "edge";
  readonly message: string;
}

export const validateCharacter = (character: Character): CharacterFinding[] => {
  const findings: CharacterFinding[] = [];
  const base = characteristicBase(character.raceId);
  for (const { id, name } of CHARACTERISTICS) {
    const value = character.characteristics[id];
    if (value < base[id])
      findings.push({
        code: "characteristic",
        message: `${name} is below the ${character.raceId} base of ${String(base[id])}.`,
      });
    if (value > MAX_START_CHARACTERISTIC)
      findings.push({
        code: "characteristic",
        message: `${name} is above ${String(MAX_START_CHARACTERISTIC)} at the start.`,
      });
  }
  const spent = characteristicPointsSpent(character);
  if (spent > STARTING_POINTS) {
    findings.push({
      code: "points",
      message: `${String(spent)} characteristic points spent of ${String(STARTING_POINTS)}.`,
    });
  }
  const skills = skillPointsSpent(character);
  if (skills > startingSkillPoints(character.raceId)) {
    findings.push({
      code: "skills",
      message: `${String(skills)} skill points spent of ${String(startingSkillPoints(character.raceId))}.`,
    });
  }
  for (const [id, value] of Object.entries(character.skills)) {
    if ((value ?? 0) > MAX_START_SKILL) {
      findings.push({
        code: "skill",
        message: `${skillById(id as SkillId)?.name ?? id} is above ${String(MAX_START_SKILL)} at the start.`,
      });
    }
  }
  const implants = implantsOf(character);
  if (!canTakeImplant(character.raceId) && implants.length > 0) {
    findings.push({
      code: "implant",
      message: "A LeShaii takes psychic powers, never cybernetics.",
    });
  }
  if (implants.length > MAX_START_IMPLANTS) {
    findings.push({
      code: "implant",
      message: `${String(implants.length)} implants carried; one is the limit at the start.`,
    });
  }
  const powers = powersOf(character);
  if (!canTakePower(character.raceId) && powers.length > 0) {
    findings.push({ code: "power", message: "Only the LeShaii are psychers." });
  }
  if (powers.length > 1) {
    findings.push({
      code: "power",
      message: `${String(powers.length)} powers held; one is the limit.`,
    });
  }
  const duplicateEdges = edgesOf(character).filter(
    (edge, index, all) => all.indexOf(edge) !== index,
  );
  if (duplicateEdges.length > 0) {
    findings.push({
      code: "edge",
      message: `Edge taken twice: ${duplicateEdges.join(", ")}.`,
    });
  }
  return findings;
};

/** The number to roll against: 8 + difficulty − characteristic − skill, kept inside 2-12. */
export const skillTargetNumber = (
  character: Character,
  id: SkillId,
  difficulty = 0,
): number => {
  const skill = skillById(id);
  if (!skill) return clampTargetNumber(8 + difficulty);
  return clampTargetNumber(
    8 +
      difficulty -
      character.characteristics[skill.characteristic] -
      skillRating(character, id),
  );
};

/**
 * The same 2D6 check the tabletop game uses, with a deterministic RNG when one is supplied. Edges and implants
 * enter as a bonus on the roll rather than as a change to the target, so the printed target number stays the one
 * the sheet shows.
 */
export const rollSkill = (
  character: Character,
  id: SkillId,
  difficulty = 0,
  rng?: Rng,
): CheckResult =>
  check(
    skillTargetNumber(character, id, difficulty),
    checkBonus(character, id),
    rng,
  );

export type Difficulty = "routine" | "demanding" | "hard" | "extreme";

export const DIFFICULTIES: readonly {
  readonly id: Difficulty;
  readonly name: string;
  readonly modifier: number;
}[] = [
  { id: "routine", name: "Routine", modifier: 0 },
  { id: "demanding", name: "Demanding", modifier: 2 },
  { id: "hard", name: "Hard", modifier: 4 },
  { id: "extreme", name: "Extreme", modifier: 6 },
];

const DIFFICULTIES_BY_ID = indexById(DIFFICULTIES);

export const difficultyModifier = (id: Difficulty): number =>
  DIFFICULTIES_BY_ID.get(id)?.modifier ?? 0;

/** A character with the human baseline, no points spent, and the cadet background. */
export const blankCharacter = (
  id: string = crypto.randomUUID(),
): Character => ({
  id,
  name: "",
  raceId: "human",
  backgroundId: "cadet",
  characteristics: HUMAN_BASELINE,
  skills: {},
  edges: [],
  implants: [],
  powers: [],
  xp: 0,
});

export interface CharacterInput {
  readonly id?: string;
  readonly name: string;
  readonly raceId: PilotRaceId;
  readonly backgroundId: BackgroundId;
  readonly characteristics?: Partial<Record<CharacteristicId, number>>;
  readonly skills?: Partial<Record<SkillId, number>>;
  readonly specialityId?: SpecialityId;
  readonly edges?: readonly EdgeId[];
  readonly implants?: readonly ImplantId[];
  readonly powers?: readonly PsychicPowerId[];
  readonly xp?: number;
  readonly notes?: string;
}

/** Builds a record, filling anything absent from the racial base. Values are not corrected: validation reports them. */
export const createCharacter = (input: CharacterInput): Character => {
  const base = characteristicBase(input.raceId);
  const characteristics = {} as Record<CharacteristicId, number>;
  for (const { id } of CHARACTERISTICS)
    characteristics[id] = input.characteristics?.[id] ?? base[id];
  return {
    id: input.id ?? crypto.randomUUID(),
    name: input.name,
    raceId: input.raceId,
    backgroundId: input.backgroundId,
    characteristics,
    skills: input.skills ?? {},
    ...(input.specialityId === undefined
      ? {}
      : { specialityId: input.specialityId }),
    edges: input.edges ?? [],
    implants: input.implants ?? [],
    powers: input.powers ?? [],
    xp: Math.max(0, input.xp ?? 0),
    ...(input.notes === undefined ? {} : { notes: input.notes }),
  };
};

/** The people's name as the setting writes it, for anything a player reads. */
export const raceName = (raceId: PilotRaceId): string =>
  raceById(raceId)?.name ?? raceId;

/** The racial edges, which are the same proposal traits the tabletop pilots carry. */
export const racialEdges = (raceId: PilotRaceId): string[] =>
  traitsFor(raceId).map(
    (trait) => `${trait.name} — ${trait.effect} (proposal)`,
  );

/** The lines a printed character card carries. */
export const characterSummary = (character: Character): string[] => {
  const derived = derivedStats(character);
  const speciality =
    character.specialityId === undefined
      ? undefined
      : specialityById(character.specialityId);
  const lines = [
    `${character.name.trim() === "" ? "Unnamed character" : character.name} — ${raceName(character.raceId)}`,
    `Background: ${backgroundById(character.backgroundId)?.name ?? character.backgroundId}`,
    `Speciality: ${speciality?.name ?? "not chosen"}`,
    `Rank: ${characterRank(character).name} (${String(characterXp(character))} XP)`,
    CHARACTERISTICS.map(
      ({ id, name }) => `${name} ${String(character.characteristics[id])}`,
    ).join(", "),
    `G-force tolerance ${gToleranceFor(character.characteristics.fitness).toFixed(1)} g${meetsSpaceTrack(character.characteristics.fitness) ? " — cleared for the space track" : ` — under the ${String(SPACE_TRACK_MIN_G)} g space-track gate`} (Fitness)`,
    `Wounds ${String(derived.wounds)}, Composure ${String(derived.composure)}, Initiative ${String(derived.initiative)}, Move ${String(derived.move)}, Defence ${String(derived.defence)}`,
  ];
  // One rating per skill, not two: the filter and the label used to compute each one separately.
  const trained: string[] = [];
  for (const skill of SKILLS) {
    const rating = skillRating(character, skill.id);
    if (rating > 0) trained.push(`${skill.name} ${String(rating)}`);
  }
  if (trained.length > 0) lines.push(`Skills: ${trained.join(", ")}`);
  const edges = edgesOf(character);
  if (edges.length > 0)
    lines.push(
      `Edges: ${edges.map((edge) => edgeById(edge)?.name ?? edge).join(", ")}`,
    );
  const implants = implantsOf(character);
  if (implants.length > 0)
    lines.push(
      `Implants: ${implants.map((implant) => implantById(implant)?.name ?? implant).join(", ")}`,
    );
  if (derived.psi !== undefined)
    lines.push(`Psi ${String(derived.psi)} — one power per game`);
  return lines;
};
