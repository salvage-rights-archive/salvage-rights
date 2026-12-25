// The Alpha Strike abilities our fan-made gear earns (data/as-convert-fan.ts), worked out once for the 'Mech, vehicle and aerospace converters.
import { FAN_EQUIPMENT_SPECIALS, GROUND_EFFECT } from "../data/as-convert-fan";
import type { ConversionCite } from "../data/as-convert";
import type { Finding } from "./as-convert";
import type { AsMove } from "./as-unit";
import type { MechRecord } from "./mech";
import type { Item } from "./walk";

export interface FanEarned {
  code: string;
  values: string[];
  because: string;
  cite: ConversionCite;
}

/** The abilities the gear earns, given how many of a set of catalog ids the unit carries. */
export function fanGearSpecials(countOf: (ids: string[]) => number): FanEarned[] {
  const earned = new Map<string, FanEarned>();
  for (const entry of FAN_EQUIPMENT_SPECIALS) {
    const n = countOf(entry.ids);
    if (n === 0) continue;
    const values = entry.counted === true ? [String(n)] : entry.value === undefined ? [] : [entry.value];
    for (const code of entry.codes) {
      const had = earned.get(code);
      // Boosted rounds of two bores are one ability that names both: BAC5/10.
      if (had) had.values.push(...values);
      else earned.set(code, { code, values, because: entry.because, cite: entry.cite });
    }
  }
  return [...earned.values()];
}

const TORSO = new Set(["CT", "LT", "RT"]);
/** The legs a 'Mech of each body has; any other body has the biped's two. */
const LEGS_OF: Readonly<Record<string, readonly string[]>> = {
  quad: ["FLL", "FRL", "RLL", "RRL"],
  "quad-lam": ["FLL", "FRL", "RLL", "RRL"],
  tripod: ["LL", "RL", "CL"],
  "armless-tripod": ["LL", "RL", "CL"],
  hexapod: ["FLL", "FRL", "MLL", "MRL", "RLL", "RRL"],
};

/** Ground-effect jump jets: three times the jump Move as a skim. The page asks for a jet in each leg and one in a torso, on a 'Mech of no more than
 * 75 tons; one that misses any of these earns nothing, and says so. */
export function groundEffect(record: MechRecord, items: readonly Item[], move: readonly AsMove[] | undefined): { earned?: FanEarned; finding?: Finding } {
  if (!items.some((item) => item.row.id === GROUND_EFFECT.id)) return {};
  const jets = items.filter((item) => item.row.kind === "jump-jet").map((item) => String(item.mount.location));
  const legs = LEGS_OF[record.configuration] ?? ["LL", "RL"];
  const inches = move?.find((one) => one.mode === "j")?.inches ?? 0;
  const fits = record.tons <= GROUND_EFFECT.maxTons && legs.every((leg) => jets.includes(leg)) && jets.some((at) => TORSO.has(at)) && inches > 0;
  if (!fits) {
    return {
      finding: {
        code: "ground-effect",
        part: "Ground-Effect Jump Jets",
        message: "They need a jump jet in each leg and at least one in a torso, on a 'Mech of no more than 75 tons, so this one earns no skim Move.",
        cite: GROUND_EFFECT.cite,
      },
    };
  }
  return { earned: { code: GROUND_EFFECT.code, values: [String(inches * GROUND_EFFECT.times)], because: `ground-effect jump jets: a skim of ${String(GROUND_EFFECT.times)} times the ${String(inches)}" jump Move`, cite: GROUND_EFFECT.cite } };
}
