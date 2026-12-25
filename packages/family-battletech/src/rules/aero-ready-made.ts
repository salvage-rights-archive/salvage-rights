// The AeroTech editions' ready-made units as records: the figures of data/aero-ready-made.ts laid out as units of the edition whose book prints them, each
// OFFICIAL as printed with its book and page named (owner ruling 15). Nothing is priced or given a Battle Value here: those come from the edition's own
// tables where it has them. A design whose printed figures disagree keeps them (the list row says how, in our words).
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { AERO_READY_MADE, aeroReadyMadeDesigns, aeroReadyMadeId } from "../data/aero-ready-made";
import type { AeroReadyMadeSpec } from "../data/aero-ready-made";
import { MAGAZINE_AERO_DESIGNS, aeroApocryphalIn, magazineAeroListFor } from "../data/battletechnology-aero";
import { AERO_EDITIONS, aeroFigures, aeroTypesFor } from "../data/aero";
import type { MagazineAeroSpec } from "../data/battletechnology-aero";
import { battletechnologyBook } from "../data/battletechnology-books";
import { issueInUniverseYear, issueYear, magazineDesignId, magazineEditionsOf } from "../data/battletechnology-designs";
import type { ReadyMadeDesign } from "../data/master-rules";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { markAeroOfficial } from "./aero-checks";
import { bsFromAero, bsLacksIn } from "./battlespace-copy";
import { bsReadyMadeList, bsReadyMadeOf } from "./battlespace-ready-made";
import { magazineLargeListFor, magazineLargeOf } from "./battletechnology-large";
import { BATTLESPACE } from "./battlespace-section";
import { pleiadesAeroListFor, pleiadesAeroOf } from "./pleiades-aero";
import { sampsonAeroListFor, sampsonAeroOf } from "./sampson-aero";
import type { Catalog } from "./catalog";

/** The editions that print designs, in the order the books came. */
export const AERO_READY_MADE_EDITIONS: readonly string[] = [...new Set(AERO_READY_MADE.map((spec) => spec.edition))];

/** The rows of an edition's list: empty where the edition's own books print no design the app holds. */
export const aeroReadyMadeList = (editionId: string): readonly ReadyMadeDesign[] => (editionId === BATTLESPACE ? bsReadyMadeList : aeroReadyMadeDesigns(editionId));

/** A spec of data/aero-ready-made.ts as a record of its edition, marked OFFICIAL with its book and page (a caller that builds a fan-made design removes the mark). */
export function aeroSpecRecord(spec: AeroReadyMadeSpec, catalog: Catalog): AeroRecord {
  const record = newAeroRecord(
    {
      id: aeroReadyMadeId(spec),
      chassis: spec.chassis,
      model: spec.model,
      unitType: spec.unitType,
      ...(spec.shape === undefined ? {} : { shape: spec.shape }),
      ...(spec.use === undefined ? {} : { use: spec.use }),
      techBase: spec.techBase ?? "inner-sphere",
      year: spec.year ?? null,
      tons: spec.tons,
      safeThrust: spec.safe,
    },
    spec.edition,
  );
  if (spec.si !== undefined) record.si = spec.si;
  if (spec.engine !== undefined) record.engine = { type: spec.engine };
  if (spec.vstol === true) record.vstol = true;
  record.fuelTons = spec.fuelTons;
  record.armor = { type: spec.armor.type, tons: spec.armor.tons, points: { ...spec.armor.points } };
  record.heatSinks = { ...spec.heatSinks };
  if (spec.systems !== undefined) record.systems = { ...spec.systems };
  if (spec.crew !== undefined) record.crew = spec.crew;
  if (spec.bays !== undefined) record.bays = spec.bays.map((bay) => ({ ...bay }));
  if (spec.quarters !== undefined) record.quarters = { ...spec.quarters };
  record.mounts = spec.mounts.map(([arc, equipmentId, amount], i) => {
    const row = catalog.rowFor(equipmentId, spec.edition) ?? catalog.byId(equipmentId);
    return { id: `m${String(i + 1)}`, equipmentId, name: row?.name ?? equipmentId, arc, ...(amount === undefined ? {} : { amount }) };
  });
  if (spec.notes !== undefined) record.notes = { ...spec.notes };
  markAeroOfficial(record, spec.book, spec.page);
  return record;
}

