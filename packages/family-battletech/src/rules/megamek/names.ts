// MegaMek's names for items, as its unit files (.mtf, .blk) write them, to our catalog rows and back. A line is first read by its own
// spellings (the IS/CL prefix, CamelCase split, MegaMek's ammo wording); a name that still matches nothing is looked up in the table
// generated from MegaMek's equipment list (data/megamek-names.ts).
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../../data/megamek-names";
import { altRow, altWritten } from "../alt-names";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";

/** Spellings of an item's line to try against the equipment table, with the tech base a prefix (IS, CL or Clan) names. MegaMek's names for
 * ammunition ("IS Ammo AC/10", "IS Gauss Ammo", "IS Machine Gun Ammo - Half") come last, in the table's order ("AC/10 Ammo",
 * "Gauss Rifle Ammo", "Machine Gun Ammo (Half Ton)"). */
export function spellings(raw: string): { names: string[]; tech?: "inner-sphere" | "clan" } {
  // A size MegaMek writes after the name (":SIZE:1.0") and a "(Clan)" tag inside an ammunition name are not part of the name.
  const tagged = /\s*\(Clan\)/i.test(raw);
  const line = raw.replace(/:SIZE:[\d.]+/i, "").replace(/\s*\(Clan\)/i, "").trim();
  const prefixed = /^(IS|CL|Clan)\s*(?=[A-Z0-9('])(.+)$/.exec(line);
  const tech = prefixed ? ((prefixed[1] ?? "").toLowerCase() === "is" ? ("inner-sphere" as const) : ("clan" as const)) : tagged ? ("clan" as const) : undefined;
  const rest = prefixed ? (prefixed[2] ?? line) : line;
  const spaced = rest.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  // CamelCase names run "Ammo" into the name ("ImprovedLRM20Ammo"): the spaced form is read for ammunition too.
  return { names: [...new Set([line, rest, spaced, ...munitionSpellings(rest), ...munitionSpellings(spaced), ...ammoSpellings(rest), ...ammoSpellings(spaced)])], tech };
}

/** A special munition's bin as the table names it: one row a munition for every launcher it feeds ("Ammo LRM-20 Artemis-capable" is
 * Artemis-Capable Missile Ammo, "Ammo ATM-6 ER" is ER ATM Ammo); the launchers on the unit give it its shots. */
const SPECIAL_MISSILES: [RegExp, string][] = [
  [/semi-?guided/i, "Semi-Guided LRM Ammo"],
  [/swarm-?i\b/i, "Swarm-I LRM Ammo"],
  [/swarm/i, "Swarm LRM Ammo"],
  [/thunder-active/i, "Thunder-Active LRM Ammo"],
  [/thunder-augmented/i, "Thunder-Augmented LRM Ammo"],
  [/thunder-inferno/i, "Thunder-Inferno LRM Ammo"],
  [/thunder-vibrabomb/i, "Thunder-Vibrabomb LRM Ammo"],
  [/thunder(?!bolt)/i, "Thunder LRM Ammo"],
  [/incendiary/i, "Incendiary LRM Ammo"],
  [/inferno/i, "Inferno SRM Ammo"],
  [/harpoon/i, "Harpoon SRM Ammo"],
  [/tear gas/i, "Tear Gas SRM Ammo"],
  [/fragmentation/i, "Fragmentation Missile Ammo"],
];
function munitionSpellings(rest: string): string[] {
  if (!/\bammo\b/i.test(rest)) return [];
  if (/artemis\s*v-?capable/i.test(rest)) return ["Artemis V-Capable Missile Ammo"];
  if (/artemis-?capable/i.test(rest)) return ["Artemis-Capable Missile Ammo"];
  if (/narc-?capable/i.test(rest)) return ["Narc-Capable Missile Ammo"];
  // "Semi-Guided LRM 5 Ammo": the old builders and players name the launcher's size too.
  if (/\b[LS]RM[- ]?\d+\b/.test(rest) && !/streak|improved|enhanced/i.test(rest)) {
    const special = SPECIAL_MISSILES.find(([word]) => word.test(rest));
    if (special) return [special[1]];
  }
  const atm = /\bi?ATM-?\d+\s+(ER|HE)\b/i.exec(rest);
  return atm ? [`${(atm[1] ?? "").toUpperCase()} ATM Ammo`] : [];
}

/** True for a MegaMek ammunition line for Artemis-capable missiles, which the readers take as the launcher's standard ammunition. */
export const artemisAmmoLine = (line: string): boolean => /\bammo\b/i.test(line) && /artemis(?:\s*v)?-?capable/i.test(line);

function ammoSpellings(rest: string): string[] {
  if (!/\bammo\b/i.test(rest)) return [];
  const half = /\s*-\s*half$/i.test(rest);
  const stem = rest
    .replace(/\s*-\s*(half|full)$/i, "")
    .replace(/\s*artemis(?:\s*v)?-?capable/i, "")
    .replace(/^ammo\s+|\s+ammo$/i, "")
    // MegaMek spells the torpedoes out ("LRTorpedo-15"); the table names them LRT and SRT.
    .replace(/\b([LS])R\s*Torpedo/i, (_m, size: string) => `${size.toUpperCase()}RT`)
    .replace(/([A-Za-z])-(\d)/g, "$1 $2")
    .trim();
  if (!stem) return [];
  const tail = half ? " Ammo (Half Ton)" : " Ammo";
  return [`${stem}${tail}`, `${stem} Rifle${tail}`];
}

/** The row a line names in one tech base by its spellings alone, without the generated table. */
export function matchSpelling(line: string, tech: TechBase, catalog: Catalog): EquipmentRow | undefined {
  for (const name of spellings(line).names) {
    const row = catalog.match(name, tech);
    if (row) return row;
  }
  return undefined;
}

/** The row a MegaMek line names in one tech base: the hand-kept table of MegaMek's names (data/alt-names.ts, checked against its files, so it
 * comes first), its spellings, then MegaMek's own equipment list. `year` is the unit's, for a name that covers two of our rows by date. */
export function megamekRow(line: string, tech: TechBase, catalog: Catalog, year?: number | null): EquipmentRow | undefined {
  for (const name of spellings(line).names) {
    const kept = altRow("megamek", name, tech, catalog, year);
    if (kept) return kept;
  }
  const spelled = matchSpelling(line, tech, catalog);
  if (spelled) return spelled;
  const id = MEGAMEK_ALIASES[`${tech}|${line.trim()}`];
  return id === undefined ? undefined : catalog.byId(id);
}

/** MegaMek has an array item for each size of machine gun (ISLMGA, ISMGA, ISHMGA, CL...), where we have one row: its name by the gun the array is
 * linked to, else by the guns in its location (the second array there takes the second size of gun). Undefined for any other mount. */
export function machineGunArrayName(array: ArrayMount, mounts: readonly ArrayMount[]): string | undefined {
  const found = /^machine-gun-array-(is|clan)$/.exec(array.equipmentId ?? "");
  if (!found) return undefined;
  const guns = mounts.filter((m) => /^(?:(?:light|heavy)-)?machine-gun-(?:is|clan)$/.test(m.equipmentId ?? ""));
  const sizeOf = (m: ArrayMount | undefined) => /^(light|heavy)-/.exec(m?.equipmentId ?? "")?.[1];
  const linked = guns.find((m) => m.id === array.linkedTo || m.linkedTo === array.id);
  const sizes = [...new Set(guns.filter((m) => m.location === array.location).map(sizeOf))];
  const arrays = mounts.filter((m) => m.equipmentId === array.equipmentId && m.location === array.location);
  const size = linked ? sizeOf(linked) : sizes[arrays.findIndex((m) => m.id === array.id) % Math.max(1, sizes.length)];
  return `${found[1] === "clan" ? "CL" : "IS"}${size === "light" ? "L" : size === "heavy" ? "H" : ""}MGA`;
}

interface ArrayMount {
  id: string;
  equipmentId: string | null;
  location: string | null;
  linkedTo?: string;
}

/** Whether we have a name of MegaMek's own for a row (`megamekName` falls back to ours where we have none). */
export const megamekKnows = (row: EquipmentRow): boolean => MEGAMEK_INTERNAL[row.id] !== undefined || altWritten("megamek", row) !== undefined;

/** The name MegaMek writes for a row: its internal name where the generated table has one, else its id in the hand-kept table (data/alt-names.ts)
 * after the tech prefix (run in, "ISAES", where the id has no spaces). A row MegaMek has no name for is written as our own name after an "IS " or
 * "CL " prefix, which our reader reads back; MegaMek will not know it whatever it is called. */
export function megamekName(row: EquipmentRow): string {
  const prefix = row.techBase === "clan" ? "CL" : "IS";
  const kept = altWritten("megamek", row);
  const keptName = kept === undefined ? undefined : kept.bare ? kept.name : `${prefix}${/\s/.test(kept.name) ? " " : ""}${kept.name}`;
  return MEGAMEK_INTERNAL[row.id] ?? keptName ?? `${prefix} ${row.name}`;
}
