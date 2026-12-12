// The optional rules, house rules and reference data BattleTechnology magazine prints, built from the pages (owner ruling 2026-12-11: scenarios, personal gear and optional rules the audits left out are built).
// Each rule is OFF by default and is the player's to switch on. Like every magazine item it is canon in the FASA-era editions printed in or after the year of its issue (and before FASA's licence ended in 2001)
// and apocryphal (Licensed non-canon) in the editions after; an edition printed before the issue does not see it at all. Figures, ids, short names and page cites only: every rule is told in our own words.
//
// Issue 19 (May-June 3052, copyright 1992): the Field Modification Kits rules (pp. 25-27) and the task force of John, Margarie and Mitsou Forces (pp. 28-29, 31, 37).
// Issue 20 (July 3053, copyright 1993): Quicksand (pp. 32-34), "One Man, One Death" (pp. 36-40), Random Inclinations for NPCs (p. 42) and Leadership (p. 43).
import { battletechnologyBook } from "./battletechnology-books";
import { magazineEditionsOf } from "./battletechnology-designs";
import { CASUALTY_TABLE } from "./battletechnology-casualties";
import type { CasualtyRow } from "./battletechnology-casualties";

export type OptionalRuleGroup = "classic-play" | "classic-campaign" | "rpg";

export interface BtOptionalRule {
  /** The key a record or a table setting saves. */
  id: string;
  label: string;
  group: OptionalRuleGroup;
  issue: string;
  /** The first printed page of the rule. */
  page: number;
  /** The year of the issue's copyright line, which sets where the rule is canon (data/battletechnology-books.ts). */
  year: number;
  /** What the rule does, in our words. */
  summary: string;
  /** Off until the player switches it on. */
  defaultOn: false;
}

export const BT_OPTIONAL_RULES: readonly BtOptionalRule[] = [
  { id: "bt-quicksand", label: "Quicksand", group: "classic-play", issue: "20", page: 32, year: 1993, defaultOn: false, summary: "Quicksand hexes of level 1 to 3: 'Mechs sink a level a turn, vehicles bog down, and what has been under comes out clogged, with tables to clear jump jets, weapons and racks." },
  { id: "bt-one-man-one-death", label: "One Man, One Death (infantry casualties and morale)", group: "classic-play", issue: "20", page: 36, year: 1993, defaultOn: false, summary: "Infantry casualties read from a weapon-by-roll table in place of one trooper to a point of damage, with cover, formation and class modifiers, called shots on 'Mechs, and a morale check at the unit's break points." },
  { id: "bt-random-inclinations", label: "Random Inclinations for NPCs", group: "rpg", issue: "20", page: 42, year: 1993, defaultOn: false, summary: "Three 2D6 tables give a non-player MechWarrior a Courage, a Care and an Aggression, each modified by nation and bearing." },
  { id: "bt-leadership", label: "Leadership rolls for NPC orders", group: "rpg", issue: "20", page: 43, year: 1993, defaultOn: false, summary: "A leadership roll, modified by the NPC's mood and inclination, says whether an order given to a non-player MechWarrior is followed." },
  { id: "bt-field-modification-kits", label: "Field Modification Kits", group: "classic-campaign", issue: "19", page: 25, year: 1992, defaultOn: false, summary: "Refit an old 'Mech with a kit: the rules on what can be changed, and a price of the new equipment times three plus the House Modifier of the state that supplies it." },
  { id: "bt-task-force", label: "Field task force (John, Margarie and Mitsou Forces)", group: "classic-campaign", issue: "19", page: 28, year: 1992, defaultOn: false, summary: "The organization, composition, counts and unit costs of the magazine's mixed 'Mech, tank and aerospace task force." },
];

export const btOptionalRule = (id: string): BtOptionalRule | undefined => BT_OPTIONAL_RULES.find((rule) => rule.id === id);

/** The year each RPG edition's newest printing is dated (MechWarrior 2 counts its 1995 Companion), as rpg/types.ts BOOKS names them. */
/** The RPG edition ids (rpg/types.ts RpgEditionId), kept here because data/ imports only data/ and rules/. */
type RpgEditionId = "mw1" | "mw2" | "mw3" | "classic-rpg" | "atow" | "destiny";
const RPG_PRINTED: Record<RpgEditionId, number> = { mw1: 1986, mw2: 1995, mw3: 1999, "classic-rpg": 2006, atow: 2022, destiny: 2022 };
const FASA_ENDED = 2001;

export type OptionalRuleStatus = "canon" | "apocryphal" | "hidden";

/** How an edition sees a rule: canon in a FASA-era edition printed in or after the issue's year, apocryphal (Licensed non-canon) in a later one, hidden in an older one. A Classic edition is named by its id
 * ("master-rules-1998"); an RPG edition by its RpgEditionId. An id that is neither is hidden. */
