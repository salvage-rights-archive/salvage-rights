// MechWarrior, Second Edition (FASA 1641, 1991) and the MechWarrior Companion (FASA 1671, 1995): the figures the character builder works from,
// each read on its page image. Only figures, names and page cites are kept here; effects are described in our own words. Page numbers are
// the printed ones (the core scan runs one page behind its file index; the Companion's index is its printed page).
import { corrected, undetermined } from "../../data/print-correction";
import { d6 } from "../engine/dice";
import type { AttrDef, ChooseDef, OptionDef, RollTable, SkillDef, TraitDef } from "../engine/module";
import type { Pick } from "../engine/character";
import { BOOKS } from "../types";
import type { Cite } from "../types";
import { ARCHETYPE_ROWS } from "./archetypes";
import type { ArchetypeRow } from "./archetypes";
import { SKILL_ROWS } from "./skills";
import type { Mw2Characteristic } from "./skills";

export { ARCHETYPE_ROWS };
export type { ArchetypeRow, Mw2Characteristic };

const c = (page: string): Cite => ({ book: BOOKS.mw2, page });
const cc = (page: string): Cite => ({ book: BOOKS.mw2Companion, page });

// ---- Attributes and characteristics (pp. 15, 19) -----------------------------------------------------------------------------------------------

export const MW2_ATTRS = ["bld", "ref", "int", "lrn", "cha"] as const;
export type Mw2Attr = (typeof MW2_ATTRS)[number];

export const ATTRIBUTES: AttrDef[] = [
  { id: "bld", label: "Build (BLD)", abbr: "BLD", min: 1, max: 6, default: 1, cite: c("p. 15") },
  { id: "ref", label: "Reflexes (REF)", abbr: "REF", min: 1, max: 6, default: 1, cite: c("p. 15") },
  { id: "int", label: "Intuition (INT)", abbr: "INT", min: 1, max: 6, default: 1, cite: c("p. 15") },
  { id: "lrn", label: "Learn (LRN)", abbr: "LRN", min: 1, max: 6, default: 1, cite: c("p. 15") },
  { id: "cha", label: "Charisma (CHA)", abbr: "CHA", min: 1, max: 6, default: 1, cite: c("p. 15") },
];

/** The attribute points an attribute of this value costs: one a point, but Intuition's final value is half the points, so it costs double (p. 15). */
export const attributePoints = (attr: string, value: number): number => (attr === "int" ? 2 * value : value);

/** A characteristic is 18 less the two attributes it rests on (p. 19; the Companion's record sheet, p. 135). */
export const CHARACTERISTICS: readonly { id: Mw2Characteristic; name: string; attrs: readonly [Mw2Attr, Mw2Attr] }[] = [
  { id: "athletic", name: "Athletic", attrs: ["bld", "ref"] },
  { id: "physical", name: "Physical", attrs: ["ref", "int"] },
  { id: "mental", name: "Mental", attrs: ["int", "lrn"] },
  { id: "social", name: "Social", attrs: ["int", "cha"] },
];
export const CHARACTERISTIC_BASE = 18;

/** The saving roll for an attribute as the stat blocks print it: 12 less the score (conflict 50: p. 19 says 18 less twice the score). */
export const SAVING_BASE = 12;
export const SLIP_SAVING = undetermined("page 19 works a saving roll as 18 less twice the score (a Build of 5 gives 8+), but every stat block in this book, in the Companion and in Null Set prints 12 less the score (a Build of 5 gives 7+). We follow the stat blocks.");

// ---- Master Character Table (p. 14) ------------------------------------------------------------------------------------------------------------

/** The five columns, in the order the book prints them. */
export const PRIORITY_COLUMNS = ["race", "attributes", "skills", "advantages", "vehicle"] as const;
export const PRIORITY_POOL = 10;
export const SLIP_ATTRIBUTE_POINTS = corrected("the worked example on page 14 says Priority 2 gives 20 attribute points; the table printed above it gives 24 (18, 21, 24, 27, 30 for Priority 0 to 4), and the archetypes bear the table out.");

const row = (level: number, race: string, attributes: number, skills: number, advantages: number, vehicle: string) => ({
  from: level,
  to: level,
  result: `Priority ${String(level)}`,
  data: { race, attributes, skills, advantages, vehicle },
});

/** The Master Character Table. A priority step reads it: the row for the level, then the cell of the column. Nothing is rolled; the dice are only the engine's table shape. */
export const MASTER_TABLE: RollTable = {
  id: "master",
  dice: d6(1),
  cite: c("p. 14"),
  slip: SLIP_ATTRIBUTE_POINTS,
  rows: [row(0, "human", 18, 8, 0, "dispossessed"), row(1, "human", 21, 12, 1, "light"), row(2, "clan-warrior", 24, 16, 2, "medium"), row(3, "clan-pilot", 27, 20, 3, "heavy"), row(4, "elemental", 30, 24, 4, "assault")],
};

