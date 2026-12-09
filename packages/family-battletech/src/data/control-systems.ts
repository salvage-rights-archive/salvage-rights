// The weights and Battle Value multipliers of the robotic and drone control systems (Interstellar Operations: Alternate Eras: the Smart Robotic
// Control Systems Table p. 135, shielded aerospace SRCS pp. 135-136, the SDS Drone Control System Equipment Table p. 137, the Caspar II Advanced
// SRCS Equipment Table p. 139, the SDS self-destruct system p. 142, Battle Value p. 190; all read against the page images).
//
// A share is the percentage of the unit's tonnage, improvement included. A unit type a table does not list has no weight: the item stays on the
// unit and its weight is unknown. A JumpShip's smart robotic share is of the mass left after its K-F drive, which is not worked out here.

export interface ControlSystemWeight {
  /** Percent of the unit's tons, by aerospace unit type; "mech-or-vehicle" for a BattleMech, IndustrialMech or vehicle. */
  share: Record<string, number>;
  /** The step each weight is rounded up to: a half ton, or a half ton for a small craft and a whole ton for a larger vessel. */
  step: "half" | "vessel" | "whole" | "none";
  /** Tons added for each drone the item is built to direct (the mount's `amount`), on top of the share and its cap. */
  perDrone?: number;
  /** The tons on a unit under 10 tons (smart robotic systems only). */
  light?: number;
  max?: number;
}

const FIGHTERS = ["aerospace-fighter", "conventional-fighter"];
const shares = (types: string[], percent: number): Record<string, number> => Object.fromEntries(types.map((t) => [t, percent]));

/** Keyed by the formula name an equipment row gives as its `tons`. */
export const CONTROL_SYSTEM_WEIGHTS: Record<string, ControlSystemWeight> = {
  "srcs-tons": { share: { ...shares(["mech-or-vehicle", ...FIGHTERS, "small-craft"], 5), dropship: 7, "space-station": 7 }, step: "half", light: 0 },
  "improved-srcs-tons": { share: { ...shares(["mech-or-vehicle", "aerospace-fighter", "small-craft"], 7), dropship: 9, "space-station": 9 }, step: "half", light: 1 },
  "improved-shielded-srcs-tons": { share: { "aerospace-fighter": 6, "small-craft": 6, "space-station": 8 }, step: "half", light: 1 },
  "sds-control-tons": { share: { "small-craft": 5, dropship: 4, "space-station": 8, warship: 6 }, step: "vessel" },
  "improved-sds-control-tons": { share: { "small-craft": 7, dropship: 8, "space-station": 12, warship: 10 }, step: "vessel" },
  "caspar-ii-tons": { share: { "small-craft": 6, dropship: 8, "space-station": 10, warship: 12 }, step: "vessel" },
  "improved-caspar-ii-tons": { share: { "small-craft": 8, dropship: 12, "space-station": 14, warship: 16 }, step: "vessel" },
  "sds-self-destruct-tons": { share: shares(["small-craft", "dropship", "space-station", "warship"], 10), step: "whole", max: 10_000 },
  // The tactical computers (IO:AE pp. 139-141): a share of the unit, plus 150 tons a drone; no rounding is printed. The unit types are the rules
  // text's (DS, WS, SS); the construction table (p. 215) leaves out the DropShip, and the owner follows the text (2026-12-09). The control one's
  // text and table also list mobile structures, which have no weight here yet.
  "atac-tons": { share: shares(["dropship", "space-station", "warship"], 2), step: "none", max: 50_000, perDrone: 150 },
  "dtac-tons": { share: shares(["dropship", "space-station", "warship"], 3), step: "none", perDrone: 150 },
};

/** The two tactical computers, which are bought for a number of drones. */
export const TACTICAL_COMPUTER_IDS = ["autonomous-tactical-analysis-computer-is", "direct-tactical-analysis-control-system-is"];

/** The tons of a control system on a unit; undefined where the table gives the unit type no figure. A unit with no type is a 'Mech or vehicle. */
export function controlSystemTons(formula: string, tons: number, unitType = "mech-or-vehicle", drones = 0): number | undefined {
  const row = Object.hasOwn(CONTROL_SYSTEM_WEIGHTS, formula) ? CONTROL_SYSTEM_WEIGHTS[formula] : undefined;
  if (!row) return undefined;
  if (row.light !== undefined && tons < 10) return row.light;
  const percent = Object.hasOwn(row.share, unitType) ? row.share[unitType] : undefined;
  if (percent === undefined) return undefined;
  const half = row.step === "half" || (row.step === "vessel" && unitType === "small-craft");
  const raw = (tons * percent) / 100;
  const rounded = row.step === "none" ? Math.round(raw * 1000) / 1000 : half ? Math.ceil(raw * 2 - 1e-6) / 2 : Math.ceil(raw - 1e-6);
  const capped = row.max === undefined ? rounded : Math.min(rounded, row.max);
  return capped + (row.perDrone ?? 0) * Math.max(0, drones);
}

/** The Battle Value tables give these no value of their own: they multiply the unit's final Battle Value (IO:AE p. 190). Keyed by the row id without its tech base. */
export const CONTROL_SYSTEM_BV_MULTIPLIERS: Record<string, number> = {
  "smart-robotic-control-system": 0.85,
  "improved-smart-robotic-control-system": 0.85,
  "improved-shielded-aerospace-srcs": 0.9,
  "caspar-ii-control-system": 0.9,
  "improved-caspar-ii-control-system": 0.9,
};