export function optionalRuleStatus(rule: BtOptionalRule, editionId: string): OptionalRuleStatus {
  if (Object.hasOwn(RPG_PRINTED, editionId)) {
    const printed = RPG_PRINTED[editionId as RpgEditionId];
    return printed < rule.year ? "hidden" : printed <= FASA_ENDED ? "canon" : "apocryphal";
  }
  const { canon, apocryphal } = magazineEditionsOf(rule.year);
  return canon.includes(editionId) ? "canon" : apocryphal.includes(editionId) ? "apocryphal" : "hidden";
}

/** The rules an edition shows, with how each stands there. */
export const optionalRulesFor = (editionId: string): { rule: BtOptionalRule; status: Exclude<OptionalRuleStatus, "hidden"> }[] =>
  BT_OPTIONAL_RULES.flatMap((rule) => {
    const status = optionalRuleStatus(rule, editionId);
    return status === "hidden" ? [] : [{ rule, status }];
  });

/** The book and page a rule is cited to. */
export const optionalRuleCite = (rule: BtOptionalRule): { book: string; page: number } => ({ book: battletechnologyBook(rule.issue), page: rule.page });

/** A span of 2D6 results (an open end is `Infinity`/`-Infinity`) and what it gives. */
export interface Span<T> { from: number; to: number; result: T }
const inSpan = <T>(rows: readonly Span<T>[], roll: number): T | undefined => rows.find((row) => roll >= row.from && roll <= row.to)?.result;

// ---- Quicksand (issue 20, pp. 32-34) ----------------------------------------------------------------------------------------------------------------------------------------------

/** The To Clear Jump Jets table (p. 33), tried only with wet muck: one chance in six to clear them by making a jump. */
export const QUICKSAND_JUMP_JETS: readonly Span<{ result: "cleared" | "clogged" | "disabled" | "collapse" | "explodes"; criticalHits: number; text: string }>[] = [
  { from: 11, to: Infinity, result: { result: "cleared", criticalHits: 0, text: "Cleared; no further problem." } },
  { from: 9, to: 10, result: { result: "clogged", criticalHits: 0, text: "Clogged; cleaned only in a repair facility." } },
  { from: 7, to: 8, result: { result: "disabled", criticalHits: 0, text: "Disabled; must be replaced." } },
  { from: 5, to: 6, result: { result: "collapse", criticalHits: 1, text: "Collapses; one critical hit in the location." } },
  { from: -Infinity, to: 4, result: { result: "explodes", criticalHits: 2, text: "Explodes; two critical hits in the location." } },
];
export const quicksandJumpJets = (roll: number) => inSpan(QUICKSAND_JUMP_JETS, roll);

/** The Clogged Weapons and Systems table (p. 34): what each clogged item does and how it is fixed, in our words. */
export const QUICKSAND_CLOGGED: readonly { item: string; result: string; fix: string }[] = [
  { item: "Laser control system", result: "out of service", fix: "cleaned" },
  { item: "Sensor screens", result: "out of service for 1 turn", fix: "clean themselves" },
  { item: "Jump jets", result: "out of service", fix: "see the jump jet table" },
  { item: "Lasers", result: "must be cleared", fix: "50% on the first shot (7+ on 2D6); the second shot is automatic" },
  { item: "Flamers", result: "must be cleared", fix: "7+ on 2D6 on the first roll, or they cannot be cleared; one that is not cleared explodes the next time it fires (1 critical hit and 1D6 damage to its location)" },
  { item: "PPCs", result: "must be cleared", fix: "7+ on 2D6 clears; 4-6 leaves the barrel clogged for a master Tech; 2-3 explodes (1 critical hit, 2D6 damage); check for an electromagnetic backlash as the Compendium does for two PPC hits" },
  { item: "Autocannons", result: "must be cleared", fix: "see the autocannon and missile rack table" },
  { item: "LRMs and SRMs", result: "must be cleared", fix: "see the autocannon and missile rack table" },
];

