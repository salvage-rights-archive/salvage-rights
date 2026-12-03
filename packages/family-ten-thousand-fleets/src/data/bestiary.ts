// The life of the worlds the serial visits. Everything named here comes from the captured chapters: the death root
// of the Snarl, the spiked terror and the zombie flies that follow it, the leatherbacks and Old Crook Tooth, the
// Vidakan tree cat, the pale lichen, and the shadow-life that bubbles skin. The city entries are people, not fauna:
// Calle Infierno's gangers and the cadets who settle grudges with fists. Where a creature is only described in
// passing, the stat line is ours and marked provisional; where the capture gives behaviour, the entry says what
// the capture says and cites the chapter.
// Stat lines follow the shape a table already reads on this family's sheets — Wounds, Defence, an attack and its
// damage — so a character fight needs no second vocabulary.
import type { SkillId } from "./rpg";

export type LifeKind = "flora" | "fauna" | "xeno" | "people";
export type Habitat =
  | "jungle"
  | "estuary"
  | "highlands"
  | "station"
  | "city"
  | "void";
export type LifeSize = "tiny" | "small" | "medium" | "large" | "huge";
export type ThreatLevel = "none" | "low" | "moderate" | "high" | "extreme";

export interface LifeTrait {
  readonly id: string;
  readonly name: string;
  readonly effect: string;
}

export interface LifeAttack {
  readonly name: string;
  readonly skill: Extract<SkillId, "melee" | "shooting">;
  /** Wounds dealt on a hit, before the margin. */
  readonly damage: number;
  readonly reach: string;
}

export interface Lifeform {
  readonly id: string;
  readonly name: string;
  readonly kind: LifeKind;
  readonly habitat: Habitat;
  readonly size: LifeSize;
  readonly threat: ThreatLevel;
  /** A single creature or colony's Wounds at character scale; a swarm uses one track for the swarm. */
  readonly wounds: number;
  readonly defence: number;
  readonly initiative: number;
  /** Added to the 2D6 reaction roll when a party meets it. */
  readonly reaction: number;
  /** Added to its 2D6 morale check when the group takes its first casualty. */
  readonly morale: number;
  readonly attack?: LifeAttack;
  readonly traits: readonly LifeTrait[];
  /** How many a table meets, as dice. */
  readonly encounter: string;
  /** Where the capture describes it. */
  readonly chapters: readonly number[];
  readonly notes: string;
  /** True while the numbers are ours rather than the setting's. */
  readonly provisional: boolean;
}

const trait = (id: string, name: string, effect: string): LifeTrait => ({
  id,
  name,
  effect,
});