/** The Companion's Character Vehicles table (p. 10): the kind of machine, by the Vehicle priority. It replaces the BattleMech column. */
export const VEHICLE_KINDS = [
  { id: "battlemech", name: "BattleMech" },
  { id: "aerospace", name: "Aerospace fighter" },
  { id: "conventional", name: "Conventional vehicle" },
  { id: "battle-armor", name: "Battle armor" },
] as const;
export const CHARACTER_VEHICLES: Readonly<Record<string, readonly string[]>> = {
  battlemech: ["None", "Light", "Medium", "Heavy", "Assault"],
  aerospace: ["None", "Light fighter", "Medium fighter", "Heavy fighter", "DropShip (needs the DropShip advantage)"],
  conventional: ["Light", "Medium", "Heavy", "Assault", "Not available"],
  "battle-armor": ["None", "Battle armor", "Not available", "Not available", "Not available"],
};

// ---- Races (pp. 14-16) -------------------------------------------------------------------------------------------------------------------------

const racial = (grants: [Mw2Attr, number][]): OptionDef["grants"] => grants.map(([a, n]) => ({ stat: `attr:${a}`, amount: n, cite: c("p. 16") }));
const higher = (grants: [Mw2Attr, number][]): OptionDef["limits"] => grants.map(([a, n]) => ({ stat: `attr:${a}`, max: n, delta: true as const }));

/** The Racial Maximum Table (p. 16) is the human limit of 6 plus the race's modifier; the limits are written as that change. */
export const RACE_OPTIONS: OptionDef[] = [
  { id: "human", name: "Human", group: "race", cite: c("p. 14"), sets: ["race:human"], effect: "Attributes run 1 to 6." },
  {
    id: "clan-warrior",
    name: "Clan MechWarrior",
    group: "race",
    cite: c("p. 16"),
    sets: ["race:clan-warrior", "clan"],
    grants: racial([["ref", 1], ["int", 1]]),
    limits: higher([["ref", 1], ["int", 1]]),
    effect: "+1 REF and +1 INT; a REF or INT of 7 is allowed. Opens the Clan skill packages.",
  },
  {
    id: "clan-pilot",
    name: "Clan fighter pilot",
    group: "race",
    cite: c("p. 16"),
    sets: ["race:clan-pilot", "clan"],
    grants: racial([["bld", -1], ["ref", 2], ["int", 1]]),
    limits: higher([["bld", -1], ["ref", 2], ["int", 1]]),
    effect: "-1 BLD, +2 REF and +1 INT; REF may reach 8 and INT 7, BLD only 5. Opens the Clan skill packages.",
  },
  {
    id: "elemental",
    name: "Elemental",
    group: "race",
    cite: c("p. 16"),
    sets: ["race:elemental", "clan"],
    grants: [...(racial([["bld", 2], ["ref", 1], ["cha", -1]]) ?? []), { stat: "trait:toughness", amount: 2, cite: c("p. 16") }],
    limits: higher([["bld", 2], ["ref", 1], ["cha", -1]]),
    effect: "+2 BLD, +1 REF and -1 CHA, with Toughness included; BLD may reach 8, REF 7 and CHA 5. Opens the Clan skill packages.",
  },
];

// ---- Vehicles (p. 14; Companion p. 10) ---------------------------------------------------------------------------------------------------------

const VEHICLE_NAMES = ["No BattleMech (dispossessed)", "Light", "Medium", "Heavy", "Assault"] as const;
const VEHICLE_IDS = ["dispossessed", "light", "medium", "heavy", "assault"] as const;
export const VEHICLE_OPTIONS: OptionDef[] = VEHICLE_IDS.map((id, i) => ({
  id,
  name: VEHICLE_NAMES[i] ?? id,
  group: "vehicle",
  cite: c("p. 14"),
  sets: [`vehicle:${id}`],
  effect: i === 0 ? "The character has no machine of his own." : `A ${id} machine. With the Companion, the kind is chosen on the Vehicle step.`,
}));
export const VEHICLE_KIND_OPTIONS: OptionDef[] = VEHICLE_KINDS.map((k) => ({
  id: k.id,
  name: k.name,
  group: "vehicle-kind",
  book: "companion",
  cite: cc("p. 10"),
  effect: "The column of the Character Vehicles table the Vehicle priority is read in; only one vehicle comes from the whole table.",
}));

// ---- Priority method (pp. 14-15) ---------------------------------------------------------------------------------------------------------------

export const METHOD_OPTIONS: OptionDef[] = [
  { id: "standard", name: "Standard priorities", group: "priority-method", cite: c("p. 14"), effect: "Each of the levels 0 to 4 goes to one column, once." },
  { id: "flexible", name: "Flexible priorities", group: "priority-method", cite: c("p. 15"), sets: ["priorities:flexible"], effect: "At the gamemaster's option: 10 points are given out over the five columns in any way." },
];

// ---- Skills (p. 22; Companion pp. 25-26) -------------------------------------------------------------------------------------------------------

export const CHARACTERISTIC_ATTRS: Record<Mw2Characteristic, string[]> = { athletic: ["bld", "ref"], physical: ["ref", "int"], mental: ["int", "lrn"], social: ["int", "cha"] };

