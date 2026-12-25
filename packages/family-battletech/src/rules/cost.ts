// The C-Bill cost of a BattleMech (TechManual, Basic Cost Calculations, printed pp.274-285). A pure function over the record
// and the catalog: nothing here throws on a record it does not understand. A part or item the cost tables do not print a
// price for is left out of the total and listed in `unpriced`; a price the book does not print for a tech base but which we
// took from the Inner Sphere entry is listed in `notes`. The figures are in data/cost.ts. Under an edition with its own cost tables
// (Master Rules, Revised pp. 149-151; The BattleTech Compendium pp. 128-131) the edition's list and parts gate every price, its page cites replace TechManual's,
// and the OmniMech's quarter is its own "OmniMech conversion" line (Master Rules, Revised p. 149; The BattleTech Compendium p. 128) where the
// current books multiply the whole sum by 1.25.
import { heavierStructureOf } from "../data/heavier-structure";
import { SPACE_LAM } from "../data/space-lam";
import { NARROW_HULL_CITE, narrowHullOf } from "../data/narrow-hull";
import { quirksOffered, reputationFactor } from "./quirks";
import { CONVERSION_GEAR_COST } from "../data/transformable-gear";
import { conversionGearCost, conversionGearShareOf, isConversionGear } from "./conversion-gear";
import { ENGINE_TYPES, LAM } from "../data/chassis";
import type { Cite, Checked } from "../data/chassis";
import type { BookPage } from "../data/vehicle";
import {
  ACTUATOR_COST,
  ARMOR_COST,
  COCKPIT_COST,
  CONFIGURATION_COST,
  ENGINE_COST,
  EQUIPMENT_COST,
  FINAL_COST,
  GYRO_COST,
  HEAT_SINK_COST,
  INDUSTRIAL_COST,
  JUMP_BOOSTER_COST,
  JUMP_JET_COST,
  LIFE_SUPPORT_COST,
  MASC_COST,
  MUSCULATURE_COST,
  NON_FUSION_ENGINES,
  RETRACTABLE_BLADE_COST,
  ROUNDING,
  SENSORS_COST,
  STRUCTURE_COST,
  PRIMITIVE_COST,
  SUPERHEAVY_COST,
} from "../data/cost";
import type { Price } from "../data/cost";
import { editionAmmoPrice } from "../data/cost-master-rules";
import { GROUND_EFFECT_JETS_ID, SAMPSON_AMMO_PRICES, SAMPSON_FIGURES_BOOK } from "../data/archaeology-sampson-figures";
import type { AmmoPrice, EditionCost } from "../data/cost-master-rules";
import type { EditionRules } from "../data/master-rules";
import { apocryphalIn, listedLevel, partListed, rowOffered, rulesetOf } from "../data/rulesets";
import { ONE_SHOT } from "../data/equipment/one-shot";
import { ammoIdOf } from "./vehicle-shared";
import { launcherFamily } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { CLAN_CASE_IDS, automaticCase, automaticCaseLocations } from "./case";
import { armorsCockpit } from "./formulas";
import { armoredParts, armorTypeAt, armorTypesUsed, armsOf, configurationOf, engineRatingOf, industrialRulesOf, patchworkActive, patchworkTons, primitiveRulesOf, superheavyOf } from "./mech";
import type { LocationCode, MechRecord, Mount } from "./mech";
import { equipmentItems, mascOf, own, stemOf, tsmOf, TSM_ROWS, weightLine } from "./walk";

export interface CostLine {
  label: string;
  /** C-bills, not rounded. */
  cost: number;
  /** How it was worked out, in numbers: "5,000 x 200 x 25 / 75". */
  how: string;
  cite: BookPage;
  checked: Checked;
}
export interface Unpriced {
  /** The catalog row id, or null for a part of the chassis or an item the catalog does not know. */
  id: string | null;
  name: string;
  why: string;
}
export interface UnitCost {
  /** Final cost rounded up to the nearest .01 C-bill, as the book (errata v8.0, p.274) says; of the priced parts only when `unpriced` is not empty. */
  total: number;
  /** Structural lines, equipment lines, then the conversion line, in the order they are added: a Land-Air 'Mech's conversion equipment, or under Master Rules, Revised an
   * OmniMech's "OmniMech conversion" (printed p. 149). */
  lines: CostLine[];
  structural: number;
  equipment: number;
  /** The conversion cost added before the final multiplier: a Land-Air 'Mech's, an OmniMech's under an edition whose book prices it so (Master Rules, Revised p. 149), or fan-made conversion gear; 0 for any other. */
  conversion: number;
  /** The Omni conversion factor times (1 + tons / 100), applied to the sum of the lines; under Master Rules, Revised only (1 + tons / 100), the Omni part being `conversion`. */
  multiplier: number;
  unpriced: Unpriced[];
  notes: string[];
  /** Where the prices come from when it is not the edition's own book: the book whose tables are borrowed (the Fourth Edition's are the 1998 Master Rules',
   * FASA 1707) and the sentence the panel prints (owner ruling 21). Absent: the edition's own tables, or TechManual's. */
  borrowed?: { book: string; note: string };
  /** The price the book's own sheet prints for this design, where the record carries one, and how far `total` is from it: positive when the sheet's
   * figure is the lower (owner ruling 28). Absent: the record has no printed price. */
  printed?: { cost: number; gap: number };
  /** true: the edition's book prints no price at all and borrows none (BattleTech, Second Edition), so nothing is worked out and no later book's
   * figure stands in. Every other field is then empty. */
  none?: true;
}
export interface CostOptions {
  /** True multiplies the cost by 1.25 (printed p.285); under Master Rules, Revised it adds the quarter as the "OmniMech conversion" line before the final multiplier (printed p.149). Absent, the record says: a resolved OmniMech configuration (or the base) has it, any other 'Mech does not. */
  omni?: boolean;
}

