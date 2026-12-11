// What the rules say of a Classic pilot's Campaign Operations abilities (data/co-spas.ts): the Skill Rating the pilot's skills make, how many
// abilities and points that rating allows, whether each ability fits the unit, and the exclusive pairs. Everything is a finding with a cite,
// never a throw: the abilities are an optional rule and the player may take what the table does not allow.
import { CO_SKILL_RATINGS, CO_SPA_LIMITS, CO_SPAS, coSpaById } from "../data/co-spas";
import type { CoSpa, CoUnit, PilotSpa, SkillRating } from "../data/co-spas";
import type { Finding } from "./checks";

const CITE = { book: "Campaign Operations", page: 71 };

/** The Skill Rating of a pilot with these skills: their average, rounded half-down, on the Force Experience Rating Table (p. 34). */
export function skillRatingOf(gunnery: number, piloting: number): SkillRating {
  const average = Math.ceil((gunnery + piloting) / 2 - 0.5);
  const clamped = Math.min(7, Math.max(0, average));
  const row = CO_SKILL_RATINGS[7 - clamped];
  return (row ?? CO_SKILL_RATINGS[7])!.rating;
}

/** The most abilities and points a pilot of this rating may have (p. 71). */
export function spaLimitOf(rating: SkillRating): { count: number; points: number } {
  const row = CO_SPA_LIMITS.find((l) => l.ratings.includes(rating));
  return row ? { count: row.count, points: row.points } : { count: 0, points: 0 };
}

/** What the pilot pays for an ability: its cost, or the points bought where it is sold by the point (Lucky, 1 to 4; none chosen counts as the least). */
export function spaCost(def: CoSpa, entry: Pick<PilotSpa, "points">): number {
  if (typeof def.cost === "number") return def.cost;
  const [min, max] = def.cost;
  return Math.min(max, Math.max(min, Math.trunc(entry.points ?? min)));
}

/** The cost of all of a pilot's abilities, those this version does not know counting nothing. */
export function spaPointsOf(spas: readonly PilotSpa[]): number {
  return spas.reduce((sum, s) => {
    const def = coSpaById(s.id);
    return def ? sum + spaCost(def, s) : sum;
  }, 0);
}

/** Whether an ability may go to a unit of this type. */
export function spaFitsUnit(def: CoSpa, unit: CoUnit): boolean {
  return def.units.includes(unit);
}

/** The abilities a unit of this type may take, in the book's order. */
export function spasFor(unit: CoUnit): CoSpa[] {
  return CO_SPAS.filter((s) => spaFitsUnit(s, unit));
}

const point = (n: number) => `${String(n)} ${n === 1 ? "point" : "points"}`;

export interface PilotSpaSubject {
  spas: readonly PilotSpa[] | undefined;
  gunnery: number;
  piloting: number;
  unit: CoUnit;
}

/**
 * The findings on a pilot's abilities. Warnings, because the limits are the book's guidance for building a force and the rest are its rules for
 * the ability itself: an ability the unit type does not take, one named twice (Terrain Master may be taken again with another specialty, which here
 * is its own entry), an exclusive pair, a missing choice, and a pilot above the count or points of the Skill Rating the two skills make.
 */