export const SLIP_PILOTING_BATTLESUIT = corrected("the Companion's Master Skill List (p. 26) prints Piloting/Battlesuit as Physical, but its own text (p. 20) says it uses the Athletic characteristic rather than Physical like the other Piloting skills. With the Companion in use we take Athletic; without it the core book's Elemental archetype (p. 43) works it from Physical.");
export const SLIP_EDGE = corrected("the Clan Pilot (p. 44) lists Extra Edge at 2 points but prints an Edge of 2, and the Companion's Scientist (p. 37) lists it at 1 point but prints an Edge of 1. Extra Edge adds 1 for each point (p. 21), so the rules give 3 and 2; the points are kept as printed because they are what makes each archetype's priorities add up to 10.");
export const SLIP_ZERO_G = undetermined("four Companion archetypes (DropShip Captain, Marine, DropShip/JumpShip Pilot, Merchant) print Zero-G Operations with the Athletic characteristic, but the Master Skill List (p. 26) makes it Physical, and the skill text (p. 24) speaks of rolls that need Physical or Athletic. We keep the list's Physical, so those four targets differ from the print.");
export const SLIP_THROWING = undetermined("the core Master Skill List (p. 22) makes Throwing Weapons a Physical skill and the Companion's (p. 26) makes it Mental; the Scoundrel archetype (p. 38) prints a target that fits neither (6+, where Physical and Mental both give 5+). We take Physical, and Mental once the Companion is in use, as the later list.");
/** Where the core book's characteristic differs from the Companion's list, the core book's is used until the Companion is in use. */
export const CORE_CHARACTERISTIC: Readonly<Record<string, Mw2Characteristic>> = { "piloting-battlesuit": "physical", "throwing-weapons": "physical" };

export const SKILLS: SkillDef[] = SKILL_ROWS.map(([id, name, ch, extra]) => ({
  id,
  name,
  links: CHARACTERISTIC_ATTRS[ch],
  ...(extra ? { book: "companion" } : {}),
  cite: extra ? cc("pp. 25-26") : c("p. 22"),
}));
export const SKILL_CHARACTERISTIC: Readonly<Record<string, Mw2Characteristic>> = Object.fromEntries(SKILL_ROWS.map(([id, , ch]) => [id, ch]));

/** The cumulative skill points for levels 0 to 8 (p. 16): each level costs its own number. */
export const SKILL_COST = [0, 1, 3, 6, 10, 15, 21, 28, 36] as const;
export const MAX_LEVEL = 8;

/** The combat skills for Natural Aptitude (p. 21): Archery, Blade, Gunnery, Small Arms, Support Weapons, Throwing Weapons, Unarmed Combat. */
export const isCombatSkill = (id: string): boolean => id.startsWith("gunnery-") || ["archery", "blade", "small-arms", "support-weapons", "throwing-weapons", "unarmed-combat"].includes(id);

// ---- Skill packages (pp. 16-19; Companion pp. 10-11) -------------------------------------------------------------------------------------------

const skillId = (name: string): string => SKILL_ROWS.find(([, n]) => n === name)?.[0] ?? name;
const fixed = (list: [string, number][]): { skill: string; level: number }[] => list.map(([name, level]) => ({ skill: skillId(name), level }));

export interface FixedPackage { id: string; name: string; cost: number; skills: { skill: string; level: number }[]; book?: string; cite: Cite; flags?: string[]; effect: string }

