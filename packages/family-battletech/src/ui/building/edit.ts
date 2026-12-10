// What the building editor decides before a record is touched: the edit callback type, the equipment on offer and small edits to a record. Pure functions; every book
// figure comes from data/building.ts and rules/building.
import { BUILDING_CLASSES, BUILDING_CLASS_RULES, structuralOptionOf } from "../../data/building";
import { MOBILE_CLASSES, MOBILE_MIN_HEXES, MOBILE_TYPES, mobileClassOf, mobileMotiveOf, mobileTypeRow } from "../../data/mobile-structure";
import type { MobileMotiveId, MobilePowerId } from "../../data/mobile-structure";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { equipmentAvailable } from "../../rules/availability";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { DEFAULT_LEVEL } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import type { BuildingMount, BuildingRecord } from "../../rules/building/building";
import { armorPointsFor, generatorTonsFor, printedForBuildings, rulesOf } from "../../rules/building/construct";
import { deckKindOf, suggestedSpan } from "../../rules/building/decks";
import { neighbour, sameHex } from "../../rules/building/layout";
import { isQuarter } from "../../rules/building/mobile";
import { EMPLACEMENT_HEX, emplacementBand, maxArmorTons, rowOfType, shapeFor, typesOfClass } from "../../rules/building/make";

/** An edit to a record, and the callback the page hands each panel: edits with the same `field` in a row (one visit to a field) are one Undo step. */
export type BuildingChange = (draft: BuildingRecord) => void;
export type BuildingOnEdit = (change: BuildingChange, field?: string) => void;

/** A mount id no mount of the record has. */
export function freshMountId(record: Pick<BuildingRecord, "mounts">): string {
  for (let n = record.mounts.length + 1; ; n += 1) if (!record.mounts.some((m) => m.id === `mount-${String(n)}`)) return `mount-${String(n)}`;
}

