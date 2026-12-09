// What the rest of the tool asks about design quirks. The two scopes share some codes, so every lookup takes the scope.
import type { RulesLevel } from "../data/chassis";
import { QUIRKS } from "../data/quirks";
import { APOCRYPHAL } from "../data/quirks-apocryphal";
import { levelAtLeast } from "./levels";
import type { CustomQuirk, QuirkRow, QuirkUnit, UnitQuirk } from "../data/quirks";
import { rulesetOf } from "../data/rulesets";

export { isCustomQuirk, isCustomQuirks, isUnitQuirks, isWeaponQuirks } from "./quirk-shape";

export type QuirkScope = "unit" | "weapon";

const BY_KEY = new Map([...QUIRKS, ...APOCRYPHAL].map((q) => [`${q.scope}|${q.id}`, q]));

export function quirkRow(id: string, scope: QuirkScope): QuirkRow | undefined {
  return BY_KEY.get(`${scope}|${id}`);
}

/** The quirk a code on a unit means: the unit's own definition for a custom one, else the table's row. */
export function quirkOf(id: string, scope: QuirkScope, custom: readonly CustomQuirk[] | undefined): QuirkRow | CustomQuirk | undefined {
  return custom?.find((q) => q.id === id && q.scope === scope) ?? quirkRow(id, scope);
}

/** Quirks belong to the current Classic rules: an older edition builds from its own books, and Gothic has none. */
export function quirksOffered(editionId: string): boolean {
  const ruleset = rulesetOf(editionId);
  return ruleset.game !== "gothic" && ruleset.rules === undefined;
}

export interface QuirkEntry {
  id: string;
  scope: QuirkScope;
  /** The most damage in one Damage Value grouping (a weapon quirk), or of all the unit's weapons (a unit quirk). */
  damage?: number;
  /** The weapon's catalog id, for a quirk charged once a weapon type. */
  weapon?: string;
}

function cost(row: QuirkRow, unit: QuirkUnit, damage: number | undefined): number {
  const least = row.points[unit] ?? Object.values(row.points)[0] ?? 0;
  if (row.perDamage === undefined || damage === undefined) return least;
  return damage <= 0 ? (row.noDamagePoints ?? least) : Math.ceil(damage / row.perDamage);
}

/** Positive and negative points, apart. A code the table does not know counts for nothing. */
export function quirkPoints(ids: readonly QuirkEntry[], unit: QuirkUnit, custom?: readonly CustomQuirk[]): { positive: number; negative: number } {
  const totals = { positive: 0, negative: 0 };
  const charged = new Set<string>();
  for (const entry of ids) {
    const row = quirkOf(entry.id, entry.scope, custom);
    if (row === undefined) continue;
    if (!("units" in row)) {
      totals[row.kind] += row.points ?? 0;
      continue;
    }
    if (row.once !== undefined) {
      const key = row.aType ? `${row.once}|${entry.weapon ?? ""}` : row.once;
      if (charged.has(key)) continue;
      charged.add(key);
    }
    totals[row.kind] += cost(row, unit, entry.damage);
  }
  return totals;
}

/** Good Reputation: 10% more C-bills a level; the book does not allow it on Clan machines. */
export function reputationFactor(quirks: readonly UnitQuirk[] | undefined, clan: boolean): number {
  if (clan || quirks === undefined) return 1;
  if (quirks.some((q) => q.id === "good_rep_2")) return 1.2;
  return quirks.some((q) => q.id === "good_rep_1") ? 1.1 : 1;
}

interface Carrier {
  customQuirks?: CustomQuirk[] | undefined;
  quirks?: UnitQuirk[] | undefined;
  mounts?: { quirks?: string[] | undefined }[];
  base?: { mounts: { quirks?: string[] | undefined }[] };
  configurations?: { mounts: { quirks?: string[] | undefined }[] }[];
}

/** A unit or chassis without the definitions nothing on it names any more. The same object where there is nothing to drop. */
export function pruneCustomQuirks<T>(doc: T): T {
  const unit = doc as T & Carrier;
  if (!unit.customQuirks) return doc;
  const lists = [unit.mounts, unit.base?.mounts, ...(unit.configurations ?? []).map((c) => c.mounts)];
  const used = new Set([...(unit.quirks ?? []).map((q) => q.id), ...lists.flatMap((list) => (list ?? []).flatMap((m) => m.quirks ?? []))]);
  const kept = unit.customQuirks.filter((q) => used.has(q.id));
  if (kept.length === unit.customQuirks.length && kept.length > 0) return doc;
  const out = { ...unit };
  if (kept.length > 0) out.customQuirks = kept;
  else delete out.customQuirks;
  return out;
}

/** Puts a custom definition on a unit that does not carry it yet. */
export function defineQuirk(unit: { customQuirks?: CustomQuirk[] }, define: CustomQuirk | undefined): void {
  if (define && !unit.customQuirks?.some((q) => q.id === define.id)) unit.customQuirks = [...(unit.customQuirks ?? []), { ...define }];
}

/** Apocryphal quirks are Licensed non-canon level. */
export function apocryphalOffered(level: RulesLevel | undefined): boolean {
  return level !== undefined && levelAtLeast(level, "licensed-noncanon");
}

/** Whether a unit is one of the designs an apocryphal quirk names, by its chassis name or its model code. A system's quirk fits any unit. */
export function writtenFor(row: QuirkRow, name: { chassis: string; model: string } | undefined): boolean {
  const designs = row.apocryphal?.designs;
  if (!designs) return true;
  const chassis = name?.chassis.trim().toLowerCase() ?? "";
  const model = name?.model.trim().toUpperCase() ?? "";
  return designs.some((d) => chassis === d.chassis.toLowerCase() || model.startsWith(d.model.slice(0, d.model.indexOf("-") + 1)));
}

/** A weapon's printed heat with its quirks' fixed changes (never lowered under 1), marked "*". Unchanged where no quirk changes
 * heat, where the figure is not a plain number, and where a weapon that makes none would have it lowered. */
export function quirkedHeat(heat: string, quirks: readonly string[] | undefined): string {
  const change = (quirks ?? []).reduce((sum, id) => sum + (quirkRow(id, "weapon")?.heat ?? 0), 0);
  if (change === 0 || !/^\d+$/.test(heat) || (change < 0 && Number(heat) === 0)) return heat;
  return `${String(change > 0 ? Number(heat) + change : Math.max(1, Number(heat) + change))}*`;
}