export type QuicksandWeapon = "autocannon" | "missile-rack";
export type QuicksandMuck = "wet" | "dry";
export interface QuicksandWeaponRow { weapon: QuicksandWeapon; muck: QuicksandMuck; from: number; to: number; result: "clears" | "clears-after-two-turns" | "not-cleared" | "partial-explosion" | "hang-fire" | "explodes-in-barrel" | "explodes-in-rack" | "explodes-and-sets-off-rounds"; ruined: boolean; text: string }
/** The Autocannons and Missile Racks table (p. 34). A round that explodes costs 2 critical hits to its own location for each missile fired (autocannon: per missile as printed). */
export const QUICKSAND_WEAPONS: readonly QuicksandWeaponRow[] = [
  { weapon: "autocannon", muck: "wet", from: 9, to: Infinity, result: "clears", ruined: false, text: "Clears." },
  { weapon: "autocannon", muck: "wet", from: 6, to: 8, result: "partial-explosion", ruined: true, text: "Partial explosion; weapon ruined." },
  { weapon: "autocannon", muck: "wet", from: 4, to: 5, result: "hang-fire", ruined: true, text: "Hang fire; it discharges at random within 1D6 turns and is ruined." },
  { weapon: "autocannon", muck: "wet", from: -Infinity, to: 3, result: "explodes-in-barrel", ruined: true, text: "Round explodes in the barrel; 2 critical hits to itself for each missile fired." },
  { weapon: "autocannon", muck: "dry", from: 12, to: Infinity, result: "clears", ruined: false, text: "Clears." },
  { weapon: "autocannon", muck: "dry", from: 8, to: 11, result: "partial-explosion", ruined: true, text: "Partial explosion; weapon ruined." },
  { weapon: "autocannon", muck: "dry", from: 7, to: 7, result: "hang-fire", ruined: true, text: "Hang fire; it discharges at random within 1D6 turns and is ruined." },
  { weapon: "autocannon", muck: "dry", from: -Infinity, to: 6, result: "explodes-in-barrel", ruined: true, text: "Round explodes in the barrel; 2 critical hits to itself for each missile fired." },
  { weapon: "missile-rack", muck: "wet", from: 9, to: Infinity, result: "clears-after-two-turns", ruined: false, text: "Clears if the roll is made for 2 turns." },
  { weapon: "missile-rack", muck: "wet", from: 5, to: 8, result: "explodes-in-rack", ruined: true, text: "Round explodes in the rack; weapon ruined." },
  { weapon: "missile-rack", muck: "wet", from: -Infinity, to: 4, result: "explodes-and-sets-off-rounds", ruined: true, text: "Round explodes in the rack and sets off the others; 2 critical hits to itself for each missile fired." },
  { weapon: "missile-rack", muck: "dry", from: 10, to: Infinity, result: "not-cleared", ruined: false, text: "Not cleared, but not damaged." },
  { weapon: "missile-rack", muck: "dry", from: 9, to: 9, result: "explodes-in-rack", ruined: true, text: "Round explodes in the rack; weapon ruined." },
  { weapon: "missile-rack", muck: "dry", from: -Infinity, to: 8, result: "explodes-and-sets-off-rounds", ruined: true, text: "Round explodes in the rack and sets off the others; 2 critical hits to itself for each missile fired." },
];
/** The table's result for a 2D6 roll; a coated bore (a few high-tech worlds) adds 2 to the roll (p. 34). */
export const quicksandWeaponResult = (weapon: QuicksandWeapon, muck: QuicksandMuck, roll: number, coated = false): QuicksandWeaponRow | undefined =>
  QUICKSAND_WEAPONS.find((row) => row.weapon === weapon && row.muck === muck && roll + (coated ? 2 : 0) >= row.from && roll + (coated ? 2 : 0) <= row.to);

/** The movement and sinking rules of pp. 32-33, as figures: [id, value, what it is, in our words]. */
export const QUICKSAND_FIGURES: readonly (readonly [id: string, value: number, text: string])[] = [
  ["infantry-move-fraction", 0.5, "Infantry cross a quicksand hex at half their walking movement."],
  ["vehicle-skip-hexes-per-turn", 5, "A tracked or wheeled vehicle moving 5 hexes a turn or more may cross a single quicksand hex; slower, or over more than one hex, it sinks."],
  ["vehicle-pull-out-modifier", 4, "A tracked vehicle or hovercraft that sinks may drive itself out on the first turn only, on a driving roll at +4."],
  ["mech-sink-levels-per-turn", 1, "A 'Mech in quicksand sinks one level a turn (hexes are level 1, 2 or 3)."],
  ["mech-pull-out-mp", 6, "Pulling out takes 6 movement points, on a piloting roll made from level 1."],
  ["mech-climb-level-mp", 3, "Climbing one level takes 3 movement points."],
  ["mech-turn-facing-mp", 3, "Each hex facing changed while in quicksand takes 3 movement points."],
  ["stand-up-from-side-mp", 3, "Standing from a side takes a piloting roll and 3 movement points."],
  ["stand-up-prone-or-supine-mp", 6, "Standing from the front or back takes a piloting roll and 6 movement points."],
  ["jump-jet-clear-target", 11, "A jump with wet muck clears the jets on 11 or more on 2D6."],
  ["harden-after-turn", 6, "Muck not cleared by the sixth turn past immersion hardens in the joints: 1 MP less each turn, and no torso twisting."],
  ["laser-clear-target", 7, "A laser clears on 7 or more on 2D6 at the first shot."],
  ["probe-pole-length-fraction", 2 / 3, "A probe pole is two thirds the height of the 'Mech that carries it; walking, it finds the quicksand 2 times in 3."],
  ["coated-bore-modifier", 2, "A bore coated against muck adds 2 to the clearing rolls (very rare)."],
];

