// Pilots are tabletop records, not game state: every pilot has base skills, and a race that may or may not fly a
// class. The four peoples below are the ones named at the Imperial Mech Academy in David Niemitz's Ten Thousand
// Fleets (Human, Torean, Alu'kan, LeShaii). The names are canon; which classes each flies, and the traits below,
// are this table's reading of their roles in the story, so correcting a class list or a trait is a data edit.
// Every trait is marked `proposal` because the wording and the numbers are ours.
// Psychics and cybernetics are mutually exclusive. The optional RPG layer adds skills and edges on top; it never
// replaces the base skills, which every record carries whether or not the RPG is in play.
// A Navigator is the documented exception: a Guild bridge officer who is psychic by nature, not a mech pilot.
import type { UnitClass, UnitDesign } from "../rules/types";

export type PilotRaceId = "human" | "torean" | "alukan" | "leshii";

/** A racial trait. Ours, not the setting's: the effect is a table rule and awaits playtest. */
export interface PilotTrait {
  readonly id: string;
  readonly name: string;
  /** One line a player can apply at the table without another lookup. */
  readonly effect: string;
  readonly proposal: true;
}

export interface PilotRace {
  readonly id: PilotRaceId;
  /** The people's name, as used in the setting. */
  readonly name: string;
  /** True while the name and the class list are ours rather than the setting's. */
  readonly provisional: boolean;
  /** The unit classes this race can pilot. */
  readonly classes: readonly UnitClass[];
  /** Two or three traits, all proposal. */
  readonly traits: readonly PilotTrait[];
  readonly notes: string;
}

export const PILOT_RACES: readonly PilotRace[] = [
  {
    id: "human",
    name: "Human",
    provisional: false,
    classes: ["mech", "vehicle", "infantry", "air", "spacecraft"],
    traits: [
      {
        id: "improviser",
        name: "Improviser",
        effect:
          "Once per game, ignore one point of cover or target-movement modifier on an attack.",
        proposal: true,
      },
      {
        id: "cross-trained",
        name: "Cross-trained",
        effect:
          "Flies every class, and may crew a captured unit of another people without a re-qualification check.",
        proposal: true,
      },
    ],
    notes:
      "Imperium Stellarum baseline. Pilots take neural lace and other enhancements at the academy.",
  },
  {
    id: "torean",
    name: "Torean",
    provisional: false,
    classes: ["mech", "air", "spacecraft"],
    traits: [
      {
        id: "light-frame",
        name: "Light Frame",
        effect:
          "+1 hex of movement when jumping, flying, or changing altitude.",
        proposal: true,
      },
      {
        id: "water-shy",
        name: "Water-shy",
        effect:
          "−1 Piloting in deep water or flooded terrain; may not enter deep water unless the scenario allows it.",
        proposal: true,
      },
    ],
    notes:
      "Bird-descended people of Toree, feathered and crested, with trilling speech. Fly mechs and spacecraft.",
  },
  {
    id: "alukan",
    name: "Alu'kan",
    provisional: false,
    classes: ["mech", "vehicle", "infantry"],
    traits: [
      {
        id: "amphibious",
        name: "Amphibious",
        effect:
          "No movement or Piloting penalty in water, and can stay submerged for a whole scenario.",
        proposal: true,
      },
      {
        id: "bulk",
        name: "Bulk",
        effect:
          "Cannot use a cockpit or vehicle built for a human without a refit; +1 on melee and grapple checks.",
        proposal: true,
      },
    ],
    notes:
      "Semi-aquatic people of the ringworld; large and powerful. Fly mechs and ground vehicles, not aircraft.",
  },
  {
    id: "leshii",
    name: "LeShaii",
    provisional: false,
    classes: ["mech"],
    traits: [
      {
        id: "mindlink",
        name: "Mindlink",
        effect:
          "May share a sensor lock with one allied unit without a comms check, if the two have fought together before.",
        proposal: true,
      },
      {
        id: "psionic-interface",
        name: "Psionic Interface",
        effect:
          "Cannot take cybernetics or use neural lace; flies psionic-interface mechs only.",
        proposal: true,
      },
      {
        // Canon: a LeShaii cannot switch the sense off — "It's very loud, here… I can hardly avoid hearing it, even
        // when I try" (ch. 27), and a disciplined mind is the defence (chs. 47, 88). The numbers are a proposal.
        id: "psycher",
        name: "Psycher",
        effect:
          "Reads minds without a check: the referee tells you when a hidden unit is within 6 hexes, and roughly how many minds it has. In a crowd, a mindstorm or under psychic attack, pass a Piloting check at −1 or lose 1 Gunnery until you move clear.",
        proposal: true,
      },
    ],
    notes:
      "Crustacean-descended psychers. Their mechs use a psionic interface; standard neural lace has never been implanted in one of them.",
  },
];

export type PsychicPowerId = "telekinesis" | "foresight" | "mindlink";

export interface PsychicPower {
  readonly id: PsychicPowerId;
  readonly name: string;
  readonly effect: string;
}

