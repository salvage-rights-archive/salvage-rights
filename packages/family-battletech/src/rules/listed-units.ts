// Infantry and battle armor under an edition whose book offers fixed entries instead of construction (BattleTech Master Rules, Revised Edition, printed pp. 61-73, 150, 155): which entry a record
// names, what an entry deals, costs and is worth, and the check of the choice. The records keep their one shape; they carry the choice in `listed` and every reader here, the screens, the sheets,
// the cost and the Battle Value read the entry, never the construction fields (which are filled only when the unit is copied to an edition that builds: rules/copy-edition.ts).
import { BV1_UNITS, SKILL_MULTIPLIER, TAG_ARROW } from "../data/bv1";
import type { EditionCost } from "../data/cost-master-rules";
import { listedUnits, rulesetOf } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";
import type { DamageColumn, EditionUnits, PlatoonEntry, PlatoonPriceRow, PlatoonWeapon, SuitEntry, SuitOption } from "../data/master-rules-units";
import type { Catalog } from "./catalog";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { skillMultiplier1 } from "./bv1";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord, InfantryTechBase } from "./infantry/platoon";
import { roundHalfUp } from "./walk";

/** The entries of the record's edition, or undefined where it builds these families. */
const unitsOf = (record: { editionId: string }): EditionUnits | undefined => listedUnits(rulesetOf(record.editionId));

/** The platoon type a record names, under an edition that lists them. */
export function platoonEntryOf(record: InfantryRecord): PlatoonEntry | undefined {
  const units = unitsOf(record);
  return record.listed === undefined ? undefined : units?.platoons.entries.find((e) => e.id === record.listed?.entry);
}

/** The suit a record names and the weapon option it chose (undefined when it has chosen none). */
export function suitEntryOf(record: BaRecord): { suit: SuitEntry; option: SuitOption | undefined } | undefined {
  const units = unitsOf(record);
  const suit = record.listed === undefined ? undefined : units?.suits.entries.find((e) => e.id === record.listed?.entry);
  if (!suit) return undefined;
  return { suit, option: record.listed?.option === undefined ? undefined : suit.options.find((o) => o.id === record.listed?.option) };
}

/** The troopers a platoon starts with: the entry's count for the record's tech base (p. 61). */
export const startingTroopers = (entry: PlatoonEntry, techBase: InfantryTechBase): number => entry.troopers[techBase];

/** The damage table's column a platoon weapon is read from (p. 62): the SRM platoon uses the laser column. */
export const damageColumnOf = (weapon: PlatoonWeapon): DamageColumn => (weapon === "rifle" ? "rifle" : weapon === "laser" || weapon === "srm" ? "laser-srm" : "mg-flamer");

/** The damage `troopers` troopers armed with `weapon` deal (p. 62): the first band of the weapon's column that holds that many; none left, none dealt. A platoon and the Gray Death Light Scout read the same table. */
export function weaponDamage(units: EditionUnits, weapon: PlatoonWeapon, troopers: number): number {
  if (troopers <= 0) return 0;
  const bands = units.platoons.damage[damageColumnOf(weapon)];
  const at = bands.findIndex((most) => troopers <= most);
  return at === -1 ? bands.length : at + 1;
}

/** The damage a platoon with `troopers` left deals (p. 62). */
export const platoonDamage = (units: EditionUnits, entry: PlatoonEntry, troopers: number): number => weaponDamage(units, entry.weapon, troopers);

/** The Gunnery the Battle Value Skill Multipliers table prints (p. 158): a whole number from 0 to 7. */
export const GUNNERY = { min: 0, max: SKILL_MULTIPLIER.rows.length - 1, page: SKILL_MULTIPLIER.page };

/** A new platoon of a book type. Every construction field keeps its default: nothing under the edition reads them. */
export function newListedInfantry(editionId: string, entry: PlatoonEntry, techBase: InfantryTechBase, antiMech: boolean): InfantryRecord {
  return { ...newInfantryRecord({ editionId, techBase, motive: entry.motive }), antiMech, listed: { entry: entry.id } };
}

