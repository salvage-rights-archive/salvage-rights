// What the older-edition building editor decides before a record is touched: the equipment on offer and small edits. Pure; every figure is in data/building-legacy.ts.
import type { BuildingTypeId } from "../../../data/building";
import { equipmentAvailable } from "../../../rules/availability";
import type { Catalog, EquipmentRow } from "../../../rules/catalog";
import type { BuildingMount, BuildingRecord } from "../../../rules/building/building";
import { bookOfRecord, classifyCf, designOf, fitLegacy, setDesign } from "../../../rules/building/legacy";
import type { LegacyArc } from "../../../rules/building/legacy";
import { shapeFor } from "../../../rules/building/make";
import { DEFAULT_LEVEL } from "../../../rules/levels";
import type { MechRecord } from "../../../rules/mech";
import { freshMountId } from "../edit";

export type { BuildingOnEdit } from "../edit";

/** The rows the record's edition prints and its technology base may carry: weapons and their ammunition (heat sinks are a count, jump jets a 'Mech's). */
export function legacyOffered(record: BuildingRecord, catalog: Catalog): EquipmentRow[] {
  const subject = { techBase: record.techBase, year: null, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  const out: EquipmentRow[] = [];
  for (const base of catalog.all()) {
    const row = catalog.rowFor(base.id, record.editionId) ?? base;
    if (row.kind !== "weapon" && row.kind !== "ammunition") continue;
    if (row.techBase !== record.techBase) continue;
    if (row.infantry !== undefined) continue;
    if (equipmentAvailable({ ...row, units: ["mech"] }, subject, catalog)) out.push(row);
  }
  return out;
}

/** An item put in the building, in the first hex on the ground floor. */
export function addLegacyMount(draft: BuildingRecord, row: EquipmentRow): void {
  const hex = draft.structure?.hexes[0] ?? "0.0,0.0,0.0";
  const mount: BuildingMount = { id: freshMountId(draft), equipmentId: row.id, name: row.name, location: hex, level: 0 };
  draft.mounts.push(mount);
}

export function removeLegacyMount(draft: BuildingRecord, id: string): void {
  draft.mounts = draft.mounts.filter((m) => m.id !== id);
  const design = designOf(draft);
  if (design.arcs !== undefined) {
    delete design.arcs[id];
    setDesign(draft, design);
  }
}

export function setLegacyTurret(draft: BuildingRecord, id: string, on: boolean): void {
  const m = draft.mounts.find((x) => x.id === id);
  if (m === undefined) return;
  if (on) m.turret = true;
  else delete m.turret;
}

export function setLegacyArc(draft: BuildingRecord, id: string, arc: LegacyArc | ""): void {
  const design = designOf(draft);
  const arcs = { ...(design.arcs ?? {}) };
  if (arc === "") delete arcs[id];
  else arcs[id] = arc;
  setDesign(draft, { ...design, arcs });
}

/** The type of the book's table, chosen by name: the starting CF follows (CityTech), or the CF is brought to the lowest of the type's band. */
export function setLegacyType(draft: BuildingRecord, type: BuildingTypeId): void {
  const s = draft.structure;
  const book = bookOfRecord(draft);
  const row = book?.types.find((t) => t.id === type);
  if (s === undefined || row === undefined) return;
  s.type = type;
  s.cf = book?.construction === undefined ? row.start : (row.band?.[0] ?? row.start);
  fitLegacy(draft);
}

export function setLegacyCf(draft: BuildingRecord, cf: number): void {
  const s = draft.structure;
  const book = bookOfRecord(draft);
  if (s === undefined || book === undefined) return;
  s.cf = cf;
  s.type = classifyCf(book, cf);
  fitLegacy(draft);
}

export function setLegacyLevels(draft: BuildingRecord, levels: number): void {
  if (draft.structure) draft.structure.levels = levels;
  fitLegacy(draft);
}

export function setLegacyHexes(draft: BuildingRecord, count: number): void {
  const s = draft.structure;
  if (s === undefined) return;
  s.hexes = shapeFor("standard", count);
  fitLegacy(draft);
}

export function setLegacyBasement(draft: BuildingRecord, levels: number): void {
  setDesign(draft, { ...designOf(draft), basement: levels });
  fitLegacy(draft);
}

/** Whether a record is a gun emplacement (a building that houses weapons). */
export const isEmplacement = (record: BuildingRecord): boolean => record.structure?.classification === "gun-emplacement";