/** One power per game, as the construction notes put it. Names are provisional. */
export const PSYCHIC_POWERS: readonly PsychicPower[] = [
  {
    id: "telekinesis",
    name: "Telekinesis",
    effect:
      "Once per game, move one loose object or infantry stand up to one hex.",
  },
  {
    id: "foresight",
    name: "Foresight",
    effect:
      "Once per game, re-roll one attack or Piloting check after seeing the dice.",
  },
  {
    id: "mindlink",
    name: "Mindlink",
    effect:
      "Once per game, the pilot and one allied unit share a sensor lock for a turn.",
  },
];

export type CyberneticId = "targeting-eye" | "reaction-suite" | "neural-jack";

export interface Cybernetic {
  readonly id: CyberneticId;
  readonly name: string;
  readonly effect: string;
  readonly gunnery?: number;
  readonly piloting?: number;
}

export const CYBERNETICS: readonly Cybernetic[] = [
  {
    id: "targeting-eye",
    name: "Targeting eye",
    effect: "+1 Gunnery.",
    gunnery: 1,
  },
  {
    id: "reaction-suite",
    name: "Reaction suite",
    effect: "+1 Piloting.",
    piloting: 1,
  },
  {
    id: "neural-jack",
    name: "Neural jack",
    effect: "+1 Gunnery with a sensor lock.",
    gunnery: 1,
  },
];

export interface PilotSkills {
  /** 1 (green) to 6 (elite); the default pilot is 4. */
  readonly gunnery: number;
  /** 1 (green) to 6 (elite); the default pilot is 4. */
  readonly piloting: number;
}

/**
 * G-force tolerance: the number the academy gates the space-based track on, and the only figure in canon that can
 * stop a cadet flying a Kestrel. The scale is the setting's, not ours: **5 g** is the entry gate for a Kestrel or a
 * Leviathan and Doctor Seung will not clear a cadet below it (ch. 6); Cassie measures **5.5 g** (ch. 7); a veteran
 * pilot can pull **9 g** beyond grav-field compensation (ch. 7). What we add is how the body stat produces it: the
 * human baseline of Fitness 3 gives 4.7 g — exactly Arc's measured figure on his own sheet — and each point of
 * Fitness is worth 0.4 g.
 */
export const G_TOLERANCE_BASE = 3.5;
export const G_TOLERANCE_PER_FITNESS = 0.4;
export const G_TOLERANCE_CEILING = 9;
export const SPACE_TRACK_MIN_G = 5;
export const FITNESS_BASELINE = 3;

/** Tolerance for a Fitness score, plus any gene-mod or conditioning bonus the table allows. Never past canon's 9 g. */
export const gToleranceFor = (fitness: number, bonus = 0): number => {
  const body = Number.isFinite(fitness) ? fitness : FITNESS_BASELINE;
  const extra = Number.isFinite(bonus) ? bonus : 0;
  const raw = G_TOLERANCE_BASE + G_TOLERANCE_PER_FITNESS * body + extra;
  return Math.max(1, Math.min(G_TOLERANCE_CEILING, Math.round(raw * 10) / 10));
};

/** The space-based track needs **more than** 5 g; a mid-figure body does not clear it. */
export const meetsSpaceTrack = (fitness: number, bonus = 0): boolean =>
  gToleranceFor(fitness, bonus) > SPACE_TRACK_MIN_G;

/** The optional role-playing layer. Absent means the table plays the base record. */
export interface PilotRpg {
  readonly skills: readonly {
    readonly id: string;
    readonly name: string;
    readonly level: number;
  }[];
  readonly edges: readonly string[];
}

export interface Pilot {
  readonly id: string;
  readonly name: string;
  readonly raceId: PilotRaceId;
  /** Always present, with or without the RPG layer. */
  readonly skills: PilotSkills;
  /**
   * The body stat the g-force gate reads, on the same 1–9 scale as the roleplaying layer's Fitness. Absent means
   * the human baseline of 3, which is 4.7 g — under the space-track gate.
   */
  readonly fitness?: number;
  /** At most one power. A psychic cannot take cybernetics. */
  readonly psychic?: PsychicPowerId;
  /** Psychics do not take cybernetics. */
  readonly cybernetics?: readonly CyberneticId[];
  /**
   * A Navigator's Guild bridge officer. Psychic by nature, and the one human allowed both a power and no lace;
   * a Navigator is crew, not a mech pilot, so the exclusion is not broken.
   */
  readonly navigator?: boolean;
  readonly rpg?: PilotRpg;
}

export const SKILL_MIN = 1;
export const SKILL_MAX = 6;
export const DEFAULT_SKILL = 4;

export const clampSkill = (value: number): number =>
  Math.max(
    SKILL_MIN,
    Math.min(
      SKILL_MAX,
      Math.round(Number.isFinite(value) ? value : DEFAULT_SKILL),
    ),
  );

export const raceById = (id: PilotRaceId): PilotRace | undefined =>
  PILOT_RACES.find((race) => race.id === id);

