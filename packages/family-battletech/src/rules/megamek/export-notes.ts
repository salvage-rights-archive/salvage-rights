// What to tell the player when a unit will not convert cleanly into a MegaMek/MegaMekLab file. Both writers (mtf-write.ts, ../vehicle/blk.ts) give these
// back with the file; the editors show them. The file is still made: the player decides what to change.
import type { RulesLevel } from "../../data/chassis";
import type { Catalog } from "../catalog";
import { levelAtLeast } from "../levels";
import { megamekKnows, megamekName } from "./names";

/** The year written for a unit that has none: MegaMek opens no file without one. */
export const NO_YEAR = 3150;

/** The level number each of our rules levels is written as; MegaMek's files take up to 3 (Advanced) cleanly. */
export const MEGAMEK_LEVELS: Record<RulesLevel, number> = { introductory: 1, standard: 2, advanced: 3, experimental: 4, "licensed-noncanon": 5, "fan-made": 5, unlimited: 5 };

/** The words an editor alerts the player with after a download; empty where the unit converted cleanly. */
export const conversionAlert = (warnings: readonly string[]): string => (warnings.length === 0 ? "" : `This unit does not convert cleanly. ${warnings.join(" ")}`);

/** The warnings any unit may have. `levels` are the unit's chosen level and the one its contents need; `text` is the file as written, which says
 * whether an item MegaMek has no name for went into it under ours. */
export function commonWarnings(levels: readonly (RulesLevel | undefined)[], year: number | null, mounts: readonly { equipmentId: string | null; name: string; part?: unknown }[], catalog: Catalog, text: string): string[] {
  const warnings: string[] = [];
  if (levels.some((level) => level !== undefined && !levelAtLeast("advanced", level))) warnings.push("MegaMek's files go up to rules level 3 (Advanced), and this unit is above it.");
  const unnamed = new Set<string>();
  for (const m of mounts) {
    if (m.part) continue;
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (!row) unnamed.add(m.name);
    else if (!megamekKnows(row) && text.includes(megamekName(row))) unnamed.add(row.name);
  }
  if (unnamed.size > 0) warnings.push(`MegaMek has no name we know for: ${[...unnamed].join(", ")}.`);
  if (year === null) warnings.push(`The unit has no year, so the file says ${String(NO_YEAR)}.`);
  return warnings;
}
