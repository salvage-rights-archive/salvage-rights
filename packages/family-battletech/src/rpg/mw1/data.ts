// MechWarrior, First Edition (FASA 1607, 1986): the figures the character builder works from, each table read on its page image.
// Only figures, names and page cites are kept here; effects are described in our own words. Rows are the engine's definition types
// (rpg/engine/module.ts), so the same engine builds every edition.
import { corrected, undetermined } from "../../data/print-correction";
import { d6 } from "../engine/dice";
import type { AttrDef, ItemDef, OptionDef, RollRow, RollTable, SkillDef } from "../engine/module";
import { BOOKS } from "../types";
import type { Cite } from "../types";

const c = (page: string): Cite => ({ book: BOOKS.mw1, page });

// ---- Attributes (p. 10) --------------------------------------------------------------------------------------------------------------------

export const ATTRIBUTES: AttrDef[] = [
  { id: "body", label: "BODY", abbr: "BODY", min: 2, max: 12, default: 6, cite: c("p. 10") },
  { id: "dex", label: "DEX", abbr: "DEX", min: 2, max: 12, default: 6, cite: c("p. 10") },
  { id: "lrn", label: "LRN", abbr: "LRN", min: 2, max: 12, default: 6, cite: c("p. 10") },
  { id: "cha", label: "CHA", abbr: "CHA", min: 2, max: 12, default: 6, cite: c("p. 10") },
];
export const MW1_ATTRS = ["body", "dex", "lrn", "cha"] as const;
export type Mw1Attr = (typeof MW1_ATTRS)[number];
export const ATTRIBUTE_NAME: Readonly<Record<Mw1Attr, string>> = { body: "Body", dex: "Dexterity", lrn: "Learning Ability", cha: "Charisma" };

/** The Attribute Cost Table (p. 10): cp for each score 2 to 12 (a negative number is a credit). */
export const ATTRIBUTE_COST: Readonly<Record<Mw1Attr, Readonly<Record<number, number>>>> = {
  body: { 2: -60, 3: -30, 4: -15, 5: -5, 6: 0, 7: 10, 8: 20, 9: 40, 10: 80, 11: 150, 12: 300 },
  dex: { 2: -70, 3: -35, 4: -20, 5: -10, 6: 0, 7: 15, 8: 30, 9: 50, 10: 100, 11: 200, 12: 400 },
  lrn: { 2: -80, 3: -40, 4: -25, 5: -15, 6: 0, 7: 20, 8: 40, 9: 60, 10: 125, 11: 250, 12: 500 },
  cha: { 2: -50, 3: -25, 4: -15, 5: -5, 6: 0, 7: 10, 8: 20, 9: 40, 10: 80, 11: 150, 12: 300 },
};
/** The Base Skill Roll Target for each score (p. 10). The Base Saving Roll Target is 14 minus the score. */
export const BASE_SKILL_TARGET: Readonly<Record<number, number>> = { 2: 12, 3: 11, 4: 10, 5: 10, 6: 9, 7: 8, 8: 8, 9: 8, 10: 7, 11: 7, 12: 6 };

/** Increasing Physical Attributes (p. 23): the cp for the 1st to 6th increase above the generated rating. */
export const ATTRIBUTE_INCREASE: Readonly<Record<Mw1Attr, readonly number[]>> = {
  body: [60, 120, 180, 300, 450, 600],
  dex: [80, 160, 240, 400, 600, 800],
  lrn: [100, 200, 400, 600, 800, 1000],
  cha: [60, 120, 180, 300, 450, 600],
};

// ---- Skills (pp. 11-15) --------------------------------------------------------------------------------------------------------------------

/** The Skill Level Costs Table (p. 11): the cumulative cp for levels 0 to 8 (creation). */
export const SKILL_CUMULATIVE = [0, 20, 30, 50, 80, 130, 210, 330, 490] as const;
/** Increasing Skill Levels (p. 24): the cumulative cp for levels 0 to 8 after creation. */
export const ADVANCE_SKILL_CUMULATIVE = [0, 50, 125, 250, 425, 675, 1000, 1425, 1975] as const;
export const MAX_LEVEL = 8;