// ---- One Man, One Death (issue 20, pp. 36-40) --------------------------------------------------------------------------------------------------------------------------------------

export { CASUALTY_TABLE };
export type { CasualtyRow };

/** The Cover Modifiers (p. 37) added to the 2D6 casualty roll: the terrain of the hex the infantry stand in. */
export const COVER_MODIFIERS: Readonly<Record<"open" | "rubble" | "city" | "rough" | "light-woods", number>> = { open: 4, rubble: -2, city: 0, rough: 0, "light-woods": 0 };

/** Casualties the table gives a row at an adjusted roll: none below the row's first column, and the last column's figure for any roll past it. */
export function casualtiesFor(rowId: string, adjustedRoll: number): number | undefined {
  const row = CASUALTY_TABLE.find((one) => one.id === rowId);
  if (row === undefined) return undefined;
  if (adjustedRoll < row.from) return 0;
  return row.values[Math.min(adjustedRoll, 17) - row.from] ?? 0;
}

/** Infantry classes and formations (pp. 37-39), as figures. A close formation rolls twice for casualties; a dispersed one halves them (rounded to the player's benefit) and its damage is x0.75. */
export const INFANTRY_FORMATIONS = {
  close: { toHit: -2, casualtyRolls: 2, casualtyFactor: 1, damageFactor: 1 },
  normal: { toHit: -1, casualtyRolls: 1, casualtyFactor: 1, damageFactor: 1 },
  dispersed: { toHit: 0, casualtyRolls: 1, casualtyFactor: 0.5, damageFactor: 0.75 },
} as const;
/** Casualty roll modifier of the unit's class: elite troops take 2 fewer on the table's roll; an elite platoon aiming at a location is +2 to hit, a regular one +4. */
export const INFANTRY_CLASSES = {
  green: { casualtyModifier: 0, aimPenalty: undefined },
  regular: { casualtyModifier: 0, aimPenalty: 4 },
  veteran: { casualtyModifier: 0, aimPenalty: undefined },
  elite: { casualtyModifier: -2, aimPenalty: 2 },
} as const;
/** Casualty multiplier by the 'Mech's weight class, read with the kick and thrash rules (p. 39). */
export const MECH_CLASS_MULTIPLIER = { light: 1, medium: 2, heavy: 2.5, assault: 3 } as const;

export type InfantryClass = "green" | "regular" | "veteran" | "elite";
/** The Morale Modifiers table (p. 40): base morale target, and the strengths at which a check is made, for a foot unit and a jump unit (green has no jump column). */
export const MORALE: Readonly<Record<InfantryClass, { base: number; breakPoints: readonly number[]; jumpBreakPoints: readonly number[] | undefined }>> = {
  green: { base: 8, breakPoints: [23, 17, 12, 6], jumpBreakPoints: undefined },
  regular: { base: 6, breakPoints: [21, 14, 7], jumpBreakPoints: [15, 10, 5] },
  veteran: { base: 5, breakPoints: [19, 12, 5], jumpBreakPoints: [14, 9, 4] },
  elite: { base: 4, breakPoints: [17, 10, 4], jumpBreakPoints: [13, 7] },
};
/** The modifiers to the morale target number (added to the target, not the dice). */
export const MORALE_MODIFIERS: Readonly<Record<string, number>> = {
  "compact-formation": 0, "normal-formation": 0, "dispersed-formation": 1, "in-open": 2, "in-rough-woods-or-rubble": 0, "in-building-or-prepared-position": -1, "rallying-by-commander": 2,
  "facing-battlemech": 0, "facing-assault-mech": 1, "facing-multiple-mechs": 2, "facing-vehicle": -1, "facing-multiple-vehicles": 0, "mech-physical-attack": 1, "facing-flamers-or-infernos": 1, surrounded: 1, "facing-elementals": 1,
};
/** The morale target: the class's base plus the modifiers named (an id not in the table adds nothing). The unit holds if its 2D6 roll equals or beats it. */
export const moraleTarget = (unitClass: InfantryClass, modifiers: readonly string[] = []): number => MORALE[unitClass].base + modifiers.reduce((sum, id) => sum + (MORALE_MODIFIERS[id] ?? 0), 0);
/** Whether a unit at `strength` has just reached or passed a break point and must check morale: it stands at or below one that the casualties took it past. */
export const atBreakPoint = (unitClass: InfantryClass, jump: boolean, before: number, after: number): boolean =>
  (jump ? (MORALE[unitClass].jumpBreakPoints ?? []) : MORALE[unitClass].breakPoints).some((point) => before > point && after <= point);

// ---- Random Inclinations (issue 20, p. 42) and Leadership (p. 43) ------------------------------------------------------------------------------------------------------------------------

