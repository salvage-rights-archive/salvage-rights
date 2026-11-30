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
  /** One or two traits, all proposal. */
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
