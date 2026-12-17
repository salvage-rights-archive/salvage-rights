// Pleiades Mechworks' battle armor as squads of the two current Classic editions (data/pleiades-suits.ts): the sheet's figures, at Fan-made level and
// never OFFICIAL. The storage and the fuel tank fill the body's two slots; both arms carry an armored glove.
import type { Catalog } from "./catalog";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { offersPleiadesDesigns, pleiadesDesignId } from "../data/pleiades-designs";
import { pleiadesSuitSpecOf } from "../data/pleiades-suits";

/** One of Pleiades Mechworks' suits as a squad of `editionId`. */
export function pleiadesSuitOf(designId: string, editionId: string, catalog: Catalog): BaRecord {
  const spec = pleiadesSuitSpecOf(designId);
  if (spec === undefined) throw new Error(`${designId}: not one of Pleiades Mechworks' suits`);
  if (!offersPleiadesDesigns(editionId)) throw new Error(`${designId}: ${editionId} does not offer Pleiades Mechworks' designs`);
  const item = (equipmentId: string, size?: number) => ({ id: `${equipmentId}-1`, equipmentId, name: catalog.rowFor(equipmentId, editionId)?.name ?? equipmentId, location: "body", ...(size === undefined ? {} : { size }) });
  return {
    ...newBaRecord({ id: pleiadesDesignId(spec), chassis: spec.chassis, model: spec.model, year: spec.year, weightClass: "pal", troopers: spec.troopers, rulesLevel: "fan-made" }, editionId),
    ground: spec.ground,
    motive: { ...spec.motive },
    manipulators: { la: "armored-glove", ra: "armored-glove" },
    armor: { type: "standard", points: spec.armor, ...(spec.mixed === true ? { techBase: "clan" as const } : {}) },
    mounts: [...(spec.fuelTank === true ? [item("ba-fuel-tank-is")] : []), item("ba-mission-equipment-is", spec.missionKg)],
    notes: { overview: spec.note },
    ...(spec.mixed === true ? { mixed: true as const } : {}),
  };
}