/** The mount for an item put in a hex of the building on a level (the first hex, the ground floor, unless told); an older emplacement's goes in its "guns" list. */
export function mountFor(record: Pick<BuildingRecord, "mounts" | "kind" | "structure">, row: EquipmentRow, at?: { hex?: string; level?: number; radius?: number }): BuildingMount {
  const old = record.kind === "emplacement";
  const hex = at?.hex ?? record.structure?.hexes[0] ?? EMPLACEMENT_HEX;
  // A flight deck or landing deck covers several hexes (TO:AUE pp. 124, 130): offer the line or disc that fits from the hex chosen; the rules check says where it does not.
  const span = old ? [] : suggestedSpan(deckKindOf(row.id), hex, record.structure?.hexes ?? [], at?.radius);
  return { id: freshMountId(record), equipmentId: row.id, name: row.name, location: old ? "guns" : hex, ...(old ? {} : { level: at?.level ?? 0 }), ...(span.length > 0 ? { span } : {}), ...(typeof row.tons === "string" ? { size: 1 } : {}) };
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
export const classificationChoices = (mobile = false): { id: BuildingClassId; label: string }[] => (mobile ? MOBILE_TYPES.map((c) => ({ id: c.id, label: c.label })) : BUILDING_CLASSES.map((c) => ({ id: c.id, label: c.label })));

/** The size and CF row of the record's classification and type: the Mobile Structure Types Table for a mobile structure (TO:AUE p. 76), else TO:AR p. 113. */
export const typeRowOf = (s: NonNullable<BuildingRecord["structure"]>): { cf: readonly [number, number]; maxHexes?: number; maxLevels?: number } | undefined =>
  s.mobile !== undefined ? mobileTypeRow(s.classification, s.type) : s.classification ? rowOfType(s.classification, s.type) : undefined;

/** The types a classification offers, with their CF bands, for a select. */
export const typeChoices = (classification: BuildingClassId, mobile = false): { id: BuildingTypeId; label: string; cf: readonly [number, number] }[] =>
  (mobile ? (Object.keys(mobileClassOf(classification)?.types ?? {}) as BuildingTypeId[]) : typesOfClass(classification)).flatMap((id) => {
    const row = mobile ? mobileTypeRow(classification, id) : rowOfType(classification, id);
    return row ? [{ id, label: id[0]?.toUpperCase() + id.slice(1), cf: row.cf }] : [];
  });

/** The CF band of a classification and type (1 to 1 where there is none). */
export const cfBandOf = (classification: BuildingClassId, type: BuildingTypeId | null): readonly [number, number] => rowOfType(classification, type)?.cf ?? [1, 1];

/** The CF band of the building's classification and type. */
export const cfBand = (record: BuildingRecord): readonly [number, number] => {
  const s = record.structure;
  return (s ? typeRowOf(s)?.cf : undefined) ?? emplacementBand(s?.type ?? "light");
};

/** Keeps armor in whole tons under the CF (a Castles Brian's under twice its capital CF), and none where the classification takes none. */
function clampArmor(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  // A mobile structure keeps its points, whatever they are, up to its CF and only on a Fortress (TO:AUE p. 82).
  if (s.mobile !== undefined) {
    s.armor = s.classification === "fortress" ? Math.max(0, Math.min(s.cf, Math.round(s.armor))) : 0;
    return;
  }
  const most = maxArmorTons(draft);
  const tons = Math.min(most, Math.ceil(s.armor / armorPointsFor(draft, 1)));
  s.armor = armorPointsFor(draft, tons);
}

/** Drops what the classification or type no longer allows: options that are not open to it, a bridge's surface, doors and elevators where they are not allowed. */
function tidyStructure(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  if (s.mobile !== undefined) {
    delete s.options;
    delete s.subsurface;
    delete s.surface;
    delete s.doors;
    delete s.elevators;
    return;
  }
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
  if (s.mobile !== undefined && !MOBILE_CLASSES.includes(classification)) return;
  s.classification = classification;
  const types = s.mobile !== undefined ? (Object.keys(mobileClassOf(classification)?.types ?? {}) as BuildingTypeId[]) : typesOfClass(classification);
  s.type = types.length === 0 ? null : s.type !== null && types.includes(s.type) ? s.type : (types[0] ?? null);
  fit(draft);
  if (s.mobile === undefined && (BUILDING_CLASS_RULES[classification].unit === "hexside" || classification === "bridge")) s.hexes = shapeFor(classification, s.hexes.length);
  // A Fortress cannot fly (TO:AUE p. 76).
  if (s.mobile !== undefined && !(mobileClassOf(classification)?.motives ?? []).includes(s.mobile.motive)) setMotive(draft, "ground");
  tidyStructure(draft);
  clampArmor(draft);
}

/** Holds CF, levels and hexes to the band and size of the classification and type. */
function fit(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s || s.classification === null) return;
  const row = typeRowOf(s);
  if (!row) return;
  s.cf = Math.min(row.cf[1], Math.max(row.cf[0], s.cf));
  if (row.maxLevels !== undefined) s.levels = Math.min(row.maxLevels, s.levels);
  if (s.classification === "gun-emplacement" && s.mobile === undefined) s.levels = 1;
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
  if (s.mobile?.linkages) {
    s.mobile.linkages = s.mobile.linkages.filter((l) => hexes.some((h) => sameHex(h, l)));
    if (s.mobile.linkages.length === 0) delete s.mobile.linkages;
  }
  if (s.mobile?.fuelHexes) {
    s.mobile.fuelHexes = s.mobile.fuelHexes.filter((l) => hexes.some((h) => sameHex(h, l)));
    if (s.mobile.fuelHexes.length === 0) delete s.mobile.fuelHexes;
  }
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
    if (s.hexes.length > (s.mobile === undefined ? 1 : MOBILE_MIN_HEXES)) relocate(draft, s.hexes.filter((_, i) => i !== at));
    return;
  }
  const row = typeRowOf(s);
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

// ---- Scope C: mobile structures (TO:AUE pp. 75-86) ------------------------------------------------------------------------------------------------------------