const TOP: readonly { id: string; name: string; attrs: readonly Mw1Attr[] }[] = [
  { id: "athletics", name: "Athletics", attrs: ["body", "dex"] },
  { id: "bow-blade", name: "Bow/Blade", attrs: ["dex"] },
  { id: "brawling", name: "Brawling", attrs: ["body"] },
  { id: "computer", name: "Computer", attrs: ["lrn"] },
  { id: "diplomacy", name: "Diplomacy", attrs: ["cha"] },
  { id: "driver", name: "Driver", attrs: ["dex"] },
  { id: "engineering", name: "Engineering", attrs: ["lrn"] },
  { id: "gunnery-aerospace", name: "Gunnery/Aerospace", attrs: ["lrn"] },
  { id: "gunnery-artillery", name: "Gunnery/Artillery", attrs: ["lrn"] },
  { id: "gunnery-mech", name: "Gunnery/Mech", attrs: ["dex"] },
  { id: "interrogation", name: "Interrogation", attrs: ["lrn", "cha"] },
  { id: "jumpship", name: "JumpShip Piloting/Navigation", attrs: ["lrn"] },
  { id: "land-management", name: "Land Management", attrs: ["lrn"] },
  { id: "leadership", name: "Leadership", attrs: ["cha"] },
  { id: "mechanical", name: "Mechanical", attrs: ["lrn"] },
  { id: "medical", name: "Medical/First Aid", attrs: ["lrn"] },
  { id: "piloting-aerospace", name: "Piloting/Aerospace", attrs: ["dex", "lrn"] },
  { id: "piloting-mech", name: "Piloting/Mech", attrs: ["dex", "lrn"] },
  { id: "pistol", name: "Pistol", attrs: ["dex"] },
  { id: "rifle", name: "Rifle", attrs: ["dex"] },
  { id: "rogue", name: "Rogue", attrs: ["dex", "lrn"] },
  { id: "streetwise", name: "Streetwise", attrs: ["cha"] },
  { id: "survival", name: "Survival", attrs: ["body"] },
  { id: "tactics", name: "Tactics", attrs: ["lrn"] },
  { id: "technician", name: "Technician", attrs: ["lrn"] },
];

/** The subskills of Athletics and Rogue (pp. 14-15), and how many levels each level of the parent places in them. */
export const SUBSKILL_GROUPS: readonly { parent: string; perLevel: number; subs: readonly { id: string; name: string }[] }[] = [
  {
    parent: "athletics",
    perLevel: 3,
    subs: [
      { id: "acrobatics", name: "Acrobatics" },
      { id: "climbing", name: "Climbing" },
      { id: "equestrian", name: "Equestrian" },
      { id: "running", name: "Running" },
      { id: "swimming", name: "Swimming" },
    ],
  },
  {
    parent: "rogue",
    perLevel: 4,
    subs: [
      { id: "hide-in-cover", name: "Hide in Cover" },
      { id: "listen-eavesdrop", name: "Listen/Eavesdrop" },
      { id: "stealth", name: "Stealth" },
      { id: "forgery", name: "Forgery" },
      { id: "security-systems", name: "Security Systems" },
      { id: "bribery", name: "Bribery" },
      { id: "disguise", name: "Disguise" },
    ],
  },
];

/** The Skills List (p. 11): 25 skill areas in the book's order, each followed by its subskills. A subskill rolls on its parent's attribute target. */
export const SKILLS: SkillDef[] = TOP.flatMap((s): SkillDef[] => {
  const group = SUBSKILL_GROUPS.find((g) => g.parent === s.id);
  return [
    { id: s.id, name: s.name, links: [...s.attrs], cite: c(group ? "pp. 11, 14-15" : "p. 11") },
    ...(group?.subs ?? []).map((sub): SkillDef => ({ id: `${s.id}/${sub.id}`, name: sub.name, parent: s.id, links: [...s.attrs], cite: c("pp. 14-15") })),
  ];
});
export const TOP_SKILL_IDS: readonly string[] = TOP.map((s) => s.id);