/** One design of an edition's list as the unit it is, found by the id the list offers (never by a place in the list); a fresh id is the caller's to give. */
export function aeroReadyMadeOf(designId: string, catalog: Catalog): AeroRecord {
  const spec = AERO_READY_MADE.find((one) => aeroReadyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the AeroTech editions' printed designs`);
  return aeroSpecRecord(spec, catalog);
}

/** Whether BattleSpace builds the design's unit type at its weight (a fighter of 20 to 100 tons, a DropShip), by the Rulebook's conversion of AeroTech craft (pp. 78-79). It holds no conventional fighter. */
export function bsBuilds(spec: Pick<MagazineAeroSpec, "unitType" | "shape" | "tons">): boolean {
  const row = aeroTypesFor(BATTLESPACE).find((one) => one.type === spec.unitType);
  if (row === undefined) return false;
  const { min, max } = aeroFigures(row, spec.shape).weight;
  return (min === undefined || spec.tons >= min) && (max === undefined || spec.tons <= max);
}

const bsCanon = (spec: Pick<MagazineAeroSpec, "issue">): boolean => magazineEditionsOf(issueYear(spec.issue), AERO_EDITIONS.filter((edition) => edition.id === BATTLESPACE)).canon.includes(BATTLESPACE);

const bsHasType = (spec: Pick<MagazineAeroSpec, "unitType">): boolean => aeroTypesFor(BATTLESPACE).some((one) => one.type === spec.unitType);

/** The magazines' fighters and DropShips BattleSpace takes (its printing year is not before the issue year), by the Rulebook's conversion: canon there, but apocryphal where its weights leave the
 * design out, as the 15-ton Gadfly's do (owner ruling 2026-12-25). */
const bsConvertedList = (): readonly ReadyMadeDesign[] =>
  MAGAZINE_AERO_DESIGNS.filter((spec) => bsHasType(spec) && bsCanon(spec)).map((spec) => ({
    id: magazineDesignId(spec),
    name: spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`,
    sheet: spec.page,
    book: battletechnologyBook(spec.issue),
    section: spec.unitType === "dropship" ? "DropShips" : "Fighters",
    ...(spec.slips === undefined ? {} : { slips: spec.slips }),
    ...(bsBuilds(spec) ? {} : { official: false, apocryphal: true as const }),
  }));

/** The designs BattleTechnology magazine prints that an AeroTech edition takes (data/battletechnology-aero.ts, data/battletechnology-large.ts): canon in the FASA-era editions, Licensed non-canon in the later ones; BattleSpace takes the fighters, the DropShip and the two large craft, as canon. */
export const aeroMagazineList = (editionId: string): readonly ReadyMadeDesign[] => [
  ...(editionId === BATTLESPACE ? bsConvertedList() : magazineAeroListFor(editionId)),
  ...magazineLargeListFor(editionId),
];

/** One of the magazine's fighters or its DropShip as a unit of BattleSpace, by the Rulebook's conversion (pp. 78-79): the AeroTech statistics the page prints are carried over (Safe Thrust, the Overthrust as
 * Maximum Thrust, the fuel), the weapons are rebuilt as bays of the Master Weapons Table in the Weapon Location Table's arcs, a fighter's armor is one Armor Value (the points but the cockpit's over 4 and 10), and a
 * DropShip's three armor values are its nose, wing and engine armor with a quarter of its structure, over ten. Canon there, OFFICIAL as printed. */
export function magazineBsConvertedRecord(spec: MagazineAeroSpec, catalog: Catalog): AeroRecord {
  const book = battletechnologyBook(spec.issue);
  const base = aeroSpecRecord({ ...spec, edition: spec.unitType === "dropship" ? "aerotech-1986" : "compendium-1990", book }, catalog);
  const record: AeroRecord = { ...structuredClone(base), id: magazineDesignId(spec), editionId: BATTLESPACE };
  // The DropShip's armor is converted here (the general copy leaves a large craft's armor to the player), so its "no value is converted" line does not apply.
  const lacks = bsLacksIn(base, catalog).filter((lack) => !(spec.unitType === "dropship" && lack.what.startsWith("The armor points")));
  const section = bsFromAero(base, catalog);
  record.bs = section;
  record.mounts = [];
  record.armor = { type: "standard", tons: 0, points: {} };
  if (spec.unitType === "dropship") {
    // Armor Conversion Table (p. 79), divided by ten as p. 78 says; the structure's 25 percent is of the sheet's Structural Integrity (our reading: the book does not say what structure is) and moves no value.
    const value = (key: string): number => spec.armor.points[key] ?? 0;
    const structure = (spec.si ?? 0) / 4;
    const facing = (armor: number): number => Math.round(Math.round(((armor + structure) / 10) * 1e6) / 1e6);
    section.armor = { Fore: facing(value("NO")), Side: facing(Math.max(value("LW"), value("RW"))), Aft: facing(value("EN")) };
    section.heatSinks = spec.heatSinks.count;
    record.notes.armor = "BattleSpace has three armor values for a DropShip: the sheet's nose, each wing and engine armor with a quarter of its Structural Integrity, over ten (p. 79). The fuselage armor has no BattleSpace facing and is not carried.";
  }
  record.notes.conversion = `Converted by BattleSpace pp. 78-79, from the AeroTech statistics the page prints. ${lacks.map((lack) => `${lack.what}${lack.why === undefined ? "" : ` (${lack.why})`}`).join("; ")}`;
  record.year = issueInUniverseYear(spec.issue);
  if (bsBuilds(spec)) markAeroOfficial(record, book, spec.page);
  else delete record.official;
  return record;
}

/** AeroTech's six armor areas as the four facings of the later books: AeroTech 2's Armor Facing Table (p. 50) gives the nose the nose, the cockpit and a quarter of the fuselage, each wing its
 * wing and a quarter of the fuselage, and the aft the engine and a quarter of the fuselage, and the text under it rounds fractions up. */
export function fourFacings(six: Readonly<Record<string, number>>): Record<string, number> {
  const share = (six.FU ?? 0) / 4;
  const up = (n: number): number => Math.ceil(Math.round(n * 1e6) / 1e6);
  return { NO: up((six.NO ?? 0) + (six.CP ?? 0) + share), LW: up((six.LW ?? 0) + share), RW: up((six.RW ?? 0) + share), AF: up((six.EN ?? 0) + share) };
}

/** One of the magazine's designs as a unit of `editionId`: OFFICIAL as printed, naming the issue and its page, where the edition's book is FASA-era; at Licensed non-canon with no mark where it
 * is not; the current edition, which has levels and asks a year of such a unit, gets the level and the masthead's in-universe year, the date its stats are given as of. */
export function magazineAeroRecord(spec: MagazineAeroSpec, editionId: string, catalog: Catalog): AeroRecord {
  const record = aeroSpecRecord({ ...spec, year: issueInUniverseYear(spec.issue), edition: editionId, book: battletechnologyBook(spec.issue) }, catalog);
  record.id = magazineDesignId(spec);
  // The sheets print AeroTech's six armor areas; an edition with four facings takes them by AeroTech 2's own conversion.
  if ("FU" in record.armor.points && !locationsOf(record).armor.includes("FU")) {
    record.armor.points = fourFacings(record.armor.points);
    record.notes.armor = "The sheet prints AeroTech's armor areas (cockpit, fuselage and engine among them). This edition has four facings, so the points are carried over by AeroTech 2's Armor Facing Table (p. 50), fractions rounded up; the cockpit's free points go to the nose, and the facings can add to more than the armor bought, which the armor check says.";
    // The mark names the design as it now stands.
    markAeroOfficial(record, battletechnologyBook(spec.issue), spec.page);
  }
  if (aeroApocryphalIn(spec, editionId)) {
    delete record.official;
    // Levels belong to the current edition alone (AeroRecord.rulesLevel): AeroTech 2: Revised has none, so there the unit is simply not marked OFFICIAL.
    if (editionId === DEFAULT_AERO_EDITION) record.rulesLevel = "licensed-noncanon";
  }
  return record;
}

/** The builder of an AeroTech edition's list (its own books' designs, the magazine's, Sampson Mechanized Industries' from the Archaeology-TRO and Pleiades Mechworks'), or undefined for an edition whose books print none the app holds. */
export function aeroReadyMadeBuilder(editionId: string | undefined): ((designId: string, catalog: Catalog) => AeroRecord) | undefined {
  if (editionId === undefined) return undefined;
  const own = editionId === BATTLESPACE ? (designId: string) => bsReadyMadeOf(designId) : AERO_READY_MADE_EDITIONS.includes(editionId) ? aeroReadyMadeOf : undefined;
  const magazine = aeroMagazineList(editionId);
  const sampson = sampsonAeroListFor(editionId);
  const pleiades = pleiadesAeroListFor(editionId);
  if (own === undefined && magazine.length === 0 && sampson.length === 0 && pleiades.length === 0) return undefined;
  const pleiadesIds = new Set(pleiades.map((design) => design.id));
  const magazineIds = new Set(magazine.map((design) => design.id));
  const sampsonIds = new Set(sampson.map((design) => design.id));
  return (designId, catalog) => {
    if (pleiadesIds.has(designId)) {
      const made = pleiadesAeroOf(designId, catalog);
      if (made !== undefined) return made;
    }
    if (sampsonIds.has(designId)) {
      const made = sampsonAeroOf(designId, catalog, editionId);
      if (made !== undefined) return made;
    }
    if (magazineIds.has(designId)) {
      const large = magazineLargeOf(designId, editionId, catalog);
      if (large !== undefined) return large;
      const spec = MAGAZINE_AERO_DESIGNS.find((one) => magazineDesignId(one) === designId);
      if (spec !== undefined) return editionId === BATTLESPACE ? magazineBsConvertedRecord(spec, catalog) : magazineAeroRecord(spec, editionId, catalog);
    }
    if (own === undefined) throw new Error(`${designId}: no builder in ${editionId}`);
    return own(designId, catalog);
  };
}