export type Inclination = "courage" | "care" | "aggression";
interface InclinationTable { rows: readonly Span<string>[]; /** The result of a natural 2 that is then confirmed (the 2* row). */ star: string; modifiers: Readonly<Record<string, number>> }
/** The three 2D6 tables. Courage prints "7-0" for its fourth band, read 7-9. A natural 2 is rolled again: a second total (with modifiers) of 5 or less gives the starred result, 6 or more the 2-4 band. */
export const INCLINATIONS: Readonly<Record<Inclination, InclinationTable>> = {
  courage: {
    star: "Yellow",
    rows: [
      { from: -Infinity, to: 4, result: "Chicken" },
      { from: 5, to: 6, result: "Cautious" },
      { from: 7, to: 9, result: "Brave/Bold" },
      { from: 10, to: 11, result: "True Grit" },
      { from: 12, to: 12, result: "Gung Ho" },
      { from: 13, to: Infinity, result: "Suicidally Brave" },
    ],
    modifiers: { kuritan: 1, fanatic: 1 },
  },
  care: {
    star: "Incompetent",
    rows: [
      { from: -Infinity, to: 5, result: "Careless/Clumsy" },
      { from: 6, to: 8, result: "Careful/Standard" },
      { from: 9, to: 10, result: "Very Careful" },
      { from: 11, to: 12, result: "Extremely Careful" },
      { from: 13, to: Infinity, result: "Paranoid" },
    ],
    modifiers: { veteran: 1, elite: 2, "gung-ho": -1, "suicidally-brave": -2 },
  },
  aggression: {
    star: "A Saint",
    rows: [
      { from: -Infinity, to: 4, result: "Low/Soft" },
      { from: 5, to: 7, result: "Average/Ruthless" },
      { from: 8, to: 9, result: "Mean/Brutal" },
      { from: 10, to: 11, result: "Remorseless/Vicious" },
      { from: 12, to: Infinity, result: "Psychotic" },
    ],
    modifiers: { kuritan: 1, liao: 1, fanatic: 1 },
  },
};
/** The inclination a roll gives: the natural 2D6 roll, the modifiers (ids from the table's own list) and, after a natural 2, the second roll. The Elite modifier to Courage is printed "+/-1": the referee takes the side in the NPC's favor, so pass `elite` as 1 or -1 through `extra`. */
export function inclinationResult(kind: Inclination, natural: number, modifiers: readonly string[] = [], second?: number, extra = 0): string {
  const table = INCLINATIONS[kind];
  const bonus = modifiers.reduce((sum, id) => sum + (table.modifiers[id] ?? 0), 0) + extra;
  if (natural === 2) {
    if (second !== undefined) return second + bonus <= 5 ? table.star : (inSpan(table.rows, 3) ?? table.star);
    return table.star;
  }
  return inSpan(table.rows, natural + bonus) ?? table.star;
}

/** The Leadership modifiers to the target number (p. 43). The "really stupid" order is +1 to +2 as the referee sees it. */
export const LEADERSHIP_MODIFIERS: readonly { id: string; label: string; from: number; to: number }[] = [
  { id: "edge-of-loss-grouping", label: "On the edge of the combat loss grouping", from: 1, to: 1 },
  { id: "orders-opposite", label: "Orders opposite to inclination", from: 1, to: 1 },
  { id: "orders-contrary", label: "Orders 180 degrees contrary to inclination", from: 2, to: 2 },
  { id: "order-stupid", label: "Considers the order really stupid", from: 1, to: 2 },
  { id: "bad-day", label: "Generally a bad day", from: 1, to: 1 },
  { id: "very-bad-day", label: "A very bad day", from: 2, to: 2 },
  { id: "friendly", label: "Strongly friendly to the leader", from: -1, to: -1 },
  { id: "devoted", label: "Fanatically devoted to the leader", from: -2, to: -2 },
  { id: "prepared", label: "Previously prepared position or ambush", from: -1, to: -1 },
  { id: "buddies", label: "Disobeying would endanger buddies", from: -1, to: -1 },
  { id: "confidence", label: "Everything so far has gone right", from: -1, to: -1 },
];
export interface LeadershipOutcome { id: "total-obedience" | "follows" | "follows-cautiously" | "supports-own-style" | "comm-problems" | "out-of-control"; targetChange: number; text: string }
/** The Leadership Roll Results table. `margin` is the margin of success for MechWarrior II; the other column (MechWarrior I and BattleTech) is the same table read by the roll that was made. */
const OUTCOMES: readonly { margin: [number, number]; made: [number, number]; result: LeadershipOutcome }[] = [
  { margin: [4, Infinity], made: [5, Infinity], result: { id: "total-obedience", targetChange: -2, text: "Total obedience: -2 to the target number for every following order until a failure." } },
  { margin: [2, 3], made: [3, 4], result: { id: "follows", targetChange: 0, text: "Follows the order." } },
  { margin: [0, 1], made: [1, 2], result: { id: "follows-cautiously", targetChange: 0, text: "Follows the order, keeping their own safety in mind." } },
  { margin: [-1, -1], made: [0, 0], result: { id: "supports-own-style", targetChange: 0, text: "Supports in their own style." } },
  { margin: [-3, -2], made: [-2, -1], result: { id: "comm-problems", targetChange: 1, text: "Claims communication problems: +1 to the target numbers until a success is rolled." } },
  { margin: [-Infinity, -4], made: [-Infinity, -3], result: { id: "out-of-control", targetChange: 2, text: "Out of control, doing their own thing: +2 to the leadership target numbers until a success is rolled." } },
];
export function leadershipResult(value: number, column: "mw2-margin" | "mw1-made"): LeadershipOutcome {
  const row = OUTCOMES.find((one) => value >= (column === "mw2-margin" ? one.margin : one.made)[0] && value <= (column === "mw2-margin" ? one.margin : one.made)[1]);
  return (row ?? (value > 0 ? OUTCOMES[0] : OUTCOMES[OUTCOMES.length - 1]))!.result;
}