/** Levels some skills add on top, which do not count toward the LRN skill limit (pp. 12-14). */
export const BONUS_LEVELS: readonly { skill: string; per: number; text: string }[] = [
  { skill: "diplomacy", per: 3, text: "of Interrogation, for questioning NPCs of the types Diplomacy deals with (p. 13)" },
  { skill: "streetwise", per: 3, text: "of Interrogation, for questioning street-level NPCs (p. 14)" },
  { skill: "leadership", per: 4, text: "of Tactics (p. 14)" },
  { skill: "technician", per: 3, text: "of repair skill for conventional land vehicles (p. 12)" },
  { skill: "engineering", per: 3, text: "of general repair skill for communications, ECM, medical and sensing devices (p. 13)" },
  { skill: "driver", per: 3, text: "of repair skill for conventional vehicles (p. 12)" },
  { skill: "pistol", per: 2, text: "of repair skill for small hand-held weapons (p. 12)" },
  { skill: "rifle", per: 2, text: "of repair skill for two-handed personal weapons (p. 12)" },
];

// ---- Misprint rulings (2026-12-10); each is also on the module's printNotes ------------------------------------------------------------------------

export const SLIP_MECH_PLUS = corrected("the book gives a most of +9 (160 cp) on the 'Mech roll; at 20 cp for each +1, 160 cp is +8, as the fighter rule on p. 18 says and as the table's top row (12 + 8 = 20) needs.");
export const SLIP_FIGHTER_START = corrected("the Fighter Assignment Table starts at -3, but a roll can come to -4 (-6 on a 2D6 of 2); it is read as the -3 row (20 tons), as the 'Mech table does.");
export const SLIP_TOTAL_XP = corrected("the book says the total xp available both rises and falls with spending and also stays constant to set the experience class; the constant line is Total xp, and the one that falls with spending is xp Available.");
export const SLIP_ELITE_EDGE = undetermined("the book gives exactly 100,000 xp to both Veteran (15,001 to 100,000) and Elite (100,000+). This page reads 100,000 as Elite.");

// ---- Options: class, package, handedness, abilities, kits (pp. 9-19) ---------------------------------------------------------------------------

const freeEither = (a: string, b: string, cite: Cite): OptionDef["choose"] => [
  {
    id: "free-either",
    label: "Second free level",
    options: [a, b],
    grants: { [a]: [{ stat: `skill:${a}`, amount: 1, mode: "floor", cite }], [b]: [{ stat: `skill:${b}`, amount: 1, mode: "floor", cite }] },
  },
];
const floor = (skill: string, cite: Cite): { stat: string; amount: number; mode: "floor"; cite: Cite } => ({ stat: `skill:${skill}`, amount: 1, mode: "floor", cite });

export const CLASS_OPTIONS: OptionDef[] = [
  {
    id: "mechwarrior",
    name: "MechWarrior",
    group: "class",
    cite: c("pp. 10, 11"),
    grants: [floor("gunnery-mech", c("p. 11")), floor("piloting-mech", c("p. 11"))],
    limits: [
      { stat: "attr:dex", min: 5 },
      { stat: "attr:lrn", min: 5 },
    ],
    sets: ["class:mechwarrior"],
  },
  {
    id: "tech",
    name: "Tech",
    group: "class",
    cite: c("p. 18"),
    grants: [floor("technician", c("p. 18"))],
    limits: [
      { stat: "attr:dex", min: 4 },
      { stat: "attr:lrn", min: 7 },
    ],
    sets: ["class:tech"],
    choose: freeEither("mechanical", "engineering", c("p. 18")),
  },
  {
    id: "aerospace",
    name: "Aerospace Fighter Pilot",
    group: "class",
    cite: c("p. 18"),
    grants: [floor("piloting-aerospace", c("p. 18")), floor("gunnery-aerospace", c("p. 18"))],
    limits: [
      { stat: "attr:dex", min: 6 },
      { stat: "attr:lrn", min: 6 },
    ],
    sets: ["class:aerospace"],
  },
  {
    id: "scout",
    name: "Scout",
    group: "class",
    cite: c("p. 19"),
    grants: [floor("rogue", c("p. 19"))],
    limits: [
      { stat: "attr:lrn", min: 5 },
      { stat: "attr:cha", min: 6 },
    ],
    sets: ["class:scout"],
    choose: freeEither("diplomacy", "streetwise", c("p. 19")),
  },
];