export const FIXED_PACKAGES: FixedPackage[] = [
  {
    id: "primary-clan-warrior",
    name: "Primary Clan Warrior package",
    cost: 20,
    cite: c("p. 17"),
    effect: "The training of a trueborn MechWarrior: 10 skills. A Clan package costs one-third less than the skills bought one by one.",
    skills: fixed([["Gunnery/BattleMech", 4], ["Interrogation", 1], ["Leadership", 1], ["Medtech", 1], ["Piloting/BattleMech", 3], ["Small Arms", 2], ["Survival", 1], ["Tactics", 2], ["Technician/BattleMech", 2], ["Unarmed Combat", 1]]),
  },
  {
    id: "secondary-clan-warrior",
    name: "Secondary Clan Warrior package",
    cost: 12,
    cite: c("p. 17"),
    effect: "The training of a freeborn warrior: 9 skills.",
    skills: fixed([["Gunnery/BattleMech", 3], ["Leadership", 1], ["Medtech", 1], ["Piloting/BattleMech", 2], ["Small Arms", 2], ["Survival", 1], ["Tactics", 1], ["Technician/BattleMech", 1], ["Unarmed Combat", 1]]),
  },
  {
    id: "clan-pilot-package",
    name: "Clan fighter pilot package",
    cost: 16,
    cite: c("p. 17"),
    effect: "The training of a Clan aerospace pilot: 6 skills.",
    skills: fixed([["Gunnery/Aerospace", 4], ["Medtech", 1], ["Piloting/Aerospace", 3], ["Small Arms", 1], ["Tactics", 2], ["Technician/Aerospace", 2]]),
  },
  {
    id: "elemental-package",
    name: "Elemental package",
    cost: 16,
    cite: c("p. 17"),
    effect: "The training of a battle armor warrior: 10 skills.",
    skills: fixed([["Blade", 1], ["Gunnery/Battlesuit", 3], ["Interrogation", 1], ["Medtech", 1], ["Piloting/Battlesuit", 3], ["Small Arms", 2], ["Survival", 1], ["Tactics", 1], ["Technician/Battlesuit", 1], ["Unarmed Combat", 2]]),
  },
  {
    id: "cavalry-package",
    name: "Cavalry package",
    cost: 13,
    book: "companion",
    cite: cc("p. 11"),
    effect: "A general package for anyone: 7 skills.",
    skills: fixed([["Drive/Ground", 2], ["Gunnery/Artillery", 1], ["Gunnery/Conventional", 2], ["Small Arms", 2], ["Survival", 1], ["Technician/Mechanic", 1], ["Unarmed Combat", 2]]),
  },
  {
    id: "infantry-package",
    name: "Infantry package",
    cost: 15,
    book: "companion",
    cite: cc("p. 11"),
    effect: "A general package for anyone: 9 skills.",
    skills: fixed([["Blade", 1], ["Drive/Ground", 1], ["Medtech", 1], ["Quickdraw", 1], ["Small Arms", 3], ["Stealth", 2], ["Support Weapons", 1], ["Survival", 1], ["Unarmed Combat", 2]]),
  },
  {
    id: "mechwarrior-package",
    name: "MechWarrior package",
    cost: 13,
    book: "companion",
    cite: cc("p. 11"),
    effect: "A general package for anyone: 7 skills.",
    skills: fixed([["Gunnery/BattleMech", 2], ["Leadership", 1], ["Piloting/BattleMech", 2], ["Small Arms", 2], ["Survival", 1], ["Technician/BattleMech", 1], ["Unarmed Combat", 2]]),
  },
  {
    id: "guerrilla-fighter",
    name: "Guerrilla Fighter package",
    cost: 19,
    book: "companion",
    cite: cc("p. 11"),
    effect: "A general package for anyone: 13 skills.",
    skills: fixed([["Blade", 1], ["Demolitions", 1], ["Disguise", 1], ["Impersonation", 1], ["Medtech", 1], ["Perception", 2], ["Scrounge", 1], ["Security Systems", 1], ["Small Arms", 2], ["Stealth", 2], ["Survival", 2], ["Tracking", 1], ["Unarmed Combat", 2]]),
  },
];
const CLAN_PACKAGES = new Set(["primary-clan-warrior", "secondary-clan-warrior", "clan-pilot-package", "elemental-package"]);

/** The four Inner Sphere packages (p. 18): the points they cost and the level of each skill slot. A package takes Basic Training and a Military Occupational Specialty. */
export const SLOT_PACKAGES: { id: string; name: string; cost: number; slots: number[]; university?: true }[] = [
  { id: "basic-academy", name: "Basic Academy package", cost: 9, slots: [2, 2, 2, 1, 1, 1] },
  { id: "advanced-academy", name: "Advanced Academy package", cost: 15, slots: [3, 3, 2, 2, 1, 1] },
  { id: "basic-university", name: "Basic University package", cost: 12, slots: [2, 2, 2, 2, 1, 1, 1, 1], university: true },
  { id: "advanced-university", name: "Advanced University package", cost: 18, slots: [3, 3, 2, 2, 2, 1, 1, 1], university: true },
];

