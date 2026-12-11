// The AeroTech editions' ready-made units as records: the figures of data/aero-ready-made.ts laid out as units of the edition whose book prints them, each
// OFFICIAL as printed with its book and page named (owner ruling 15). Nothing is priced or given a Battle Value here: those come from the edition's own
// tables where it has them. A design whose printed figures disagree keeps them (the list row says how, in our words).
import { AERO_READY_MADE, aeroReadyMadeDesigns, aeroReadyMadeId } from "../data/aero-ready-made";
import type { AeroReadyMadeSpec } from "../data/aero-ready-made";
import type { ReadyMadeDesign } from "../data/master-rules";
import { newAeroRecord } from "./aero";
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

/** The builder of an AeroTech edition's list, or undefined for an edition whose books print none the app holds. */
export const aeroReadyMadeBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => AeroRecord) | undefined =>
  editionId === BATTLESPACE ? (designId) => bsReadyMadeOf(designId) : editionId !== undefined && AERO_READY_MADE_EDITIONS.includes(editionId) ? aeroReadyMadeOf : undefined;
