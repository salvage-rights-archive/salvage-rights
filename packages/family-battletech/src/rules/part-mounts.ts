// The structure and armor slot mounts a record needs for its types: one type all over, or patchwork armor (Tactical Operations: AUE p.189),
// each location's type taking its own slots there. Shared by the editor and the file readers.
import { ARMOR, STRUCTURE_TYPES, type ArmorType } from "../data/chassis";
import { armorSpread, armorTypeAt, configurationOf, heavierSlots, partMountBase, patchworkActive, patchworkSlotsFor } from "./mech";
import type { LocationCode, MechRecord } from "./mech";

const PART_TABLES = { structure: STRUCTURE_TYPES, armor: ARMOR } as const;
const armorRow = (type: string) => (Object.hasOwn(ARMOR.types, type) ? ARMOR.types[type] : undefined);

/** Sets the structure or armor type and brings that type's part-slot mounts to the count the type needs: surplus ones go
 * from the unplaced first, then from the highest slot; missing ones are added unplaced. One edit, so Undo is one step. */
export function setPartType(draft: MechRecord, part: "structure" | "armor", type: string): void {
  if (part === "structure") {
    if (draft.chassis.structure !== type) delete draft.chassis.structureTech; // the import's tech base was for the old type
    draft.chassis.structure = type;
  } else {
    draft.chassis.armorType = type;
    syncArmorMounts(draft);
    return;
  }
  bringPartMounts(draft, part, type);
}

/** Sets the percent of the tonnage a Heavier Internal Structure adds (data/heavier-structure.ts), 0 for none, and brings the structure and armor slots to what the types then need. One edit. */
export function setHeavierStructure(draft: MechRecord, percent: number): void {
  if (percent > 0) draft.heavierStructure = percent;
  else delete draft.heavierStructure;
  bringPartMounts(draft, "structure", draft.chassis.structure);
  syncArmorMounts(draft);
}

/** Sets one location's patchwork armor type (Tactical Operations: AUE p.189); the chassis' own type, or none, takes the choice away. One edit. */
export function setPatchwork(draft: MechRecord, location: LocationCode, type: string | null): void {
  const next = { ...draft.patchwork };
  if (type === null || type === draft.chassis.armorType) delete next[location];
  else next[location] = type;
  if (Object.keys(next).length === 0) delete draft.patchwork;
  else draft.patchwork = next;
  syncArmorMounts(draft);
}

/**
 * Brings the armor slot mounts to what the record's armor needs. One type all over: the type's slot count, as `bringPartMounts` does.
 * Patchwork: each location's type takes its own slots in that location (the Patchwork Armor Table), so each slot mount is for a location
 * (`armorFor`); a slot already placed stays where it sits if that location still wants it, an unplaced one goes to a location that does,
 * and surplus ones go. Patchwork entries for a location the body lacks, or that match the chassis' type, are dropped.
 */
export function syncArmorMounts(draft: MechRecord): void {
  const config = configurationOf(draft.configuration);
  if (draft.patchwork) {
    for (const loc of Object.keys(draft.patchwork) as LocationCode[]) {
      const type = draft.patchwork[loc];
      if (type === undefined || type === draft.chassis.armorType || (config && !(loc in config.size))) delete draft.patchwork[loc];
    }
    if (Object.keys(draft.patchwork).length === 0) delete draft.patchwork;
  }
  if (!patchworkActive(draft)) {
    for (const m of draft.mounts) delete m.armorFor;
    bringPartMounts(draft, "armor", draft.chassis.armorType);
    return;
  }
  const wanted = new Map<LocationCode, number>();
  for (const loc of config ? (Object.keys(config.size) as LocationCode[]) : []) {
    const n = patchworkSlotsFor(armorTypeAt(draft, loc), draft.editionId) ?? 0;
    if (n > 0) wanted.set(loc, n);
  }
  const have = new Map<LocationCode, number>();
  const kept = new Set<string>();
  const take = (m: MechRecord["mounts"][number], loc: LocationCode) => {
    m.armorFor = loc;
    kept.add(m.id);
    have.set(loc, (have.get(loc) ?? 0) + 1);
  };
  const mine = draft.mounts.filter((m) => m.part === "armor");
  for (const m of mine) if (m.location !== null && (wanted.get(m.location) ?? 0) > (have.get(m.location) ?? 0)) take(m, m.location);
  for (const m of mine) {
    if (kept.has(m.id) || m.location !== null) continue;
    const loc = [...wanted.keys()].find((l) => (wanted.get(l) ?? 0) > (have.get(l) ?? 0));
    if (loc) take(m, loc);
  }
  draft.mounts = draft.mounts.filter((m) => m.part !== "armor" || kept.has(m.id));
  for (const [loc, n] of wanted) {
    const row = armorRow(armorTypeAt(draft, loc));
    for (let k = have.get(loc) ?? 0; k < n; k++) {
      let id = "";
      for (let i = 1; id === ""; i++) if (!draft.mounts.some((m) => m.id === `armor-${String(i)}`)) id = `armor-${String(i)}`;
      draft.mounts.push({ id, equipmentId: null, part: "armor", name: row?.name ?? "Armor", techBase: partMountBase(row ?? {}, draft.techBase), location: null, slot: null, armorFor: loc });
    }
  }
  for (const m of draft.mounts) {
    const row = m.part === "armor" && m.armorFor !== undefined ? armorRow(armorTypeAt(draft, m.armorFor)) : undefined;
    if (row) m.name = row.name;
  }
}

/** One type all over: brings that type's part-slot mounts to the count it needs. */
function bringPartMounts(draft: MechRecord, part: "structure" | "armor", type: string): void {
  const table = PART_TABLES[part].types;
  const row = Object.hasOwn(table, type) ? table[type] : undefined;
  if (!row) return;
  // An armor with a place for each slot (stealth) keeps to its places: the heavier structure adds none there.
  const slots = row.slots + (part === "armor" && armorSpread(row as ArmorType, draft.configuration) !== undefined ? 0 : heavierSlots(draft, row.slots));
  const mine = draft.mounts.filter((m) => m.part === part);
  for (const m of mine) m.name = row.name;
  if (mine.length > slots) {
    // The surplus comes first from the unplaced, then from the highest slot.
    const order = [...mine].sort((a, b) => Number(a.location !== null) - Number(b.location !== null) || (b.slot ?? -1) - (a.slot ?? -1));
    const gone = new Set(order.slice(0, mine.length - slots).map((m) => m.id));
    draft.mounts = draft.mounts.filter((m) => !gone.has(m.id));
  }
  let have = Math.min(mine.length, slots);
  for (let n = 1; have < slots; n++) {
    const id = `${part}-${n}`;
    if (draft.mounts.some((m) => m.id === id)) continue;
    draft.mounts.push({ id, equipmentId: null, part, name: row.name, techBase: partMountBase(row, draft.techBase), location: null, slot: null });
    have++;
  }
}