/** Basic Training, each MOS and each Field of Study (p. 19; Companion pp. 10-11): required and elective skills. `pick` is how many of the required list the character must take. */
export interface SkillList { id: string; name: string; required: string[]; electives: string[]; pick?: number; book?: string; cite: Cite }
const ids = (names: string[]): string[] => names.map(skillId);
export const SKILL_LISTS: SkillList[] = [
  { id: "basic-training", name: "Basic Training", required: ids(["Medtech", "Small Arms"]), electives: ids(["Bureaucracy", "Blade", "Leadership", "Support Weapons", "Survival", "Unarmed Combat"]), cite: c("p. 18") },
  { id: "aerospace-pilot", name: "Aerospace Pilot MOS", required: ids(["Gunnery/Aerospace", "Piloting/Aerospace"]), electives: ids(["Technician/Aerospace"]), cite: c("p. 18") },
  { id: "cavalry", name: "Cavalry MOS", required: ids(["Drive/Ground", "Gunnery/Conventional"]), electives: ids(["Gunnery/Artillery", "Technician/Mechanic", "Jump Pack"]), cite: c("p. 18") },
  { id: "recon", name: "Specialist (Recon) MOS", required: ids(["Demolitions", "Perception", "Security Systems", "Stealth", "Tracking"]), pick: 2, electives: ids(["Disguise", "Escape Artist", "Interrogation"]), cite: c("p. 18") },
  { id: "bm-pilot", name: "BattleMech Pilot MOS", required: ids(["Gunnery/BattleMech", "Piloting/BattleMech"]), electives: ids(["Technician/BattleMech"]), cite: c("p. 18") },
  { id: "infantry", name: "Infantry MOS", required: ids(["Unarmed Combat", "Support Weapons"]), electives: ids(["Drive/Ground", "Gunnery/Artillery"]), cite: c("p. 18") },
  { id: "tech-specialist", name: "Specialist (Tech) MOS", required: ids(["Communications/Conventional", "Computer", "Engineering", "Security Systems", "Technician/Electronics"]), pick: 2, electives: ids(["Cryptography", "Scrounge", "Tinker"]), cite: c("p. 18") },
  { id: "leadership", name: "Leadership Training field of study", required: ids(["Bureaucracy", "Leadership"]), electives: ids(["Protocol", "Strategy", "Tactics", "Training"]), cite: c("p. 18") },
  { id: "military-science", name: "Military Science field of study", required: ids(["Strategy", "Tactics"]), electives: ids(["Special Interests (SI)"]), cite: c("p. 18") },
  { id: "armored-infantry", name: "Armored Infantry MOS", required: ids(["Gunnery/Battlesuit", "Piloting/Battlesuit"]), electives: ids(["Demolitions", "Technician/Battlesuit"]), book: "companion", cite: cc("p. 10") },
  { id: "dropship-pilot", name: "DropShip Pilot MOS", required: ids(["Piloting/Spacecraft", "Zero-G Operations"]), electives: ids(["Communications/Conventional", "Computer", "Gunnery/Spacecraft"]), book: "companion", cite: cc("p. 11") },
  { id: "marine", name: "Marine MOS", required: ids(["Gunnery/Spacecraft", "Zero-G Operations"]), electives: ids(["Demolitions", "Support Weapons"]), book: "companion", cite: cc("p. 11") },
  { id: "jumpship-pilot", name: "JumpShip Pilot field of study", required: ids(["Computer", "Navigation"]), electives: ids(["Gunnery/Spacecraft", "Leadership", "Piloting/Spacecraft", "Strategy"]), book: "companion", cite: cc("p. 11") },
];
export const SLIP_CAVALRY_VTOL = corrected("the Cavalry MOS (p. 18) requires \"Gunnery/Vehicular\" and \"Drive or Piloting/VTOL\"; the Master Skill List has no skills of those names (it has Gunnery/Conventional, Drive/Ground, and VTOLs as a specialisation of Piloting/Aerospace). We read them as Gunnery/Conventional and Drive/Ground.");

const LIST_NAMES: Record<string, string> = Object.fromEntries(SKILL_LISTS.map((l) => [l.id, l.name]));
const LIST_IDS = SKILL_LISTS.filter((l) => l.id !== "basic-training").map((l) => l.id);

function slotChoices(slots: number[], university: boolean): ChooseDef[] {
  const out: ChooseDef[] = [{ id: "mos1", label: "Training list 1", optional: true, options: LIST_IDS, grants: {}, names: LIST_NAMES }];
  // The second list is open to a university character only, and is not needed: "none" stands until one is chosen.
  if (university) out.push({ id: "mos2", label: "Training list 2", options: ["none", ...LIST_IDS], grants: {}, names: { ...LIST_NAMES, none: "None" } });
  slots.forEach((level, i) => {
    out.push({
      id: `s${String(i + 1)}`,
      label: `Skill ${String(i + 1)} (level ${String(level)})`,
      optional: true,
      options: SKILLS.map((s) => s.id),
      grants: Object.fromEntries(SKILLS.map((s) => [s.id, [{ stat: `skill:${s.id}`, amount: level, mode: "floor" as const }]])),
    });
  });
  return out;
}

export const PACKAGE_OPTIONS: OptionDef[] = [
  ...FIXED_PACKAGES.map((p): OptionDef => ({
    id: p.id,
    name: p.name,
    group: "package",
    cite: p.cite,
    ...(p.book ? { book: p.book } : {}),
    cost: [{ currency: "skills", amount: p.cost }],
    grants: p.skills.map((s) => ({ stat: `skill:${s.skill}`, amount: s.level, mode: "floor" as const })),
    ...(CLAN_PACKAGES.has(p.id) ? { requires: [{ flag: "clan", message: `${p.name} is open to Clan characters only.` }] } : {}),
    effect: p.effect,
  })),
  ...SLOT_PACKAGES.map((p): OptionDef => ({
    id: p.id,
    name: p.name,
    group: "package",
    cite: c("p. 18"),
    cost: [{ currency: "skills", amount: p.cost }],
    choose: slotChoices(p.slots, p.university === true),
    effect: `${String(p.slots.length)} skills, at levels ${p.slots.join(", ")}, chosen from Basic Training and ${p.university ? "two training lists" : "one MOS"}. An Inner Sphere package costs one-fourth less than the skills bought one by one.`,
  })),
];
export const PACKAGE_IDS = PACKAGE_OPTIONS.map((p) => p.id);

// ---- Advantages (p. 21; Companion pp. 11-12) ---------------------------------------------------------------------------------------------------