/** A new suit unit of a book suit, with the troopers of the suit's full Point or squad. A suit with one weapon set has it chosen; any other waits for the player's choice. */
export function newListedBattleArmor(editionId: string, suit: SuitEntry, option: SuitOption | undefined): BaRecord {
  const chosen = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  return { ...newBaRecord({ weightClass: "light", techBase: suit.techBase, troopers: suit.troopers, chassis: suit.name }, editionId), listed: { entry: suit.id, ...(chosen === undefined ? {} : { option: chosen.id }) } };
}

// ---- cost, Battle Value 1 and the check ----

export interface ListedCost {
  /** Undefined when the record names no entry the edition lists, or the edition prints no price. */
  total: number | undefined;
  lines: { what: string; amount: number }[];
  cite: { book: string; page: number };
}
export interface ListedBv {
  /** Undefined when the record names no entry, or the book prints no Battle Value for it (`unvalued` says why). */
  bv: number | undefined;
  /** The printed figure for a standard Point, squad or platoon, before scaling and skill. */
  base: number | undefined;
  /** The troopers the unit has and the standard size the printed figure is for (a platoon's is its own: it is not scaled). */
  troopers: number;
  standard: number;
  skill: number;
  cites: { book: string; page: number }[];
  unvalued?: string;
  /** Our own words on how the figure is read where the book leaves a point open or adds to it elsewhere: a Clan platoon's unscaled figure (p. 156), the 200 of the Arrow IV and TAG rule (pp. 157-158). Empty when there is none. */
  notes: string[];
}
/** A finding in the shape both families' own findings share; its cite is a book and a page as the checks print it. */
export interface ListedFinding {
  level: "error" | "warning" | "note";
  check: string;
  message: string;
  cite?: string;
  where?: { field: string };
}

const priceRowOf = (weapon: PlatoonWeapon): PlatoonPriceRow => (weapon === "machine-gun" || weapon === "flamer" ? "mg-flamer" : weapon);
const atPage = (book: string, page: number): string => `${book}, p. ${String(page)}`;
const money = (n: number): string => n.toLocaleString("en-US");

/** What a platoon costs: the table's price for its motive and weapon row, five times that when it is trained against 'Mechs (p. 150). A Clan platoon pays the same price (our reading of p. 150, which names no tech base). */
export function listedInfantryCost(record: InfantryRecord, units: EditionUnits, cost: EditionCost): ListedCost {
  const prices = cost.units;
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const cite = { book, page: prices?.page ?? 150 };
  const entry = record.listed === undefined ? undefined : units.platoons.entries.find((e) => e.id === record.listed?.entry);
  const price = entry === undefined ? undefined : prices?.platoons[`${entry.motive}:${priceRowOf(entry.weapon)}`];
  if (entry === undefined || price === undefined || prices === undefined) return { total: undefined, lines: [], cite };
  const lines = [{ what: `${money(price)} C-bills for the type`, amount: price }];
  if (record.antiMech) lines.push({ what: `Anti-'Mech training, ${String(prices.antiMechTimes)} times the price`, amount: price * (prices.antiMechTimes - 1) });
  return { total: lines.reduce((sum, line) => sum + line.amount, 0), lines, cite };
}

/** What a suit unit costs: the table's price for a standard Point or squad, scaled to the troopers present (our reading of p. 150, which prices the whole unit; the Battle Value scales by trooper, p. 156). */
export function listedSuitCost(record: BaRecord, units: EditionUnits, cost: EditionCost): ListedCost {
  const prices = cost.units;
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const cite = { book, page: prices?.page ?? 150 };
  const suit = record.listed === undefined ? undefined : units.suits.entries.find((e) => e.id === record.listed?.entry);
  const price = suit === undefined ? undefined : prices?.suits[suit.id];
  if (suit === undefined || price === undefined) return { total: undefined, lines: [], cite };
  const total = roundHalfUp((price / suit.troopers) * record.troopers);
  return { total, lines: [{ what: record.troopers === suit.troopers ? `${money(price)} C-bills for the unit` : `${money(price)} C-bills for ${String(suit.troopers)} troopers, scaled to ${String(record.troopers)}`, amount: total }], cite };
}