// ---- Field Modification Kits (issue 19, pp. 25-27) --------------------------------------------------------------------------------------------------------------------------------

/** The House Modifier Table (p. 27). */
export const HOUSE_MODIFIERS: Readonly<Record<"davion" | "kurita" | "liao" | "marik" | "periphery" | "steiner", number>> = { davion: 1.8, kurita: 2, liao: 2.3, marik: 1.5, periphery: 2.2, steiner: 1.6 };

/** What a field modification kit costs: the price of all the new equipment times "3 plus the House Modifier". The text can be read as 3 + the modifier (the default) or as 3 x the modifier, and its one worked
 * example (4,893,750 C-bills for a MAD-3R kit, delivered in Steiner space) names no component prices, so it cannot settle which; pass `reading: "product"` for the second. */
export function kitPrice(newEquipmentPrice: number, house: keyof typeof HOUSE_MODIFIERS, reading: "sum" | "product" = "sum"): number {
  const modifier = HOUSE_MODIFIERS[house];
  return Math.round(newEquipmentPrice * (reading === "sum" ? 3 + modifier : 3 * modifier));
}

/** What a kit may and may not change (p. 26), in our words. */
export const KIT_RULES: readonly { id: string; text: string }[] = [
  { id: "process", text: "Strip the equipment to be replaced and count the tonnage it frees, choose new weapons and electronics, change armor to ferro-fibrous or reshaped conventional types, and decide on jump jets." },
  { id: "like-for-like", text: "Choose items like the old ones in weight and character; reprogrammed computers cope badly with radically different ones." },
  { id: "case", text: "CASE cannot be built into a center torso." },
  { id: "masc", text: "MASC can be added, though not satisfactorily; when an added MASC is used, maximum speed falls by one point and the failure threshold rises by 1." },
  { id: "engines", text: "Extra large engines and endo steel cannot be fitted; a power plant can be downgraded to free room, but not enlarged." },
  { id: "price", text: "The price is that of all the new equipment times 3 plus the House Modifier, covering the old 'Mech's parts, labor and transport." },
];
export const KIT_EXAMPLE = { design: "MAD-3R Marauder", kitPrice: 4_893_750, newMechPrice: 11_544_829, house: "steiner" } as const;

// ---- The field task force (issue 19, pp. 28-29, 31, 37) -----------------------------------------------------------------------------------------------------------------------------

