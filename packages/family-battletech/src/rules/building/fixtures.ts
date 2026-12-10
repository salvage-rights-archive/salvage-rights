// Made-up gun emplacements for the tests, built by hand (no file of anyone's is copied).
import type { BuildingMount, BuildingRecord } from "./building";
import { compactShape } from "./layout";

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

/** A building of any classification, built by hand for the tests: `levels` and the hexes are as given; every mount sits where it says. */
export function building(init: { classification: NonNullable<BuildingRecord["structure"]>["classification"]; type: NonNullable<BuildingRecord["structure"]>["type"]; cf: number; levels?: number; hexes?: string[]; armor?: number; options?: string[]; techBase?: BuildingRecord["techBase"]; mounts?: BuildingMount[]; extra?: Partial<NonNullable<BuildingRecord["structure"]>> }): BuildingRecord {
  return {
    schema: 1,
    id: "test-building",
    editionId: "total-warfare",
    kind: "building",
    name: { chassis: "Test Building", model: "" },
    techBase: init.techBase ?? "inner-sphere",
    year: 3050,
    rulesLevel: "standard",
    structure: { classification: init.classification, type: init.type, levels: init.levels ?? 1, cf: init.cf, armor: init.armor ?? 0, hexes: init.hexes ?? [HEX], ...(init.options ? { options: init.options } : {}), ...(init.extra ?? {}) },
    mounts: init.mounts ?? [],
    notes: {},
  };
}

/** A mobile structure, built by hand for the tests: a compact shape of `hexes` hexes (nearest the centre first), the motive and power systems as given. */
export function mobileStructure(init: {
  classification: "standard" | "hangar" | "fortress";
  type: NonNullable<BuildingRecord["structure"]>["type"];
  cf: number;
  levels: number;
  hexes: number;
  motive: "ground" | "air" | "naval" | "submersible";
  power: "steam" | "ice" | "fuel-cell" | "fission" | "fusion";
  mp: number;
  armor?: number;
  techBase?: BuildingRecord["techBase"];
  mounts?: BuildingMount[];
  mobile?: Partial<NonNullable<NonNullable<BuildingRecord["structure"]>["mobile"]>>;
}): BuildingRecord {
  return {
    ...building({ classification: init.classification, type: init.type, cf: init.cf, levels: init.levels, hexes: compactShape(init.hexes), armor: init.armor ?? 0, techBase: init.techBase ?? "inner-sphere", mounts: init.mounts ?? [] }),
    id: "test-mobile",
    name: { chassis: "Test Mobile Structure", model: "" },
    structure: {
      classification: init.classification,
      type: init.type,
      levels: init.levels,
      cf: init.cf,
      armor: init.armor ?? 0,
      hexes: compactShape(init.hexes),
      mobile: { motive: init.motive, power: init.power, mp: init.mp, ...(init.mobile ?? {}) },
    },
  };
}
