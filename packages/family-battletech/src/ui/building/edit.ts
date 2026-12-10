// What the building editor decides before a record is touched: the edit callback type, the equipment on offer and small edits to a record. Pure functions; every book
// figure comes from data/building.ts and rules/building.
import { buildingClassOf } from "../../data/building";
import type { BuildingTypeId } from "../../data/building";
import { equipmentAvailable } from "../../rules/availability";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { DEFAULT_LEVEL } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import type { BuildingMount, BuildingRecord } from "../../rules/building/building";
import { armorPointsFor, generatorTonsFor, printedForBuildings } from "../../rules/building/construct";
import { EMPLACEMENT_HEX, emplacementBand, maxArmorTons } from "../../rules/building/make";

/** An edit to a record, and the callback the page hands each panel: edits with the same `field` in a row (one visit to a field) are one Undo step. */
export type BuildingChange = (draft: BuildingRecord) => void;
export type BuildingOnEdit = (change: BuildingChange, field?: string) => void;

/** A mount id no mount of the record has. */
export function freshMountId(record: Pick<BuildingRecord, "mounts">): string {
  for (let n = record.mounts.length + 1; ; n += 1) if (!record.mounts.some((m) => m.id === `mount-${String(n)}`)) return `mount-${String(n)}`;
}

/** The mount for an item put on the emplacement's one hex, on the ground floor. */
export function mountFor(record: Pick<BuildingRecord, "mounts" | "kind">, row: EquipmentRow): BuildingMount {
  const old = record.kind === "emplacement";
  return { id: freshMountId(record), equipmentId: row.id, name: row.name, location: old ? "guns" : EMPLACEMENT_HEX, ...(old ? {} : { level: 0 }) };
}

/** The catalog rows a gun emplacement is offered: those printed for buildings, of its tech base, available at its rules level and year; `keep` stays on offer. */
export function offeredEquipment(record: BuildingRecord, catalog: Catalog, everything = false, keep?: string): EquipmentRow[] {
  const subject = { techBase: record.techBase, year: record.year, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  const out: EquipmentRow[] = [];
  for (const base of catalog.all()) {
    const row = catalog.rowFor(base.id, record.editionId) ?? base;
    if (row.kind === "jump-jet") continue;
    if (row.id === keep) {
      out.push(row);
      continue;
    }
    if (!printedForBuildings(row)) continue;
    if (!everything && record.techBase !== "mixed" && row.techBase !== record.techBase) continue;
    if (equipmentAvailable({ ...row, units: ["mech"] }, subject, catalog, everything)) out.push(row);
  }
  return out;
}

/** Makes the emplacement a type: the CF is held to the type's band and the armor to what the CF allows. */
export function setType(draft: BuildingRecord, type: BuildingTypeId): void {
  const s = draft.structure;
  if (!s) return;
  const [low, high] = emplacementBand(type);
  s.type = type;
  s.cf = Math.min(high, Math.max(low, s.cf));
  clampArmor(draft);
  // A heavy-metal superstructure is for Heavy and Hardened types only.
  if (type === "light" || type === "medium") s.options = (s.options ?? []).filter((o) => o !== "heavy-metal");
}

/** Sets the CF within the band of the type. */
export function setCf(draft: BuildingRecord, cf: number): void {
  const s = draft.structure;
  if (!s) return;
  const [low, high] = emplacementBand(s.type ?? "light");
  s.cf = Math.min(high, Math.max(low, Math.round(cf)));
  clampArmor(draft);
}

/** Keeps armor in whole tons under the CF. */
function clampArmor(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  const most = maxArmorTons(draft);
  const tons = Math.min(most, Math.ceil(s.armor / armorPointsFor(draft, 1)));
  s.armor = armorPointsFor(draft, tons);
}

/** Armor in whole tons: the points are the tons times the rate, never above the CF (TO:AR p. 128). */
export function setArmorTons(draft: BuildingRecord, tons: number): void {
  const s = draft.structure;
  if (!s) return;
  s.armor = armorPointsFor(draft, Math.min(maxArmorTons(draft), Math.max(0, Math.floor(tons))));
}

/** Puts a power generator of the type on the hex, at the weight the book's formula gives, replacing any the hex holds. `id` undefined takes the generator off (external grid by default). */
export function setGenerator(draft: BuildingRecord, catalog: Catalog, id: string | undefined, names: { megamek?: string; label: string }): void {
  draft.mounts = draft.mounts.filter((m) => m.generator === undefined);
  if (id === undefined) return;
  const mount: BuildingMount = { id: freshMountId(draft), equipmentId: null, name: names.megamek === undefined ? `${names.label} PowerGenerator` : `${names.megamek} PowerGenerator`, location: EMPLACEMENT_HEX, level: 0, generator: id };
  draft.mounts.push(mount);
  mount.size = generatorTonsFor(draft, catalog, id);
}

/** Sets a structural option on or off. */
export function setOption(draft: BuildingRecord, id: string, on: boolean): void {
  const s = draft.structure;
  if (!s) return;
  const rest = (s.options ?? []).filter((o) => o !== id);
  const next = on ? [...rest, id] : rest;
  if (next.length > 0) s.options = next;
  else delete s.options;
}

/** The types a gun emplacement may be (p. 113), with their CF bands. */
export const emplacementTypes = (): { id: BuildingTypeId; label: string; cf: readonly [number, number] }[] =>
  (["light", "medium", "heavy", "hardened"] as const).flatMap((id) => {
    const row = buildingClassOf("gun-emplacement")?.types[id];
    return row ? [{ id, label: id[0]?.toUpperCase() + id.slice(1), cf: row.cf }] : [];
  });

/** Whether an item may sit in the turret: a weapon or equipment item, not ammunition, heat sinks or a generator. */
export const turretable = (m: BuildingMount): boolean => m.generator === undefined && m.equipmentId !== null && !/^ammo-/.test(m.equipmentId) && !/heat-sink/.test(m.equipmentId);