const skillOf = (gunnery: number): number => skillMultiplier1({ gunnery, piloting: BV1_UNITS.skillColumn });
const bvCites = (book: string): { book: string; page: number }[] => [{ book, page: BV1_UNITS.page }, { book, page: 158 }];

/** A platoon's Battle Value 1: the printed figure for its type and training, times the skill multiplier at the record's Gunnery (the Piloting column is 5 for infantry, p. 158), rounded once. */
export function listedInfantryBv1(record: InfantryRecord, units: EditionUnits): ListedBv {
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const entry = record.listed === undefined ? undefined : units.platoons.entries.find((e) => e.id === record.listed?.entry);
  const row = entry === undefined ? undefined : BV1_UNITS.platoons[entry.id];
  const base = row === undefined ? undefined : record.antiMech ? row.antiMech : row.bv;
  const troopers = entry === undefined ? 0 : entry.troopers[record.techBase];
  const skill = skillOf(record.skills.gunnery);
  // Our reading of p. 156: the book scales only a battle armor Point or squad to the troopers present (its example is a Clan Point), so the 25-man Clan platoon of p. 61 is valued at the printed figure, unscaled.
  const notes = record.techBase === "clan" && base !== undefined ? ["A Clan platoon of 25 is valued at the printed figure, unscaled (our reading of p. 156, which scales only a battle armor Point or squad)."] : [];
  return { bv: base === undefined ? undefined : roundHalfUp(base * skill), base, troopers, standard: troopers, skill, cites: bvCites(book), notes };
}

/** A suit unit's Battle Value 1: the printed figure for its suit and weapon set, scaled in proportion to the troopers present (p. 156), times the skill multiplier, rounded once (p. 152). */
export function listedSuitBv1(record: BaRecord, units: EditionUnits): ListedBv {
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const suit = record.listed === undefined ? undefined : units.suits.entries.find((e) => e.id === record.listed?.entry);
  const skill = skillOf(record.skills.gunnery);
  const empty = { bv: undefined, base: undefined, troopers: record.troopers, standard: suit?.troopers ?? 0, skill, cites: bvCites(book), notes: [] as string[] };
  if (suit === undefined) return empty;
  const option = suit.options.find((o) => o.id === record.listed?.option) ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (option === undefined) return { ...empty, unvalued: `choose a weapon set for the ${suit.name}` };
  const key = suit.options.length === 1 ? suit.id : `${suit.id}:${option.bv ?? option.id}`;
  const row = Object.hasOwn(BV1_UNITS.suits, key) ? BV1_UNITS.suits[key] : undefined;
  if (row?.bv === undefined) return { ...empty, unvalued: `the book prints no Battle Value for the ${suit.name}` };
  // Note A of pp. 157 and 158 adds 200 to the final Battle Value of any battlefield unit with a TAG whose fighting group has an Arrow IV with homing missiles. It depends on the rest of the force, which a record does not
  // hold, so it is a note, as for a ProtoMech, and not part of the figure. The pages do not leave battle armor out: our reading is that a suit with a TAG counts.
  const notes = option.tag === true ? [`Carries a TAG: ${String(TAG_ARROW.points)} is added to its final Battle Value when it or its fighting group has an Arrow IV with homing missiles (our reading of pp. ${String(TAG_ARROW.page)} and ${String(TAG_ARROW.lightTagPage)}, which do not leave battle armor out). The figure above does not include it.`] : [];
  return { ...empty, bv: roundHalfUp(((row.bv / suit.troopers) * record.troopers) * skill), base: row.bv, notes };
}