/** Makes a building a mobile structure: a Building, Hangar or Fortress (the classification kept where it is one), at least two hexes, ground motive and fusion power at 1 MP to start. What
 * only a static building has (generator, doors, elevators, options, complex) is dropped. */
export function makeMobile(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s || s.mobile !== undefined) return;
  s.mobile = { motive: "ground", power: "fusion", mp: 1 };
  s.classification = s.classification !== null && MOBILE_CLASSES.includes(s.classification) ? s.classification : "standard";
  const types = Object.keys(mobileClassOf(s.classification)?.types ?? {}) as BuildingTypeId[];
  s.type = s.type !== null && types.includes(s.type) ? s.type : (types[0] ?? null);
  draft.mounts = draft.mounts.filter((m) => m.generator === undefined);
  delete draft.complex;
  delete s.military;
  delete s.fuelHours;
  if (s.hexes.length < MOBILE_MIN_HEXES) {
    const first = s.hexes[0] ?? EMPLACEMENT_HEX;
    s.hexes = [first, neighbour(first, 2) ?? first];
  }
  fit(draft);
  tidyStructure(draft);
  clampArmor(draft);
}

/** Takes the mobile section off: the record is a static building again, with no equipment changed. */
export function makeStatic(draft: BuildingRecord): void {
  const s = draft.structure;
  if (!s) return;
  delete s.mobile;
  fit(draft);
  clampArmor(draft);
}

/** Sets the motive system; the MP is held to what it allows (TO:AUE p. 78). */
export function setMotive(draft: BuildingRecord, motive: MobileMotiveId): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  m.motive = motive;
  const most = mobileMotiveOf(motive)?.maxMp ?? m.mp;
  m.mp = Math.min(m.mp, most);
  if (motive === "submersible") delete m.sealed;
}
export function setPower(draft: BuildingRecord, power: MobilePowerId): void {
  const m = draft.structure?.mobile;
  if (m) m.power = power;
}
/** Sets the maximum MP in quarter points, between a quarter and what the motive system allows. */
export function setMp(draft: BuildingRecord, mp: number): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  const most = mobileMotiveOf(m.motive)?.maxMp ?? mp;
  const quarter = isQuarter(mp) ? mp : Math.round(mp * 4) / 4;
  m.mp = Math.min(most, Math.max(0.25, quarter));
}
/** Sets the operating range in kilometres (none for 0 or less). */
export function setRange(draft: BuildingRecord, km: number): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  if (km > 0) m.rangeKm = Math.round(km);
  else delete m.rangeKm;
}
export function setSealed(draft: BuildingRecord, on: boolean): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  if (on) m.sealed = true;
  else delete m.sealed;
}
/** Puts a modular structure linkage in a hex or takes it out (TO:AUE p. 81). */
export function toggleLinkage(draft: BuildingRecord, hex: string): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  const has = (m.linkages ?? []).some((h) => sameHex(h, hex));
  const next = has ? (m.linkages ?? []).filter((h) => !sameHex(h, hex)) : [...(m.linkages ?? []), hex];
  if (next.length > 0) m.linkages = next;
  else delete m.linkages;
}
/** Keeps the fuel in a hex or spreads it back over all of them (TO:AUE p. 80). */
export function toggleFuelHex(draft: BuildingRecord, hex: string): void {
  const m = draft.structure?.mobile;
  if (!m) return;
  const has = (m.fuelHexes ?? []).some((h) => sameHex(h, hex));
  const next = has ? (m.fuelHexes ?? []).filter((h) => !sameHex(h, hex)) : [...(m.fuelHexes ?? []), hex];
  if (next.length > 0) m.fuelHexes = next;
  else delete m.fuelHexes;
}
/** Armor in points, whole points up to the CF, on a Fortress (TO:AUE p. 82). */
export function setArmorPoints(draft: BuildingRecord, points: number): void {
  const s = draft.structure;
  if (!s) return;
  s.armor = points;
  clampArmor(draft);
}