export interface SubUnit { id: string; label: string; members: readonly { name: string; count: number }[]; speed?: string; tons?: number; type?: string; note?: string }
/** Sub-Unit Composition (p. 28): the twenty symbols of the organization charts, with the speeds the page prints beside the vehicles. */
export const TASK_FORCE_SUBUNITS: readonly SubUnit[] = [
  { id: "lance-1", label: "'Mech lance 1", members: [{ name: "Kangaroo", count: 1 }, { name: "Wombat", count: 1 }, { name: "Wallaby", count: 2 }] },
  { id: "lance-2", label: "'Mech lance 2", members: [{ name: "Kangaroo", count: 1 }, { name: "Wombat", count: 2 }, { name: "Wallaby", count: 1 }] },
  { id: "lance-3", label: "'Mech lance 3", members: [{ name: "Kangaroo", count: 1 }, { name: "Wombat", count: 1 }, { name: "Boomer", count: 2 }] },
  { id: "lance-4", label: "'Mech lance 4", members: [{ name: "Kangaroo", count: 1 }, { name: "Wombat", count: 1 }, { name: "Wallaby", count: 1 }, { name: "Bandicoot", count: 1 }] },
  { id: "lance-5", label: "'Mech lance 5", members: [{ name: "Joey", count: 1 }, { name: "Dwarf Wombat", count: 1 }, { name: "Bandicoot", count: 1 }, { name: "Striped Bandicoot", count: 1 }] },
  { id: "lance-6", label: "'Mech lance 6", members: [{ name: "Joey", count: 1 }, { name: "Kookaburra", count: 3 }] },
  { id: "field-support-tanks", label: "Field and support tanks", members: [{ name: "Field tank", count: 3 }, { name: "Support tank", count: 1 }], speed: "4/6", tons: 75, type: "tracked" },
  { id: "assault-tanks", label: "Assault tanks", members: [{ name: "Assault tank", count: 4 }], speed: "4/6", tons: 75, type: "tracked" },
  { id: "anti-mech-hover", label: "AntiBattleMech hovers", members: [{ name: "AntiBattleMech hover", count: 3 }, { name: "AntiAirCraft hover", count: 1 }], speed: "8/12", tons: 50, type: "hover" },
  { id: "engineers", label: "Engineer vehicles", members: [{ name: "Engineer vehicle", count: 4 }], speed: "5/8", tons: 50, type: "tracked" },
  { id: "mash-hover", label: "MASH hovers", members: [{ name: "MASH hover", count: 3 }, { name: "Cargo hover", count: 1 }], speed: "8/12", tons: 50, type: "hover" },
  { id: "cargo-hover", label: "Cargo hovers", members: [{ name: "Cargo hover", count: 3 }, { name: "AntiAirCraft hover", count: 1 }], speed: "8/12", tons: 50, type: "hover" },
  { id: "infantry", label: "Infantry", members: [{ name: "Platoon of 28", count: 4 }] },
  { id: "sniper-artillery", label: "Sniper artillery", members: [{ name: "Sniper mobile artillery", count: 4 }, { name: "Cargo carrier", count: 1 }, { name: "AntiAircraft", count: 1 }], speed: "3/5", tons: 100, type: "tracked" },
  { id: "long-tom-artillery", label: "Long Tom artillery", members: [{ name: "Long Tom mobile artillery", count: 4 }, { name: "Cargo carrier", count: 1 }, { name: "AntiAircraft", count: 1 }], speed: "3/5", tons: 100, type: "tracked" },
  { id: "arrow-iv-artillery", label: "Arrow IV artillery", members: [{ name: "Arrow IV mobile artillery", count: 4 }, { name: "Cargo carrier", count: 1 }, { name: "Improved antiaircraft", count: 1 }], speed: "3/5", tons: 100, type: "tracked" },
  { id: "skye-rangers", label: "Skye Rangers", members: [{ name: "Skye Ranger (modified HiScout Drone Carrier)", count: 4 }], speed: "4/6", tons: 75, type: "tracked" },
  { id: "gryphon-scouts", label: "Gryphon scouts", members: [{ name: "Gryphon scout tank (modified Pegasus)", count: 4 }], speed: "9/14", tons: 35, type: "hover" },
  { id: "savannah-scouts", label: "Savannah master scouts", members: [{ name: "Savannah master scout", count: 4 }], speed: "413/20", tons: 5, type: "hover", note: "The page prints the speed as 413/20, a slip nothing in the book settles (it may be 13/20); the print is kept." },
  { id: "tech-carriers", label: "Infantry and tech carriers", members: [{ name: "Infantry carrier", count: 4 }, { name: "Cargo carrier", count: 3 }, { name: "AntiAircraft", count: 1 }], speed: "8/12", tons: 50, type: "hover", note: "Carries 112 Techs, AsTechs and equipment, and may carry an infantry company." },
];

/** The organization charts (p. 29): each force's formations, as the sub-unit ids and counts it holds, with the command marks the page uses. */
export const TASK_FORCE_CHARTS: Readonly<Record<"john" | "margarie" | "mitsou", { role: string; formations: readonly string[] }>> = {
  john: { role: "Basic field unit; ground-support from Mitsou Force; may call on one Long Tom, up to three.", formations: ["lance-1", "lance-2", "lance-4", "lance-5", "field-support-tanks", "gryphon-scouts or savannah-scouts", "assault-tanks or sniper-artillery", "engineers", "cargo-hover", "mash-hover or cargo-hover", "tech-carriers", "infantry (four platoons)"] },
  margarie: { role: "Basic field unit; ground-support from Mitsou Force; may call on one Long Tom, up to three.", formations: ["lance-1", "lance-2", "lance-4", "lance-5", "field-support-tanks", "gryphon-scouts or savannah-scouts", "assault-tanks or sniper-artillery", "engineers", "cargo-hover", "mash-hover or cargo-hover", "tech-carriers", "infantry (four platoons)"] },
  mitsou: { role: "Reserve and defence of the ground base; handles ground support; fluctuates with the mission.", formations: ["headquarters", "lance-3", "lance-3", "lance-6", "assault-tanks (three companies)", "anti-mech-hover", "skye-rangers", "gryphon-scouts", "savannah-scouts", "engineers", "fighters (three ground-support Assault elements)", "mash-hover", "cargo-hover", "tech-carriers", "infantry"] },
};
/** The 'Mech lances each force fields, by sub-unit id (the sixth lance is Mitsou Force's alone). Their members add up to the design counts of p. 37. */
export const TASK_FORCE_MECH_LANCES: Readonly<Record<"john" | "margarie" | "mitsou", readonly string[]>> = {
  john: ["lance-1", "lance-2", "lance-4", "lance-5"],
  margarie: ["lance-1", "lance-2", "lance-4", "lance-5"],
  mitsou: ["lance-3", "lance-3", "lance-6"],
};
export const TASK_FORCE_COMMAND_MARKS = { "##": "task force commander", "#": "subcommander", "###": "Mitsou commander" } as const;