/** The University entry roll: 2D6 of this or more (p. 15), less 1 for each attribute score of 9 or more. */
export const UNIVERSITY_ENTRY = 11;
const noScout = { flag: "class:scout", not: true, message: "A Scout may buy neither the Academy nor the University package.", cite: c("p. 19") } as const;
const entryRoll = { roll: "university-entry", target: UNIVERSITY_ENTRY, perStat: { prefix: "attr:", atLeast: 9, per: -1 } } as const;
const pkgGrants = (levels: Record<string, number>, cite: Cite): NonNullable<OptionDef["grants"]> => Object.entries(levels).map(([skill, amount]) => ({ stat: `skill:${skill}`, amount, mode: "fix" as const, cite }));

/** The skills each package fixes (p. 15, p. 18), for the book-sum tests. */
export const ACADEMY_SKILLS: Readonly<Record<string, number>> = { "piloting-mech": 2, "gunnery-mech": 2, technician: 2, pistol: 1, leadership: 1, survival: 1 };
export const UNIVERSITY_SKILLS: Readonly<Record<string, number>> = { "piloting-mech": 2, "piloting-aerospace": 2, driver: 1, "gunnery-mech": 2, "gunnery-artillery": 2, rifle: 1, leadership: 2, tactics: 2 };
export const UNIVERSITY_ENGINEERING_SKILLS: Readonly<Record<string, number>> = { "piloting-aerospace": 2, "gunnery-aerospace": 2, engineering: 3, technician: 2, computer: 2, mechanical: 1, tactics: 1, jumpship: 1 };

export const PACKAGE_OPTIONS: OptionDef[] = [
  {
    id: "academy",
    name: "Academy",
    group: "package",
    cite: c("p. 15"),
    cost: [{ currency: "cp", amount: 75 }],
    grants: pkgGrants(ACADEMY_SKILLS, c("p. 15")),
    requires: [
      { stat: "attr:lrn", atLeast: 6, cite: c("p. 15") },
      { flag: "class:aerospace", not: true, message: "An Aerospace Fighter Pilot may not buy the Academy package.", cite: c("p. 18") },
      noScout,
    ],
  },
  {
    id: "university",
    name: "University (Military Sciences)",
    group: "package",
    cite: c("p. 15"),
    cost: [{ currency: "cp", amount: 100 }],
    grants: pkgGrants(UNIVERSITY_SKILLS, c("p. 15")),
    requires: [
      { stat: "attr:lrn", atLeast: 8, cite: c("p. 15") },
      { flag: "class:aerospace", not: true, message: "An Aerospace Fighter Pilot takes the Engineering University in its place.", cite: c("p. 18") },
      noScout,
      entryRoll,
      { text: "The University is open to a character assigned to a Regular 'Mech unit of House Davion or House Steiner.", cite: c("p. 15") },
    ],
  },
  {
    id: "university-engineering",
    name: "University (Engineering)",
    group: "package",
    cite: c("p. 18"),
    cost: [{ currency: "cp", amount: 100 }],
    grants: pkgGrants(UNIVERSITY_ENGINEERING_SKILLS, c("p. 18")),
    requires: [
      { stat: "attr:lrn", atLeast: 8, cite: c("p. 15") },
      { flag: "class:aerospace", message: "The Engineering University is for Aerospace Fighter Pilots.", cite: c("p. 18") },
      noScout,
      entryRoll,
      { text: "The University is open to a character assigned to a Regular 'Mech unit of House Davion or House Steiner.", cite: c("p. 15") },
    ],
  },
];

/** The Handedness Chart (p. 16). */
export const HANDEDNESS_OPTIONS: OptionDef[] = [
  { id: "natural", name: "Natural hand", group: "handedness", cite: c("p. 16"), cost: [{ currency: "cp", amount: 0 }] },
  { id: "other", name: "Natural Right/Left (the other hand)", group: "handedness", cite: c("p. 16"), cost: [{ currency: "cp", amount: 5 }] },
  { id: "either", name: "Ambidextrous/Either", group: "handedness", cite: c("p. 16"), cost: [{ currency: "cp", amount: 20 }] },
  { id: "both", name: "Ambidextrous/Both", group: "handedness", cite: c("p. 16"), cost: [{ currency: "cp", amount: 40 }] },
];
export const HANDEDNESS_EFFECT: Readonly<Record<string, string>> = {
  natural: "Uses the hand the character was born to.",
  other: "Uses the other hand in place of the natural one, and the natural hand at +2 to the target.",
  either: "Uses either hand equally well, with no modifier.",
  both: "Uses both hands at once, a weapon in each, with no modifier.",
};

