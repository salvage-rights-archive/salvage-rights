// Infantry and battle armor under an edition whose book offers fixed entries instead of construction (BattleTech Master Rules, Revised Edition, printed pp. 61-73, 150, 155): which entry a record
// names, what an entry deals, costs and is worth, and the check of the choice. The records keep their one shape; they carry the choice in `listed` and every reader here, the screens, the sheets,
// the cost and the Battle Value read the entry, never the construction fields (which are filled only when the unit is copied to an edition that builds: rules/copy-edition.ts).
import { BV1_UNITS } from "../data/bv1";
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

/** The damage a platoon with `troopers` left deals (p. 62): the first band that holds that many troopers; none left, none dealt. */
export function platoonDamage(units: EditionUnits, entry: PlatoonEntry, troopers: number): number {
  if (troopers <= 0) return 0;
  const bands = units.platoons.damage[damageColumnOf(entry.weapon)];
  const at = bands.findIndex((most) => troopers <= most);
  return at === -1 ? bands.length : at + 1;
}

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
  return { bv: base === undefined ? undefined : roundHalfUp(base * skill), base, troopers, standard: troopers, skill, cites: bvCites(book) };
}

/** A suit unit's Battle Value 1: the printed figure for its suit and weapon set, scaled in proportion to the troopers present (p. 156), times the skill multiplier, rounded once (p. 152). */
export function listedSuitBv1(record: BaRecord, units: EditionUnits): ListedBv {
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const suit = record.listed === undefined ? undefined : units.suits.entries.find((e) => e.id === record.listed?.entry);
  const skill = skillOf(record.skills.gunnery);
  const empty = { bv: undefined, base: undefined, troopers: record.troopers, standard: suit?.troopers ?? 0, skill, cites: bvCites(book) };
  if (suit === undefined) return empty;
  const option = suit.options.find((o) => o.id === record.listed?.option) ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (option === undefined) return { ...empty, unvalued: `choose a weapon set for the ${suit.name}` };
  const key = suit.options.length === 1 ? suit.id : `${suit.id}:${option.bv ?? option.id}`;
  const row = Object.hasOwn(BV1_UNITS.suits, key) ? BV1_UNITS.suits[key] : undefined;
  if (row?.bv === undefined) return { ...empty, unvalued: `the book prints no Battle Value for the ${suit.name}` };
  return { ...empty, bv: roundHalfUp(((row.bv / suit.troopers) * record.troopers) * skill), base: row.bv };
}

/** The check of a listed unit's choices: an entry the edition lists, and for a suit its tech base, its troopers and its weapon set. Advice, never a refusal. Nothing of the construction checks runs. */
export function checkListed(record: InfantryRecord | BaRecord, ruleset: Ruleset): ListedFinding[] {
  const units = listedUnits(ruleset);
  const book = ruleset.rules?.book ?? "";
  const out: ListedFinding[] = [];
  if (!units) return out;
  const add = (level: ListedFinding["level"], check: string, message: string, page: number, field?: string) => out.push({ level, check, message, cite: atPage(book, page), ...(field === undefined ? {} : { where: { field } }) });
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
  if (move === "unprinted") return "not printed (the book says only that it is faster)";
  const parts: string[] = [];
  if (move.jump !== undefined) parts.push(`${String(move.jump)} Jump`);
  if (move.ground !== undefined) parts.push(`${String(move.ground)} Ground`);
  if (move.submerged !== undefined) parts.push(`${String(move.submerged)} submerged`);
  if (move.mode === "vtol") parts.push("VTOL (the book prints no MP for it)");
  return parts.join(move.jump !== undefined && move.ground !== undefined ? " / " : ", ");
}

export interface SuitWeaponLine {
  count: number;
  name: string;
  damage: string;
  /** Short, medium and long range in hexes, as "1 / 2 / 3"; empty where the entry prints none. */
  range: string;
  /** The page of the suit's entry that prints a weapon the catalog has no row for. */
  page: number | undefined;
}

/** The weapon lines of a suit's weapon set: a catalog row under the edition prints its own figures, a weapon of the entry its own. Nothing until a set is chosen. */
export function suitWeaponLines(suit: SuitEntry, option: SuitOption | undefined, catalog: Catalog, editionId: string): SuitWeaponLine[] {
  const set = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (set === undefined) return [];
  return set.weapons.flatMap((weapon): SuitWeaponLine[] => {
    if ("row" in weapon) {
      const row = catalog.rowFor(weapon.row, editionId);
      if (!row) return [];
      return [{ count: weapon.count ?? 1, name: row.name, damage: row.damage ?? "", range: row.range ? `${String(row.range[1])} / ${String(row.range[2])} / ${String(row.range[3])}` : "", page: undefined }];
    }
    return [{ count: weapon.count ?? 1, name: weapon.name, damage: weapon.damage, range: weapon.range ? weapon.range.join(" / ") : "", page: weapon.page }];
  });
}