/** The check of a listed unit's choices: an entry the edition lists, and for a suit its tech base, its troopers and its weapon set. Advice, never a refusal. Nothing of the construction checks runs. */
export function checkListed(record: InfantryRecord | BaRecord, ruleset: Ruleset): ListedFinding[] {
  const units = listedUnits(ruleset);
  const book = ruleset.rules?.book ?? "";
  const out: ListedFinding[] = [];
  if (!units) return out;
  const add = (level: ListedFinding["level"], check: string, message: string, page: number, field?: string) => out.push({ level, check, message, cite: atPage(book, page), ...(field === undefined ? {} : { where: { field } }) });
  // The skill multiplier table prints Gunnery 0 to 7 (p. 158); anything else would be clamped without a word.
  const gunneryAt = record.skills.gunnery;
  if (!Number.isInteger(gunneryAt) || gunneryAt < GUNNERY.min || gunneryAt > GUNNERY.max) add("error", "listed-gunnery", `Gunnery is a whole number from ${String(GUNNERY.min)} to ${String(GUNNERY.max)}; this unit has ${String(gunneryAt)}.`, GUNNERY.page, "skills");
  if ("kind" in record) {
    // A platoon.
    const entry = record.listed === undefined ? undefined : units.platoons.entries.find((e) => e.id === record.listed?.entry);
    if (record.listed === undefined) add("error", "listed-entry", "Choose a platoon type: the book offers fifteen, each a motive and one weapon.", units.platoons.unitsPage, "listed");
    else if (entry === undefined) add("error", "listed-entry", "The book lists no platoon type by that name; choose one of its fifteen.", units.platoons.unitsPage, "listed");
    return out;
  }
  const suit = record.listed === undefined ? undefined : units.suits.entries.find((e) => e.id === record.listed?.entry);
  if (record.listed === undefined) {
    add("error", "listed-entry", "Choose a battle armor suit: the book lists the named suits and builds no others.", units.suits.tablesPage, "listed");
    return out;
  }
  if (suit === undefined) {
    add("error", "listed-entry", "The book lists no suit by that name; choose one of its suits.", units.suits.tablesPage, "listed");
    return out;
  }
  const page = suit.pages[0] ?? units.suits.tablesPage;
  if (record.techBase !== suit.techBase) add("error", "listed-tech-base", `The ${suit.name} is a ${suit.techBase === "clan" ? "Clan" : "Inner Sphere"} suit; set the tech base to match.`, page, "techBase");
  if (record.troopers < 1 || record.troopers > suit.troopers) add("error", "listed-troopers", `A ${suit.name} ${suit.techBase === "clan" ? "Point" : "squad"} has ${String(suit.troopers)} troopers; this unit has ${String(record.troopers)}. Use 1 to ${String(suit.troopers)}.`, page, "troopers");
  const chosen = record.listed.option;
  if (chosen !== undefined && !suit.options.some((o) => o.id === chosen)) add("error", "listed-option", `That weapon set is not one of the ${suit.name}'s; choose one it has.`, page, "option");
  else if (chosen === undefined && suit.options.length > 1) add("error", "listed-option", `Choose a weapon set for the ${suit.name}: the book gives it ${String(suit.options.length)}.`, page, "option");
  const option = suit.options.find((o) => o.id === chosen) ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (option !== undefined) {
    const key = suit.options.length === 1 ? suit.id : `${suit.id}:${option.bv ?? option.id}`;
    if (!Object.hasOwn(BV1_UNITS.suits, key)) add("note", "listed-bv", `The book prints no Battle Value for the ${suit.name}, so none is shown.`, BV1_UNITS.page);
  }
  return out;
}

// ---- words for the screens and the sheets ----

/** The pages the figures of a listed unit are printed on, read from the edition's data and tables so that no screen types one: the price (p. 150), the Battle Value (p. 155) and its scaling (p. 156), where the suits start and end, the tables, and the anti-'Mech rules. */
export function listedPages(ruleset: Ruleset): { cost: number; bv: number; bvScale: number; suitsFrom: number; suitsTo: number; antiMech: readonly number[] } | undefined {
  const units = listedUnits(ruleset);
  if (!units) return undefined;
  return { cost: ruleset.rules?.cost.units?.page ?? 0, bv: BV1_UNITS.page, bvScale: BV1_UNITS.scalePage, suitsFrom: units.suits.tablesPage, suitsTo: units.suits.lastPage, antiMech: units.antiMech.pages };
}

const WEAPON_WORDS: Record<PlatoonWeapon, string> = { rifle: "rifles", "machine-gun": "machine guns", flamer: "flamers", laser: "portable lasers", srm: "SRMs" };
const MOTIVE_WORDS: Record<string, string> = { foot: "Foot", motorized: "Motorized", jump: "Jump" };