const ability = (id: string, name: string, cp: number): OptionDef => ({ id, name, group: "inborn", cite: c("p. 16"), cost: [{ currency: "cp", amount: cp }] });
/** The Inborn Abilities Chart (p. 16). */
export const ABILITY_OPTIONS: OptionDef[] = [
  ability("thick-skin", "Thick Skin", 20),
  ability("glass-jaw", "Glass Jaw", -15),
  ability("peripheral-vision", "Peripheral Vision", 15),
  ability("sixth-sense", "Sixth Sense", 20),
  ability("family-friend", "Family Friend", 25),
  ability("family-feud", "Family Feud", -15),
  {
    ...ability("natural-aptitude", "Natural Aptitude", 10),
    choose: [{ id: "skill", label: "Skill it fell on", options: [...TOP_SKILL_IDS], grants: {}, optional: true }],
  },
];
export const ABILITY_EFFECT: Readonly<Record<string, string>> = {
  "thick-skin": "Counts as BODY 2 higher when working out how much personal combat damage the character can take.",
  "glass-jaw": "Adds 2 to every Consciousness Roll Target after damage.",
  "peripheral-vision": "Sight reaches into the two flanking hexes, adding possible targets in personal combat.",
  "sixth-sense": "Takes 2 off the die roll targets for noticing danger and off initiative rolls.",
  "family-friend": "A close friend in an influential House government or military post.",
  "family-feud": "The family is in a long vendetta with a rival MechWarrior clan.",
  "natural-aptitude": "One skill, found by rolling at random among the 25, costs half to train. Once only.",
};

/** 'Mech roll limits (p. 17): +1 for each 20 cp spent before the roll, and -1 for each 15 cp taken. */
export const MECH_PLUS = { perPoint: 20, max: 8 };
export const MECH_MINUS = { perPoint: 15, max: 6 };
/** A backup 'Mech (p. 17): 50 cp rolls at -6, and each further 20 cp adds 1. */
export const BACKUP = { base: 50, perPoint: 20, startModifier: -6 };

export const BACKUP_OPTIONS: OptionDef[] = [
  { id: "backup-mech", name: "Backup 'Mech", group: "backup", cite: c("p. 17"), cost: [{ currency: "cp", amount: BACKUP.base }], sets: ["backup"] },
];

/** What a Scout may take in place of a 'Mech (p. 19), in cp. */
export const SCOUT_KIT_OPTIONS: OptionDef[] = [
  { id: "mech", name: "A 'Mech (rolled for as on p. 17)", group: "scout-kit", cite: c("p. 19"), sets: ["kit:mech"] },
  { id: "jeep", name: "Jeep", group: "scout-kit", cite: c("p. 19"), cost: [{ currency: "cp", amount: 15 }] },
  { id: "van", name: "Light truck/van", group: "scout-kit", cite: c("p. 19"), cost: [{ currency: "cp", amount: 20 }] },
  { id: "skimmer", name: "Skimmer", group: "scout-kit", cite: c("p. 19"), cost: [{ currency: "cp", amount: 25 }] },
];

export const OPTIONS: OptionDef[] = [...CLASS_OPTIONS, ...PACKAGE_OPTIONS, ...HANDEDNESS_OPTIONS, ...ABILITY_OPTIONS, ...BACKUP_OPTIONS, ...SCOUT_KIT_OPTIONS];

// ---- Items: connections (p. 19, p. 24) and titles (p. 24) --------------------------------------------------------------------------------------

export const ITEMS: ItemDef[] = [
  { id: "informant", name: "Informant", list: "connections", cost: 5, currency: "cp", stats: { roll: "5+ on 2D6" }, cite: c("p. 19") },
  { id: "useful", name: "Useful Contact", list: "connections", cost: 15, currency: "cp", stats: { roll: "6+ on 2D6" }, cite: c("p. 19") },
  { id: "prominent", name: "Prominent Contact", list: "connections", cost: 30, currency: "cp", stats: { roll: "+5" }, cite: c("p. 19") },
  { id: "knight", name: "Knight", list: "titles", cost: 1000, currency: "adv-cp", stats: {}, cite: c("p. 24") },
  { id: "baronet", name: "Baronet", list: "titles", cost: 1500, currency: "adv-cp", stats: {}, cite: c("p. 24") },
  { id: "baron", name: "Baron", list: "titles", cost: 3000, currency: "adv-cp", stats: {}, cite: c("p. 24") },
];

