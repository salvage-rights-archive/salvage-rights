// The AeroTech editions' ready-made units as records: the figures of data/aero-ready-made.ts laid out as units of the edition whose book prints them, each
// OFFICIAL as printed with its book and page named (owner ruling 15). Nothing is priced or given a Battle Value here: those come from the edition's own
// tables where it has them. A design whose printed figures disagree keeps them (the list row says how, in our words).
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { AERO_READY_MADE, aeroReadyMadeDesigns, aeroReadyMadeId } from "../data/aero-ready-made";
import type { AeroReadyMadeSpec } from "../data/aero-ready-made";
import { MAGAZINE_AERO_DESIGNS, aeroApocryphalIn, magazineAeroListFor } from "../data/battletechnology-aero";
import type { MagazineAeroSpec } from "../data/battletechnology-aero";
import { battletechnologyBook } from "../data/battletechnology-books";
import { issueInUniverseYear, magazineDesignId } from "../data/battletechnology-designs";
import type { ReadyMadeDesign } from "../data/master-rules";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { markAeroOfficial } from "./aero-checks";
import { bsReadyMadeList, bsReadyMadeOf } from "./battlespace-ready-made";
import { BATTLESPACE } from "./battlespace-section";
import type { Catalog } from "./catalog";

/** The editions that print designs, in the order the books came. */
export const AERO_READY_MADE_EDITIONS: readonly string[] = [...new Set(AERO_READY_MADE.map((spec) => spec.edition))];

/** The rows of an edition's list: empty where the edition's own books print no design the app holds. */
export const aeroReadyMadeList = (editionId: string): readonly ReadyMadeDesign[] => (editionId === BATTLESPACE ? bsReadyMadeList : aeroReadyMadeDesigns(editionId));

function recordOf(spec: AeroReadyMadeSpec, catalog: Catalog): AeroRecord {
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
  return recordOf(spec, catalog);
}

/** The designs BattleTechnology magazine prints that an AeroTech edition takes (data/battletechnology-aero.ts): canon in the FASA-era editions, Licensed non-canon in the later ones. BattleSpace takes none. */
export const aeroMagazineList = (editionId: string): readonly ReadyMadeDesign[] => (editionId === BATTLESPACE ? [] : magazineAeroListFor(editionId));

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
  const record = recordOf({ ...spec, edition: editionId, book: battletechnologyBook(spec.issue) }, catalog);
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
    if (editionId === DEFAULT_AERO_EDITION) {
      record.rulesLevel = "licensed-noncanon";
      record.year = issueInUniverseYear(spec.issue);
    }
  }
  return record;
}

/** The builder of an AeroTech edition's list (its own books' designs and the magazine's), or undefined for an edition whose books print none the app holds. */
export function aeroReadyMadeBuilder(editionId: string | undefined): ((designId: string, catalog: Catalog) => AeroRecord) | undefined {
  if (editionId === undefined) return undefined;
  const own = editionId === BATTLESPACE ? (designId: string) => bsReadyMadeOf(designId) : AERO_READY_MADE_EDITIONS.includes(editionId) ? aeroReadyMadeOf : undefined;
  const magazine = aeroMagazineList(editionId);
  if (own === undefined && magazine.length === 0) return undefined;
  const magazineIds = new Set(magazine.map((design) => design.id));
  return (designId, catalog) => {
    const spec = magazineIds.has(designId) ? MAGAZINE_AERO_DESIGNS.find((one) => magazineDesignId(one) === designId) : undefined;
    if (spec !== undefined) return magazineAeroRecord(spec, editionId, catalog);
    if (own === undefined) throw new Error(`${designId}: no builder in ${editionId}`);
    return own(designId, catalog);
  };
}
