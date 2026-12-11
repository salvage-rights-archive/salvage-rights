// Cost helpers: each edition's price is a line or two of these. They never throw; a value off a table is read at the table's edge.

/** A price from a table keyed by score (MW1 Attribute Cost Table). A value off the table takes the nearest end. */
export function byTable(table: Readonly<Record<number, number>>, value: number): number {
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (first === undefined || last === undefined) return 0;
  return table[Math.min(last, Math.max(first, Math.trunc(value)))] ?? 0;
}

/** The cp, xp or points from `from` up to `level` on a cumulative table indexed by level (MW1 skills: cumulative(L) less cumulative(free)). */
export function cumulative(table: readonly number[], level: number, from = 0): number {
  const at = (n: number): number => table[Math.min(table.length - 1, Math.max(0, Math.trunc(n)))] ?? 0;
  return at(level) - at(from);
}

/** `per` for each step of `value` above `base` (AToW 100 xp a point; MW2 attribute points). */
export const perPoint = (per: number, value: number, base = 0): number => per * (value - base);

/** `under` a point up to the threshold, `over` a point above it (MW3 attributes: 1 cp a point to the threshold, 2 above). */
export function threshold(value: number, limit: number, under: number, over: number): number {
  return under * Math.min(value, limit) + over * Math.max(0, value - limit);
}

/** 1, 3, 6, 10, 15, 21: the points for a level when each level costs one more than the last (MW2 skills). */
export const triangular = (level: number): number => (level <= 0 ? 0 : (level * (level + 1)) / 2);

/** Half, rounded as the book says (MW1 Natural Aptitude; MW3 negative traits after the two largest). */
export function halve(x: number, round: "down" | "up" | "nearest" = "down"): number {
  const h = x / 2;
  return round === "down" ? Math.floor(h) : round === "up" ? Math.ceil(h) : Math.round(h);
}