// ---- The 'Mech and fighter tables (pp. 17, 19) -------------------------------------------------------------------------------------------------

/** The existing designs the book lists for each 'Mech weight (p. 17). */
export const MECH_DESIGNS: Readonly<Record<number, string>> = {
  15: "none",
  20: "Stinger, Wasp, Locust",
  25: "Commando, Jenner",
  30: "Valkyrie, Spider",
  35: "Panther, Ostscout, Firestarter",
  40: "Liberator, Vulcan, Clint, Hermes",
  45: "Phoenix Hawk, Vindicator, Blackjack",
  50: "Enforcer, Hunchback, Centurion, Trenchbucket",
  55: "Griffin, Shadow Hawk, Wolverine",
  60: "Rifleman, Dragon, Ostsol, Ostroc",
  65: "Thunderbolt, Crusader, JagerMech, Catapult",
  70: "Warhammer, Archer",
  75: "Marauder, Orion",
  80: "Zeus",
  85: "BattleMaster, Vindicator, Stalker",
  90: "Cyclops",
  100: "Atlas",
};
/** Tonnage by roll, -2 to 20 for the 'Mech Assignment Table; -3 and -4 share one row. */
const MECH_TONS: readonly number[] = [20, 15, 25, 30, 20, 20, 25, 35, 40, 45, 50, 55, 60, 65, 70, 55, 75, 85, 60, 80, 65, 75, 90];
const FIGHTER_TONS: readonly number[] = [20, 20, 30, 20, 40, 30, 40, 20, 50, 30, 50, 60, 40, 50, 70, 60, 80, 70, 80, 90, 100, 80, 90, 100];

const tonsRow = (from: number, to: number, tons: number, designs: boolean): RollRow => ({
  from,
  to,
  result: `${String(tons)} tons`,
  data: { tons, ...(designs ? { designs: MECH_DESIGNS[tons] ?? "" } : {}) },
});

export const MECH_TABLE: RollTable = {
  id: "mech",
  dice: d6(2),
  cite: c("p. 17"),
  rows: [tonsRow(-4, -3, 15, true), ...MECH_TONS.map((tons, i) => tonsRow(i - 2, i - 2, tons, true))],
};
export const FIGHTER_TABLE: RollTable = {
  id: "fighter",
  dice: d6(2),
  cite: c("p. 19"),
  slip: SLIP_FIGHTER_START,
  rows: FIGHTER_TONS.map((tons, i) => tonsRow(i - 3, i - 3, tons, false)),
};
export const TABLES: Record<string, RollTable> = { mech: MECH_TABLE, fighter: FIGHTER_TABLE };

// ---- Budget, advancement, classes of experience, damage capacity -----------------------------------------------------------------------------------

export const CP_TO_SPEND = { start: 150, min: 0, max: 250 };
/** Converting xp to cp (p. 23): 10 xp for 1 cp. */
export const XP_PER_CP = 10;

/** The experience classes by Total xp (p. 23). */
export const EXPERIENCE_CLASSES = [
  { id: "GRN", name: "Green", from: 0 },
  { id: "REG", name: "Regular", from: 3001 },
  { id: "VET", name: "Veteran", from: 15001 },
  { id: "EL", name: "Elite", from: 100000 },
] as const;

/** Damage capacity by BODY, 2 to 12 (p. 83): head, torso, each arm, each leg. */
export const DAMAGE_CAPACITY: Readonly<Record<number, readonly [number, number, number, number]>> = {
  2: [2, 6, 3, 3],
  3: [3, 9, 4, 5],
  4: [4, 12, 6, 6],
  5: [5, 15, 7, 8],
  6: [6, 18, 9, 9],
  7: [7, 21, 10, 11],
  8: [8, 24, 12, 12],
  9: [9, 27, 13, 14],
  10: [10, 30, 15, 15],
  11: [11, 33, 16, 17],
  12: [12, 36, 18, 18],
};
