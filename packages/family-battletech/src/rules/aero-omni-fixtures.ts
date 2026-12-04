// The book's Sabutai, built for the OmniFighter tests (TechManual pp. 183-196): a 75-ton Clan aerospace fighter, Safe Thrust 6 (Engine Rating 300, a Clan XL engine of 9.5 t), 3 t of fuel,
// 3 t of controls, 10 t of Clan ferro-aluminum armor (192 points: 62 on the nose, 45 on each wing and 40 aft; each wing loses a weapon slot) and 15 double heat sinks (the engine's 10 free and 5 added).
// That leaves 44.5 t of pod space. The Primary fills it exactly: a Gauss rifle (12 t), 2 ER PPCs (6 t each), 2 large pulse lasers (6 t each), 3 ER small lasers (0.5 t each), 1 t of Gauss ammunition,
// CASE (0 t) and 6 double heat sinks (6 t). It puts the Gauss rifle and an ER small laser in the nose, 2 ER small lasers aft and an ER PPC and a large pulse laser on each wing.
import type { Catalog } from "./catalog";
import { newAeroRecord } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { fighterOmni } from "./aero-omni";
import type { FighterChassis } from "./aero-omni";

export const aeroMount = (id: string, equipmentId: string, arc: string, amount?: number): AeroMount => ({ id, equipmentId, name: equipmentId, arc, ...(amount === undefined ? {} : { amount }) });

/** The Sabutai Primary as a plain fighter (no Omni link). The CASE and the ammunition sit in the fuselage, aft. */
export const sabutaiPrime = (editionId = "tw-tm-so"): AeroRecord => ({
  ...newAeroRecord({ id: "sabutai", chassis: "Sabutai", model: "Prime", unitType: "aerospace-fighter", techBase: "clan", year: 3060, tons: 75, safeThrust: 6 }, editionId),
  engine: { type: "xl-clan" },
  fuelTons: 3,
  armor: { type: "ferro-aluminum-clan", tons: 10, points: { NO: 62, LW: 45, RW: 45, AF: 40 } },
  heatSinks: { type: "double", count: 11 },
  mounts: [
    aeroMount("gauss", "gauss-rifle-clan", "NO"),
    aeroMount("ns", "er-small-laser-clan", "NO"),
    aeroMount("as1", "er-small-laser-clan", "AF"),
    aeroMount("as2", "er-small-laser-clan", "AF"),
    aeroMount("lppc", "er-ppc-clan", "LW"),
    aeroMount("llpl", "large-pulse-laser-clan", "LW"),
    aeroMount("rppc", "er-ppc-clan", "RW"),
    aeroMount("rlpl", "large-pulse-laser-clan", "RW"),
    aeroMount("ammo", "ammo-gauss-rifle-clan", "NO", 1),
    aeroMount("case", "case-clan", "AF"),
  ],
});

/** Everything the Primary has that is not a pod is the 5 added double heat sinks of the base: the mounts are all pods. */
export const SABUTAI_FIXED: string[] = [];

/** The Sabutai as a chassis: the base keeps 5 of the Primary's 11 added heat sinks (the book's 15 doubles), and the Primary holds the rest as 6 pod sinks. */
export const sabutaiChassis = (catalog: Catalog, newId: () => string = () => "prime", editionId = "tw-tm-so"): FighterChassis => {
  const chassis = fighterOmni.split(sabutaiPrime(editionId), SABUTAI_FIXED, newId, catalog);
  return {
    ...chassis,
    base: { ...chassis.base, heatSinks: { ...chassis.base.heatSinks, count: 5 } },
    configurations: chassis.configurations.map((c) => ({ ...c, heatSinks: 6 })),
  };
};
