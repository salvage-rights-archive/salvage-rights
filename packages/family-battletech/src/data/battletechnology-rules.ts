// Optional rules the BattleTechnology magazine printed (Pacific Rim Publishing Company, FASA-licensed): the Special Technology Options of issue 12 (p. 49), Ejection from a BattleMech of issue 16
// (pp. 40-43) and the Dual Cockpit Combat rules of issue 17 (pp. 11, 14-15), with the Hiring Hall rating code and Remuneration table of issue 17 (pp. 16, 21). Figures and short names only, every
// table read on the page image (owner ruling 2026-12-11: optional rules are built, off until the player switches one on).
//
// A rule is canon in the FASA-era editions printed in or after the year of its issue and apocryphal (Licensed non-canon) in every other edition (the owner's canon-by-year ruling); it is never
// OFFICIAL. The rules are play aids: the app keeps them on the unit (the choice is saved with it and named on its sheet) and works their figures here, and changes no construction number.
// Print slips, named where they matter: the Landing Mishap table is cut off at row 11 in the print (the row begins "Collision with obstacle. MechWarrior is critically" and stops), so rows 11 and
// above have no printed result; the issue's Ejection Mishap and Manual Escape tables run to 10 or more.
import type { RulesLevel } from "./chassis";
import { ALL_EDITIONS, BOOKS } from "./editions";
import type { Ruleset } from "./rulesets";
import { battletechnologyBook } from "./battletechnology-books";

export interface MagazineRule {
  /** The key a record saves (in `MechRecord.alternativeRules`, beside the alternative rules of earlier books). */
  id: string;
  label: string;
  /** The line the record sheet prints. */
  short: string;
  /** What the rule does, in our words. */
  note: string;
  issue: string;
  /** The copyright year of the issue: the first FASA-era book printed in or after it lists the rule as canon. */
  year: number;
  page: number;
  /** The unit families it applies to. */
  units: readonly string[];
  /** The catalog row a record must mount for the rule to be offered (the dual combat cockpit). */
  needsEquipment?: string;
}

const STO_NOTE = "The attacker records one option for each lance before play and every 'Mech of the lance uses it (the scenario names the attacker; the rule is kept as one choice a 'Mech may take).";

export const MAGAZINE_RULES: readonly MagazineRule[] = [
  { id: "bt12-sto-double-heat-sinks", label: "Special Technology Option 1: double heat sinks", short: "double heat sinks (BattleTechnology 12)", note: `Every heat sink dissipates two points a turn instead of one, as in the Technical Readout 2750. ${STO_NOTE}`, issue: "12", year: 1990, page: 49, units: ["mech"] },
  { id: "bt12-sto-improved-tracking", label: "Special Technology Option 2: improved tracking computer", short: "improved tracking computer (BattleTechnology 12)", note: `Every Gunnery skill roll takes a -2 modifier. A cockpit, sensor or gyro critical hit disables the computer and ends the bonus, besides its own effects. ${STO_NOTE}`, issue: "12", year: 1990, page: 49, units: ["mech"] },
  { id: "bt12-sto-heavy-missiles", label: "Special Technology Option 3: heavy missiles", short: "heavy missiles (BattleTechnology 12)", note: `Long range missiles only: each hit does two points of damage, the launcher's ammunition weighs twice as much and a ton holds half the salvos (LRM 5: 12, LRM 10: 6, LRM 15: 4, LRM 20: 3). ${STO_NOTE}`, issue: "12", year: 1990, page: 49, units: ["mech"] },
  { id: "bt16-ejection", label: "Ejection from a BattleMech", short: "ejection (BattleTechnology 16)", note: "A MechWarrior may eject, by hand or automatically, on the issue's Ejection Modifiers, Ejection Mishap, Landing Modifiers, Landing Mishap and Manual Escape Mishap tables.", issue: "16", year: 1992, page: 40, units: ["mech"] },
  { id: "bt17-dual-cockpit-combat", label: "Dual Cockpit Combat", short: "dual cockpit combat (BattleTechnology 17)", note: "A 'Mech with the dual combat cockpit is harder to hit, its Gunner takes -1 to Gunnery, and the pilots' training (levels 1 to 3) decides what the pair can do; training costs and the one-pilot rules are the issue's.", issue: "17", year: 1992, page: 11, units: ["mech"], needsEquipment: "dual-combat-cockpit-is" },
];
export const magazineRule = (id: string): MagazineRule | undefined => MAGAZINE_RULES.find((rule) => rule.id === id);
export const magazineRuleBook = (rule: MagazineRule): string => battletechnologyBook(rule.issue);

