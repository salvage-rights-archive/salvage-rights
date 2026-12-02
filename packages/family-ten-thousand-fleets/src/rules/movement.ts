// Movement is a small, table-friendly budget. A ground unit gets one MP per eighteen km/h, rounded up, with a
// floor of one so a slow infantry stand can still move. A spacecraft spends thrust instead. Terrain costs are
// paid on entering a hex; the start hex is free. The search is Dijkstra, not a straight-line allowance, so a
// unit cannot cut a corner through a mountain it could not enter.
import { effectiveSpeedKph } from "./construction";
import type { Ruleset } from "./extensions";
import { hexKey, neighbours, type Hex } from "./hex";
import type { UnitDesign } from "./types";

// Spare tonnage makes a machine quicker, so the movement budget uses its effective top speed, not the sheet figure.
// A design with no spare mass is unchanged.
export const baseMp = (design: UnitDesign, ruleset?: Ruleset): number => {
  if (design.class === "spacecraft") return Math.max(1, Math.floor(design.thrust ?? 1));
  if (design.class === "infantry") return 1;
  return Math.max(1, Math.ceil(effectiveSpeedKph(design, ruleset) / 18));
};

export interface MoveGrid {
  readonly contains: (hex: Hex) => boolean;
  readonly costAt: (hex: Hex) => number;
  readonly passable: (hex: Hex) => boolean;
}

export interface ReachableHex {
  readonly hex: Hex;
  readonly cost: number;
}

/** Every hex reachable with the budget, including the start at cost zero. */
export const reachableHexes = (
  start: Hex,
  mp: number,
  grid: MoveGrid,
): readonly ReachableHex[] => {
  const best = new Map<string, number>([[hexKey(start), 0]]);
  const open: ReachableHex[] = [{ hex: start, cost: 0 }];
  while (open.length > 0) {
    open.sort((a, b) => a.cost - b.cost);
    const current = open.shift();
    if (current === undefined) break;
    if (current.cost > (best.get(hexKey(current.hex)) ?? Number.POSITIVE_INFINITY))
      continue;
    for (const next of neighbours(current.hex)) {
      if (!grid.contains(next) || !grid.passable(next)) continue;
      const cost = current.cost + Math.max(1, grid.costAt(next));
      if (cost > mp) continue;
      const key = hexKey(next);
      if (cost >= (best.get(key) ?? Number.POSITIVE_INFINITY)) continue;
      best.set(key, cost);
      open.push({ hex: next, cost });
    }
  }
  return [...best.entries()].map(([key, cost]) => {
    const [col, row] = key.split(",").map(Number);
    return { hex: { col: col ?? 0, row: row ?? 0 }, cost };
  });
};
