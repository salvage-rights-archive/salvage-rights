// Design quirks in MegaMek's unit files. A .mtf has one "quirk:<code>[:detail]" line a unit quirk and one
// "weaponquirk:<code>:<location>:<slot>:<weapon>" line a weapon quirk; a .blk has the same words, without the keys, in its <quirks> and
// <weaponQuirks> blocks. The codes are MegaMek's and are the ids of data/quirks.ts; one not in the table is kept as it came.
import type { CustomQuirk, UnitQuirk } from "../../data/quirks";
import { quirkOf, quirkRow } from "../quirks";
import type { QuirkScope } from "../quirks";

export interface WeaponQuirkLine {
  id: string;
  location: string;
  /** Zero-based, as the file counts the location's slots (a vehicle's: its weapons in that location). */
  slot: number;
  weapon: string;
}

export function unitQuirkOf(words: string): UnitQuirk | undefined {
  const [id = "", ...rest] = words.trim().split(":");
  const detail = rest.join(":").trim();
  if (id.trim() === "") return undefined;
  return detail === "" ? { id: id.trim() } : { id: id.trim(), detail };
}

export function weaponQuirkOf(words: string): WeaponQuirkLine | undefined {
  const [id = "", location = "", slot = "", ...rest] = words.trim().split(":");
  const weapon = rest.join(":").trim();
  if (id === "" || location === "" || !/^\d+$/.test(slot.trim()) || weapon === "") return undefined;
  return { id: id.trim(), location: location.trim(), slot: Number(slot), weapon };
}

export function readQuirkLines(text: string): { unit: UnitQuirk[]; weapon: WeaponQuirkLine[] } {
  const unit: UnitQuirk[] = [];
  const weapon: WeaponQuirkLine[] = [];
  for (const line of text.split(/\r?\n/)) {
    const found = /^\s*(weapon)?quirk:(.*)$/i.exec(line);
    if (!found) continue;
    if (found[1]) {
      const read = weaponQuirkOf(found[2] ?? "");
      if (read) weapon.push(read);
    } else {
      const read = unitQuirkOf(found[2] ?? "");
      if (read) unit.push(read);
    }
  }
  return { unit, weapon };
}

export const unitQuirkWords = (q: UnitQuirk): string => (q.detail ? `${q.id}:${q.detail}` : q.id);
export const weaponQuirkWords = (q: WeaponQuirkLine): string => `${q.id}:${q.location}:${String(q.slot)}:${q.weapon}`;

export const noSuchWeaponNote = (q: WeaponQuirkLine): string => `A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, where the file has no such weapon; it is left out.`;

/** Whether a quirk can go into a MegaMek file; an unknown code goes back as it came. */
export const written = (id: string, scope: QuirkScope): boolean => !id.startsWith("custom_") && quirkRow(id, scope)?.noFile !== true;

/** One warning for each quirk the file has to go without. */
export function quirkWarnings(unit: readonly UnitQuirk[], weapon: readonly string[], custom?: readonly CustomQuirk[]): string[] {
  const left = [...unit.map((q) => ({ id: q.id, scope: "unit" as const })), ...weapon.map((id) => ({ id, scope: "weapon" as const }))].filter((q) => !written(q.id, q.scope));
  return [...new Set(left.map((q) => `${quirkOf(q.id, q.scope, custom)?.name ?? q.id} has no MegaMek code, so it is not in the file.`))];
}
