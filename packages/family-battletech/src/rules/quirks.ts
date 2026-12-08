// What the rest of the tool asks about design quirks. The two scopes share some codes, so every lookup takes the scope.
import { QUIRKS } from "../data/quirks";
import type { QuirkRow, QuirkUnit, UnitQuirk } from "../data/quirks";
import { rulesetOf } from "../data/rulesets";

export { isUnitQuirks, isWeaponQuirks } from "./quirk-shape";

export type QuirkScope = "unit" | "weapon";

const BY_KEY = new Map(QUIRKS.map((q) => [`${q.scope}|${q.id}`, q]));

export function quirkRow(id: string, scope: QuirkScope): QuirkRow | undefined {
  return BY_KEY.get(`${scope}|${id}`);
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
export function quirkPoints(ids: readonly QuirkEntry[], unit: QuirkUnit): { positive: number; negative: number } {
  const totals = { positive: 0, negative: 0 };
  const charged = new Set<string>();
  for (const entry of ids) {
    const row = quirkRow(entry.id, entry.scope);
    if (row === undefined) continue;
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
