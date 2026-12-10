// What the building editor decides before a record is touched: the edit callback type, the equipment on offer and small edits to a record. Pure functions; every book
// figure comes from data/building.ts and rules/building.
import { BUILDING_CLASSES, BUILDING_CLASS_RULES, structuralOptionOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { equipmentAvailable } from "../../rules/availability";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { DEFAULT_LEVEL } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import type { BuildingMount, BuildingRecord } from "../../rules/building/building";
import { armorPointsFor, generatorTonsFor, printedForBuildings, rulesOf } from "../../rules/building/construct";
import { sameHex } from "../../rules/building/layout";
import { EMPLACEMENT_HEX, emplacementBand, maxArmorTons, rowOfType, shapeFor, typesOfClass } from "../../rules/building/make";

/** An edit to a record, and the callback the page hands each panel: edits with the same `field` in a row (one visit to a field) are one Undo step. */
export type BuildingChange = (draft: BuildingRecord) => void;
export type BuildingOnEdit = (change: BuildingChange, field?: string) => void;

/** A mount id no mount of the record has. */
export function freshMountId(record: Pick<BuildingRecord, "mounts">): string {
  for (let n = record.mounts.length + 1; ; n += 1) if (!record.mounts.some((m) => m.id === `mount-${String(n)}`)) return `mount-${String(n)}`;
}

/** The mount for an item put in a hex of the building on a level (the first hex, the ground floor, unless told); an older emplacement's goes in its "guns" list. */
export function mountFor(record: Pick<BuildingRecord, "mounts" | "kind" | "structure">, row: EquipmentRow, at?: { hex?: string; level?: number }): BuildingMount {
  const old = record.kind === "emplacement";
  const hex = at?.hex ?? record.structure?.hexes[0] ?? EMPLACEMENT_HEX;
  return { id: freshMountId(record), equipmentId: row.id, name: row.name, location: old ? "guns" : hex, ...(old ? {} : { level: at?.level ?? 0 }), ...(typeof row.tons === "string" ? { size: 1 } : {}) };
}

/** Unspecified equipment (TO:AR p. 129): filler of the given tons in a hex, on a level. */
export function unspecifiedMount(record: Pick<BuildingRecord, "mounts" | "structure">, tons: number, at?: { hex?: string; level?: number }): BuildingMount {
  return { id: freshMountId(record), equipmentId: null, name: "Unspecified equipment", location: at?.hex ?? record.structure?.hexes[0] ?? EMPLACEMENT_HEX, level: at?.level ?? 0, special: "unspecified", size: tons };
}

/** The catalog rows a building is offered: those printed for buildings and its classification may carry, of its tech base, available at its rules level and year; `keep` stays on offer. */
export function offeredEquipment(record: BuildingRecord, catalog: Catalog, everything = false, keep?: string): EquipmentRow[] {
  const subject = { techBase: record.techBase, year: record.year, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  const rules = rulesOf(record);
  const out: EquipmentRow[] = [];
  for (const base of catalog.all()) {
    const row = catalog.rowFor(base.id, record.editionId) ?? base;
    if (row.kind === "jump-jet") continue;
    if (row.id === keep) {
      out.push(row);
      continue;
    }
    if (!printedForBuildings(row, rules)) continue;
    if (!everything && record.techBase !== "mixed" && row.techBase !== record.techBase) continue;
    if (equipmentAvailable({ ...row, units: ["mech"] }, subject, catalog, everything)) out.push(row);
  }
  return out;
}

/** The classifications the editor offers. */
export const classificationChoices = (): { id: BuildingClassId; label: string }[] => BUILDING_CLASSES.map((c) => ({ id: c.id, label: c.label }));

/** The types a classification offers, with their CF bands, for a select. */
export const typeChoices = (classification: BuildingClassId): { id: BuildingTypeId; label: string; cf: readonly [number, number] }[] =>
  typesOfClass(classification).flatMap((id) => {
    const row = rowOfType(classification, id);
    return row ? [{ id, label: id[0]?.toUpperCase() + id.slice(1), cf: row.cf }] : [];
  });

/** The CF band of a classification and type (1 to 1 where there is none). */
export const cfBandOf = (classification: BuildingClassId, type: BuildingTypeId | null): readonly [number, number] => rowOfType(classification, type)?.cf ?? [1, 1];

/** The CF band of the building's classification and type. */
export const cfBand = (record: BuildingRecord): readonly [number, number] => {
  const s = record.structure;
  return (s?.classification ? rowOfType(s.classification, s.type)?.cf : undefined) ?? emplacementBand(s?.type ?? "light");
};

/** Keeps armor in whole tons under the CF (a Castles Brian's under twice its capital CF), and none where the classification takes none. */
function clampArmor(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  const most = maxArmorTons(draft);
  const tons = Math.min(most, Math.ceil(s.armor / armorPointsFor(draft, 1)));
  s.armor = armorPointsFor(draft, tons);
}

/** Drops what the classification or type no longer allows: options that are not open to it, a bridge's surface, doors and elevators where they are not allowed. */
function tidyStructure(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  const open = (s.options ?? []).filter((id) => {
    const o = structuralOptionOf(id);
    return o !== undefined && (s.classification === null || o.classes.includes(s.classification)) && (o.types === undefined || s.type === null || o.types.includes(s.type));
  });
  if (open.length > 0) s.options = open;
  else delete s.options;
  if (!open.includes("subsurface")) delete s.subsurface;
  if (s.classification !== "bridge") delete s.surface;
  const rules = rulesOf(draft);
  if (rules && !rules.doors) delete s.doors;
  if (rules && !rules.elevators) delete s.elevators;
}

/** Makes the building a classification: its first type, the CF and size held to that type, the equipment kept (the rules check says what no longer fits). */
export function setClassification(draft: BuildingRecord, classification: BuildingClassId): void {
  const s = draft.structure;
  if (!s) return;
  s.classification = classification;
  const types = typesOfClass(classification);
  s.type = types.length === 0 ? null : s.type !== null && types.includes(s.type) ? s.type : (types[0] ?? null);
  fit(draft);
  if (BUILDING_CLASS_RULES[classification].unit === "hexside" || classification === "bridge") s.hexes = shapeFor(classification, s.hexes.length);
  tidyStructure(draft);
  clampArmor(draft);
}

/** Holds CF, levels and hexes to the band and size of the classification and type. */
function fit(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s || s.classification === null) return;
  const row = rowOfType(s.classification, s.type);
  if (!row) return;
  s.cf = Math.min(row.cf[1], Math.max(row.cf[0], s.cf));
  if (row.maxLevels !== undefined) s.levels = Math.min(row.maxLevels, s.levels);
  if (s.classification === "gun-emplacement") s.levels = 1;
  s.levels = Math.max(1, s.levels);
  if (row.maxHexes !== undefined && s.hexes.length > row.maxHexes) relocate(draft, s.hexes.slice(0, row.maxHexes));
}

/** Makes the hexes the building covers; items, doors and elevators in a hex that is gone move to the first hex or go. */
function relocate(draft: BuildingRecord, hexes: string[]): void {
  const s = draft.structure;
  if (!s) return;
  s.hexes = hexes;
  const first = hexes[0] ?? EMPLACEMENT_HEX;
  for (const m of draft.mounts) if (m.location !== "guns" && !hexes.some((h) => sameHex(h, m.location))) m.location = first;
  if (s.doors) s.doors = s.doors.filter((d) => hexes.some((h) => sameHex(h, d.hex)));
  if (s.elevators) s.elevators = s.elevators.filter((e) => hexes.some((h) => sameHex(h, e.hex)));
}

/** Makes the building a type: the CF is held to the type's band and the armor to what the CF allows. */
export function setType(draft: BuildingRecord, type: BuildingTypeId): void {
  const s = draft.structure;
  if (!s) return;
  s.type = type;
  fit(draft);
  clampArmor(draft);
  // A heavy-metal superstructure is for Heavy and Hardened types only.
  tidyStructure(draft);
}

/** Sets the CF within the band of the type. */
export function setCf(draft: BuildingRecord, cf: number): void {
  const s = draft.structure;
  if (!s) return;
  s.cf = Math.round(cf);
  fit(draft);
  clampArmor(draft);
}

/** Sets the levels (a whole number from 1 to the type's most). */
export function setLevels(draft: BuildingRecord, levels: number): void {
  const s = draft.structure;
  if (!s) return;
  s.levels = Math.max(1, Math.round(levels));
  fit(draft);
  for (const m of draft.mounts) if (m.level !== undefined && m.level >= s.levels) m.level = s.levels - 1;
  if (s.elevators) for (const e of s.elevators) {
    e.to = Math.min(e.to, s.levels - 1);
    e.from = Math.min(e.from, e.to);
  }
  if (s.doors) for (const d of s.doors) d.height = Math.min(d.height, s.levels);
}

/** Covers a hex or uncovers it (the building keeps at least one hex, and no more than its type allows). */
export function toggleHex(draft: BuildingRecord, hex: string): void {
  const s = draft.structure;
  if (!s) return;
  const at = s.hexes.findIndex((h) => sameHex(h, hex));
  if (at >= 0) {
    if (s.hexes.length > 1) relocate(draft, s.hexes.filter((_, i) => i !== at));
    return;
  }
  const row = s.classification ? rowOfType(s.classification, s.type) : undefined;
  if (row?.maxHexes !== undefined && s.hexes.length >= row.maxHexes) return;
  s.hexes = [...s.hexes, hex];
}

/** Armor in whole tons: the points are the tons times the rate, never above the CF (TO:AR p. 128). */
export function setArmorTons(draft: BuildingRecord, tons: number): void {
  const s = draft.structure;
  if (!s) return;
  s.armor = armorPointsFor(draft, Math.min(maxArmorTons(draft), Math.max(0, Math.floor(tons))));
}

/** Puts a power generator of the type in the building at the weight the book's formula gives (over the whole complex, when the building has mates), replacing any the building holds.
 * `id` undefined takes the generator off (external grid by default). */
export function setGenerator(draft: BuildingRecord, catalog: Catalog, id: string | undefined, names: { megamek?: string; label: string }, feed?: { hexLevels: number; energyTons: number }): void {
  draft.mounts = draft.mounts.filter((m) => m.generator === undefined);
  if (id === undefined) return;
  const mount: BuildingMount = { id: freshMountId(draft), equipmentId: null, name: names.megamek === undefined ? `${names.label} PowerGenerator` : `${names.megamek} PowerGenerator`, location: draft.structure?.hexes[0] ?? EMPLACEMENT_HEX, level: 0, generator: id };
  draft.mounts.push(mount);
  mount.size = generatorTonsFor(draft, catalog, id, feed);
}

/** Sets a structural option on or off. Choosing one ceiling takes the other off, and subsurface gets a position. */
export function setOption(draft: BuildingRecord, id: string, on: boolean): void {
  const s = draft.structure;
  if (!s) return;
  let rest = (s.options ?? []).filter((o) => o !== id);
  if (on && id === "high-ceiling") rest = rest.filter((o) => o !== "low-ceiling");
  if (on && id === "low-ceiling") rest = rest.filter((o) => o !== "high-ceiling");
  const next = on ? [...rest, id] : rest;
  if (next.length > 0) s.options = next;
  else delete s.options;
  if (id === "subsurface") {
    if (on && s.subsurface === undefined) s.subsurface = { environment: "underground", depth: 1 };
    if (!on) delete s.subsurface;
  }
}

/** A door with a free id. */
export function addDoor(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  const doors = s.doors ?? [];
  let n = doors.length + 1;
  while (doors.some((d) => d.id === `door-${String(n)}`)) n += 1;
  s.doors = [...doors, { id: `door-${String(n)}`, hex: s.hexes[0] ?? EMPLACEMENT_HEX, side: 0, height: 1 }];
}

/** An industrial elevator in the first hex, from the ground to the top level, carrying up to 20 tons or the CF. */
export function addElevator(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  const lifts = s.elevators ?? [];
  let n = lifts.length + 1;
  while (lifts.some((e) => e.id === `elevator-${String(n)}`)) n += 1;
  s.elevators = [...lifts, { id: `elevator-${String(n)}`, hex: s.hexes[0] ?? EMPLACEMENT_HEX, capacity: Math.min(20, s.cf), from: 0, to: Math.max(0, s.levels - 1) }];
}

/** The types a gun emplacement may be (p. 113), with their CF bands. */
export const emplacementTypes = (): { id: BuildingTypeId; label: string; cf: readonly [number, number] }[] => typeChoices("gun-emplacement");

/** Whether an item may sit in a turret: a weapon or equipment item, not ammunition, heat sinks, a generator or filler. */
export const turretable = (m: BuildingMount): boolean => m.generator === undefined && m.special === undefined && m.equipmentId !== null && !/^ammo-/.test(m.equipmentId) && !/heat-sink/.test(m.equipmentId);
