// The Combined Unit List's naming rule (owner, 2026-12-22). Two 'Mechs of one chassis and model name are the same design only when their layouts
// agree: armor type, structure type, engine type and rating, and every weapon and item by its location (the location, not the slot in it; an
// item that fires to the rear differs from one that fires forward). A design whose name another design of a different layout already holds is
// renamed with the next number (ARC-3R, ARC-3R2, ARC-3R3), as mordel.net's own list does. And a design whose layout another model of the same
// chassis already has is that model: the player is told and offered it, and may keep their own all the same.
import type { MechRecord } from "./mech";

const plain = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The layout of a 'Mech as the rule compares it: one string, equal for two designs exactly when the rule calls them the same. */
export function layoutKey(record: MechRecord): string {
  const { chassis } = record;
  const patchwork = Object.entries(record.patchwork ?? {})
    .map(([loc, type]) => `${loc}=${type}`)
    .sort();
  const items = new Map<string, number>();
  for (const mount of record.mounts) {
    // The slots the structure and armor types take are said by those types; an item held in a hand-held weapon goes with that weapon.
    if (mount.part !== undefined || mount.heldIn !== undefined) continue;
    const key = `${mount.location ?? "-"}${mount.rear === true ? "(R)" : ""}:${mount.equipmentId ?? plain(mount.name)}`;
    items.set(key, (items.get(key) ?? 0) + 1);
  }
  return JSON.stringify([
    record.tons,
    chassis.armorType,
    patchwork,
    chassis.structure,
    chassis.engine.type,
    chassis.engine.rating,
    [...items].map(([key, n]) => `${key}x${String(n)}`).sort(),
  ]);
}

/** Whether two names are the same chassis, ignoring case, spaces and punctuation. */
export const sameChassis = (a: string, b: string): boolean => plain(a) === plain(b);
/** Whether two models are the same name, ignoring case, spaces and punctuation. */
export const sameModel = (a: string, b: string): boolean => plain(a) === plain(b);

/** The model's next free name: ARC-3R -> ARC-3R2, then ARC-3R3. A model that ends in a digit takes a hyphen first (MAD-3 -> MAD-3-2), so the number stays readable. */
export function nextModel(model: string, taken: readonly string[]): string {
  const used = new Set(taken.map(plain));
  const base = model.trim();
  const join = /\d$/.test(base) ? "-" : "";
  for (let n = 2; ; n += 1) {
    const name = `${base}${join}${String(n)}`;
    if (!used.has(plain(name))) return name;
  }
}

/** A design of the list that the rule compares a new one with. */
export interface ListedDesign {
  readonly id: string;
  readonly chassis: string;
  readonly model: string;
  /** Where the list has it, in words ("saved on this device", "Solaris7 armories"). */
  readonly source: string;
  readonly record: MechRecord;
}

export interface LayoutAdvice {
  /** Another model of the same chassis with this very layout: the design already exists under that name. */
  readonly match?: ListedDesign;
  /** The name is held by a design of another layout: the name proposed for this one. */
  readonly rename?: string;
  /** The designs that hold the name with another layout. */
  readonly clashes: readonly ListedDesign[];
}

/** What the rule says of a design about to be saved, against the other designs of the list (the design itself, by id, is skipped). */
export function layoutAdvice(record: MechRecord, listed: readonly ListedDesign[]): LayoutAdvice {
  const key = layoutKey(record);
  const { chassis, model } = record.name;
  const kin = listed.filter((d) => d.id !== record.id && sameChassis(d.chassis, chassis));
  const match = kin.find((d) => layoutKey(d.record) === key);
  const clashes = kin.filter((d) => sameModel(d.model, model) && layoutKey(d.record) !== key);
  return {
    ...(match ? { match } : {}),
    ...(clashes.length > 0 ? { rename: nextModel(model, kin.map((d) => d.model).concat(model)) } : {}),
    clashes,
  };
}