const adv = (id: string, name: string, base: string, points: number, page: string, effect: string, more: Partial<OptionDef> = {}, cite: Cite = c(page)): OptionDef => ({
  id,
  name,
  group: "advantages",
  cite,
  cost: [{ currency: "advantages", amount: points }],
  grants: [{ stat: `trait:${base}`, amount: points }],
  effect,
  ...more,
});
const ladder = (base: string, name: string, effect: (n: number) => string, page = "p. 21", more: (n: number) => Partial<OptionDef> = () => ({})): OptionDef[] =>
  [1, 2, 3].map((n) => adv(`${base}-${String(n)}`, `${name} ${String(n)}`, base, n, page, effect(n), { excludes: [1, 2, 3].filter((m) => m !== n).map((m) => `${base}-${String(m)}`), ...more(n) }));
const ATTR_NAMES: Record<Mw2Attr, string> = { bld: "Build", ref: "Reflexes", int: "Intuition", lrn: "Learn", cha: "Charisma" };

const COMBAT_IDS = SKILLS.filter((s) => isCombatSkill(s.id)).map((s) => s.id);
const OTHER_IDS = SKILLS.filter((s) => !isCombatSkill(s.id)).map((s) => s.id);
const WEALTH = ["500", "5,000", "50,000", "500,000"];
const EQUIPMENT = ["200", "1,000 (Availability A-B)", "5,000 (Availability A-C)", "25,000 (Availability A-D)"];
export const ASSETS: readonly number[] = [500, 5000, 50000, 500000];

export const ADVANTAGE_OPTIONS: OptionDef[] = [
  adv("ambidextrous", "Ambidextrous", "ambidextrous", 1, "p. 21", "Uses both hands equally well."),
  ...MW2_ATTRS.map((a) =>
    adv(`exceptional-attribute-${a}`, `Exceptional Attribute (${a.toUpperCase()})`, "exceptional-attribute", 2, "p. 21", `Allows ${ATTR_NAMES[a]} to be bought 1 higher than usual (a human may reach 7). The points must still be spent; this only allows it. Not for Clan characters.`, {
      limits: [{ stat: `attr:${a}`, max: 1, delta: true }],
      requires: [{ flag: "clan", not: true, message: "Clan characters, Elementals included, may not take Exceptional Attribute." }],
    }),
  ),
  ...ladder("extra-edge", "Extra Edge", (n) => `Adds ${String(n)} to the starting Edge.`),
  adv("land-grant", "Land Grant", "land-grant", 1, "p. 21", "A grant of land fitting a noble title."),
  adv("natural-aptitude-combat", "Natural Aptitude (a combat skill)", "natural-aptitude", 3, "p. 21", "All rolls of one combat skill are made as saving rolls (3D6, the best two).", {
    choose: [{ id: "aptitude-skill", label: "Skill", optional: true, options: COMBAT_IDS, grants: {} }],
    excludes: ["natural-aptitude"],
  }),
  adv("natural-aptitude", "Natural Aptitude (any other skill)", "natural-aptitude", 2, "p. 21", "All rolls of one other skill are made as saving rolls (3D6, the best two).", {
    choose: [{ id: "aptitude-skill", label: "Skill", optional: true, options: OTHER_IDS, grants: {} }],
    excludes: ["natural-aptitude-combat"],
  }),
  adv("sixth-sense", "Sixth Sense", "sixth-sense", 2, "p. 21", "A feel for danger, tested on an untrained roll against Mental."),
  ...(
    [
      ["title-knight", "Title: Knight", 1],
      ["title-baronet", "Title: Baronet", 2],
      ["title-baron", "Title: Baron", 3],
      ["title-baronet-heir", "Title: Baronet (heir)", 1],
      ["title-baron-heir", "Title: Baron (heir)", 2],
    ] as const
  ).map(([id, name, points]) =>
    adv(id, name, "title", points, "p. 21", id.endsWith("heir") ? "An heir pays 1 less. There is no heir to a knighthood." : "An honorary title; land comes only with Land Grant.", { excludes: ["title-knight", "title-baronet", "title-baron", "title-baronet-heir", "title-baron-heir"].filter((x) => x !== id) }),
  ),
  adv("toughness", "Toughness", "toughness", 2, "p. 21", "Consciousness rolls are made as saving rolls.", { requires: [{ flag: "race:elemental", not: true, message: "An Elemental has Toughness already." }] }),
  ...[1, 2, 3].map((n) => adv(`wealth-${String(n)}`, `Wealth ${String(n)}`, "wealth", n, "p. 21", `Starting assets of ${WEALTH[n] ?? ""} C-Bills in place of 500.`, { excludes: [1, 2, 3].filter((m) => m !== n).map((m) => `wealth-${String(m)}`) })),
  ...[1, 2, 3].map((n) => adv(`well-equipped-${String(n)}`, `Well-Equipped ${String(n)}`, "well-equipped", n, "p. 21", `An equipment allowance of ${EQUIPMENT[n] ?? ""} C-Bills in place of 200.`, { excludes: [1, 2, 3].filter((m) => m !== n).map((m) => `well-equipped-${String(m)}`) })),
  // The Companion's own advantages (p. 11).
  adv("bloodname", "Bloodname", "bloodname", 3, "pp. 11-12", "The honour of a Bloodname; a trueborn Clan character only.", { book: "companion", requires: [{ flag: "clan", message: "Only a Clan character may take Bloodname." }] }, cc("pp. 11-12")),
  adv("combat-sense", "Combat Sense", "combat-sense", 2, "p. 12", "+2 to Initiative rolls in personal combat.", { book: "companion" }, cc("p. 12")),
  ...ladder("contact", "Contact", (n) => `A contact of power level ${String(n)}.`, "p. 12", () => ({ book: "companion" })).map((o) => ({ ...o, cite: cc("p. 12") })),
  ...ladder("dropship", "DropShip", (n) => `Owns and commands a DropShip (weight range ${String(n)}); needs Priority 4 on Vehicle and the debt is rolled for.`, "p. 12", () => ({ book: "companion", requires: [{ flag: "vehicle:assault", message: "A DropShip needs Priority 4 on Vehicle." }] })).map((o) => ({ ...o, cite: cc("p. 12") })),
  adv("ei-neural-implant", "EI Neural Implant", "ei-neural-implant", 1, "p. 11", "An Enhanced Imaging neural implant.", { book: "companion" }, cc("p. 11")),
  adv("reputation", "Reputation", "reputation", 1, "p. 12", "A name that precedes the character.", { book: "companion" }, cc("p. 12")),
  ...ladder("well-connected", "Well-Connected", (n) => `Friends in high places, level ${String(n)}.`, "p. 12", () => ({ book: "companion" })).map((o) => ({ ...o, cite: cc("p. 12") })),
];
export const SLIP_ADVANTAGE_NAMES = corrected("the Hulking Brute archetype (p. 37) prints \"Extraordinary Attribute (BLD)\"; the advantage list (p. 21) calls it Exceptional Attribute. We use the list's name. The archetypes print no point cost for Natural Aptitude and Toughness: the list gives 2 or 3 and 2. The Companion's text layer prints the EI Neural Implant as 1-3 points; the page image says 1.");

