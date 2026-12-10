// Making a gun emplacement: a new one, and the conversion of an old-style one (MegaMek's GunEmplacement, which holds weapons only) into a building of the
// gun emplacement classification, once the player has said its type and CF (TO:AR p. 113). Pure; nothing here throws.
import { buildingClassOf } from "../../data/building";
import type { BuildingTypeId } from "../../data/building";
import { DEFAULT_EDITION } from "../../data/editions";
import { tidy } from "../walk";
import { armorPointsFor } from "./construct";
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
export const maxArmorTons = (record: Pick<BuildingRecord, "techBase" | "structure">): number => Math.floor(tidy((record.structure?.cf ?? 0) / armorPointsFor(record, 1)));