export const traitsFor = (id: PilotRaceId): readonly PilotTrait[] =>
  raceById(id)?.traits ?? [];

export const cyberneticById = (id: CyberneticId): Cybernetic | undefined =>
  CYBERNETICS.find((cybernetic) => cybernetic.id === id);

export const psychicPowerById = (
  id: PsychicPowerId,
): PsychicPower | undefined => PSYCHIC_POWERS.find((power) => power.id === id);

/** A blank pilot: the default skills, a race that flies everything, no psychic talent and no cybernetics. */
export const blankPilot = (id: string = crypto.randomUUID()): Pilot => ({
  id,
  name: "",
  raceId: "human",
  skills: { gunnery: DEFAULT_SKILL, piloting: DEFAULT_SKILL },
  fitness: FITNESS_BASELINE,
});

/**
 * Keeps the record legal: a psychic loses any cybernetics, a Navigator loses them too, and skills stay inside 1-6.
 * A Navigator is not a psychic *and* a cybernetic; she is a bridge officer, so the lace that mech pilots need is
 * not part of her record.
 */
export const normalisePilot = (pilot: Pilot): Pilot => {
  const psychic = pilot.psychic;
  const navigator = pilot.navigator === true;
  return {
    id: pilot.id,
    name: pilot.name,
    raceId: pilot.raceId,
    skills: {
      gunnery: clampSkill(pilot.skills.gunnery),
      piloting: clampSkill(pilot.skills.piloting),
    },
    fitness:
      pilot.fitness === undefined || !Number.isFinite(pilot.fitness)
        ? FITNESS_BASELINE
        : Math.max(1, Math.min(9, Math.round(pilot.fitness))),
    psychic,
    cybernetics:
      psychic === undefined && !navigator ? pilot.cybernetics : undefined,
    ...(navigator ? { navigator: true } : {}),
    ...(pilot.rpg === undefined ? {} : { rpg: pilot.rpg }),
  };
};

/** Base skills plus any cybernetic bonus, kept inside 1-6. The record still shows the base figure. */
export const effectiveSkills = (pilot: Pilot): PilotSkills => {
  let gunnery = pilot.skills.gunnery;
  let piloting = pilot.skills.piloting;
  for (const id of pilot.cybernetics ?? []) {
    const cybernetic = cyberneticById(id);
    gunnery += cybernetic?.gunnery ?? 0;
    piloting += cybernetic?.piloting ?? 0;
  }
  return { gunnery: clampSkill(gunnery), piloting: clampSkill(piloting) };
};

/**
 * A Navigator is a bridge officer, not a mech pilot: she cannot take a seat, whatever her race. Every other pilot
 * flies only the classes its people fly.
 */
export const canPilot = (
  pilot: Pilot,
  design: Pick<UnitDesign, "class">,
): boolean => {
  if (pilot.navigator === true) return false;
  const race = raceById(pilot.raceId);
  return race !== undefined && race.classes.includes(design.class);
};

export const pilotLabel = (pilot: Pilot): string => {
  const named = pilot.name.trim();
  return named === "" ? "Unnamed pilot" : named;
};

/** What a record sheet prints under the pilot: race, base skills, traits, and any talent. */
export const pilotSummary = (pilot: Pilot): string[] => {
  const race = raceById(pilot.raceId);
  const lines = [
    `${pilotLabel(pilot)} — ${race?.name ?? "Unknown race"}${race?.provisional === true ? " (provisional)" : ""}`,
    `Gunnery ${String(pilot.skills.gunnery)}, Piloting ${String(pilot.skills.piloting)}`,
    `Fitness ${String(pilot.fitness ?? FITNESS_BASELINE)}, g-force tolerance ${gToleranceFor(pilot.fitness ?? FITNESS_BASELINE).toFixed(1)} g${meetsSpaceTrack(pilot.fitness ?? FITNESS_BASELINE) ? " — cleared for the space track" : ` — under the ${String(SPACE_TRACK_MIN_G)} g space-track gate`}`,
  ];
  for (const trait of race?.traits ?? [])
    lines.push(`Trait: ${trait.name} — ${trait.effect}`);
  if (pilot.navigator === true)
    lines.push(
      "Navigator (Guild) — bridge officer; cannot pilot a unit, no implants.",
    );
  if (pilot.psychic !== undefined) {
    const power = psychicPowerById(pilot.psychic);
    lines.push(`Psychic: ${power?.name ?? pilot.psychic} (one power per game)`);
  }
  for (const id of pilot.cybernetics ?? []) {
    const cybernetic = cyberneticById(id);
    lines.push(`Cybernetic: ${cybernetic?.name ?? id}`);
  }
  if (pilot.rpg !== undefined) {
    const skills = pilot.rpg.skills
      .map((skill) => `${skill.name} ${String(skill.level)}`)
      .join(", ");
    if (skills !== "") lines.push(`RPG skills: ${skills}`);
    if (pilot.rpg.edges.length > 0)
      lines.push(`RPG edges: ${pilot.rpg.edges.join(", ")}`);
  }
  return lines;
};