export const LIFEFORMS: readonly Lifeform[] = [
  {
    id: "death-root",
    name: "Death root",
    kind: "flora",
    habitat: "jungle",
    size: "huge",
    threat: "high",
    reaction: -4,
    morale: 4,
    wounds: 24,
    defence: 9,
    initiative: 2,
    attack: {
      name: "Grasping roots",
      skill: "melee",
      damage: 3,
      reach: "Adjacent — the colony reaches out",
    },
    traits: [
      trait(
        "colony",
        "Colony",
        "One organism in many places: burning a patch does not kill the colony.",
      ),
      trait(
        "narcotic-pollen",
        "Narcotic pollen",
        "A character who breathes it makes a Demanding Willpower check or loses 2 Composure.",
      ),
      trait(
        "fire-shy",
        "Fire-shy",
        "Takes double damage from flame; the cadets burned it back with flamers.",
      ),
    ],
    encounter: "1 colony",
    chapters: [101, 102],
    notes:
      "Thick roots under hanging curtains of scarlet, saw-toothed flowers; the flowers are narcotic and the roots move. The Snarl is where the cadets fought a colony to extract a science team, burning it back a hundred metres at a time.",
    provisional: false,
  },
  {
    id: "spiked-terror",
    name: "Spiked terror",
    kind: "fauna",
    habitat: "jungle",
    size: "huge",
    threat: "extreme",
    reaction: 3,
    morale: 2,
    wounds: 30,
    defence: 12,
    initiative: 6,
    attack: {
      name: "Spiked forelimbs",
      skill: "melee",
      damage: 4,
      reach: "Adjacent",
    },
    traits: [
      trait(
        "armoured-hide",
        "Armoured hide",
        "Defence counts as two higher against small arms.",
      ),
      trait(
        "grapple",
        "Grapple",
        "On a margin of 3 or more the target is held and cannot move away next round.",
      ),
      trait(
        "carrion",
        "Carrion",
        "A carcass draws a zombie-fly swarm within an hour.",
      ),
    ],
    encounter: "1",
    chapters: [101, 102],
    notes:
      "The Snarl's apex predator: a spiked, roaring mass that a 'Mech has to fight hand to hand. Marlowe killed one with the Revenant Wolf's claws; its carcass brought the flies.",
    provisional: false,
  },
  {
    id: "zombie-flies",
    name: "Zombie flies",
    kind: "fauna",
    habitat: "estuary",
    size: "tiny",
    threat: "moderate",
    reaction: 2,
    morale: 3,
    wounds: 8,
    defence: 13,
    initiative: 9,
    attack: {
      name: "Biting swarm",
      skill: "melee",
      damage: 1,
      reach: "Engulfing",
    },
    traits: [
      trait(
        "swarm",
        "Swarm",
        "Small arms do one Wound whatever the margin; flame does full damage.",
      ),
      trait(
        "carrion-drawn",
        "Carrion-drawn",
        "Always present at a kill or a carcass within an hour.",
      ),
      trait(
        "fever",
        "Fever",
        "A character who takes a Wound from the swarm makes a Demanding Athletics check or loses a Wound a day later.",
      ),
    ],
    encounter: "2d6 swarms",
    chapters: [101, 102],
    notes:
      "Clouds of them rise off a carcass and hang over the estuaries; the cool heights are free of them. A flamethrower, not a rifle, was the answer to a cloud.",
    provisional: false,
  },
  {
    id: "leatherback",
    name: "Leatherback",
    kind: "fauna",
    habitat: "highlands",
    size: "large",
    threat: "low",
    reaction: -2,
    morale: -1,
    wounds: 18,
    defence: 10,
    initiative: 3,
    attack: {
      name: "Trample",
      skill: "melee",
      damage: 3,
      reach: "Adjacent — only if cornered",
    },
    traits: [
      trait(
        "herd",
        "Herd",
        "Never alone: roll the encounter count as a group.",
      ),
      trait(
        "game",
        "Game animal",
        "A killed leatherback feeds a camp; the Academy sent a squad to shoot one.",
      ),
    ],
    encounter: "3d6",
    chapters: [103],
    notes:
      "Enormous herd herbivores that move through the ridge country. Hunting one is routine training; being between a herd and a predator is not.",
    provisional: false,
  },
  {
    id: "old-crook-tooth",
    name: "Old Crook Tooth",
    kind: "fauna",
    habitat: "estuary",
    size: "huge",
    threat: "extreme",
    reaction: 2,
    morale: 2,
    wounds: 40,
    defence: 13,
    initiative: 5,
    attack: {
      name: "Jaws",
      skill: "melee",
      damage: 6,
      reach: "Adjacent — or a boat's length",
    },
    traits: [
      trait(
        "ambusher",
        "Ambusher",
        "Attacks from below; the first attack in an encounter is made with a +2 bonus.",
      ),
      trait(
        "boat-eater",
        "Boat-eater",
        "Has learned that fishing boats are easier than leatherbacks.",
      ),
      trait(
        "named",
        "Named beast",
        "A named animal: killing it is a story, not a random encounter.",
      ),
    ],
    encounter: "1",
    chapters: [122],
    notes:
      "A single enormous estuarine predator with a taste for fishing boats: it took a twenty-seven-man boat before the scouts found it, and the hunt took two standard days. The capture treats it as a named individual, not a species.",
    provisional: false,
  },
  {
    id: "tree-cat",
    name: "Vidakan tree cat",
    kind: "fauna",
    habitat: "jungle",
    size: "large",
    threat: "high",
    reaction: 2,
    morale: 2,
    wounds: 22,
    defence: 13,
    initiative: 8,
    attack: {
      name: "Claws and jaws",
      skill: "melee",
      damage: 4,
      reach: "Adjacent — drops from the boughs",
    },
    traits: [
      trait(
        "ambusher",
        "Ambusher",
        "Attacks from above; its first attack in an encounter is made with a +2 bonus.",
      ),
      trait(
        "semi-arboreal",
        "Semi-arboreal",
        "Strictly nocturnal and at home in the canopy; it drops onto a target rather than charging it.",
      ),
      trait(
        "primate-hands",
        "Primate hands",
        "Elongated, clawed fingers and a primitive thumb: it can grip a branch, a mech hatch or a person.",
      ),
      trait(
        "fly-proof-fur",
        "Fly-proof fur",
        "The thick fur keeps a zombie fly's ovipositor off its skin; stung, it gnaws death-root leaves to kill the eggs.",
      ),
    ],
    encounter: "1",
    chapters: [7, 11, 12, 13, 36, 71, 78],
    notes:
      "Amber-eyed, thick-furred and not truly a cat: a nocturnal, semi-arboreal ambush predator with clawed primate hands, the males up to four hundred kilograms. It drops out of the canopy, takes leatherbacks, and eats death-root leaves when a zombie fly has stung it.",
    provisional: false,
  },
  {
    id: "pale-lichen",
    name: "Pale lichen",
    kind: "flora",
    habitat: "highlands",
    size: "small",
    threat: "none",
    reaction: -4,
    morale: 4,
    wounds: 1,
    defence: 8,
    initiative: 1,
    traits: [
      trait(
        "ground-cover",
        "Ground cover",
        "Colours bare rock pale; harmless to stand or sleep on.",
      ),
      trait(
        "medicinal",
        "Medicinal (proposal)",
        "A Demanding Medicine check can dress a wound with it in the field.",
      ),
    ],
    encounter: "always",
    chapters: [70, 71],
    notes:
      "Indigenous lichen that colours the bare rock pale, soft enough to lay a casualty on: Pika sets the concussed de Ligne down on \"some kind of pale, indigenous lichen\" (ch. 70) and Christina finds her on \"a patch of indigenous lichen that colored the bare rock\" (ch. 71).",
    provisional: false,
  },
  {
    id: "shadow-life",
    name: "Shadow-life",
    kind: "xeno",
    habitat: "station",
    size: "tiny",
    threat: "high",
    reaction: 0,
    morale: 3,
    wounds: 1,
    defence: 15,
    initiative: 1,
    traits: [
      trait("airborne", "Airborne", "Breathed in; no attack roll, no defence."),
      trait(
        "bubbling-skin",
        "Bubbling skin",
        "A character exposed makes a Demanding Athletics check; on a failure the skin bubbles within twelve standard hours without treatment.",
      ),
      trait(
        "native-to-luyten",
        "Native to Luyten's Star",
        "A bacterium of one system, not a plague of the Imperium.",
      ),
    ],
    encounter: "hazard",
    chapters: [116],
    notes:
      "Bacteria the corpsmen call shadow-life: breathe the spores in and, untreated, the skin bubbles inside twelve standard hours. A hazard a scenario places, not a creature to fight.",
    provisional: false,
  },
  {
    id: "coral-fish",
    name: "Coral fish",
    kind: "fauna",
    habitat: "station",
    size: "tiny",
    threat: "none",
    reaction: -3,
    morale: -2,
    wounds: 1,
    defence: 12,
    initiative: 8,
    traits: [
      trait(
        "ornamental",
        "Ornamental",
        "Kept in the great tanks of an imperial residence; no combat use.",
      ),
    ],
    encounter: "a tankful",
    chapters: [138],
    notes:
      "Colourful fish in the immense lit tanks of an imperial residence, ducking in and out of coral.",
    provisional: false,
  },
  {
    id: "snarl-vine",
    name: "Snarl vine",
    kind: "flora",
    habitat: "jungle",
    size: "medium",
    threat: "low",
    reaction: -3,
    morale: 3,
    wounds: 6,
    defence: 8,
    initiative: 1,
    attack: {
      name: "Thin vines",
      skill: "melee",
      damage: 1,
      reach: "Adjacent",
    },
    traits: [
      trait(
        "climbing",
        "Climbing",
        "Crawls up trunks and barriers; a route marker and a trip hazard.",
      ),
      trait(
        "reaction",
        "Reaction (proposal)",
        "Some people react to the sap; a Routine Athletics check avoids the rash.",
      ),
    ],
    encounter: "patches",
    chapters: [101],
    notes:
      "The thin vines that crawl up the dark trunks of the Snarl; the capture notes that they cause a reaction in many people.",
    provisional: false,
  },
  {
    id: "calle-infierno-ganger",
    name: "Calle Infierno ganger",
    kind: "people",
    habitat: "city",
    size: "medium",
    threat: "moderate",
    reaction: 0,
    morale: 0,
    wounds: 8,
    defence: 10,
    initiative: 6,
    attack: {
      name: "Knife or fists",
      skill: "melee",
      damage: 2,
      reach: "Adjacent",
    },
    traits: [
      trait(
        "gang-colors",
        "Gang colors",
        "Reds, oranges and yellows, flame patterns and a cracked road crossed by burning tire tracks.",
      ),
      trait(
        "never-alone",
        "Never alone",
        "Works in threes or larger crews; a lone ganger is a lookout, not an encounter.",
      ),
      trait(
        "pylons-crew",
        "Out of The Pylons",
        "Street muscle, drug crews and traffickers, not soldiers: they hold a street, not a line.",
      ),
      trait(
        "grudge",
        "Grudge",
        "A cadet who fights them makes enemies in The Pylons, and the gang remembers faces.",
      ),
    ],
    encounter: "3",
    chapters: [25, 26, 40, 71, 99],
    notes:
      "The gang out of The Pylons, in reds, oranges and yellows with flame and burning-road marks. They beat a tech cadet in a San Teodoro street, run drug crews into the Snarl, and traffic the workers who process their product. The serial names them Calle Infierno.",
    provisional: false,
  },
  {
    id: "cadet",
    name: "Rival cadet",
    kind: "people",
    habitat: "city",
    size: "medium",
    threat: "low",
    reaction: 0,
    morale: 0,
    wounds: 6,
    defence: 10,
    initiative: 7,
    attack: {
      name: "Fists or training blade",
      skill: "melee",
      damage: 1,
      reach: "Adjacent",
    },
    traits: [
      trait(
        "mole-rat",
        "Mole rat",
        "First-year cadets are 'mole rats': heads shaved for the neural lace, not an animal in the mech bay.",
      ),
      trait(
        "not-to-the-death",
        "Not to the death",
        "A cadet fight ends at a yield, first blood or an instructor's word; the loser is humiliated, not killed.",
      ),
      trait(
        "rank",
        "Rank",
        "An upperclassman can turn a collision into pushups, or a challenge into a formal duel.",
      ),
      trait(
        "chosen-ground",
        "Chosen ground",
        "A formal challenge is fought in simulators or on ground the challenged party chooses, with seconds.",
      ),
    ],
    encounter: "2d6",
    chapters: [4, 8, 10, 23, 29, 41],
    notes:
      "Academy cadets settle rank, grudges and duels with fists or training blades. First-years are called mole rats after their heads are shaved for the neural lace; the word is slang for a clean-shaven cadet, not a creature. A cadet fight stops at a yield or an instructor's word.",
    provisional: false,
  },
];