/** The year an edition's play book was printed, from the book table; undefined for an edition the table does not date. */
export function editionYear(editionId: string): number | undefined {
  const title = ALL_EDITIONS.find((edition) => edition.id === editionId)?.books.find((book) => book.role === "play")?.title;
  const printed = title === undefined || !Object.hasOwn(BOOKS, title) ? undefined : BOOKS[title]?.printed;
  return printed === undefined ? undefined : Number(printed.slice(0, 4));
}
/** FASA's licence ran to 2000; FanPro's first books are 2001. */
export const FASA_ERA_END = 2000;

/** Whether the rule is canon in the edition: a FASA-era book printed in or after the issue's year. */
export const magazineRuleCanon = (rule: MagazineRule, ruleset: Ruleset): boolean => {
  const year = ruleset.edition === undefined ? undefined : editionYear(ruleset.edition);
  return year !== undefined && year <= FASA_ERA_END && year >= rule.year;
};
/** The level a unit needs to use the rule in the edition: the optional rules' Experimental level where it is canon (Maximum Tech p. 6 puts the optional rules at Level Three), else Licensed non-canon. */
export function magazineRuleLevel(rule: MagazineRule, ruleset: Ruleset): RulesLevel {
  if (!magazineRuleCanon(rule, ruleset)) return "licensed-noncanon";
  return ruleset.levels.includes("experimental") ? "experimental" : ([...ruleset.levels].reverse().find((level) => level !== "licensed-noncanon" && level !== "fan-made" && level !== "unlimited") ?? "standard");
}
/** The rules an edition offers a unit family (a record that mounts the rule's equipment, where it needs some): Classic only. */
export const magazineRulesOf = (ruleset: Ruleset, unit = "mech", mounted: readonly string[] = []): MagazineRule[] =>
  ruleset.game !== "classic" ? [] : MAGAZINE_RULES.filter((rule) => rule.units.includes(unit) && (rule.needsEquipment === undefined || mounted.includes(rule.needsEquipment)) && ruleset.levels.includes(magazineRuleLevel(rule, ruleset)));
/** The rules a record has switched on that its edition offers, whatever its level. */
export const magazineRulesUsed = (ruleset: Ruleset, record: { alternativeRules?: readonly string[]; mounts?: readonly { equipmentId: string | null }[] }, unit = "mech"): MagazineRule[] =>
  record.alternativeRules === undefined || record.alternativeRules.length === 0
    ? []
    : magazineRulesOf(ruleset, unit, (record.mounts ?? []).flatMap((mount) => mount.equipmentId ?? [])).filter((rule) => record.alternativeRules?.includes(rule.id) === true);

// ---- Issue 12, p. 49: Special Technology Options -------------------------------------------------------------------------------------------------------------------------------------------------------
/** Heavy missiles: salvos a ton holds, by launcher size (half the standard 24, 12, 8, 6), and the damage a hit does. */
export const HEAVY_MISSILES = { damagePerHit: 2, weightFactor: 2, shotsPerTon: { 5: 12, 10: 6, 15: 4, 20: 3 } as Readonly<Record<number, number>> } as const;
export const IMPROVED_TRACKING_GUNNERY = -2;