const TRAIT_ROWS: [string, string, number | [number, number], string][] = [
  ["ambidextrous", "Ambidextrous", 1, "p. 21"],
  ["exceptional-attribute", "Exceptional Attribute", 2, "p. 21"],
  ["extra-edge", "Extra Edge", [1, 3], "p. 21"],
  ["land-grant", "Land Grant", 1, "p. 21"],
  ["natural-aptitude", "Natural Aptitude", [2, 3], "p. 21"],
  ["sixth-sense", "Sixth Sense", 2, "p. 21"],
  ["title", "Title", [1, 3], "p. 21"],
  ["toughness", "Toughness", 2, "p. 21"],
  ["wealth", "Wealth", [1, 3], "p. 21"],
  ["well-equipped", "Well-Equipped", [1, 3], "p. 21"],
];
const COMPANION_TRAITS: [string, string, number | [number, number], string][] = [
  ["bloodname", "Bloodname", 3, "pp. 11-12"],
  ["combat-sense", "Combat Sense", 2, "p. 12"],
  ["contact", "Contact", [1, 3], "p. 12"],
  ["dropship", "DropShip", [1, 3], "p. 12"],
  ["ei-neural-implant", "EI Neural Implant", 1, "p. 11"],
  ["reputation", "Reputation", 1, "p. 12"],
  ["well-connected", "Well-Connected", [1, 3], "p. 12"],
];
export const TRAITS: TraitDef[] = [
  ...TRAIT_ROWS.map(([id, name, points, page]): TraitDef => ({ id, name, points, sign: "positive", creationOnly: true, cite: c(page), effect: "" })),
  ...COMPANION_TRAITS.map(([id, name, points, page]): TraitDef => ({ id, name, points, sign: "positive", creationOnly: true, book: "companion", cite: cc(page), effect: "" })),
];

// ---- Advancement (pp. 50-51) -------------------------------------------------------------------------------------------------------------------

/** The Previous Experience Table (p. 50): Total AP to the class. */
export const EXPERIENCE_CLASSES = [
  { id: "green", name: "Green", from: 0, average: 2 },
  { id: "regular", name: "Regular", from: 5, average: 8 },
  { id: "veteran", name: "Veteran", from: 13, average: 18 },
  { id: "elite", name: "Elite", from: 25, average: 32 },
] as const;
export const SKILL_POINTS_PER_LEVEL = 10;
export const SLIP_WITHOUT_AP = undetermined("the book (p. 51) lets a skill be improved without AP by spending Skill Points equal to 10 times the AP normally required, but does not say whether the usual 10 Skill Points are paid as well. We charge the 10 times alone.");
export const SLIP_SP_TALLY = undetermined("the book keeps Skill Points for each skill (a level costs 10 of the points earned in that skill, p. 51). The record keeps one tally; the player keeps to the per-skill rule at the table.");

// ---- Archetypes (core pp. 33-48; Companion pp. 27-38) ------------------------------------------------------------------------------------------