const LIFE_BY_ID: ReadonlyMap<string, Lifeform> = new Map(
  LIFEFORMS.map((form) => [form.id, form]),
);

export const lifeformById = (id: string): Lifeform | undefined =>
  LIFE_BY_ID.get(id);

const LIFE_BY_HABITAT: ReadonlyMap<Habitat, readonly Lifeform[]> = (() => {
  const grouped = new Map<Habitat, Lifeform[]>();
  for (const form of LIFEFORMS) {
    const list = grouped.get(form.habitat);
    if (list === undefined) grouped.set(form.habitat, [form]);
    else list.push(form);
  }
  return grouped;
})();

export const lifeformsIn = (habitat: Habitat): readonly Lifeform[] =>
  LIFE_BY_HABITAT.get(habitat) ?? [];

/** The d6 encounter tables. A result of 1-6 is read off the table for the ground the party is standing on. */
export interface EncounterEntry {
  readonly roll: number;
  readonly lifeId: string;
  readonly count: string;
  readonly note: string;
}

export interface EncounterTable {
  readonly id: string;
  readonly name: string;
  readonly habitat: Habitat;
  readonly entries: readonly EncounterEntry[];
}

export const ENCOUNTER_TABLES: readonly EncounterTable[] = [
  {
    id: "snarl-jungle",
    name: "The Snarl, jungle floor",
    habitat: "jungle",
    entries: [
      {
        roll: 1,
        lifeId: "death-root",
        count: "1 colony",
        note: "A curtain of scarlet ahead of you, and the ground moving under it.",
      },
      {
        roll: 2,
        lifeId: "snarl-vine",
        count: "patches",
        note: "Thin vines across the only handhold.",
      },
      {
        roll: 3,
        lifeId: "zombie-flies",
        count: "2d6 swarms",
        note: "Something died here recently.",
      },
      {
        roll: 4,
        lifeId: "tree-cat",
        count: "1",
        note: "Something large is moving in the boughs overhead.",
      },
      {
        roll: 5,
        lifeId: "leatherback",
        count: "3d6",
        note: "A herd crossing the trail, and something behind them.",
      },
      {
        roll: 6,
        lifeId: "spiked-terror",
        count: "1",
        note: "The canopy goes quiet, then the roaring starts.",
      },
    ],
  },
  {
    id: "estuary",
    name: "The estuary",
    habitat: "estuary",
    entries: [
      {
        roll: 1,
        lifeId: "zombie-flies",
        count: "3d6 swarms",
        note: "Endemic to the estuary mud.",
      },
      {
        roll: 2,
        lifeId: "zombie-flies",
        count: "2d6 swarms",
        note: "A carcass on the bank.",
      },
      {
        roll: 3,
        lifeId: "coral-fish",
        count: "a shoal",
        note: "Harmless, and a sign the water is clean.",
      },
      {
        roll: 4,
        lifeId: "old-crook-tooth",
        count: "1",
        note: "Something takes the boat's trailing line.",
      },
      {
        roll: 5,
        lifeId: "leatherback",
        count: "2d6",
        note: "Drinking at the water's edge.",
      },
      {
        roll: 6,
        lifeId: "old-crook-tooth",
        count: "1, hunting",
        note: "The named beast, and it has seen the boat.",
      },
    ],
  },
  {
    id: "highlands",
    name: "The highlands",
    habitat: "highlands",
    entries: [
      {
        roll: 1,
        lifeId: "pale-lichen",
        count: "ground cover",
        note: "Bare rock, pale lichen, and cool wind.",
      },
      {
        roll: 2,
        lifeId: "leatherback",
        count: "2d6",
        note: "A herd working along the ridge.",
      },
      {
        roll: 3,
        lifeId: "leatherback",
        count: "1d6",
        note: "Stragglers, and an easy meal for a camp.",
      },
      {
        roll: 4,
        lifeId: "tree-cat",
        count: "1",
        note: "A tree cat at the treeline, watching the herd.",
      },
      {
        roll: 5,
        lifeId: "spiked-terror",
        count: "1",
        note: "Working the ridge line below the herd.",
      },
      {
        roll: 6,
        lifeId: "spiked-terror",
        count: "1, and flies",
        note: "It has been eating; the swarm is with it.",
      },
    ],
  },
  {
    id: "station",
    name: "Station and ship",
    habitat: "station",
    entries: [
      {
        roll: 1,
        lifeId: "coral-fish",
        count: "a tankful",
        note: "The commander's fish, and a broken fitting.",
      },
      {
        roll: 2,
        lifeId: "coral-fish",
        count: "a shoal",
        note: "A specimen tank, and a cracked lid.",
      },
      {
        roll: 3,
        lifeId: "shadow-life",
        count: "hazard",
        note: "A failed seal on a sample crate.",
      },
      {
        roll: 4,
        lifeId: "coral-fish",
        count: "a tankful",
        note: "The lab tank, and a filter that has stopped running.",
      },
      {
        roll: 5,
        lifeId: "shadow-life",
        count: "hazard",
        note: "The ventilation returns spores.",
      },
      {
        roll: 6,
        lifeId: "shadow-life",
        count: "hazard",
        note: "A dropped sample, and the air scrubber offline.",
      },
    ],
  },
  {
    id: "city",
    name: "San Teodoro and Academy Hill",
    habitat: "city",
    entries: [
      {
        roll: 1,
        lifeId: "calle-infierno-ganger",
        count: "3",
        note: "Red, orange and yellow outside a shuttered shop, and a cadet already on the ground.",
      },
      {
        roll: 2,
        lifeId: "cadet",
        count: "2d6",
        note: "A first-year and an upperclassman, and a circle forming.",
      },
      {
        roll: 3,
        lifeId: "calle-infierno-ganger",
        count: "2",
        note: "Two lookouts working the corner, and one has seen you.",
      },
      {
        roll: 4,
        lifeId: "cadet",
        count: "1d6",
        note: "A challenge on the training ground, seconds already named.",
      },
      {
        roll: 5,
        lifeId: "calle-infierno-ganger",
        count: "1d6+1",
        note: "Calle Infierno muscle, and a bag of red spike.",
      },
      {
        roll: 6,
        lifeId: "calle-infierno-ganger",
        count: "3d6",
        note: "A Pylons crew, and they have seen you.",
      },
    ],
  },
];

const TABLES_BY_HABITAT: ReadonlyMap<Habitat, EncounterTable> = new Map(
  ENCOUNTER_TABLES.map((table) => [table.habitat, table]),
);

export const encounterTableFor = (
  habitat: Habitat,
): EncounterTable | undefined => TABLES_BY_HABITAT.get(habitat);

/** Rolls one result off a habitat's table. */
export const rollEncounter = (
  habitat: Habitat,
  die: number,
): EncounterEntry | undefined =>
  encounterTableFor(habitat)?.entries.find(
    (entry) => entry.roll === Math.max(1, Math.min(6, die)),
  );