// ---- Issue 16, pp. 40-43: Ejection from a BattleMech --------------------------------------------------------------------------------------------------------------------------------------------
/** Ejection Modifiers Table (p. 40), as printed. */
export const EJECTION_MODIFIERS: readonly (readonly [string, number])[] = [
  ["Automatic firing", 1], ["Per hit to MechWarrior", 1], ["'Mech received damage during turn of ejection", 1], ["Per head hit", 1], ["'Mech walked during turn of ejection", 1],
  ["MechWarrior fired weapons during turn of ejection", 1], ["Sensor hit", 1], ["'Mech received damage to leg during turn of ejection", 2], ["'Mech ran during turn of ejection", 2], ["Gyro hit", 2],
  ["Manual firing", -3], ["'Mech jumped during turn of ejection", 3], ["'Mech is falling", 3], ["MechWarrior is unconscious (assumes auto-eject)", 3], ["MechWarrior is uninjured (no hits taken)", -3],
];
/** The base chance of ejecting: a roll of 6 or less on 2D6 once the Piloting skill modifier and the modifiers above are added to it (p. 41: a modified number of 7 or more is a mishap). */
export const EJECTION_BASE_TARGET = 6;
/** The ejection roll after modification: the 2D6 plus the Piloting skill modifier plus the table's modifiers. */
export const ejectionRoll = (dice: number, pilotingModifier: number, modifiers: readonly number[]): number => dice + pilotingModifier + modifiers.reduce((sum, one) => sum + one, 0);
/** How far a modified ejection roll is past the target: 0 or less is a clean ejection, otherwise the row of the Ejection Mishap table. */
export const ejectionDifference = (modifiedRoll: number): number => modifiedRoll - EJECTION_BASE_TARGET;

export interface MishapRow { from: number; to: number; result: string }
/** Ejection Mishap Table (p. 41): the difference between the target number and the number rolled, for a roll above the target. */
export const EJECTION_MISHAP: readonly MishapRow[] = [
  { from: 1, to: 1, result: "Successful ejection. MechWarrior takes 1 hit." },
  { from: 2, to: 2, result: "Successful ejection. MechWarrior takes 2 hits." },
  { from: 3, to: 3, result: "Successful ejection. MechWarrior takes 3 hits." },
  { from: 4, to: 4, result: "Successful ejection. MechWarrior takes 4 hits." },
  { from: 5, to: 5, result: "Successful ejection. MechWarrior takes 1 hit. Seat twists, -1 to Landing Roll." },
  { from: 6, to: 6, result: "Successful ejection. MechWarrior takes 2 hits. Seat turns, -2 to Landing Roll." },
  { from: 7, to: 7, result: "Successful ejection. MechWarrior takes 3 hits. Seat tumbles, -3 to Landing Roll." },
  { from: 8, to: 8, result: "Successful ejection. MechWarrior takes 4 hits. Seat tumbles severely, -4 to Landing Roll." },
  { from: 9, to: 9, result: "No ejection. MechWarrior takes 2 hits from explosion of seat charge but remains in cockpit. Fire starts on a roll of 6+, does 1 hit per turn until extinguished (8+ on 2D6 to put out fire). Life Support is destroyed." },
  { from: 10, to: 99, result: "No ejection. Seat explodes. MechWarrior is killed instantly. Cockpit/Life Support is destroyed." },
];
/** Landing Modifiers Table (p. 42): terrain of the hex ejected into; per level where marked. */
export const LANDING_MODIFIERS: readonly { terrain: string; modifier: number; perLevel?: true }[] = [
  { terrain: "Clear", modifier: -2 }, { terrain: "Water (any depth)", modifier: -1 }, { terrain: "Rough", modifier: 0 }, { terrain: "Rubble", modifier: 0 },
  { terrain: "Into lower elevation", modifier: 1, perLevel: true }, { terrain: "Building", modifier: 1, perLevel: true }, { terrain: "Light woods", modifier: 2 }, { terrain: "Hostile infantry", modifier: 2 },
  { terrain: "Heavy woods", modifier: 3 }, { terrain: "Vehicle or wreck", modifier: 3 }, { terrain: "Other 'Mech in hex (functional or not)", modifier: 4 }, { terrain: "Fire", modifier: 6 },
];
/** Landing Mishap Table (p. 42). The print is cut off at row 11 ("Collision with obstacle. MechWarrior is critically" and no more): rows 11 and above have no printed result, so none is made up. */
export const LANDING_MISHAP: readonly MishapRow[] = [
  { from: 1, to: 1, result: "Landed upright. MechWarrior takes 1st hit." },
  { from: 2, to: 2, result: "Landed crooked. MechWarrior takes 1 hit." },
  { from: 3, to: 3, result: "Landed upright. MechWarrior takes 2nd hit." },
  { from: 4, to: 4, result: "Landed crooked. MechWarrior takes 2 hits." },
  { from: 5, to: 5, result: "Landed crooked. MechWarrior takes 3rd hit." },
  { from: 6, to: 6, result: "Landed on side. MechWarrior takes 3 hits." },
  { from: 7, to: 7, result: "Landed on side. MechWarrior takes 4th hit." },
  { from: 8, to: 8, result: "Landed on side. MechWarrior takes 3rd hit. Make a 2D6 roll; for each 6 rolled, a limb is broken. Movement is reduced to 1 hex per two turns." },
  { from: 9, to: 9, result: "Landed on side. MechWarrior takes 4th hit (same as row 8 for the limbs)." },
  { from: 10, to: 10, result: "Landed on side. MechWarrior takes 4th hit and is unconscious for 1D6 turns." },
];
/** Manual Escape Mishap Table (p. 43): the difference between the Piloting skill and the number rolled, for a roll above the skill. `trapped` is turns trapped. */
export const MANUAL_ESCAPE_MISHAP: readonly (MishapRow & { trapped?: number })[] = [
  { from: 1, to: 1, result: "Successful escape. MechWarrior takes 1st hit." },
  { from: 2, to: 2, result: "Successful escape. MechWarrior takes 1 hit." },
  { from: 3, to: 3, result: "Successful escape. MechWarrior takes 2nd hit." },
  { from: 4, to: 4, result: "Successful escape. MechWarrior takes 2 hits, trapped for one turn.", trapped: 1 },
  { from: 5, to: 5, result: "Successful escape. MechWarrior takes 3rd hit, trapped for two turns.", trapped: 2 },
  { from: 6, to: 6, result: "Successful escape. MechWarrior takes 3 hits, trapped for 3 turns.", trapped: 3 },
  { from: 7, to: 7, result: "Successful escape. MechWarrior takes 4th hit, trapped for 4 turns.", trapped: 4 },
  { from: 8, to: 8, result: "No manual escape possible. MechWarrior takes 4 hits." },
  { from: 9, to: 9, result: "No manual escape possible. Fire in cockpit, 1 hit per turn until fire extinguished (8+ on 2D6). Life Support is destroyed." },
  { from: 10, to: 99, result: "Ejection seat charge detonates, canopy bolts do not. The MechWarrior is killed; Cockpit/Life Support systems are destroyed." },
];
/** The row of a mishap table for a difference, or undefined where the table prints none (a difference of 0 or less is no mishap; the Landing Mishap table prints nothing from 11). */
export const mishapFor = <T extends MishapRow>(table: readonly T[], difference: number): T | undefined => table.find((row) => difference >= row.from && difference <= row.to);
/** A manual exit: 2D6 against the Piloting skill, +1 for each hit the MechWarrior has taken and +1 for each center torso internal structure box crossed off (p. 43). */
export const manualExitTarget = (pilotingSkill: number): number => pilotingSkill;
export const manualExitRoll = (roll: number, hitsTaken: number, centerTorsoBoxesLost: number): number => roll + hitsTaken + centerTorsoBoxesLost;

