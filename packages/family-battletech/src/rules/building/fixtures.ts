// Made-up gun emplacements for the tests, built by hand (no file of anyone's is copied).
import type { BuildingMount, BuildingRecord } from "./building";

export const HEX = "0.0,0.0,0.0";

let counter = 0;
/** A mount on the ground floor of the one hex. */
export const mount = (equipmentId: string | null, extra: Partial<BuildingMount> = {}): BuildingMount => {
  counter += 1;
  return { id: `m${String(counter)}`, equipmentId, name: equipmentId ?? "unknown", location: HEX, level: 0, ...extra };
};

/** A Heavy Clan gun emplacement as TO:AR's worked example builds it (pp. 128-130): CF 80, 4 tons of armor, two ER Large Lasers and two Artemis LRM 20s in a turret. */
export function kenyon(): BuildingRecord {
  return {
    schema: 1,
    id: "kenyon",
    editionId: "total-warfare",
    kind: "building",
    name: { chassis: "Test Battery", model: "(Clan)" },
    techBase: "clan",
    year: 3060,
    rulesLevel: "standard",
    structure: { classification: "gun-emplacement", type: "heavy", levels: 1, cf: 80, armor: 80, hexes: [HEX] },
    mounts: [
      mount("er-large-laser-clan", { turret: true }),
      mount("er-large-laser-clan", { turret: true }),
      mount("lrm-20-clan", { turret: true }),
      mount("artemis-iv-clan", { turret: true }),
      mount("lrm-20-clan", { turret: true }),
      mount("artemis-iv-clan", { turret: true }),
      ...Array.from({ length: 10 }, () => mount("ammo-lrm-20-clan")),
      ...Array.from({ length: 24 }, () => mount("heat-sink-clan")),
    ],
    notes: {},
  };
}

/** A small Inner Sphere Light emplacement with a fusion generator. */
export function pillbox(): BuildingRecord {
  return {
    schema: 1,
    id: "pillbox",
    editionId: "total-warfare",
    kind: "building",
    name: { chassis: "Test Pillbox", model: "(Fusion)" },
    techBase: "inner-sphere",
    year: 3050,
    rulesLevel: "standard",
    structure: { classification: "gun-emplacement", type: "light", levels: 1, cf: 15, armor: 15, hexes: [HEX] },
    mounts: [mount("medium-laser-is"), mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 2 })],
    notes: {},
  };
}
