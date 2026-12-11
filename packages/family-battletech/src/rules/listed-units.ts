// Infantry and battle armor under an edition whose book offers fixed entries instead of construction (BattleTech Master Rules, Revised Edition, printed pp. 61-73, 150, 155): which entry a record
// names, what an entry deals, costs and is worth, and the check of the choice. The records keep their one shape; they carry the choice in `listed` and every reader here, the screens, the sheets,
// the cost and the Battle Value read the entry, never the construction fields (which are filled only when the unit is copied to an edition that builds: rules/copy-edition.ts).
import { BV1_LEVEL_THREE, BV1_UNITS, bv1Book, bv1LevelThreeBook, SKILL_MULTIPLIER, TAG_ARROW } from "../data/bv1";
import { bv1Entry } from "../data/bv1";
import type { EditionCost } from "../data/cost-master-rules";
import { listedLevel, listedUnits, reachesListed, rulesetOf } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";
import type { RulesLevel } from "../data/chassis";
import type { DamageColumn, EditionUnits, PlatoonEntry, PlatoonMotive, PlatoonPriceRow, PlatoonWeapon, SuitEntry, SuitOption, UnitOption } from "../data/master-rules-units";
import { FIELD_GUN_ID } from "../data/infantry-tables";
import type { Catalog } from "./catalog";
import { ammoPriceOf, costRulesOf, priceOf } from "./cost";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { skillMultiplier1 } from "./bv1";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord, InfantryTechBase } from "./infantry/platoon";
import { roundHalfUp } from "./walk";

/** The entries of the record's edition, or undefined where it builds these families. */
const unitsOf = (record: { editionId: string }): EditionUnits | undefined => listedUnits(rulesetOf(record.editionId));

/** The technology bases a book's suit is given to: the entry's own list, or its one base (The BattleTech Compendium gives its point to both, p. 46). */
export const suitBases = (suit: SuitEntry): readonly ("inner-sphere" | "clan")[] => suit.techBases ?? [suit.techBase];

/** Every platoon type the edition lists: the Master Rules book's fifteen, then Maximum Tech's Level Three types (the LRM platoons and the combat engineers). */
export const platoonEntriesOf = (units: EditionUnits): readonly PlatoonEntry[] => [...units.platoons.entries, ...(units.levelThree?.platoons ?? [])];

/** The platoon types a unit at `level` may be offered: the book's own always, a Level Three type once the level reaches the list that holds it (Maximum Tech's, part `platoon:*`). */
export const platoonEntriesOffered = (units: EditionUnits, ruleset: Ruleset, level: RulesLevel | undefined): PlatoonEntry[] =>
  platoonEntriesOf(units).filter((e) => reachesListed("part", `platoon:${e.id}`, ruleset, level));

/** The special equipment of Level Three a unit at `level` may be offered for the kind of unit (a platoon's motive, or a suit), and for a platoon of `weapon` where it is given (TAG is a laser platoon's, p. 40). */
export function optionsOffered(units: EditionUnits, ruleset: Ruleset, level: RulesLevel | undefined, kind: PlatoonMotive | "suit", weapon?: PlatoonWeapon | "lrm"): UnitOption[] {
  return (units.levelThree?.options ?? []).filter((o) => o.for.includes(kind) && reachesListed("part", `unit-option:${o.id}`, ruleset, level) && (weapon === undefined || o.weapons === undefined || (weapon !== "lrm" && o.weapons.includes(weapon))));
}

/** The platoon type a record names, under an edition that lists them. */
export function platoonEntryOf(record: InfantryRecord): PlatoonEntry | undefined {
  const units = unitsOf(record);
  return record.listed === undefined || units === undefined ? undefined : platoonEntriesOf(units).find((e) => e.id === record.listed?.entry);
}

/** The suit a record names and the weapon option it chose (undefined when it has chosen none). */
export function suitEntryOf(record: BaRecord): { suit: SuitEntry; option: SuitOption | undefined } | undefined {
  const units = unitsOf(record);
  const suit = record.listed === undefined ? undefined : units?.suits?.entries.find((e) => e.id === record.listed?.entry);
  if (!suit) return undefined;
  return { suit, option: record.listed?.option === undefined ? undefined : suit.options.find((o) => o.id === record.listed?.option) };
}

/** The troopers a platoon starts with: the entry's count for the record's tech base (p. 61). */
export const startingTroopers = (entry: PlatoonEntry, techBase: InfantryTechBase): number => entry.troopers[techBase];

/** The damage table's column a platoon weapon is read from (p. 62): the SRM platoon uses the laser column. */
export const damageColumnOf = (weapon: PlatoonWeapon | "lrm"): DamageColumn => (weapon === "rifle" || weapon === "lrm" ? "rifle" : weapon === "laser" || weapon === "srm" ? "laser-srm" : "mg-flamer");

