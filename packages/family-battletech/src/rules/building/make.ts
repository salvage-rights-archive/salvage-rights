// Making a gun emplacement: a new one, and the conversion of an old-style one (MegaMek's GunEmplacement, which holds weapons only) into a building of the
// gun emplacement classification, once the player has said its type and CF (TO:AR p. 113). Pure; nothing here throws.
import { BUILDING_CLASS_RULES, buildingClassOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId, BuildingTypeRow } from "../../data/building";
import { DEFAULT_EDITION } from "../../data/editions";
import { tidy } from "../walk";
import { armorPointsFor } from "./construct";
import { compactShape, formatHex } from "./layout";
import type { BuildingMount, BuildingRecord } from "./building";

/** The one hex of a gun emplacement, as MegaMek writes it. */
export const EMPLACEMENT_HEX = "0.0,0.0,0.0";

/** The CF band a gun emplacement type has (p. 113). */
export const emplacementBand = (type: BuildingTypeId): readonly [number, number] => buildingClassOf("gun-emplacement")?.types[type]?.cf ?? [1, 1];

/** A new gun emplacement with no weapons: its type, its CF (held to the type's band), its tech base. */
export function newEmplacement(init: { id: string; editionId: string; chassis: string; model: string; techBase: "inner-sphere" | "clan"; type: BuildingTypeId; cf?: number; year: number | null }): BuildingRecord {
  const [low, high] = emplacementBand(init.type);
  const cf = Math.min(high, Math.max(low, Math.round(init.cf ?? high)));
  return {
    schema: 1,
    id: init.id,
    editionId: init.editionId || DEFAULT_EDITION,
    kind: "building",
    name: { chassis: init.chassis, model: init.model },
    techBase: init.techBase,
    year: init.year,
    rulesLevel: "standard",
    structure: { classification: "gun-emplacement", type: init.type, levels: 1, cf, armor: 0, hexes: [EMPLACEMENT_HEX] },
    mounts: [],
    notes: {},
  };
}

export interface ConvertChoice {
  type: BuildingTypeId;
  cf: number;
  /** Whole tons of armor; 0 for none. */
  armorTons: number;
}

/** What an old-style emplacement becomes: the same weapons on the ground floor of one hex, in a turret where it had one (MegaMek gives one unless its file says not), under the
 * type, CF and armor chosen. The record keeps its fluff, quirks and notes; its id and the mounts' ids are kept so a saved copy is replaced, not doubled. */
export function convertEmplacement(record: BuildingRecord, choice: ConvertChoice): BuildingRecord {
  const [low, high] = emplacementBand(choice.type);
  const cf = Math.min(high, Math.max(low, Math.round(choice.cf)));
  const converted: BuildingRecord = {
    ...record,
    kind: "building",
    structure: { classification: "gun-emplacement", type: choice.type, levels: 1, cf, armor: 0, hexes: [EMPLACEMENT_HEX] },
    mounts: record.mounts.map((m): BuildingMount => ({ ...m, location: EMPLACEMENT_HEX, level: 0, ...(record.turret !== false && m.equipmentId !== null && !isAmmo(m) ? { turret: true } : {}) })),
    notes: { ...record.notes, converted: `Converted from an older MegaMek gun emplacement: ${choice.type} type, CF ${String(cf)}.` },
  };
  delete converted.turret;
  const points = armorPointsFor(converted, Math.max(0, Math.floor(choice.armorTons)));
  if (converted.structure) converted.structure.armor = Math.min(points, cf - (cf % Math.max(1, armorPointsFor(converted, 1))));
  return converted;
}

const isAmmo = (m: BuildingMount): boolean => /^ammo-/.test(m.equipmentId ?? "") || m.loadedAs !== undefined;

/** Armor tons the CF allows: as many whole tons as fit under the CF (p. 128). */
export const maxArmorTons = (record: Pick<BuildingRecord, "techBase" | "structure">): number => {
  const s = record.structure;
  const cls = s?.classification === null || s?.classification === undefined ? undefined : buildingClassOf(s.classification);
  if (cls?.armor === "none") return 0;
  // A Castles Brian carries up to twice its capital CF in capital points, ten ordinary points each (pp. 113, 128).
  const points = cls?.armor === "cf-x2" ? (s?.cf ?? 0) * 2 * 10 : (s?.cf ?? 0);
  return Math.floor(tidy(points / armorPointsFor(record, 1)));
};

// ---- Scope B: a new building of any classification ----------------------------------------------------------------------------------------------------------

/** The types a classification has, in the table's order (a tent and a fence have none to choose). */
export const typesOfClass = (classification: BuildingClassId): BuildingTypeId[] => Object.keys(buildingClassOf(classification)?.types ?? {}).filter((t): t is BuildingTypeId => t !== "any");

/** The row of a classification and type of the p. 113 table: its CF band and size limits. */
export const rowOfType = (classification: BuildingClassId, type: BuildingTypeId | null): BuildingTypeRow | undefined => {
  const cls = buildingClassOf(classification);
  return cls === undefined ? undefined : type === null ? cls.types["any"] : (cls.types[type] ?? cls.types["any"]);
};

/** A line of hexes along one axis (walls, fences and bridges run in a line), a compact cluster for any other building. */
export const shapeFor = (classification: BuildingClassId, count: number): string[] =>
  BUILDING_CLASS_RULES[classification].unit === "hexside" || classification === "bridge" ? Array.from({ length: Math.max(1, count) }, (_, i) => formatHex({ q: i, r: 0 })) : compactShape(count);

export interface NewBuilding {
  id: string;
  editionId: string;
  chassis: string;
  model: string;
  techBase: "inner-sphere" | "clan";
  classification: BuildingClassId;
  type?: BuildingTypeId | null;
  cf?: number;
  levels?: number;
  hexes?: number;
  year: number | null;
}

/** A new building of any classification with no equipment: its type (the first the table lists unless given), its CF held to the type's band (the highest unless given: the table's note
 * for a scenario that names none, p. 113), its levels and hexes held to the type's size. */
export function newBuilding(init: NewBuilding): BuildingRecord {
  const type = init.type === undefined ? (typesOfClass(init.classification)[0] ?? null) : init.type;
  const row = rowOfType(init.classification, type);
  const [low, high] = row?.cf ?? [1, 1];
  const cf = Math.min(high, Math.max(low, Math.round(init.cf ?? high)));
  const levels = Math.max(1, Math.min(row?.maxLevels ?? Number.MAX_SAFE_INTEGER, Math.round(init.levels ?? 1)));
  const count = Math.max(1, Math.min(row?.maxHexes ?? Number.MAX_SAFE_INTEGER, Math.round(init.hexes ?? 1)));
  const hexes = init.classification === "gun-emplacement" ? [EMPLACEMENT_HEX] : shapeFor(init.classification, count);
  return {
    schema: 1,
    id: init.id,
    editionId: init.editionId || DEFAULT_EDITION,
    kind: "building",
    name: { chassis: init.chassis, model: init.model },
    techBase: init.techBase,
    year: init.year,
    rulesLevel: "standard",
    structure: { classification: init.classification, type, levels: init.classification === "gun-emplacement" ? 1 : levels, cf, armor: 0, hexes },
    mounts: [],
    notes: {},
  };
}