// ---------------------------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------------------------
/** Round up to a whole 1/100, ignoring float noise (a value like 2229479.1666 becomes 2229479.17). */
export function roundUpCents(x: number): number {
  const per = 1 / ROUNDING.cents;
  return Math.ceil(Math.round(x * per * 1e6) / 1e6) / per;
}
const money = (x: number) => String(Math.round(x * 1000) / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const LIMBS: { arms: string[]; legs: string[] } = {
  arms: ["LA", "RA"],
  legs: ["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"],
};

/** The price of a catalog row in the current books: its own id first, then its id without the tech base ending. */
function currentPriceOf(row: EquipmentRow, editionId?: string): { price: Price; cite: Cite; checked: Checked } | undefined {
  if (row.oneShot) {
    // A one-shot launcher is its launcher's price times the option's factor (TechManual p. 291; TO:AUE p. 221).
    const rule = row.oneShot.improved ? ONE_SHOT.improved : ONE_SHOT.standard;
    const launcher = priceOf({ id: row.oneShot.of } as EquipmentRow, editionId);
    return launcher && typeof launcher.price === "number" ? { price: launcher.price * rule.costFactor, cite: rule.costCite, checked: "page" } : undefined;
  }
  for (const key of [row.id, stemOf(row.id)]) {
    for (const group of EQUIPMENT_COST) {
      const price = own(group.prices, key);
      if (price !== undefined) return { price, cite: group.cite, checked: group.checked };
    }
  }
  return undefined;
}

/** The rules whose cost tables price a record of the edition: its own, or, for an edition whose book prints none, those of the book it borrows them from
 * (the Fourth Edition's prices are the 1998 Master Rules', FASA 1707, so every figure and cite is that book's). Nothing for an edition with neither. */
export function costRulesOf(editionId: string | undefined): EditionRules | undefined {
  const rules = rulesetOf(editionId).rules;
  if (!rules) return undefined;
  const borrowed = rules.costBorrowed;
  if (borrowed !== undefined) return rulesetOf(borrowed.edition).rules ?? rules;
  // An edition whose book prints no price at all (BattleTech, Second Edition) has no cost tables to read.
  return rules.cost === undefined ? undefined : rules;
}

/** What an edition with cost tables prices a row at, or nothing: the row must be one it offers, and not one its book prints no price for. The edition's
 * own prices are looked up first; a row without one takes the current price, which the book's price list prints equal (a test holds each listed row to the page). */
function editionLookup(editionId: string | undefined): { cost: EditionCost; cite: BookPage } | undefined {
  const rules = costRulesOf(editionId);
  if (!rules) return undefined;
  return { cost: rules.cost, cite: { book: rules.book, page: rules.cost.pricePage } };
}
/** A fan work's row (only fan works carry a credit). Owner ruling 13 (2026-12-03): Fan-made work goes to every edition at its own figures, so an edition with its own
 * price list that does not list the row prices it at our figure, cited to the work, never at a canon current price. */
const fanRow = (row: Pick<EquipmentRow, "credit">): boolean => row.credit !== undefined;

/** Our price a ton for a fan work's round, by id or stem: the Sampson rounds (data/archaeology-sampson-figures.ts). */
function fanAmmoPrice(row: EquipmentRow): { price: AmmoPrice; cite: BookPage; checked: Checked } | undefined {
  const stem = stemOf(row.id).replace(/-half$/, "");
  const price = SAMPSON_AMMO_PRICES[row.id] ?? SAMPSON_AMMO_PRICES[stem];
  return price === undefined ? undefined : { price, cite: { book: SAMPSON_FIGURES_BOOK, page: 1 }, checked: "text" };
}

const editionListed = (row: EquipmentRow, editionId: string | undefined, unpriced: readonly string[]) => rowOffered(row, editionId) && !unpriced.includes(row.id) && !(costRulesOf(editionId)?.cost.levelThree?.unpriced.includes(row.id) ?? false);

/** The page that prices a row the edition lists from its second book (Maximum Tech's Weapon and Equipment Prices, p. 87), or nothing for a row of the edition's own book. */
function levelThreeCite(row: EquipmentRow, editionId: string | undefined): BookPage | undefined {
  const ruleset = rulesetOf(editionId);
  const l3 = costRulesOf(editionId)?.cost.levelThree;
  const by = listedLevel("equipment", row.id, ruleset);
  return l3 !== undefined && by !== undefined && by.level !== "standard" ? { book: l3.book, page: l3.pricePages?.[stemOf(row.id)] ?? l3.pricePage } : undefined;
}

/** The price of a catalog row, for a record of the edition: the current price, or under an edition with its own cost tables (Master Rules, Revised) that book's. A row such
 * an edition does not offer, lists with no price, or prices as ammunition has none here: never the current price borrowed. */
export function priceOf(row: EquipmentRow, editionId?: string): { price: Price; cite: BookPage; checked: Checked } | undefined {
  // An item the edition dropped is priced by the book that lists it, cited there (plan 1998, task 5).
  const apo = editionId === undefined ? undefined : apocryphalIn(editionId).get(row.id);
  if (apo !== undefined) return priceOf(row, apo.from);
  const edition = editionLookup(editionId);
  if (!edition) return currentPriceOf(row, editionId);
  if (row.kind !== "ammunition" && fanRow(row) && !editionListed(row, editionId, edition.cost.unpriced)) return currentPriceOf(row, editionId);
  if (row.kind === "ammunition" || !editionListed(row, editionId, edition.cost.unpriced)) return undefined;
  // An improved single-shot launcher costs what its launcher does: Maximum Tech's is half a ton lighter "at no additional cost in weight, space or C-bills" (p. 81).
  if (row.oneShot?.improved === true && levelThreeCite(row, editionId) !== undefined) {
    const launcher = priceOf({ id: row.oneShot.of } as EquipmentRow, editionId);
    const listed = listedLevel("equipment", row.id, rulesetOf(editionId));
    return launcher && listed && { price: launcher.price, cite: { book: listed.book, page: listed.page }, checked: "page" };
  }
  for (const key of [row.id, stemOf(row.id)]) {
    // The book that lists the row prices it: the Master Rules table for its own rows, Maximum Tech's for the Level Three rows it prices differently.
    const level3 = levelThreeCite(row, editionId) !== undefined ? own(edition.cost.levelThree?.prices ?? {}, key) : undefined;
    if (level3 !== undefined) return { price: level3, cite: levelThreeCite(row, editionId) ?? edition.cite, checked: "page" };
    const price = own(edition.cost.prices, key);
    if (price !== undefined) return { price, cite: edition.cite, checked: "page" };
  }
  const current = currentPriceOf(row, editionId);
  return current && { ...current, cite: levelThreeCite(row, editionId) ?? edition.cite };
}

/** The price of a catalog row of ammunition under an edition with its own cost tables: C-bills a ton, or a multiple of the standard round the book prints. Nothing under any
 * other edition (a current book prices no ammunition for a unit's cost, TechManual p. 282) and nothing for a row the edition does not offer or prints no price for. */
export function ammoPriceOf(row: EquipmentRow, editionId: string | undefined): { price: AmmoPrice; cite: BookPage; checked: Checked } | undefined {
  // An item the edition dropped is priced by the book that lists it, cited there (plan 1998, task 5).
  const apo = editionId === undefined ? undefined : apocryphalIn(editionId).get(row.id);
  if (apo !== undefined) return ammoPriceOf(row, apo.from);
  const edition = editionLookup(editionId);
  if (edition && row.kind === "ammunition" && fanRow(row) && !editionListed(row, editionId, edition.cost.unpriced)) return fanAmmoPrice(row);
  if (!edition || row.kind !== "ammunition" || !editionListed(row, editionId, edition.cost.unpriced)) return undefined;
  // A half-ton bin has the price of its ton.
  const stem = stemOf(row.id).replace(/-half$/, "");
  for (const key of [row.id, stem]) {
    const level3 = edition.cost.levelThree;
    const own3 = level3 !== undefined && levelThreeCite(row, editionId) !== undefined ? own(level3.ammo, key) : undefined;
    if (own3 !== undefined) return { price: own3, cite: levelThreeCite(row, editionId) ?? edition.cite, checked: "page" };
    const price = editionAmmoPrice(edition.cost, key);
    if (price !== undefined) return { price, cite: edition.cite, checked: "page" };
  }
  return undefined;
}

/** What one bin of ammunition costs, in C-bills: the price a ton times the bin's tons, so a half-ton bin costs half. Not worked out for a multiple of the standard round, whose
 * figure depends on the weapon it is fired from. */
export function ammoBinCost(row: EquipmentRow, editionId: string | undefined): number | undefined {
  const found = ammoPriceOf(row, editionId);
  return found && "perTon" in found.price && typeof row.tons === "number" ? found.price.perTon * row.tons : undefined;
}

/** What one bin of ammunition a unit carries costs under an edition that prices it (Master Rules, Revised p. 151): the price a ton times the bin's tons, or for a munition the
 * book prices as a multiple of normal, that multiple times the price a ton of the standard round of the weapon it is fired from (our reading: the one weapon of its families the
 * unit carries; two weapons at different prices leave it unpriced). A string is the reason the bin has no price. `words` is how the reasons name the unit ("'Mech" or "vehicle")
 * and the book (the 'Mech cost says the edition's short name, the vehicle cost the book's). One function for every family that buys its ammunition under the edition. */
export function ammoBinPrice(
  row: EquipmentRow,
  binTons: number | undefined,
  editionId: string | undefined,
  items: readonly { row: EquipmentRow }[],
  catalog: Catalog,
  words: { unit: string; book?: string } = { unit: "'Mech" },
): { cost: number; how: string; cite: BookPage; checked: Checked } | string {
  const found = ammoPriceOf(row, editionId);
  const pricing = costRulesOf(editionId);
  // A round the book lists but its price list leaves out (the 1998 Clan FASCAM round) is cited to that list, which is where the reader sees the gap.
  const pricePage = pricing !== undefined && pricing.cost.unpriced.includes(row.id) ? ` (p. ${String(pricing.cost.pricePage)})` : "";
  if (found === undefined) return `${words.book ?? pricing?.name ?? "the edition"} prints no price for it${pricePage}`;
  const tons = binTons ?? row.tons;
  if (typeof tons !== "number") return "its weight could not be worked out";
  if ("perTon" in found.price) return { cost: found.price.perTon * tons, how: `${money(found.price.perTon)} x ${String(Math.round(tons * 1e5) / 1e5)} t`, cite: found.cite, checked: found.checked };
  const standard = new Set<number>();
  for (const { row: weapon } of items) {
    // An iATM takes the ATM's ER and HE rounds (IO:AE p. 59), priced against its own standard bin.
    const family = launcherFamily(weapon.id)?.feed ?? /^([a-z]+)-\d+/.exec(weapon.id)?.[1];
    if (family === undefined || !(row.feeds as readonly string[] | undefined)?.includes(family)) continue;
    const standardBin = catalog.rowFor(ammoIdOf(weapon.id), editionId ?? "");
    const bin = standardBin === undefined ? undefined : ammoPriceOf(standardBin, editionId)?.price;
    if (bin !== undefined && "perTon" in bin) standard.add(bin.perTon);
  }
  const [only] = [...standard];
  if (standard.size === 1 && only !== undefined) return { cost: found.price.times * only * tons, how: `${String(found.price.times)} x ${money(only)} x ${String(Math.round(tons * 1e5) / 1e5)} t`, cite: found.cite, checked: found.checked };
  return `${standard.size === 0 ? `no weapon on the ${words.unit} fires it` : "the weapons that could fire it have different ammunition prices"}, so the standard round it is a multiple of is not known`;
}

// ---------------------------------------------------------------------------------------------------------------
// Formulas for the variable-cost items, one per rule the book states as a formula. Each takes only numbers.
// ---------------------------------------------------------------------------------------------------------------
/** Engine (p.278): the type's figure times the rating times the 'Mech's tonnage, over 75. */
export const engineCost = (perRating: number, rating: number, tons: number) => (perRating * rating * tons) / ENGINE_COST.divisor;
/** Jump jets (p.278): the type's figure times the square of the number of jets times the 'Mech's tonnage. */
export const jumpJetCost = (perJetSquared: number, jets: number, tons: number) => perJetSquared * jets * jets * tons;
/** MASC (p.278): 1,000 times the engine rating times the MASC's tons. */
export const mascCost = (rating: number, mascTons: number) => MASC_COST.perRatingTon * rating * mascTons;
/** Heat sinks (p.278): singles cost for those beyond the engine's free ten; doubles for every one. */
export const heatSinkCost = (each: number, free: number, count: number) => each * Math.max(0, count - free);
/** An item priced by the ton (targeting computer, hatchet, sword): the whole tons of its weight, rounded up (p.292 notes). */
export const perTonCost = (perTon: number, tons: number) => perTon * Math.ceil(tons);
const ceilHalf = (x: number) => Math.ceil(Math.round(x * 2 * 1e6) / 1e6) / 2;
/** Retractable blade (p.293): the mechanism plus a price per ton for the blade, whose weight is the 'Mech's tonnage over 20 rounded up to a half ton, then to a whole ton. */
export const retractableBladeCost = (tons: number) => RETRACTABLE_BLADE_COST.mechanism + RETRACTABLE_BLADE_COST.perTon * Math.ceil(ceilHalf(tons / 20));
/** The Land-Air 'Mech conversion equipment (IO:AE p.181): a share of the structural, weapon and equipment cost, added before the final multiplier. */
export const conversionCost = (share: number, structuralAndEquipment: number) => share * structuralAndEquipment;
/** The final multiplier (p.285): the Omni factor times (1 + tons / 100). */
export const finalMultiplier = (tons: number, omni: boolean, tonsDivisor = FINAL_COST.tonsDivisor) => (omni ? FINAL_COST.omniFactor : 1) * (1 + tons / tonsDivisor);

// ---------------------------------------------------------------------------------------------------------------
// The cost of a 'Mech
// ---------------------------------------------------------------------------------------------------------------
export function unitCost(record: MechRecord, catalog: Catalog, options: CostOptions = {}): UnitCost {
  const { chassis, tons } = record;
  const structural: CostLine[] = [];
  const equipment: CostLine[] = [];
  const unpriced: Unpriced[] = [];
  const notes: string[] = [];
  // An edition with its own cost tables cites its book for every line: the Costs Table for the structural lines, the price list for the equipment.
  const ruleset = rulesetOf(record.editionId);
  const edition = ruleset.rules;
  // What prices the record: the edition's own tables, or the tables of the book it borrows them from (the Fourth Edition's are the 1998 Master Rules',
  // FASA 1707): every figure and every cite is that book's, and the panel prints the borrowing (owner ruling 21).
  const pricing = costRulesOf(record.editionId);
  const borrowed = edition?.costBorrowed;
  // Neither the edition's book nor any book it borrows prints a price: there is nothing to read, and no line is guessed from a later book.
  if (edition !== undefined && pricing === undefined && borrowed === undefined) {
    return { total: 0, lines: [], structural: 0, equipment: 0, conversion: 0, multiplier: 1, unpriced: [], notes: [], none: true };
  }
  // An item the edition dropped is priced by the older book's tables (plan 1998, task 5): its sensor package takes that book's Sensors row.
  const apoSource = [...apocryphalIn(record.editionId).values()].find((entry) => record.mounts.some((mount) => mount.equipmentId === entry.key));
  const costEdition = pricing ?? (apoSource === undefined ? undefined : costRulesOf(apoSource.from));
  // A part or item the edition lists from a second book (Maximum Tech, Revised: Level Three) is cited to that book's cost table, which prints its price.
  const levelThree = (kind: string, key: string): BookPage | undefined => {
    const l3 = pricing?.cost.levelThree;
    const by = listedLevel("part", `${kind}:${key}`, ruleset);
    return l3 !== undefined && by !== undefined && by.book === l3.book ? { book: l3.book, page: l3.pages[kind] ?? l3.pricePage } : undefined;
  };
  // `own`: a fan work's price keeps its own cite under an edition with its own tables, which do not print it (ruling 13).
  const add = (into: CostLine[], label: string, cost: number, how: string, source: { cite: BookPage; checked: Checked; own?: boolean }, at?: BookPage) =>
    into.push({
      label,
      cost,
      how,
      cite: at ?? (pricing && source.own !== true ? { book: pricing.book, page: into === structural ? pricing.cost.tables.mech : pricing.cost.pricePage } : source.cite),
      checked: source.checked,
    });
  const skip = (name: string, why: string, id: string | null = null) => unpriced.push({ id, name, why });
  // Under an edition with its own tables the book's one row covers both bases (Master Rules, Revised p. 149): nothing is assumed.
  const assume = (label: string) => {
    if (!edition) notes.push(`${label}: the book prints one price for both tech bases and none for this Clan part, so the Inner Sphere price is used.`);
  };
  // Under that edition a part its book does not list has no price here, never a current book's figure.
  const unlisted = (kind: string, key: string) => edition !== undefined && !partListed(kind, key, ruleset);
  const noPrice = (kind: string, key: string, otherwise: string) => (unlisted(kind, key) ? `${edition?.name ?? ""} prints no price for it` : otherwise);
  const tonsKnown = Number.isFinite(tons) && tons > 0;
  const industrial = industrialRulesOf(record) !== undefined;
  const config = configurationOf(record.configuration);
  const configListed = !unlisted("configuration", record.configuration);
  const configCost = own(CONFIGURATION_COST, record.configuration);
  // The book's own conversion share and page where it prints them (The BattleTech Compendium p. 128); IO:AE's table otherwise.
  const lam = own(LAM.conversionPercent, record.configuration) === undefined ? undefined : rulesetOf(record.editionId).rules?.lam;
  const special: { structureFactor?: number; conversion?: number; gear?: number; cite: BookPage; checked: Checked } | undefined = !configListed
    ? // A Fan-made body is on no book's list, and has its own price in every edition.
      configCost?.gear === undefined && record.configuration !== SPACE_LAM ? undefined : configCost
    : lam === undefined
      ? configCost
      : { conversion: lam.costFactor, cite: { book: lam.borrowedFrom ?? rulesetOf(record.editionId).rules?.book ?? LAM.cite.book, page: lam.costPage }, checked: "page" };
  const { items, unknown } = equipmentItems(record, catalog);

  // Cockpit, life support, sensors, musculature
  const cockpit = unlisted("cockpit", chassis.cockpit) ? undefined : own(COCKPIT_COST.rows, chassis.cockpit);
  if (cockpit) add(structural, `Cockpit (${chassis.cockpit})`, cockpit.cost, money(cockpit.cost), { cite: cockpit.cite ?? COCKPIT_COST.cite, checked: COCKPIT_COST.checked }, levelThree("cockpit", chassis.cockpit));
  else skip(`Cockpit "${chassis.cockpit}"`, noPrice("cockpit", chassis.cockpit, "the cost table has no such cockpit"));
  add(structural, "Life support", LIFE_SUPPORT_COST.cost, money(LIFE_SUPPORT_COST.cost), LIFE_SUPPORT_COST);
  if (tonsKnown) {
    // Under the edition with Level Three the variable-range and Multi-Trac II systems are sensor packages priced by the 'Mech's tonnage in place of the standard sensors (Maximum Tech p. 87).
    const sensorPrices = costEdition?.cost.levelThree?.sensors ?? {};
    const sensorSystem = items.find(({ row }) => own(sensorPrices, stemOf(row.id)));
    const sensorBook = costEdition?.cost.levelThree === undefined ? undefined : { book: costEdition.cost.levelThree.book, page: costEdition.cost.levelThree.pages.sensors ?? costEdition.cost.levelThree.pricePage };
    if (sensorSystem !== undefined && sensorBook !== undefined) add(structural, "Sensors", (sensorPrices[stemOf(sensorSystem.row.id)] ?? 0) * tons, `${money(sensorPrices[stemOf(sensorSystem.row.id)] ?? 0)} x ${tons}`, { cite: sensorBook, checked: "page" }, sensorBook);
    else add(structural, "Sensors", SENSORS_COST.perTon * tons, `${money(SENSORS_COST.perTon)} x ${tons}`, SENSORS_COST);
    const tsm = tsmOf(record, items);
    const key = tsm === "prototype" ? "prototype-tsm" : tsm ? "tsm" : own(MUSCULATURE_COST.rows, chassis.myomer) ? chassis.myomer : "standard";
    // A superheavy 'Mech's musculature is priced by its own formula (IO:AE printed p.217).
    const heavy = superheavyOf(record) !== undefined;
    const primitive = primitiveRulesOf(record) !== undefined;
    const musculature = heavy ? { perTon: SUPERHEAVY_COST.musculaturePerTon, cite: SUPERHEAVY_COST.cite } : primitive ? { perTon: PRIMITIVE_COST.musculaturePerTon, cite: PRIMITIVE_COST.cite } : MUSCULATURE_COST.rows[key];
    if (unlisted("myomer", key)) skip(`Musculature "${key}"`, noPrice("myomer", key, ""));
    else if (musculature) add(structural, key === "standard" ? "Musculature" : `Musculature (${key})`, musculature.perTon * tons, `${money(musculature.perTon)} x ${tons}`, { cite: musculature.cite ?? MUSCULATURE_COST.cite, checked: MUSCULATURE_COST.checked });
  } else skip("Sensors and musculature", "the tonnage is not a positive number");

  // Internal structure (a tripod's costs more)
  const heavySuper = superheavyOf(record) !== undefined;
  // The superheavy table prints one row for a type; a Clan type it has no row of its own for takes that row, as on a standard 'Mech.
  const heavyOwn = heavySuper ? own(SUPERHEAVY_COST.structurePerTon, chassis.structure) : undefined;
  const heavyShared = heavySuper && heavyOwn === undefined && chassis.structure.endsWith("-clan") ? own(SUPERHEAVY_COST.structurePerTon, chassis.structure.slice(0, -"-clan".length)) : undefined;
  const heavyPrice = heavyOwn ?? heavyShared;
  // A configuration the book does not list has no structure factor of its own to price by.
  const structureListed = !unlisted("structure", chassis.structure) && (configListed || configCost?.structureFactor === undefined);
  const structure = !structureListed ? undefined : heavySuper ? (heavyPrice === undefined ? undefined : { perTon: heavyPrice, cite: SUPERHEAVY_COST.cite, assumed: heavyShared !== undefined }) : own(STRUCTURE_COST.rows, chassis.structure);
  if (structure && tonsKnown) {
    const factor = special?.structureFactor ?? 1;
    const heavier = (10 + heavierStructureOf(record)) / 10; // ours: each percent more of the tonnage is a tenth more structure to pay for
    if (structure.assumed) assume(`Internal structure "${chassis.structure}"`);
    const source = factor === 1 ? { cite: structure.cite ?? STRUCTURE_COST.cite, checked: STRUCTURE_COST.checked } : { cite: special?.cite ?? STRUCTURE_COST.cite, checked: special?.checked ?? STRUCTURE_COST.checked };
    add(structural, `Internal structure (${chassis.structure})`, structure.perTon * tons * factor * heavier, `${money(structure.perTon)} x ${tons}${factor === 1 ? "" : ` x ${factor}`}${heavier === 1 ? "" : ` x ${String(heavier)} (Heavier Internal Structure)`}`, source, levelThree("structure", chassis.structure));
  } else if (tonsKnown) skip(`Internal structure "${chassis.structure}"`, noPrice(configListed ? "structure" : "configuration", configListed ? chassis.structure : record.configuration, "the cost table has no such structure"));

  // Actuators: the arms and legs the configuration has (a quad's legs carry a full set each, as the book's quad example prices them)
  if (config && tonsKnown && configListed) {
    const limbs = Object.keys(config.size) as LocationCode[];
    const A = ACTUATOR_COST.perTon;
    let actuators = 0;
    const parts: string[] = [];
    for (const loc of limbs) {
      if (LIMBS.arms.includes(loc)) {
        if (record.levelThree?.armless === true) continue; // an armless 'Mech buys no arm actuators (Maximum Tech p. 62)
        const arm = armsOf(record)?.[loc as "LA" | "RA"] ?? { lowerArm: true, hand: true };
        const each = A.upperArm + (arm.lowerArm ? A.lowerArm : 0) + (arm.hand ? A.hand : 0);
        actuators += each * tons;
        parts.push(`${loc} ${each}`);
      } else if (LIMBS.legs.includes(loc)) {
        const each = A.upperLeg + A.lowerLeg + A.foot;
        actuators += each * tons;
        parts.push(`${loc} ${each}`);
      }
    }
    // A superheavy 'Mech's actuators cost twice a standard one's (IO:AE printed p.183).
    const factor = superheavyOf(record) ? SUPERHEAVY_COST.actuatorFactor : 1;
    add(structural, "Actuators", actuators * factor, `(${parts.join(" + ")}) x ${tons}${factor === 1 ? "" : ` x ${factor}`}`, factor === 1 ? ACTUATOR_COST : { cite: SUPERHEAVY_COST.textCite, checked: SUPERHEAVY_COST.checked });
    if (record.configuration === "tripod") notes.push("Tripod actuators: the book prints no list for the center leg; it is priced with the same upper leg, lower leg and foot actuators as the other two.");
  } else if (tonsKnown) skip("Actuators", configListed ? `no limb layout for the "${record.configuration}" configuration` : noPrice("configuration", record.configuration, ""));

  // Armored components of the engine and the cockpit: 150,000 a slot (Maximum Tech p. 87; the weight rules give the slots).
  if (pricing?.cost.levelThree !== undefined) {
    const armored = armoredParts(record);
    const book = { book: pricing.cost.levelThree.book, page: pricing.cost.levelThree.pricePage };
    const perSlot = pricing.cost.levelThree.componentArmorPerSlot;
    for (const [label, part] of [["Armored engine", armored.engine], ["Armored cockpit", armored.cockpit]] as const) if (part) add(structural, label, part.slots * perSlot, `${money(perSlot)} x ${part.slots}`, { cite: book, checked: "page" }, book);
  }

  // Engine
  const engine = unlisted("engine", chassis.engine.type) ? undefined : own(ENGINE_COST.rows, chassis.engine.type);
  if (engine && tonsKnown && Number.isFinite(chassis.engine.rating)) {
    if (engine.assumed) assume(`Engine "${chassis.engine.type}"`);
    // A Primitive 'Mech's engine is the rating raised a fifth (IO:AE printed p.117); that is the engine bought.
    const built = engineRatingOf(record);
    add(structural, `Engine (${chassis.engine.type} ${built})`, engineCost(engine.perRating, built, tons), `${money(engine.perRating)} x ${built} x ${tons} / ${ENGINE_COST.divisor}`, { cite: engine.cite ?? ENGINE_COST.cite, checked: ENGINE_COST.checked }, levelThree("engine", chassis.engine.type));
  } else skip(`Engine "${chassis.engine.type}" ${chassis.engine.rating}`, engine ? "the tonnage or rating is not a number" : noPrice("engine", chassis.engine.type, "the cost table has no such engine"));

  // Gyro: its cost is per ton of gyro, and the weight rules already work that out
  const gyro = unlisted("gyro", chassis.gyro) ? undefined : own(GYRO_COST.rows, chassis.gyro);
  const gyroTons = weightLine(record, catalog, "Gyro");
  if (gyro && gyroTons !== null) add(structural, `Gyro (${chassis.gyro})`, gyro.perGyroTon * gyroTons, `${money(gyro.perGyroTon)} x ${gyroTons}`, GYRO_COST, levelThree("gyro", chassis.gyro));
  else skip(`Gyro "${chassis.gyro}"`, gyro ? "its weight could not be worked out" : noPrice("gyro", chassis.gyro, "the cost table has no such gyro"));

  // Heat sinks: the count is the chassis's; the placed heat sink mounts only say where they go
  // The sinks Maximum Tech prices on rows of its own (the compact sink) take that row, whatever the current books print.
  const sinkRow = (type: string): { each: number; free: number; assumed?: true } | undefined => (levelThree("heatSink", type) !== undefined ? own(pricing?.cost.levelThree?.heatSinks ?? {}, type) : undefined) ?? own(HEAT_SINK_COST.rows, type);
  const sinks = unlisted("heatSink", chassis.heatSinks.type) ? undefined : sinkRow(chassis.heatSinks.type);
  if (sinks && Number.isFinite(chassis.heatSinks.count)) {
    if (sinks.assumed) assume(`Heat sinks "${chassis.heatSinks.type}"`);
    // With a non-fusion engine there are no free sinks: every one is paid for (printed p.278).
    const free = NON_FUSION_ENGINES.includes(chassis.engine.type) || own(ENGINE_TYPES.types, chassis.engine.type)?.iceMech === true ? 0 : sinks.free;
    const paid = Math.max(0, chassis.heatSinks.count - free);
    add(structural, `Heat sinks (${chassis.heatSinks.type}, ${paid} paid for)`, heatSinkCost(sinks.each, free, chassis.heatSinks.count), `${money(sinks.each)} x ${paid}`, HEAT_SINK_COST, levelThree("heatSink", chassis.heatSinks.type));
  } else skip(`Heat sinks "${chassis.heatSinks.type}"`, noPrice("heatSink", chassis.heatSinks.type, "the cost table has no such heat sink"));
  // The second kind of a mixed record is priced at its own figure, and none of its sinks come free with the engine.
  for (const group of chassis.heatSinks.extra ?? []) {
    const row = unlisted("heatSink", group.type) ? undefined : sinkRow(group.type);
    if (row && Number.isFinite(group.count)) {
      if (row.assumed) assume(`Heat sinks "${group.type}"`);
      add(structural, `Heat sinks (${group.type}, ${group.count} paid for)`, row.each * group.count, `${money(row.each)} x ${group.count}`, HEAT_SINK_COST, levelThree("heatSink", group.type));
    } else skip(`Heat sinks "${group.type}"`, noPrice("heatSink", group.type, "the cost table has no such heat sink"));
  }

  // Armor
  // A Primitive BattleMech's armor is bought at the table's "Primitive 'Mech/Industrial Armor" price (IO:AE printed pp.181, 215). A Primitive IndustrialMech mounts
  // Commercial armor (printed p.118: BAR 5, 1.5 times the points), which is the TechManual's Commercial armor and keeps its price of 3,000 a ton (TechManual p.278);
  // the primitive row carries the rating and dates of the TechManual's Industrial armor, not Commercial's. Mordel's author reads it the same way (2026-12-02).
  const armor = unlisted("armor", chassis.armorType) ? undefined : own(ARMOR_COST.rows, primitiveRulesOf(record) !== undefined && chassis.armorType !== "commercial" ? "primitive" : chassis.armorType);
  const armorTons = weightLine(record, catalog, "Armor");
  if (patchworkActive(record)) {
    // Patchwork armor is priced a type at a time, on the tons of the locations that wear it (each rounded up to the half ton, TO:AUE p.189).
    for (const type of armorTypesUsed(record)) {
      const row = unlisted("armor", type) ? undefined : own(ARMOR_COST.rows, type);
      const typeTons = (Object.entries(record.armor) as [LocationCode, { front: number; rear?: number } | undefined][])
        .filter(([loc]) => armorTypeAt(record, loc) === type)
        .reduce<number | null>((sum, [, a]) => { const t = patchworkTons(type, a ? a.front + (a.rear ?? 0) : 0); return sum === null || t === null ? null : sum + t; }, 0);
      if (row && typeTons !== null) add(structural, `Armor (${type}, ${typeTons} tons)`, row.perTon * typeTons, `${money(row.perTon)} x ${typeTons}`, { cite: row.cite ?? ARMOR_COST.cite, checked: ARMOR_COST.checked }, levelThree("armor", type));
      else skip(`Armor "${type}"`, row ? "its weight could not be worked out" : noPrice("armor", type, "the cost table has no such armor"));
    }
  } else if (armor && armorTons !== null) add(structural, `Armor (${chassis.armorType}, ${armorTons} tons)`, armor.perTon * armorTons, `${money(armor.perTon)} x ${armorTons}`, { cite: armor.cite ?? ARMOR_COST.cite, checked: ARMOR_COST.checked }, levelThree("armor", chassis.armorType));
  else skip(`Armor "${chassis.armorType}"`, armor ? "its weight could not be worked out" : noPrice("armor", chassis.armorType, "the cost table has no such armor"));

  // Equipment: jump jets are priced together (the count is squared); everything else one mount at a time
  // (Structure and armor slots are priced with the structure or armor, so the walk leaves them out.)
  for (const mount of unknown) {
    skip(mount.name, mount.equipmentId === null ? "not in our equipment table" : `the equipment table has no row "${mount.equipmentId}"`, mount.equipmentId);
  }
  // MASC is priced by its weight, which only a MASC mount carries; a chassis that names MASC without one cannot be priced for it.
  const masc = mascOf(record, items);
  if (masc.named && masc.mounts.length === 0) skip(`Myomer "${chassis.myomer}"`, "MASC is named but not mounted, so its weight and price are not known");
  const jets = new Map<string, Mount[]>();
  const boosters: Mount[] = [];
  const pricedOnce = new Set<string>();
  for (const { mount, row, tons: mountTons } of items) {
    // Fan-made conversion gear is priced below, as a share of the base cost, in every edition with cost tables.
    if (isConversionGear(row)) continue;
    // Under an edition with its own list a row the book does not offer is priced by no rule below, special-cased or not (its ammunition is never bought for the cost).
    if (edition && row.kind !== "ammunition" && !rowOffered(row, record.editionId) && !fanRow(row)) {
      skip(mount.name, `${edition.name} does not list it`, row.id);
      continue;
    }
    // A fixed-count item (partial wing, talons, blue shield) is bought once, at the weight of all its mounts together.
    if (row.splitWeight && !TSM_ROWS.includes(row.id)) {
      if (pricedOnce.has(row.id)) continue;
      pricedOnce.add(row.id);
    }
    const itemTons = row.splitWeight && mountTons !== undefined ? items.filter((i) => i.row.id === row.id).reduce((sum, i) => sum + (i.tons ?? 0), 0) : mountTons;
    if (row.kind === "heat-sink") continue; // paid for by count, above
    if (TSM_ROWS.includes(row.id) || row.id === "super-cooled-myomer-is" || row.id === "industrial-tsm-is") continue; // the myomer slots are the musculature priced above
    // An IndustrialMech's environmental sealing and tracks have prices by rule (printed p.278): 225 x tonnage, and 500 x engine rating x tonnage over 75.
    if (stemOf(row.id) === "environmental-sealing") {
      if (!tonsKnown) skip(mount.name, "the tonnage is not a positive number", row.id);
      else add(structural, "Environmental sealing", INDUSTRIAL_COST.sealingPerTon * tons, `${money(INDUSTRIAL_COST.sealingPerTon)} x ${tons}`, INDUSTRIAL_COST);
      continue;
    }
    // A QuadVee's wheels: 750 x engine rating x tonnage over 75 (IO:AE printed p.181).
    if (stemOf(row.id) === "wheels") {
      if (!tonsKnown || !Number.isFinite(chassis.engine.rating)) skip(mount.name, "the tonnage or engine rating is not a number", row.id);
      else add(equipment, "Wheels", engineCost(750, chassis.engine.rating, tons), `${money(750)} x ${chassis.engine.rating} x ${tons} / ${ENGINE_COST.divisor}`, { cite: { book: "Interstellar Operations: Alternate Eras", page: 181 }, checked: "page" });
      continue;
    }
    if (stemOf(row.id) === "tracks") {
      if (!tonsKnown || !Number.isFinite(chassis.engine.rating)) skip(mount.name, "the tonnage or engine rating is not a number", row.id);
      else add(equipment, "Tracks", engineCost(INDUSTRIAL_COST.tracksPerRating, chassis.engine.rating, tons), `${money(INDUSTRIAL_COST.tracksPerRating)} x ${chassis.engine.rating} x ${tons} / ${ENGINE_COST.divisor}`, INDUSTRIAL_COST);
      continue;
    }
    if (row.kind === "ammunition") {
      // A current book leaves ammunition out of a unit's cost (p.282). Master Rules, Revised buys it with the weapons, at the price list's price a ton (p. 151).
      if (edition) {
        const bin = ammoBinPrice(row, mountTons, record.editionId, items, catalog);
        if (typeof bin === "string") skip(mount.name, bin, row.id);
        else add(equipment, row.name, bin.cost, bin.how, { ...bin, own: fanRow(row) });
      }
      continue;
    }
    if (CLAN_CASE_IDS.includes(row.id) && automaticCase(record)) continue; // a Clan structure's CASE is automatic and priced by location, below (p.210)
    // A sensor package is priced in the sensors line (Maximum Tech p. 87), and only the first one counts (a 'Mech has one targeting system).
    if (own(pricing?.cost.levelThree?.sensors ?? {}, stemOf(row.id))) continue;
    if (stemOf(row.id) === "umu") {
      jets.set("umu", [...(jets.get("umu") ?? []), mount]);
      continue;
    }
    if (row.kind === "jump-jet") {
      // Primitive prototype jets cost "TT x 200 x (Jump)^2" (IO:AE p. 211), which is the standard jets' price, so they are priced with them.
      const kind = row.id.startsWith("improved-") ? "improved" : stemOf(row.id) === "jump-jet" || stemOf(row.id) === "primitive-prototype-jump-jet" ? "standard" : stemOf(row.id) === "prototype-improved-jump-jet" ? "prototype improved" : undefined;
      // The prototype improved jump jet's one printed price is the note in IO errata v1.21 (p. 3), "2500 x (number of jets squared)^2 x Unit Tonnage"; the page image reads the same as the
      // extract (squared twice), so it cannot be taken as one formula. Left unpriced, not guessed.
      if (kind === "prototype improved") skip(mount.name, "the one price printed for it (Interstellar Operations errata v1.21) squares the number of jets twice and cannot be read as a formula", row.id);
      else if (kind === undefined) skip(mount.name, "no jump jet price for this kind in the cost tables", row.id);
      else jets.set(kind, [...(jets.get(kind) ?? []), mount]);
      continue;
    }
    if (stemOf(row.id) === "mechanical-jump-booster") {
      boosters.push(mount); // priced once for the set, after the walk
      continue;
    }
    if (stemOf(row.id) === "masc") {
      if (itemTons === undefined || !Number.isFinite(chassis.engine.rating)) skip(mount.name, "its weight or the engine rating is not known", row.id);
      else add(equipment, mount.name, mascCost(chassis.engine.rating, itemTons), `${money(MASC_COST.perRatingTon)} x ${chassis.engine.rating} x ${itemTons}`, MASC_COST);
      continue;
    }
    if (stemOf(row.id) === "retractable-blade") {
      if (!tonsKnown) skip(mount.name, "the tonnage is not a positive number", row.id);
      else {
        const bladeTons = Math.ceil(ceilHalf(tons / 20));
        add(equipment, mount.name, retractableBladeCost(tons), `${money(RETRACTABLE_BLADE_COST.mechanism)} + ${money(RETRACTABLE_BLADE_COST.perTon)} x ${bladeTons} tons`, RETRACTABLE_BLADE_COST);
      }
      continue;
    }
    // A hand-held weapon costs twice what it holds (Maximum Tech p. 87): its weapons and ammunition at the price list's prices, its single heat sinks at 2,000 each, its armor at the armor's price a ton.
    if (stemOf(row.id) === "hand-held-weapon" && pricing?.cost.levelThree !== undefined) {
      const at = { book: pricing.cost.levelThree.book, page: pricing.cost.levelThree.pricePage };
      let inside = 0;
      const parts: string[] = [];
      for (const held of record.mounts.filter((m) => m.heldIn === mount.id)) {
        const heldRow = held.equipmentId === null ? undefined : catalog.rowFor(held.equipmentId, record.editionId);
        if (!heldRow) { skip(held.name, "not in our equipment table", held.equipmentId); continue; }
        const heldTons = catalog.factsOf(held, record)?.tons ?? 0;
        let cost: number | undefined;
        if (heldRow.kind === "heat-sink") cost = own(HEAT_SINK_COST.rows, "single")?.each;
        else if (heldRow.kind === "ammunition") { const bin = ammoBinPrice(heldRow, heldTons, record.editionId, items, catalog); cost = typeof bin === "string" ? undefined : bin.cost; }
        else { const price = priceOf(heldRow, record.editionId)?.price; cost = typeof price === "number" ? price : price !== undefined && "perWeight" in price ? price.perWeight * heldTons + (price.base ?? 0) : undefined; }
        if (cost === undefined) skip(held.name, `${(edition ?? pricing)?.name ?? "the edition"} prints no price for it`, heldRow.id);
        else { inside += cost; parts.push(`${held.name} ${money(cost)}`); }
      }
      const armorPoints = mount.amount ?? 0;
      const armorPerTon = own(ARMOR_COST.rows, chassis.armorType)?.perTon ?? 0;
      if (armorPoints > 0) { const armorCost = armorPerTon * ceilHalf(armorPoints / 16); inside += armorCost; parts.push(`armor ${money(armorCost)}`); }
      add(equipment, row.name, 2 * inside, `2 x (${parts.join(" + ") || "nothing held"})`, { cite: at, checked: "page" }, at);
      continue;
    }
    const priced = priceOf(row, record.editionId);
    const found = priced && { ...priced, own: fanRow(row) };
    if (!found) {
      // An item of an older edition the current book dropped names the older book, which is where its price would be (plan 1998, task 5).
      const apo = apocryphalIn(record.editionId).get(row.id);
      const book = apo === undefined ? undefined : (rulesetOf(apo.from).rules?.name ?? apo.listed.book);
      // A row the edition's list holds but its price list leaves out (the 1998 book's Clan FASCAM round) is cited to that price list, which is where the reader sees the gap;
      // a Level Three row its second book prints no price for, to that book's price list (the 1999 book's targeting computer, p. 87).
      const three = pricing?.cost.levelThree;
      const pricePage = three !== undefined && three.unpriced.includes(row.id)
        ? ` (${three.book}, p. ${String(three.pricePage)})`
        : pricing !== undefined && pricing.cost.unpriced.includes(row.id) ? ` (p. ${String(pricing.cost.pricePage)})` : "";
      skip(mount.name, edition ? `${edition.name} prints no price for it${pricePage}` : book === undefined ? "the cost tables print no price for it" : `${book} prints no price for it`, row.id);
      continue;
    }
    if (typeof found.price === "number") add(equipment, mount.name, found.price, money(found.price), found);
    else if ("perAmount" in found.price) {
      const meters = mount.amount ?? row.amount?.min ?? 0;
      add(equipment, mount.name, found.price.perAmount * meters, `${money(found.price.perAmount)} x ${meters} ${row.amount?.unit ?? ""}`.trim(), found);
    } else if ("perRating" in found.price) add(equipment, mount.name, found.price.perRating * (Number.isFinite(chassis.engine.rating) ? chassis.engine.rating : 0), `${money(found.price.perRating)} x ${chassis.engine.rating}`, found);
    else if ("perUnitTon" in found.price) add(equipment, mount.name, found.price.perUnitTon * (tonsKnown ? tons : 0), `${money(found.price.perUnitTon)} x ${tons}`, found);
    else if ("perWeight" in found.price) {
      if (itemTons === undefined) skip(mount.name, "its weight could not be worked out", row.id);
      else if (stemOf(row.id) === "armored-component" && armorsCockpit(mount, record)) {
        // A ton of armor, but priced by the slot like any other (TO:AUE p. 217).
        const n = mount.linkedTo === undefined ? Math.max(1, mount.amount ?? 1) : 1;
        add(equipment, mount.name, found.price.perWeight * 0.5 * n, `${money(found.price.perWeight * 0.5)} x ${String(n)}`, found);
      } else add(equipment, mount.name, found.price.perWeight * itemTons + (found.price.base ?? 0), `${found.price.base ? `${money(found.price.base)} + ` : ""}${money(found.price.perWeight)} x ${itemTons} tons`, found);
    } else if ("perUnitTonAmountSquared" in found.price) {
      const n = mount.amount ?? row.amount?.min ?? 0;
      add(equipment, mount.name, found.price.perUnitTonAmountSquared * (tonsKnown ? tons : 0) * n * n, `${money(found.price.perUnitTonAmountSquared)} x ${tons} x ${n} x ${n}`, found);
    } else if ("perUnitTonSquared" in found.price) {
      add(equipment, mount.name, found.price.perUnitTonSquared * (tonsKnown ? tons * tons : 0), `${money(found.price.perUnitTonSquared)} x ${tons} x ${tons}`, found);
    } else {
      if (itemTons === undefined) skip(mount.name, "its weight could not be worked out", row.id);
      else add(equipment, mount.name, perTonCost(found.price.perTon, itemTons), `${money(found.price.perTon)} x ${Math.ceil(itemTons)} tons`, found);
    }
  }
  // Automatic CASE on a Clan internal structure: 50,000 for each location that holds ammunition or explosive equipment (TechManual p.210, price p.292),
  // read as Mordel reads it (rules/case.ts `automaticCaseLocations`).
  const automatic = automaticCaseLocations(record, items);
  if (automatic.length > 0) {
    const price = priceOf({ id: "case-clan" } as EquipmentRow, record.editionId);
    // Under Master Rules, Revised the book says the automatic CASE costs no weight or slots (p. 136) and prints no price of its own: the table's CASE price is our reading.
    const how = (cost: number) => (edition ? `${money(cost)} (the book prints no separate price for automatic CASE; the table's CASE price is used, our reading)` : money(cost));
    if (price && typeof price.price === "number") for (const loc of automatic) add(equipment, `CASE (${loc})`, price.price, how(price.price), price);
  }
  if (boosters.length > 0) {
    // The set is bought once, at the Jumping MP the player chose (the same on every leg).
    const mp = Math.max(...boosters.map((b) => b.amount ?? catalog.byId(b.equipmentId ?? "")?.amount?.min ?? 1));
    if (tonsKnown) add(equipment, "Mechanical jump boosters", JUMP_BOOSTER_COST.perTonMpSquared * tons * mp * mp, `${money(JUMP_BOOSTER_COST.perTonMpSquared)} x ${tons} x ${mp}^2`, JUMP_BOOSTER_COST);
    else skip("Mechanical jump boosters", "the tonnage is not a positive number");
  }
  const amplifiers = weightLine(record, catalog, "Power amplifiers");
  if (amplifiers !== null && amplifiers > 0) add(equipment, "Power amplifiers", INDUSTRIAL_COST.amplifierPerTon * amplifiers, `${money(INDUSTRIAL_COST.amplifierPerTon)} x ${amplifiers}`, INDUSTRIAL_COST, chassis.engine.type === "ice-low-tech" && pricing?.cost.levelThree !== undefined ? { book: pricing.cost.levelThree.book, page: pricing.cost.levelThree.pages["amplifier"] ?? pricing.cost.levelThree.pricePage } : undefined);
  for (const [kind, group] of jets) {
    const row = own(JUMP_JET_COST.rows, kind);
    // The book's Costs Table counts jump jets in the structural cost (p. 149), which its OmniMech conversion cost is a share of with the equipment: the total is the same.
    // Improved jump jets are on Maximum Tech's list (p. 81) and priced in its cost table (p. 88).
    const firstId = group[0]?.equipmentId;
    const l3 = pricing?.cost.levelThree;
    const fromBook = firstId !== undefined && firstId !== null && l3 !== undefined && (listedLevel("equipment", firstId, ruleset)?.level ?? "standard") !== "standard" ? { book: l3.book, page: l3.pages.jump ?? l3.pricePage } : undefined;
    // The BattleTech Manual squares the product of the tonnage and the jets (p. 84: "(Tons x number of Jet)² x 200"); the later books square the
    // count alone. Its own chart says so, so its own figure stands.
    const squareOfProduct = pricing?.cost.jumpJets === "product-squared";
    if (row && tonsKnown) {
      add(
        edition ? structural : equipment,
        `Jump jets (${kind}, ${group.length})`,
        squareOfProduct ? row.perJetSquared * (tons * group.length) ** 2 : jumpJetCost(row.perJetSquared, group.length, tons),
        squareOfProduct ? `${row.perJetSquared} x (${tons} x ${group.length})^2` : `${row.perJetSquared} x ${group.length}^2 x ${tons}`,
        JUMP_JET_COST,
        fromBook,
      );
      // Sampson's ground-effect jump jets are standard jets modified at double their C-bills (the site's New Equipment page): the jets' cost once more, cited to our figures.
      if (record.mounts.some((m) => m.equipmentId === GROUND_EFFECT_JETS_ID)) {
        const again = squareOfProduct ? row.perJetSquared * (tons * group.length) ** 2 : jumpJetCost(row.perJetSquared, group.length, tons);
        add(edition ? structural : equipment, `Ground-effect modification (${kind}, ${group.length})`, again, `the jets' ${money(again)} again (double their C-bills)`, { cite: { book: SAMPSON_FIGURES_BOOK, page: 1 }, checked: "text" });
      }
    }
  }

  // Land-Air 'Mech conversion equipment, added before the final multiplier
  const sum = (lines: CostLine[]) => lines.reduce((total, l) => total + l.cost, 0);
  const structuralTotal = sum(structural);
  const equipmentTotal = sum(equipment);
  const omni = options.omni ?? record.omni !== undefined;
  // Master Rules, Revised prices the OmniMech as a conversion cost, a quarter of the structural, weapon and equipment cost, added before the final multiplier (p. 149): the same
  // sum as the current 1.25 on the whole, shown as the book shows it.
  const omniShare = edition && omni && !industrial && special?.conversion === undefined ? FINAL_COST.omniFactor - 1 : undefined;
  const baseConversion = special?.gear !== undefined ? special.gear : special?.conversion !== undefined ? conversionCost(special.conversion, structuralTotal + equipmentTotal) : omniShare !== undefined ? conversionCost(omniShare, structuralTotal + equipmentTotal) : 0;
  const gearShare = conversionGearShareOf(record.mounts, catalog);
  const gearCost = tonsKnown ? conversionGearCost(gearShare, structuralTotal + equipmentTotal) : 0;
  const conversion = baseConversion + gearCost;
  const conversionLines: CostLine[] = [];
  if (special?.gear !== undefined) {
    conversionLines.push({ label: "Conversion gear", cost: baseConversion, how: money(special.gear), cite: special.cite, checked: special.checked });
  } else if (special?.conversion !== undefined) {
    conversionLines.push({ label: "Conversion equipment", cost: baseConversion, how: `${special.conversion} x ${money(structuralTotal + equipmentTotal)}`, cite: special.cite, checked: special.checked });
  } else if (pricing && omniShare !== undefined) {
    conversionLines.push({ label: "OmniMech conversion", cost: baseConversion, how: `${omniShare} x ${money(structuralTotal + equipmentTotal)}`, cite: { book: pricing.book, page: pricing.cost.tables.mech }, checked: "page" });
  }
  if (gearShare > 0 && tonsKnown) {
    conversionLines.push({ label: "Conversion gear", cost: gearCost, how: `${String(CONVERSION_GEAR_COST.costFactorPerShare)} x ${String(Math.round(gearShare * 100))}% x ${money(structuralTotal + equipmentTotal)}`, cite: CONVERSION_GEAR_COST.cite, checked: CONVERSION_GEAR_COST.checked });
  }

  // An IndustrialMech: the tonnage is divided by 400 and there is no Omni factor (printed p.285).
  const multiplier = tonsKnown ? (industrial ? finalMultiplier(tons, false, INDUSTRIAL_COST.tonsDivisor) : finalMultiplier(tons, omni && omniShare === undefined)) : 1;
  if (!tonsKnown) skip("Final multiplier", "the tonnage is not a positive number");
  // Good Reputation: 10% more C-bills a level, not on Clan machines (BattleMech Manual p. 84; Campaign Operations p. 226). Known
  // differences from MegaMek, kept: it charges 25% at level 2 where the book gives 20%, and it prices the quirk on 'Mechs only.
  const reputation = quirksOffered(record.editionId) ? reputationFactor(record.quirks, record.techBase === "clan" || record.chassis.base === "clan") : 1;
  const reputationLines: CostLine[] = reputation === 1 ? [] : [{ label: "Good Reputation", cost: 0, how: `x ${String(reputation)}`, cite: { book: "BattleMech Manual", page: 84 }, checked: "text" }];
  // A fan-made Narrow Hull raises the price of the whole 'Mech (data/narrow-hull.ts).
  const hull = narrowHullOf(record.configuration);
  const hullLines: CostLine[] = hull === undefined ? [] : [{ label: hull.name, cost: 0, how: `x ${String(hull.costFactor)}`, cite: NARROW_HULL_CITE, checked: "text" }];
  const total = roundUpCents((structuralTotal + equipmentTotal + conversion) * multiplier * reputation * (hull?.costFactor ?? 1));
  // The box's own sheet prints one total where the edition's book prints none: kept beside ours, with the gap (owner rulings 21 and 28).
  const printed = record.source?.kind === "book" ? record.source.values.cost : undefined;
  return {
    total,
    lines: [...structural, ...equipment, ...conversionLines, ...hullLines, ...reputationLines],
    structural: structuralTotal,
    equipment: equipmentTotal,
    conversion,
    multiplier,
    unpriced,
    notes,
    ...(borrowed === undefined || pricing === undefined ? {} : { borrowed: { book: pricing.book, note: borrowed.note } }),
    ...(printed === undefined ? {} : { printed: { cost: printed, gap: Math.round(printed - total) } }),
  };
}