/** The basic task force (p. 31). */
export const TASK_FORCE_BASIC = {
  assaultMechs: { count: 11, move: "4/6/4", note: "modified BattleMaster chassis" },
  mediumMechs: { count: 5, move: "5/8/5", note: "modified Wolverine chassis" },
  tanks: { count: 8, tons: 75, move: "4/6" },
  hoverTanks: { count: 4, tons: 50, move: "8/12" },
  sniper: { count: 4, move: "3/5", note: "may change to 2 Sniper and 2 Arrow IV" },
  longTom: { dedicated: 1, extra: [1, 2] },
  aerospaceFighters: { from: 0, to: 6, note: "Ground Assault Version, modified 85 tons" },
  aerospaceAirGuard: 40,
  overlordDropShips: 6,
} as const;

/** Lances and their counts (p. 37): how many of each design the force needs. */
export const TASK_FORCE_REQUIREMENTS: Readonly<Record<string, number>> = { Kookaburra: 3, Joey: 3, Bandicoot: 4, "Striped Bandicoot": 2, "Dwarf Wombat": 2, Kangaroo: 8, Wallaby: 8, Wombat: 10, Boomer: 4 };

export interface TaskForceVehicle { name: string; count: number; tons?: number; price?: number; slip?: string }
/** The vehicle counts and prices of p. 37, in C-bills. Where the package pages print another figure the list's is kept and the slip says so. */
export const TASK_FORCE_VEHICLES: readonly TaskForceVehicle[] = [
  { name: "Sniper (100 t)", count: 8, tons: 100, price: 13_752_000, slip: "The list prints 8 with a 4 beside it (the basic force fields four); the 8 is kept." },
  { name: "Long Tom (100 t)", count: 4, tons: 100, price: 14_211_000, slip: "The Long Tom package page prints 14,212,000; the list's figure is kept." },
  { name: "Arrow IV (100 t)", count: 4, tons: 100, price: 14_825_000 },
  { name: "Cargo (100 t)", count: 3, tons: 100, price: 13_005_000 },
  { name: "AA/M (100 t)", count: 3, tons: 100, price: 14_302_000 },
  { name: "Improved AA/M (100 t)", count: 3, tons: 100, price: 14_755_000, slip: "The package page prints 14,775,000; the list's figure is kept." },
  { name: "ENG (50 t)", count: 12, tons: 50, price: 2_599_668 },
  { name: "Field Tank (75 t)", count: 6, tons: 75, price: 12_178_650 },
  { name: "Support Tank (75 t)", count: 2, tons: 75, price: 12_322_625 },
  { name: "Assault Tank (75 t)", count: 4, tons: 75, price: 12_055_750 },
  { name: "AM Hover (50 t)", count: 9, tons: 50, price: 2_050_668 },
  { name: "AA Hover (50 t)", count: 8, tons: 50, price: 2_174_688, slip: "The package page prints 2,174,668; the list's figure is kept." },
  { name: "M.A.S.H. Hover (50 t)", count: 9, tons: 50, price: 6_529_668 },
  { name: "Cargo Hover (50 t)", count: 21, tons: 50, price: 1_829_668 },
  { name: "Scout Tank (75 t)", count: 4, tons: 75, price: 5_000_000 },
  { name: "Scout Tank (35 t)", count: 4, tons: 35, price: 1_428_334 },
  { name: "Scout Craft (5 t)", count: 4, tons: 5 },
  { name: "Inf Carrier (50 t)", count: 6, tons: 50, price: 1_918_668 },
  { name: "Pursuit (30 t)", count: 8, tons: 30 },
  { name: "Fighter Bomber (65 t)", count: 18, tons: 65 },
  { name: "Fighter Heavy (85 t)", count: 18, tons: 85 },
  { name: "Fighter Assault (85 t)", count: 6, tons: 85 },
  { name: "Transport (Mk VII Landing Craft, 100 t, Steiner conversion, speed 5/8, cargo 55 t)", count: 2, tons: 100 },
  { name: "ST-46", count: 1 },
  { name: "S-7A", count: 1 },
];