/** The damage `troopers` troopers armed with `weapon` deal (p. 62): the first band of the weapon's column that holds that many; none left, none dealt. A platoon and the Gray Death Light Scout read the same table. */
export function weaponDamage(units: EditionUnits, weapon: PlatoonWeapon | "lrm", troopers: number): number {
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
  const record = newInfantryRecord({ editionId, techBase, motive: entry.motive });
  // The squads are the entry's own (p. 93), not TechManual's generic formation.
  const squads = entry.squads[techBase];
  return { ...record, squads, perSquad: Math.ceil(entry.troopers[techBase] / squads), antiMech, listed: { entry: entry.id } };
}

/** A new suit unit of a book suit, with the troopers of the suit's full Point or squad. A suit with one weapon set has it chosen; any other waits for the player's choice. `techBase` is the player's where the book gives the suit to both bases (The BattleTech Compendium's point, p. 46). */
export function newListedBattleArmor(editionId: string, suit: SuitEntry, option: SuitOption | undefined, techBase: "inner-sphere" | "clan" = suit.techBase): BaRecord {
  const chosen = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  return { ...newBaRecord({ weightClass: "light", techBase, troopers: suit.troopers, chassis: suit.name }, editionId), listed: { entry: suit.id, ...(chosen === undefined ? {} : { option: chosen.id }) } };
}

// ---- cost, Battle Value 1 and the check ----

