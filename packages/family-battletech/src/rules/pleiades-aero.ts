// Pleiades Mechworks' aerospace designs (data/pleiades-aero.ts) as units of the current AeroTech rules, the only aerospace edition in force since the posts
// went up: Fan-made, never OFFICIAL, the post their book at page 1.
import { DEFAULT_AERO_EDITION } from "../data/aero";
import type { ReadyMadeDesign } from "../data/master-rules";
import { PLEIADES_AERO, pleiadesAeroId } from "../data/pleiades-aero";
import type { PleiadesAeroSpec } from "../data/pleiades-aero";
import type { AeroPlace } from "../data/aero-ready-made";
import type { AeroRecord } from "./aero";
import { aeroSpecRecord } from "./aero-ready-made";
import type { Catalog } from "./catalog";

export { pleiadesAeroId };

/** The AeroTech editions that offer the designs: the current rules alone. */
export const offersPleiadesAero = (editionId: string): boolean => editionId === DEFAULT_AERO_EDITION;

/** A design as a unit of the current rules: the sheet's figures, its wing guns that fire aft marked so, its life boats and escape pods in the hull. */
export function pleiadesAeroRecord(spec: PleiadesAeroSpec, catalog: Catalog): AeroRecord {
  const { mounts, boats, pods } = spec;
  const record = aeroSpecRecord(
    {
      edition: DEFAULT_AERO_EDITION, book: spec.book, page: 1, chassis: spec.chassis, model: spec.model, unitType: spec.unitType, year: spec.year, tons: spec.tons, safe: spec.safe, fuelTons: spec.fuelTons,
      armor: spec.armor, heatSinks: spec.heatSinks,
      ...(spec.shape === undefined ? {} : { shape: spec.shape }),
      ...(spec.use === undefined ? {} : { use: spec.use }),
      ...(spec.si === undefined ? {} : { si: spec.si }),
      ...(spec.crew === undefined ? {} : { crew: spec.crew }),
      ...(spec.quarters === undefined ? {} : { quarters: spec.quarters }),
      ...(spec.notes === undefined ? {} : { notes: spec.notes }),
      mounts: mounts.map(([arc, id, amount]): AeroPlace => (amount === undefined ? [arc, id] : [arc, id, amount])),
      bays: spec.bays.map((bay) => ({ ...bay })),
    },
    catalog,
  );
  delete record.official;
  record.id = pleiadesAeroId(spec);
  record.rulesLevel = "fan-made";
  mounts.forEach(([, , , rear], i) => {
    const mount = record.mounts[i];
    if (rear === "rear" && mount !== undefined) mount.aft = true;
  });
  for (const [stem, many] of [["lifeboat-aerospace-is", boats], ["escape-pod-aerospace-is", pods]] as const) {
    const row = catalog.byId(stem);
    for (let i = 0; i < many; i += 1) record.mounts.push({ id: `m${String(record.mounts.length + 1)}`, equipmentId: stem, name: row?.name ?? stem, arc: "FU" });
  }
  record.notes = { ...record.notes, credit: spec.note, ...(spec.slips === undefined || spec.slips.length === 0 ? {} : { slips: spec.slips.join(" ") }) };
  return record;
}

/** The designs the current rules offer, each as a ready-made row grouped under its post. */
export function pleiadesAeroListFor(editionId: string): readonly ReadyMadeDesign[] {
  if (!offersPleiadesAero(editionId)) return [];
  return PLEIADES_AERO.map((spec) => ({
    id: pleiadesAeroId(spec), name: spec.name, sheet: 1, book: spec.book, section: "DropShips", year: spec.year, official: false, fanMade: true, note: spec.note,
    ...(spec.slips === undefined ? {} : { slips: spec.slips }),
  }));
}

/** The unit of a Pleiades aerospace design by its id, or undefined where the id is not one of them. */
export function pleiadesAeroOf(designId: string, catalog: Catalog): AeroRecord | undefined {
  const spec = PLEIADES_AERO.find((one) => pleiadesAeroId(one) === designId);
  return spec === undefined ? undefined : pleiadesAeroRecord(spec, catalog);
}