/** A platoon type's name: "Jump platoon, machine guns". */
export const platoonName = (entry: PlatoonEntry): string => `${MOTIVE_WORDS[entry.motive] ?? entry.motive} platoon, ${WEAPON_WORDS[entry.weapon]}`;

/** A platoon's movement as the Infantry Units Table prints it (p. 61): "3 Jump / 1 Ground". */
export const platoonMoveText = (entry: PlatoonEntry): string => (entry.mp.jump === undefined ? `${String(entry.mp.ground)} Ground` : `${String(entry.mp.jump)} Jump / ${String(entry.mp.ground)} Ground`);

/** A suit's movement: the standard row of the Infantry Units Table where its entry gives none (p. 61), what the entry prints, or that the book prints no figure. */
export function suitMoveText(suit: SuitEntry): string {
  const move = suit.move;
  if (move === undefined) return "3 Jump / 1 Ground";
  // A suit that jumps and prints no ground figure still has the standard 1 Ground of p. 61.
  const ground = move.ground ?? (move.jump !== undefined ? 1 : undefined);
  const parts: string[] = [];
  if (move.jump !== undefined) parts.push(`${String(move.jump)} Jump`);
  if (ground !== undefined) parts.push(`${String(ground)} Ground`);
  if (move.submerged !== undefined) parts.push(`${String(move.submerged)} submerged`);
  if (move.mode === "vtol") parts.push("VTOL (the book prints no MP for it)");
  return parts.join(move.jump !== undefined ? " / " : ", ");
}

export interface SuitWeaponLine {
  count: number;
  name: string;
  damage: string;
  /** Short, medium and long range in hexes as the book's bands, "1-3 / 4-6 / 7-9" (a one-hex band is a single number), and the minimum range when there is one; empty where the entry prints none. */
  range: string;
  /** The page of the suit's entry that prints a weapon the catalog has no row for, or p. 62 for a weapon read from the infantry damage table. */
  page: number | undefined;
  /** The salvo or shot boxes the sheet draws for the weapon: none for one that does not run out. */
  boxes: number;
}

const band = (from: number, to: number): string => (from === to ? String(from) : `${String(from)}-${String(to)}`);
/** A catalog row's [minimum, short, medium, long] as the book's bands: the short band runs from 1 to the short range, each next one from just past the one before. */
const bandsOf = (range: readonly number[]): string => {
  const [min = 0, short = 0, medium = 0, long = 0] = range;
  return `${band(1, short)} / ${band(short + 1, medium)} / ${band(medium + 1, long)}${min > 0 ? ` (minimum ${String(min)})` : ""}`;
};

/** The weapon lines of a suit's weapon set: a catalog row under the edition prints its own figures, a weapon of the entry its own. Nothing until a set is chosen. */
export function suitWeaponLines(suit: SuitEntry, option: SuitOption | undefined, catalog: Catalog, editionId: string, troopers: number = suit.troopers): SuitWeaponLine[] {
  const set = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (set === undefined) return [];
  const units = listedUnits(rulesetOf(editionId));
  return set.weapons.flatMap((weapon): SuitWeaponLine[] => {
    const count = weapon.count ?? 1;
    // The boxes a weapon that runs out gets: its shots for each of the weapons, and for each trooper where every trooper has them.
    const boxes = (weapon.shots ?? 0) * count * (weapon.perTrooper === true ? troopers : 1);
    if ("row" in weapon) {
      const row = catalog.rowFor(weapon.row, editionId);
      if (!row) return [];
      return [{ count, name: row.name, damage: row.damage ?? "", range: row.range ? bandsOf(row.range) : "", page: undefined, boxes }];
    }
    // The scout's weapon deals what an unarmored infantry unit of its weapon deals with the troopers left (p. 62).
    if ("infantry" in weapon) return [{ count, name: weapon.name, damage: units === undefined ? "" : String(weaponDamage(units, weapon.infantry, troopers)), range: "", page: weapon.page, boxes }];
    return [{ count, name: weapon.name, damage: weapon.damage, range: weapon.range ? `${weapon.range.join(" / ")}${weapon.minimum === undefined ? "" : ` (minimum ${String(weapon.minimum)})`}` : "", page: weapon.page, boxes }];
  });
}