// ---- Issue 17: Dual Cockpit Combat ------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The to-hit modifier against a dual cockpit 'Mech by hexes moved (p. 11); a 'Mech that jumps 6 hexes is at +4. */
export const DCC_TARGET_MOVEMENT: readonly { from: number; to: number; modifier: number }[] = [
  { from: 0, to: 2, modifier: 1 }, { from: 3, to: 4, modifier: 2 }, { from: 5, to: 6, modifier: 3 }, { from: 7, to: 9, modifier: 4 }, { from: 10, to: 999, modifier: 5 },
];
export const dccTargetModifier = (hexesMoved: number): number => DCC_TARGET_MOVEMENT.find((row) => hexesMoved >= row.from && hexesMoved <= row.to)?.modifier ?? 0;
/** The rest of the rule (p. 11): the Gunner takes -1 to every Gunnery roll; the attacker's own movement modifiers are stationary 0, walked 0, ran +2, jumped +2; sensor hits add +1, not +2; a prone dual
 * cockpit 'Mech is at +1, not +2; the Gunner may engage a second target with no modifier and a third at +1. With one MechWarrior absent or down, the Pilot alone loses the pilot bonuses and rolls
 * Gunnery at +1, and the Gunner alone loses the gunnery bonuses and rolls Piloting at +1. Construction: one ton and one critical space in the head, marked Cockpit: Pilot and Cockpit: Gunner. */