export interface ListedCost {
  /** Undefined when the record names no entry the edition lists, or the edition prints no price. */
  total: number | undefined;
  lines: { what: string; amount: number }[];
  /** Where the base price is printed. */
  cite: { book: string; page: number };
  /** Where the equipment priced beside it is printed, when the unit carries any. */
  optionCite?: { book: string; page: number };
  /** What the book prices but this cannot work out (a field gun the catalog has no price for). */
  unpriced: string[];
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
  /** What Level Three's special equipment added to the platoon's printed figure, line by line (Maximum Tech p. 93): the figure above includes it. */
  additions?: { label: string; points: number }[];
  /** A platoon's share for each of its squads: its figure over its squads, up (Maximum Tech p. 93); only at Level Three, where the page prints it. */
  perSquad?: { squads: number; bv: number };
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

const priceRowOf = (weapon: PlatoonWeapon | "lrm"): PlatoonPriceRow => (weapon === "machine-gun" || weapon === "flamer" ? "mg-flamer" : weapon === "lrm" ? "srm" : weapon);
const atPage = (book: string, page: number): string => `${book}, p. ${String(page)}`;
const money = (n: number): string => n.toLocaleString("en-US");

/** The special equipment a record carries that the edition's second book lists (Maximum Tech, Level Three), in the order the book lists it; an id it does not list is the check's to name. */
const carriedOf = (record: { listed?: { options?: readonly string[] } }, units: EditionUnits, kind: PlatoonMotive | "suit"): UnitOption[] =>
  (units.levelThree?.options ?? []).filter((o) => record.listed?.options?.includes(o.id) === true && o.for.includes(kind));

/** The Narc launchers a platoon carries: the count chosen, one when it has the equipment and no count (p. 40: a launcher to a squad). */
const narcCount = (record: InfantryRecord): number => Math.max(0, Math.floor(record.listed?.narc ?? 1));

/** What a platoon costs: the table's price for its motive and weapon row (p. 150), or the Level Three type's (Maximum Tech pp. 88-89, 41), five times that when it is trained against 'Mechs (p. 150), then the special equipment of
 * Maximum Tech, worked in this order (our reading of pp. 38-42, which name only two places in it: paratroops double "the base cost, before adding any other equipment", ECM and camo suits double the cost "after any other cost
 * modifiers have been added"): the factors of paratroops and submersible units on the base, the additions (heavy armor, Narc launchers, TAG, field guns), then the suits' factors. A Clan platoon pays the same price (our reading of p. 150, which names no tech base). */
export function listedInfantryCost(record: InfantryRecord, units: EditionUnits, cost: EditionCost, catalog?: Catalog): ListedCost {
  const prices = cost.units;
  const level3 = cost.levelThree;
  // The book that prints the price: the edition's own, or the one whose cost tables it borrows (the Third Edition's are the 1998 Master Rules'),
  // as the 'Mech and vehicle costs read theirs.
  const book = costRulesOf(record.editionId)?.book ?? rulesetOf(record.editionId).rules?.book ?? "";
  const entry = record.listed === undefined ? undefined : platoonEntriesOf(units).find((e) => e.id === record.listed?.entry);
  const isLevelThree = entry !== undefined && !units.platoons.entries.includes(entry);
  const price = entry === undefined ? undefined : isLevelThree ? level3?.units?.platoons[entry.id] : prices?.platoons[`${entry.motive}:${priceRowOf(entry.weapon)}`];
  const options = carriedOf(record, units, entry?.motive ?? "foot");
  // Maximum Tech's tables: foot and motorized prices are on p. 88, the jump platoon's and the special equipment on p. 89 (the cost table of its pages 88-89). The base price is cited to the book that prints it, the equipment beside it to Maximum Tech's.
  const cite = isLevelThree ? { book: level3?.book ?? book, page: (entry?.motive === "jump" ? level3?.units?.jumpPage : level3?.units?.page) ?? 88 } : { book, page: prices?.page ?? 150 };
  const optionCite = options.length > 0 ? { book: level3?.book ?? book, page: level3?.units?.optionsPage ?? 89 } : undefined;
  if (entry === undefined || price === undefined || prices === undefined) return { total: undefined, lines: [], cite, ...(optionCite === undefined ? {} : { optionCite }), unpriced: [] };
  const lines = [{ what: `${money(price)} C-bills for the type`, amount: price }];
  const unpriced: string[] = [];
  let subtotal = price;
  const step = (what: string, amount: number) => {
    lines.push({ what, amount });
    subtotal += amount;
  };
  if (record.antiMech) step(`Anti-'Mech training, ${String(prices.antiMechTimes)} times the price`, subtotal * (prices.antiMechTimes - 1));
  for (const o of options) if (typeof o.cost === "object" && "times" in o.cost && o.cost.last !== true) step(`${o.name}, ${String(o.cost.times)} times the price`, subtotal * (o.cost.times - 1));
  for (const o of options) {
    if (o.cost === "field-gun") {
      const gun = fieldGunCost(record, catalog);
      if (typeof gun === "string") unpriced.push(gun);
      else if (gun > 0) step(`Field guns: ${String(record.fieldGun.count)} at the weapon's price and a ton of ammunition each`, gun);
    } else if ("plus" in o.cost) step(`${o.name}: ${money(o.cost.plus)} C-bills`, o.cost.plus);
    else if ("perLauncher" in o.cost) {
      const launchers = narcCount(record);
      step(`${o.name}: ${String(launchers)} at ${money(o.cost.perLauncher)} C-bills`, o.cost.perLauncher * launchers);
    }
  }
  for (const o of options) if (typeof o.cost === "object" && "times" in o.cost && o.cost.last === true) step(`${o.name}, ${String(o.cost.times)} times the cost`, subtotal * (o.cost.times - 1));
  return { total: unpriced.length > 0 ? undefined : subtotal, lines, cite, ...(optionCite === undefined ? {} : { optionCite }), unpriced };
}

/** The pages a unit's price is printed on, as the screens say them: the page of the base price, with the book's name unless it is the edition's own, and the page of the equipment priced beside it (`optionCite`), joined to it
 * as "pp. 88, 89" where both are one book's. */
export function costCiteText(cite: { book: string; page: number }, optionCite: { book: string; page: number } | undefined, ownBook: string | undefined): string {
  const where = (c: { book: string }) => (c.book === ownBook ? "" : `${c.book}, `);
  const one = (c: { book: string; page: number }) => `${where(c)}p. ${String(c.page)}`;
  if (optionCite === undefined || (optionCite.book === cite.book && optionCite.page === cite.page)) return one(cite);
  return optionCite.book === cite.book ? `${where(cite)}pp. ${String(cite.page)}, ${String(optionCite.page)}` : `${one(cite)}; ${one(optionCite)}`;
}

/** What the field guns of a platoon cost (Maximum Tech p. 38): the weapon's price, p. 151 of the Master Rules book, and a ton of its ammunition, each; or why it cannot be worked out. */
function fieldGunCost(record: InfantryRecord, catalog: Catalog | undefined): number | string {
  const gun = record.fieldGun;
  if (gun.weapon === null || gun.count <= 0) return 0;
  const row = catalog?.rowFor(gun.weapon, record.editionId);
  if (row === undefined) return "the field gun";
  const weapon = priceOf(row, record.editionId)?.price;
  const ammoRow = catalog?.rowFor(`ammo-${row.id}`, record.editionId);
  const ammo = ammoRow === undefined ? undefined : ammoPriceOf(ammoRow, record.editionId)?.price;
  if (typeof weapon !== "number" || ammo === undefined || !("perTon" in ammo)) return `the ${row.name} field gun`;
  return (weapon + ammo.perTon) * gun.count;
}

/** What a suit unit costs: the table's price for a standard Point or squad, scaled to the troopers present (our reading of p. 150, which prices the whole unit; the Battle Value scales by trooper, p. 156), twice that for a
 * submersible unit (Maximum Tech p. 42: "can be applied to battle armor"). */
export function listedSuitCost(record: BaRecord, units: EditionUnits, cost: EditionCost): ListedCost {
  const prices = cost.units;
  const book = costRulesOf(record.editionId)?.book ?? rulesetOf(record.editionId).rules?.book ?? "";
  const suit = record.listed === undefined ? undefined : units.suits?.entries.find((e) => e.id === record.listed?.entry);
  const options = carriedOf(record, units, "suit");
  const cite = { book, page: prices?.page ?? 150 };
  const optionCite = options.length > 0 ? { book: cost.levelThree?.book ?? book, page: cost.levelThree?.units?.optionsPage ?? 89 } : undefined;
  const price = suit === undefined ? undefined : prices?.suits[suit.id];
  if (suit === undefined || price === undefined) return { total: undefined, lines: [], cite, ...(optionCite === undefined ? {} : { optionCite }), unpriced: [] };
  // A book that prices the unit rather than the trooper (the Rules of Warfare, p. 69 with p. 123, ruling 34) charges the same figure for one soldier or five.
  const perUnit = prices?.suitPricePerUnit === true;
  const scaled = perUnit ? price : roundHalfUp((price / suit.troopers) * record.troopers);
  const lines = [{ what: perUnit ? `${money(price)} C-bills for the unit, however many troopers` : record.troopers === suit.troopers ? `${money(price)} C-bills for the unit` : `${money(price)} C-bills for ${String(suit.troopers)} troopers, scaled to ${String(record.troopers)}`, amount: scaled }];
  let total = scaled;
  for (const o of options) {
    if (typeof o.cost === "object" && "times" in o.cost) {
      lines.push({ what: `${o.name}, ${String(o.cost.times)} times the price`, amount: total * (o.cost.times - 1) });
      total *= o.cost.times;
    }
  }
  return { total, lines, cite, ...(optionCite === undefined ? {} : { optionCite }), unpriced: [] };
}

const skillOf = (gunnery: number): number => skillMultiplier1({ gunnery, piloting: BV1_UNITS.skillColumn });
/** The pages a listed unit's Battle Value is printed on, in the edition's own book: the Infantry Battle Values table and the skill multipliers table (plan 1998, task 10). */
const bvCites = (editionId: string | undefined): { book: string; page: number }[] => {
  const cited = bv1Book(editionId);
  const at = (basePage: number) => ({ book: cited.book, page: cited.page(basePage) ?? basePage });
  return [at(BV1_UNITS.page), at(SKILL_MULTIPLIER.page)];
};

/** A platoon's Battle Value 1: the printed figure for its type and training (Maximum Tech's table for a Level Three type), with the special equipment's additions (p. 93: added to the platoon's figure before the skill), times the
 * skill multiplier at the record's Gunnery (the Piloting column is 5 for infantry, p. 158), rounded once. */
export function listedInfantryBv1(record: InfantryRecord, units: EditionUnits): ListedBv {
  const ruleset = rulesetOf(record.editionId);
  const entry = record.listed === undefined ? undefined : platoonEntriesOf(units).find((e) => e.id === record.listed?.entry);
  const isLevelThree = entry !== undefined && !units.platoons.entries.includes(entry);
  const row = entry === undefined ? undefined : isLevelThree ? BV1_LEVEL_THREE.units.platoons[entry.id] : BV1_UNITS.platoons[entry.id];
  const base = row === undefined ? undefined : record.antiMech ? row.antiMech : row.bv;
  const troopers = entry === undefined ? 0 : entry.troopers[record.techBase];
  const skill = skillOf(record.skills.gunnery);
  // Our reading of p. 156 (the 1998 book's p. 143): the book scales only a battle armor Point or squad to the troopers present (its example is a Clan Point),
  // so the 25-man Clan platoon of p. 61 is valued at the printed figure, unscaled. The page is the edition's own.
  const scalePage = bv1Book(record.editionId).page(BV1_UNITS.scalePage) ?? BV1_UNITS.scalePage;
  const notes = record.techBase === "clan" && base !== undefined ? [`A Clan platoon of 25 is valued at the printed figure, unscaled (our reading of p. ${String(scalePage)}, which scales only a battle armor Point or squad).`] : [];
  const cites = isLevelThree || (record.listed?.options?.length ?? 0) > 0 ? [...bvCites(record.editionId), { book: bv1LevelThreeBook(record.editionId), page: BV1_LEVEL_THREE.units.page }] : bvCites(record.editionId);
  const unvalued = entry !== undefined && base === undefined && record.antiMech && row !== undefined ? `the book prints no anti-'Mech trained figure for the ${platoonName(entry)}` : undefined;
  if (base === undefined) return { bv: undefined, base, troopers, standard: troopers, skill, cites, notes, ...(unvalued === undefined ? {} : { unvalued }) };
  // The special equipment (Maximum Tech p. 93): +1 each for camo suits, ECM suits, Narc launchers (a launcher), paratroops, submersible units and TAG, +14 for heavy armor, and a field gun's weapon at its own figure.
  const additions: { label: string; points: number }[] = [];
  for (const o of carriedOf(record, units, entry?.motive ?? "foot")) {
    if (o.bv === "field-gun") {
      const gun = record.fieldGun.weapon === null ? undefined : bv1Entry(record.fieldGun.weapon, record.editionId);
      // The table prints a dash for field guns in the anti-'Mech trained column (p. 93): nothing is added there (our reading; the book bars nothing, p. 38).
      if (record.antiMech && record.fieldGun.count > 0) notes.push("Field guns add nothing to a platoon trained against 'Mechs: the table prints a dash in that column (our reading of p. 93).");
      else if (gun !== undefined && record.fieldGun.count > 0) additions.push({ label: `Field guns: ${String(record.fieldGun.count)} at ${String(gun.bv)}, no ammunition`, points: gun.bv * record.fieldGun.count });
    } else if ("plus" in o.bv) additions.push({ label: o.name, points: o.bv.plus });
    else additions.push({ label: `${o.name}: ${String(narcCount(record))} at ${String(o.bv.perLauncher)}`, points: o.bv.perLauncher * narcCount(record) });
  }
  const raw = base + additions.reduce((sum, a) => sum + a.points, 0);
  const total = roundHalfUp(raw * skill);
  const levelThree = units.levelThree !== undefined && reachesListed("part", `platoon:${units.levelThree.platoons[0]?.id ?? ""}`, ruleset, record.rulesLevel);
  return {
    bv: total, base, troopers, standard: troopers, skill, cites, notes,
    ...(additions.length > 0 ? { additions } : {}),
    ...(levelThree && entry !== undefined ? { perSquad: { squads: entry.squads[record.techBase], bv: Math.ceil(total / entry.squads[record.techBase] - 1e-9) } } : {}),
  };
}

/** A suit unit's Battle Value 1: the printed figure for its suit and weapon set, scaled in proportion to the troopers present (p. 156), times the skill multiplier, rounded once (p. 152). */
export function listedSuitBv1(record: BaRecord, units: EditionUnits): ListedBv {
  const suit = record.listed === undefined ? undefined : units.suits?.entries.find((e) => e.id === record.listed?.entry);
  const skill = skillOf(record.skills.gunnery);
  const empty = { bv: undefined, base: undefined, troopers: record.troopers, standard: suit?.troopers ?? 0, skill, cites: bvCites(record.editionId), notes: [] as string[] };
  if (suit === undefined) return empty;
  const option = suit.options.find((o) => o.id === record.listed?.option) ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (option === undefined) return { ...empty, unvalued: `choose a weapon set for the ${suit.name}` };
  const key = suit.options.length === 1 ? suit.id : `${suit.id}:${option.bv ?? option.id}`;
  const row = Object.hasOwn(BV1_UNITS.suits, key) ? BV1_UNITS.suits[key] : undefined;
  if (row?.bv === undefined) return { ...empty, unvalued: `the book prints no Battle Value for the ${suit.name}` };
  // Note A of pp. 157 and 158 adds 200 to the final Battle Value of any battlefield unit with a TAG whose fighting group has an Arrow IV with homing missiles. It depends on the rest of the force, which a record does not
  // hold, so it is a note, as for a ProtoMech, and not part of the figure. The pages do not leave battle armor out: our reading is that a suit with a TAG counts.
  const tagBook = bv1Book(record.editionId);
  const notes = option.tag === true ? [`Carries a TAG: ${String(TAG_ARROW.points)} is added to its final Battle Value when it or its fighting group has an Arrow IV with homing missiles (our reading of pp. ${String(tagBook.page(TAG_ARROW.page) ?? TAG_ARROW.page)} and ${String(tagBook.page(TAG_ARROW.lightTagPage) ?? TAG_ARROW.lightTagPage)}, which do not leave battle armor out). The figure above does not include it.`] : [];
  // Submersible battle armor adds 1, with the infantry equipment's figures (Maximum Tech p. 93): our reading is that it is added to the figure scaled to the troopers present, before the skill multiplier.
  const wet = carriedOf(record, units, "suit").reduce((sum, o) => sum + (typeof o.bv === "object" && "plus" in o.bv ? o.bv.plus : 0), 0);
  const additions = wet > 0 ? [{ label: "Submersible", points: wet }] : undefined;
  return {
    ...empty,
    bv: roundHalfUp(((row.bv / suit.troopers) * record.troopers + wet) * skill),
    base: row.bv,
    notes,
    ...(additions === undefined ? {} : { additions }),
    ...(wet > 0 ? { cites: [...empty.cites, { book: bv1LevelThreeBook(record.editionId), page: BV1_LEVEL_THREE.units.page }] } : {}),
  };
}

/** The check of a listed unit's choices: an entry the edition lists, and for a suit its tech base, its troopers and its weapon set; for a unit at Level Three, the types and special equipment of Maximum Tech and the level that
 * offers them. Advice, never a refusal. Nothing of the construction checks runs. */
export function checkListed(record: InfantryRecord | BaRecord, ruleset: Ruleset, catalog?: Catalog): ListedFinding[] {
  const units = listedUnits(ruleset);
  const book = ruleset.rules?.book ?? "";
  // The book that prints the platoon pages: the edition's second book where it prints them (CityTech), else the edition's own.
  const platoonFrom = units?.citeBook ?? book;
  const out: ListedFinding[] = [];
  if (!units) return out;
  const add = (level: ListedFinding["level"], check: string, message: string, page: number, field?: string, from = book) => out.push({ level, check, message, cite: atPage(from, page), ...(field === undefined ? {} : { where: { field } }) });
  const three = units.levelThree;
  const levelName = (level: RulesLevel): string => ruleset.levelLabels?.[level] ?? level;
  // A part of Maximum Tech's list the record's level does not reach: said once, with the page of the entry.
  const reaches = (key: string, what: string, field: string): void => {
    const by = listedLevel("part", key, ruleset);
    if (by !== undefined && !reachesListed("part", key, ruleset, record.rulesLevel)) add("error", "listed-level", `${what} needs ${levelName(by.level)} rules.`, by.page, field, by.book);
  };
  // The skill multiplier table prints Gunnery 0 to 7 (p. 158); anything else would be clamped without a word.
  const gunneryAt = record.skills.gunnery;
  if (!Number.isInteger(gunneryAt) || gunneryAt < GUNNERY.min || gunneryAt > GUNNERY.max) add("error", "listed-gunnery", `Gunnery is a whole number from ${String(GUNNERY.min)} to ${String(GUNNERY.max)}; this unit has ${String(gunneryAt)}.`, GUNNERY.page, "skills");
  const options = record.listed?.options ?? [];
  if ("kind" in record) {
    // A platoon.
    const entry = record.listed === undefined ? undefined : platoonEntriesOf(units).find((e) => e.id === record.listed?.entry);
    if (record.listed === undefined) add("error", "listed-entry", "Choose a platoon type: the book offers fifteen, each a motive and one weapon.", units.platoons.unitsPage, "listed", platoonFrom);
    else if (entry === undefined) add("error", "listed-entry", "The book lists no platoon type by that name; choose one of its fifteen.", units.platoons.unitsPage, "listed", platoonFrom);
    if (entry === undefined || three === undefined) return out;
    if (!units.platoons.entries.includes(entry)) reaches(`platoon:${entry.id}`, platoonName(entry), "listed");
    for (const id of options) {
      const o = three.options.find((candidate) => candidate.id === id);
      if (o === undefined) {
        add("error", "listed-option", `The edition's books list no special equipment called "${id}".`, units.platoons.unitsPage, "listed", platoonFrom);
        continue;
      }
      reaches(`unit-option:${o.id}`, o.name, "listed");
      const from = three.book;
      if (!o.for.includes(entry.motive)) add("error", "listed-option", `${o.name} is not for a ${entry.motive} platoon.`, o.page, "listed", from);
      if (o.weapons !== undefined && (entry.weapon === "lrm" || !o.weapons.includes(entry.weapon))) add("error", "listed-option", `${o.name} is for platoons armed with ${o.weapons.join(" or ")}s only; this platoon has ${entry.weapon === "lrm" ? "LRMs" : `${entry.weapon}s`}.`, o.page, "listed", from);
      if (o.id === "heavy-armor" && record.antiMech) add("error", "listed-option", "Heavy-armor troopers make no leg or swarm attacks, so the platoon cannot be trained against 'Mechs.", o.page, "listed", from);
      if (o.id === "narc" && narcCount(record) > three.narcMost[entry.motive]) add("error", "listed-option", `A ${entry.motive} platoon carries at most ${String(three.narcMost[entry.motive])} Narc launchers; this one has ${String(narcCount(record))}.`, o.page, "listed", from);
      if (o.id === "field-gun") fieldGunFindings(record, entry, catalog, o.page, from, add);
    }
    // Combat engineers carry no special equipment: no TAG, ECM, camo, Narc launchers or field guns (p. 41); anti-'Mech training is allowed.
    if (entry.engineers === true && (options.length > 0 || (record.fieldGun.weapon !== null && record.fieldGun.count > 0))) add("error", "listed-option", "Combat engineers carry no special equipment: no ECM or camo suits, Narc launchers, TAG or field guns.", three.engineersPage, "listed", three.book);
    return out;
  }
  const suit = record.listed === undefined ? undefined : units.suits?.entries.find((e) => e.id === record.listed?.entry);
  // A book that lists no suit has no page for one: the platoon table's page stands in, and the family is not offered there.
  const suitPage = units.suits?.tablesPage ?? units.platoons.tablesPage;
  if (record.listed === undefined) {
    add("error", "listed-entry", "Choose a battle armor suit: the book lists the named suits and builds no others.", suitPage, "listed");
    return out;
  }
  if (suit === undefined) {
    add("error", "listed-entry", "The book lists no suit by that name; choose one of its suits.", suitPage, "listed");
    return out;
  }
  const page = suit.pages[0] ?? suitPage;
  if (!suitBases(suit).includes(record.techBase)) add("error", "listed-tech-base", `The ${suit.name} is a ${suit.techBase === "clan" ? "Clan" : "Inner Sphere"} suit; set the tech base to match.`, page, "techBase");
  if (record.troopers < 1 || record.troopers > suit.troopers) add("error", "listed-troopers", `A ${suit.name} ${record.techBase === "clan" ? "Point" : "squad"} has ${String(suit.troopers)} troopers; this unit has ${String(record.troopers)}. Use 1 to ${String(suit.troopers)}.`, page, "troopers");
  for (const id of options) {
    const o = three?.options.find((candidate) => candidate.id === id);
    if (o === undefined) add("error", "listed-option", `The edition's books list no special equipment called "${id}".`, suitPage, "listed");
    else {
      reaches(`unit-option:${o.id}`, o.name, "listed");
      if (!o.for.includes("suit")) add("error", "listed-option", `${o.name} is not for battle armor.`, o.page, "listed", three?.book);
    }
  }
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

/** The rifle cannons, which the current rules let a platoon tow (TO:AUE p. 122) and Maximum Tech p. 38 does not. Gauss rifles are not among them. */
const RIFLE_CANNON_ID = /^(light|medium|heavy)-rifle-/;

type AddFinding = (level: ListedFinding["level"], check: string, message: string, page: number, field?: string, from?: string) => void;

/** The field guns of a platoon (Maximum Tech p. 38): an autocannon or Gauss rifle, one type, and the crew the guns need (a trooper for each ton of a gun) from the troopers the platoon has. */
function fieldGunFindings(record: InfantryRecord, entry: PlatoonEntry, catalog: Catalog | undefined, page: number, from: string, add: AddFinding): void {
  const gun = record.fieldGun;
  if (gun.weapon === null || gun.count <= 0) {
    add("error", "listed-option", "Choose the field gun and how many the platoon tows.", page, "listed", from);
    return;
  }
  const row = catalog?.rowFor(gun.weapon, record.editionId);
  if (row === undefined) return;
  if (row.kind !== "weapon" || !FIELD_GUN_ID.test(row.id) || RIFLE_CANNON_ID.test(row.id)) add("error", "listed-option", `${row.name} cannot be towed as a field gun: only an autocannon or a Gauss rifle can.`, page, "listed", from);
  const crew = (typeof row.tons === "number" ? row.tons : 0) * gun.count;
  const troopers = entry.troopers[record.techBase];
  if (crew > troopers) add("error", "listed-option", `${String(gun.count)} ${row.name} need ${String(crew)} troopers to crew them, and the platoon has ${String(troopers)}.`, page, "listed", from);
}

// ---- words for the screens and the sheets ----

/** The pages the figures of a listed unit are printed on, read from the edition's data and tables so that no screen types one: the price (p. 150), the Battle Value (p. 155) and its scaling (p. 156), where the suits start and end, the tables, and the anti-'Mech rules. */
export function listedPages(ruleset: Ruleset): { cost: number; bv: number; bvScale: number; suitsFrom: number; suitsTo: number; antiMech: readonly number[] } | undefined {
  const units = listedUnits(ruleset);
  if (!units) return undefined;
  // The Battle Value pages as the edition's own book prints them, as `bvCites` reads them: the 1998 book's Infantry Battle Values is p. 142.
  const book = bv1Book(ruleset.edition);
  const at = (basePage: number) => book.page(basePage) ?? basePage;
  // The price's page: the edition's own cost table, or the book it borrows its tables from (the Compendium's are the 1998 Master Rules').
  const pricing = costRulesOf(ruleset.edition);
  return { cost: pricing?.cost.units?.page ?? 0, bv: at(BV1_UNITS.page), bvScale: at(BV1_UNITS.scalePage), suitsFrom: units.suits?.tablesPage ?? 0, suitsTo: units.suits?.lastPage ?? 0, antiMech: units.antiMech.pages };
}

const WEAPON_WORDS: Record<PlatoonWeapon | "lrm", string> = { rifle: "rifles", "machine-gun": "machine guns", flamer: "flamers", laser: "portable lasers", srm: "SRMs", lrm: "LRMs" };
const MOTIVE_WORDS: Record<string, string> = { foot: "Foot", motorized: "Motorized", jump: "Jump" };

/** A platoon type's name: "Jump platoon, machine guns". */
export const platoonName = (entry: PlatoonEntry): string => (entry.engineers === true ? "Combat engineer platoon" : `${MOTIVE_WORDS[entry.motive] ?? entry.motive} platoon, ${WEAPON_WORDS[entry.weapon]}`);

/** A platoon's movement as the Infantry Units Table prints it (p. 61): "3 Jump / 1 Ground". */
export const platoonMoveText = (entry: PlatoonEntry): string => entry.moveText ?? (entry.mp.jump === undefined ? `${String(entry.mp.ground)} Ground` : `${String(entry.mp.jump)} Jump / ${String(entry.mp.ground)} Ground`);

/** A suit's movement: the standard row of the Infantry Units Table where its entry gives none (p. 61), what the entry prints, or that the book prints no figure. */
export function suitMoveText(suit: SuitEntry, editionId?: string): string {
  const move = suit.move;
  // The standard suit's row: Revised prints "3 Jump / 1 Ground" (FanPro errata, p. 61); the 1998 book's table reads "3 Jump" alone (Master Rules errata, FASA printings, as of 1 October 2000, p. 59).
  if (move === undefined) return editionId === "master-rules-1998" ? "3 Jump" : "3 Jump / 1 Ground";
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

/** A suit's weapon row in the unit's own technology base, where the catalog prints both: The BattleTech Compendium gives both bases the same suit
 * (p. 46), so its entry carries the Clan SRM 2 and an Inner Sphere squad reads the Inner Sphere row. */
export function suitRowFor(id: string, techBase: "inner-sphere" | "clan" | "mixed" | undefined, catalog: Catalog): string {
  if (techBase !== "inner-sphere" && techBase !== "clan") return id;
  const other = techBase === "clan" ? "-is" : "-clan";
  if (!id.endsWith(other)) return id;
  const swapped = `${id.slice(0, -other.length)}${techBase === "clan" ? "-clan" : "-is"}`;
  return catalog.byId(swapped) === undefined ? id : swapped;
}

/** The weapon lines of a suit's weapon set: a catalog row under the edition prints its own figures, a weapon of the entry its own. Nothing until a set is chosen. */
export function suitWeaponLines(suit: SuitEntry, option: SuitOption | undefined, catalog: Catalog, editionId: string, troopers: number = suit.troopers, techBase?: "inner-sphere" | "clan" | "mixed"): SuitWeaponLine[] {
  const set = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  if (set === undefined) return [];
  const units = listedUnits(rulesetOf(editionId));
  return set.weapons.flatMap((weapon): SuitWeaponLine[] => {
    const count = weapon.count ?? 1;
    // The boxes a weapon that runs out gets: its shots for each of the weapons, and for each trooper where every trooper has them.
    const boxes = (weapon.shots ?? 0) * count * (weapon.perTrooper === true ? troopers : 1);
    if ("row" in weapon) {
      const row = catalog.rowFor(suitRowFor(weapon.row, techBase, catalog), editionId);
      if (!row) return [];
      return [{ count, name: row.name, damage: row.damage ?? "", range: row.range ? bandsOf(row.range) : "", page: undefined, boxes }];
    }
    // The scout's weapon deals what an unarmored infantry unit of its weapon deals with the troopers left (p. 62).
    if ("infantry" in weapon) return [{ count, name: weapon.name, damage: units === undefined ? "" : String(weaponDamage(units, weapon.infantry, troopers)), range: "", page: weapon.page, boxes }];
    return [{ count, name: weapon.name, damage: weapon.damage, range: weapon.range ? `${weapon.range.join(" / ")}${weapon.minimum === undefined ? "" : ` (minimum ${String(weapon.minimum)})`}` : "", page: weapon.page, boxes }];
  });
}