export function checkPilotSpas({ spas, gunnery, piloting, unit }: PilotSpaSubject): Finding[] {
  const list = spas ?? [];
  if (list.length === 0) return [];
  const out: Finding[] = [];
  const warn = (message: string, id?: string): void => {
    out.push({ check: "pilot-spa", level: "warning", message, cite: id === undefined ? CITE : { book: "Campaign Operations", page: coSpaById(id)?.page ?? CITE.page }, where: { field: id === undefined ? "pilotSpas" : `pilotSpas.${id}` } });
  };
  const seen = new Set<string>();
  for (const entry of list) {
    const def = coSpaById(entry.id);
    if (!def) {
      out.push({ check: "pilot-spa", level: "note", message: `"${entry.id}" is not an ability this version knows; it is kept as it was.`, where: { field: "pilotSpas" } });
      continue;
    }
    if (seen.has(entry.id)) warn(`${def.name} is listed more than once; an ability counts once.`, entry.id);
    seen.add(entry.id);
    if (!spaFitsUnit(def, unit)) warn(`${def.name} is not for this type of unit${def.unitNote ? ` (${def.unitNote})` : ""}.`, entry.id);
    if (def.choice && (entry.choice === undefined || entry.choice.trim() === "") && def.choice.kind !== "points") warn(`${def.name} needs a choice: ${def.choice.text}`, entry.id);
    if (def.choice?.kind === "points" && typeof def.cost !== "number" && (entry.points === undefined || entry.points < def.cost[0] || entry.points > def.cost[1] || !Number.isInteger(entry.points))) {
      warn(`${def.name} is bought by the point, ${String(def.cost[0])} to ${String(def.cost[1])}; set how many.`, entry.id);
    }
  }
  const ids = new Set(list.map((s) => s.id));
  for (const def of CO_SPAS) {
    if (!ids.has(def.id)) continue;
    for (const other of def.excludes ?? []) {
      // Report each pair once, from the entry that comes first in the book's table.
      if (ids.has(other) && CO_SPAS.findIndex((s) => s.id === def.id) < CO_SPAS.findIndex((s) => s.id === other)) {
        warn(`${def.name} cannot be combined with ${coSpaById(other)?.name ?? other}.`, def.id);
      }
    }
  }
  const rating = skillRatingOf(gunnery, piloting);
  const limit = spaLimitOf(rating);
  const distinct = [...seen];
  const points = spaPointsOf(list.filter((s, i) => list.findIndex((t) => t.id === s.id) === i));
  if (distinct.length > limit.count) {
    warn(limit.count === 0 ? `A ${rating} pilot (Gunnery ${String(gunnery)}, Piloting ${String(piloting)}) should have no special pilot abilities.` : `A ${rating} pilot may have up to ${String(limit.count)} different ${limit.count === 1 ? "ability" : "abilities"}; this one has ${String(distinct.length)}.`);
  }
  if (points > limit.points) {
    warn(`A ${rating} pilot may have up to ${point(limit.points)} of abilities; this one has ${point(points)}.`);
  }
  return out;
}

/** The short form for the sheet: the name, with Lucky's points and a chosen weapon, range band or terrain beside it. */
export function spaLabel(entry: PilotSpa): string {
  const def = coSpaById(entry.id);
  if (!def) return entry.id;
  const parts: string[] = [];
  if (def.choice?.kind === "points" && entry.points !== undefined) parts.push(String(entry.points));
  else if (entry.choice && entry.choice.trim() !== "") parts.push(entry.choice.trim());
  return parts.length > 0 ? `${def.name} (${parts.join(", ")})` : def.name;
}

/** The name for the sheet's block: Lucky carries its points; a choice (a weapon, a range band) stays off the block and goes in the sheet's text. */
export function spaShort(entry: PilotSpa): string {
  const def = coSpaById(entry.id);
  if (!def) return entry.id;
  if (def.choice?.kind === "points" && entry.points !== undefined) return `${def.name} ${String(entry.points)}`;
  return def.name;
}

/** True of a stored value shaped as a list of pilot abilities. */
export function isPilotSpas(v: unknown): v is PilotSpa[] {
  return (
    v === undefined ||
    (Array.isArray(v) &&
      v.every((s: unknown) => {
        if (typeof s !== "object" || s === null) return false;
        const r = s as Record<string, unknown>;
        return typeof r.id === "string" && (r.points === undefined || (typeof r.points === "number" && Number.isFinite(r.points))) && (r.choice === undefined || typeof r.choice === "string");
      }))
  );
}

/** The entries of a stored list that have the shape, in order; anything else is left off. */
export function readPilotSpas(v: unknown): PilotSpa[] {
  if (!Array.isArray(v)) return [];
  return v.filter((s) => isPilotSpas([s])).map((s) => structuredClone(s as PilotSpa));
}