export const DCC_RULES = {
  gunnerGunnery: -1,
  attackerMovement: { stationary: 0, walked: 0, ran: 2, jumped: 2 },
  sensorHit: 1,
  prone: 1,
  secondTarget: 0,
  thirdTarget: 1,
  loneMechWarrior: { pilotAloneGunnery: 1, gunnerAlonePiloting: 1 },
  construction: { tons: 1, headSlots: 1 },
} as const;
/** The pilots' training (p. 15): the skill "DCC Training" at levels 1 to 3 with a designated partner. Level 1 pilots perform together at +1 to all rolls, level 2 at normal modifiers; at level 3 the Pilot
 * takes -1 to piloting rolls, needs no skill roll until 30 points of damage in a turn, may keep the 'Mech up after losing a leg on a roll of 6 or more or after a second gyro hit on 8 or more, and
 * may walk on a gyro hit on a 6 or more. */
export const DCC_TRAINING = {
  skill: "DCC Training",
  levels: 3,
  newCharacterCost: { points: 3, levels: 3 },
  academyExchange: { level2Skills: 3, level1SkillCost: 1 },
  establishedMonths: { level2After: 4, level3After: 8, level3FreeAfter: 12 },
  pairRetrain: { months: 4, freeAfterMonths: 9 },
  trainingHours: { hoursADay: 4, daysAWeek: 6 },
  level1Modifier: 1,
  level3: { pilotingRolls: -1, damageBeforeRoll: 30, legLossRoll: 6, secondGyroRoll: 8, gyroWalkRoll: 6 },
  modification: { techMech: 4, techElec: 3, engineering: 4, computer: 3 },
} as const;

// ---- Issue 17, pp. 16 and 21: the Hiring Hall rating code and the Remuneration table -----------------------------------------------------------------------------------------------------------------
/** The three-letter code NEED / PAY / CONDITIONS, each A (very good) to Z (very bad): A to G above-average, U to Z poor (p. 16). */
export const HIRING_HALL_CODE = { fields: ["need", "pay", "conditions"], best: "A", worst: "Z", good: ["A", "G"], poor: ["U", "Z"] } as const;
export const hiringHallCode = (code: string): { need: string; pay: string; conditions: string } | undefined => {
  const match = /^([A-Z])\/([A-Z])\/([A-Z])$/.exec(code);
  return match === null ? undefined : { need: match[1] ?? "", pay: match[2] ?? "", conditions: match[3] ?? "" };
};
/** Remuneration (p. 21): C-bills per man per week unless the row says otherwise, by experience. Infantry and Armor are per squad per week, Artillery per seven-man squad per week. */
export const REMUNERATION: readonly { role: string; per: "man" | "squad" | "seven-man squad"; veteranElite: number; regular: number; green: number }[] = [
  { role: "Infantry, Armor", per: "squad", veteranElite: 12_000, regular: 8_000, green: 6_000 },
  { role: "Artillery", per: "seven-man squad", veteranElite: 10_000, regular: 5_000, green: 2_000 },
  { role: "MechWarriors, AeroSpace Pilots", per: "man", veteranElite: 2_000, regular: 1_200, green: 750 },
  { role: "Engineers", per: "man", veteranElite: 2_000, regular: 1_000, green: 500 },
  { role: "Support (Tech)", per: "man", veteranElite: 1_500, regular: 1_000, green: 750 },
];

// ---- Issue 16: the names the sheets give parts (names only; the issue prints no figures for them) -----------------------------------------------------------------------------------------------
/** Armor and jump jet names of issue 16, with the design that carries each and the printed page of its sheet: [name, what it is, design model, page]. They stand in the design notes (the slips); no catalog row is made of a name. */
export const BATTLETECHNOLOGY_PART_NAMES: readonly (readonly [name: string, part: "armor" | "jump jets", model: string, page: number])[] = [
  ["Starshield", "armor", "RMP-1C", 54],
  ["Protech Ultra", "armor", "MCT-5C", 48],
  ["Valiant Buckler", "armor", "URS-12A", 47],
  ["Hildco Model 10.5", "jump jets", "RMP-1C", 54],
];