/** The attribute a race changes, so the base the player buys is the printed final value less the change (p. 16). */
const RACIAL: Record<string, Partial<Record<Mw2Attr, number>>> = { human: {}, "clan-warrior": { ref: 1, int: 1 }, "clan-pilot": { bld: -1, ref: 2, int: 1 }, elemental: { bld: 2, ref: 1, cha: -1 } };
export const racialChange = (race: string, attr: Mw2Attr): number => RACIAL[race]?.[attr] ?? 0;

/** The picks an archetype writes: its priorities (in the flexible way when they are not each of 0 to 4 once), attributes, package, skills and advantages. */
export function archetypeTemplate(r: ArchetypeRow): Pick[] {
  const picks: Pick[] = [];
  const levels = [...r.priorities].sort((a, b) => a - b).join("");
  if (levels !== "01234") picks.push({ kind: "option", step: "priority-method", option: "flexible" });
  PRIORITY_COLUMNS.forEach((column, i) => picks.push({ kind: "priority", step: "priorities", column, priority: r.priorities[i] ?? 0 }));
  MW2_ATTRS.forEach((a, i) => picks.push({ kind: "set", step: "attributes", stat: `attr:${a}`, value: (r.attrs[i] ?? 1) - racialChange(r.race, a) }));
  if (r.package) picks.push({ kind: "option", step: "package", option: r.package, ...(r.choose ? { choose: r.choose } : {}) });
  for (const [skill, level] of r.skills) picks.push({ kind: "set", step: "skills", stat: `skill:${skill}`, value: level });
  if (r.advantages.length > 0) picks.push({ kind: "options", step: "advantages", options: r.advantages, ...(r.aptitude ? { choose: { "aptitude-skill": r.aptitude } } : {}) });
  if (r.vehicleKind) picks.push({ kind: "option", step: "vehicle-kind", option: r.vehicleKind });
  return picks;
}

/** The rulings on each archetype whose print differs from what the rules give (shown when the archetype is taken). */
export const ARCHETYPE_SLIPS: Readonly<Record<string, string>> = {
  "bounty-hunter": corrected("the print gives Social 11+; INT 5 and CHA 3 make it 10+ (18 less 8)."),
  "grizzled-veteran": `${corrected("the print gives Unarmed Combat 1 as 7+; Unarmed Combat is Athletic and Athletic is 9, so the target is 8+.")} ${undetermined("its skills cost 26 skill points where Priority 4 gives 24, and the Basic University package has eight skills to find on the Basic Training and BattleMech Pilot lists, which hold only seven of the print's skills. We leave the eighth open.")}`,
  scoundrel: `${undetermined("the print gives Throwing Weapons 3 as 6+; Physical and Mental are both 8, which make it 5+ (only Athletic, 9, makes 6+).")} ${undetermined("its attributes, skills and advantages need Priority 4, 4 and 3, which come to 11 priority points against the 10 there are.")}`,
  elemental: undetermined("the print gives Mental 9+, but INT 6 and LRN 4 make it 8+ (the skill targets printed follow 9+, so four of them differ); the attributes cost 31 points where Priority 4 gives 30 (Intuition counts double)."),
  pilot: `${undetermined("the print gives Mental 6+, but INT 6 and LRN 5 make it 7+ (the skill targets printed follow 6+, so three of them differ).")} ${corrected("the print gives an Edge of 2 with Extra Edge at 2 points; the rules give 3.")}`,
  tech: undetermined("the skills of the print cost 31 skill points where Priority 4 gives 24, and the Advanced University package has a level 3 slot with no skill left on its lists to fill it."),
  scientist: corrected("the print gives an Edge of 1 with Extra Edge at 1 point; the rules give 2."),
  "dropship-captain": undetermined("Zero-G Operations is printed with the Athletic characteristic; the Master Skill List makes it Physical, which gives 4+ where the print has 7+."),
  marine: undetermined("Zero-G Operations is printed with the Athletic characteristic; the Master Skill List makes it Physical, which gives 6+ where the print has 5+."),
  "dropship-jumpship-pilot-companion": undetermined("Zero-G Operations is printed with the Athletic characteristic; the Master Skill List makes it Physical, which gives 5+ where the print has 8+."),
  merchant: undetermined("Zero-G Operations is printed with the Athletic characteristic; the Master Skill List makes it Physical, which gives 8+ where the print has 11+."),
};

export const ARCHETYPE_OPTIONS: OptionDef[] = ARCHETYPE_ROWS.map((r) => ({
  id: r.id,
  name: r.name,
  group: "archetype",
  cite: r.book === "core" ? c(r.page) : cc(r.page),
  ...(r.book === "companion" ? { book: "companion" } : {}),
  template: archetypeTemplate(r),
  ...(ARCHETYPE_SLIPS[r.id] ? { slip: ARCHETYPE_SLIPS[r.id] } : {}),
  effect: `A ready-made ${r.name}. Taking it fills in the steps below with the book's choices, which can then be changed.`,
}));

export const OPTIONS: OptionDef[] = [...ARCHETYPE_OPTIONS, ...METHOD_OPTIONS, ...RACE_OPTIONS, ...VEHICLE_OPTIONS, ...VEHICLE_KIND_OPTIONS, ...PACKAGE_OPTIONS, ...ADVANTAGE_OPTIONS];

