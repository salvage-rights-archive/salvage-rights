// A building or gun emplacement as we keep it. Two kinds come from MegaMek's files:
// - "emplacement": MegaMek's older GunEmplacement, a set of weapons that stands in a building hex of the map; the file gives no CF and no armor
//   (the map's hex does).
// - "building": an advanced building (MegaMek's BuildingEntity) with its own classification, type, CF, armor, hexes and levels (TO:AR pp. 112-141).
// A record keeps everything its file said, so that a file read and written comes back the same.
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import type { RulesLevel } from "../../data/chassis";
import type { UnitQuirk } from "../../data/quirks";
import type { TechBase } from "../mech";
import type { WeaponQuirkLine } from "../megamek/quirks";

/** Which way a building's weapon faces, as MegaMek marks it: front, front right, rear right, rear, rear left, front left. */
export type BuildingFacing = "F" | "FR" | "RR" | "R" | "RL" | "FL";

export interface BuildingMount {
  id: string;
  /** The catalog row; null for an item we have no row for, kept under its own name. */
  equipmentId: string | null;
  name: string;
  /** "guns" on an emplacement; on a building, the hex as the file writes it ("0.0,0.0,0.0"). */
  location: string;
  /** The building level the item is on, 0 the ground floor. Absent on an emplacement. */
  level?: number;
  /** Turret-mounted (MegaMek's "(ST)" mark). */
  turret?: boolean;
  pintle?: boolean;
  facing?: BuildingFacing;
  rear?: boolean;
  pod?: boolean;
  /** A sized item's size (":SIZE:" in the file): a generator's tons, a cargo's tons. */
  size?: number;
  /** A power generator (an id of POWER_GENERATORS in data/building.ts): it has no catalog row and weighs `size`. */
  generator?: string;
  /** The standard ammunition row a special munition's bin stands for. */
  loadedAs?: string;
  /** The file's own name for the item, kept only where the name we would write for the row reads back as another row or munition (an
   * improved ATM's ER round, which our table holds only as the ATM's). Written instead of ours. */
  spelling?: string;
  /** Flags of the line we do not read (":DWP", ":Shots5#"), written back as they came. */
  flags?: string[];
}

export interface BuildingStructure {
  /** Null where the file's class code names nothing we know; the code is then kept in `megamekCodes`. */
  classification: BuildingClassId | null;
  /** Null where the file's type code names nothing we know, or for MegaMek's wall, which has no type. */
  type: BuildingTypeId | null;
  /** Levels of height, the same for every hex. */
  levels: number;
  /** Construction Factor of each hex. */
  cf: number;
  /** Armor points of each hex. */
  armor: number;
  /** The hexes, as the file writes them (cube coordinates from the first hex). */
  hexes: string[];
  /** A crew the file sets; absent, MegaMek works it out. */
  crew?: number;
  /** Structural options chosen (STRUCTURAL_OPTIONS ids in data/building.ts). MegaMek's files cannot hold them. */
  options?: string[];
  /** MegaMek's codes where our words do not hold them. */
  megamekCodes?: { classCode: number; typeCode: number };
}

/** A block of the file kept as it came: fluff text, or a block we do not read. */
export interface KeptBlock {
  tag: string;
  lines: string[];
}

export interface BuildingRecord {
  schema: 1;
  id: string;
  editionId: string;
  kind: "emplacement" | "building";
  name: { chassis: string; model: string };
  techBase: TechBase | "mixed";
  year: number | null;
  rulesLevel?: RulesLevel;
  /** MegaMek's id for the design, kept so that the file it goes back into names the same design. */
  uuid?: string;
  /** An emplacement's turret: MegaMek gives it one unless the file says otherwise. */
  turret?: boolean;
  /** A building's structure; absent on an emplacement. */
  structure?: BuildingStructure;
  mounts: BuildingMount[];
  quirks?: UnitQuirk[];
  /** Weapon quirks as the file gives them (location, slot, weapon), written back as they came. */
  weaponQuirks?: WeaponQuirkLine[];
  /** Fluff blocks (overview, capabilities, history, manufacturer ...), in the file's order. */
  fluff?: KeptBlock[];
  /** Blocks we do not read, in the file's order, written back after ours. */
  otherBlocks?: KeptBlock[];
  notes: Record<string, string>;
}
