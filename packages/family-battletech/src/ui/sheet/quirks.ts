// A unit's design quirks as its record sheet words them, and the "Quirks in play" switch the sheet pages share.
import { useState } from "react";
import type { CustomQuirk, UnitQuirk } from "../../data/quirks";
import { quirkOf } from "../../rules/quirks";

export const HEAT_KEY = "* adjusted for a quirk";

export interface SheetQuirks {
  unit: UnitQuirk[];
  /** The quirked weapons, like ones together: "Medium Laser, LA", or "2 × Medium Laser, LA". */
  weapons: { label: string; ids: string[] }[];
  /** Every quirk by name, on one line, without the "Quirks:" before it. */
  line: string;
  custom?: CustomQuirk[] | undefined;
}

/** What a unit's sheet says about its quirks; undefined where it has none. `weaponLabel` names a weapon and where it is. */
export function sheetQuirks<M extends { quirks?: string[] | undefined }>(record: { quirks?: UnitQuirk[] | undefined; customQuirks?: CustomQuirk[] | undefined; mounts: M[] }, weaponLabel: (mount: M) => string): SheetQuirks | undefined {
  const custom = record.customQuirks;
  const unit = record.quirks ?? [];
  const groups = new Map<string, { label: string; ids: string[]; count: number }>();
  for (const mount of record.mounts) {
    const ids = mount.quirks ?? [];
    if (ids.length === 0) continue;
    const label = weaponLabel(mount);
    const key = `${label}|${ids.join(",")}`;
    const group = groups.get(key);
    if (group) group.count += 1;
    else groups.set(key, { label, ids, count: 1 });
  }
  const weapons = [...groups.values()].map(({ label, ids, count }) => ({ label: count === 1 ? label : `${String(count)} × ${label}`, ids }));
  if (unit.length === 0 && weapons.length === 0) return undefined;
  const line = [
    ...unit.map((q) => `${quirkOf(q.id, "unit", custom)?.name ?? q.id}${q.detail === undefined ? "" : ` (${q.detail})`}`),
    ...weapons.flatMap((w) => w.ids.map((id) => `${quirkOf(id, "weapon", custom)?.name ?? id} (${w.label})`)),
  ].join("; ");
  return { unit, weapons, line, custom };
}

const KEY = "bt-quirks-in-play";

/** The switch, off until a player turns it on, and remembered on this device where the browser allows. */
export function useQuirksInPlay(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) === "on";
    } catch {
      return false;
    }
  });
  return [
    on,
    (next) => {
      setOn(next);
      try {
        localStorage.setItem(KEY, next ? "on" : "off");
      } catch {
        // A browser that keeps nothing still shows the switch for this visit.
      }
    },
  ];
}
