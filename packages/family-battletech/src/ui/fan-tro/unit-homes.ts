// The groups of the Fan units page (owner's order, 25 December 2026): Ground, Air, Wet Navy, Black Navy and Special, each with its kinds. A unit has one
// home. A vehicle goes by how it moves; a unit that changes from one group to another is Special, and one that stays in its group (a QuadVee, an
// Emplacement Vehicle, a dive boat) is not.
import { SOLARIS7_SERVED } from "../../data/solaris7-mordel";
import { UNIT_KIND_IDS } from "../../data/unit-kinds";
import type { ChassisGroup } from "./chassis-groups";
import type { FanUnit } from "./fan-units";

export const UNIT_GROUPS = [
  { name: "Ground", kinds: ["BattleMechs", "IndustrialMechs", "ProtoMechs", "QuadVees", "Combat Vehicles", "Support Vehicles", "Infantry", "Battle Armor", "Buildings"] },
  { name: "Air", kinds: ["Conventional Fighters", "Airships", "VTOLs", "WiGEs"] },
  { name: "Wet Navy", kinds: ["Surface", "Subsurface"] },
  { name: "Black Navy", kinds: ["AeroSpace Fighters", "Small Craft", "DropShips", "JumpShips", "WarShips", "Stations"] },
  { name: "Special", kinds: ["LAMs", "VTOLAMs and SLAMs", "PAMs", "Other converters"] },
  { name: "Not sorted yet", kinds: ["Vehicles"] },
] as const;
export type UnitGroup = (typeof UNIT_GROUPS)[number]["name"];
export type UnitKind = (typeof UNIT_GROUPS)[number]["kinds"][number];
export const groupOfKind = (kind: UnitKind): UnitGroup => UNIT_GROUPS.find(({ kinds }) => (kinds as readonly string[]).includes(kind))?.name ?? "Not sorted yet";

const LISTED = new Map<string, UnitKind>(Object.entries(UNIT_KIND_IDS).flatMap(([kind, ids]) => ids.map((id) => [id, kind as UnitKind] as const)));
const INDUSTRIAL = new Set(SOLARIS7_SERVED.flatMap(({ row, ref }) => (ref.unitType === "im" ? [row[0]] : [])));
const BY_TYPE: Readonly<Record<string, UnitKind>> = {
  "'Mech": "BattleMechs",
  Vehicle: "Combat Vehicles",
  "Support vehicle": "Support Vehicles",
  Infantry: "Infantry",
  "Battle armor": "Battle Armor",
  ProtoMech: "ProtoMechs",
  "Aerospace fighter": "AeroSpace Fighters",
  "Conventional fighter": "Conventional Fighters",
  "Small craft": "Small Craft",
  DropShip: "DropShips",
  JumpShip: "JumpShips",
  WarShip: "WarShips",
  "Space station": "Stations",
};

/** A unit's kind. mordel.net does not tell the app how its vehicles move, so those wait under "Vehicles". */
export function kindOf(unit: FanUnit): UnitKind {
  const listed = LISTED.get(unit.id);
  if (listed !== undefined) return listed;
  if (INDUSTRIAL.has(unit.id)) return "IndustrialMechs";
  if (unit.type === "Vehicle" && unit.mordel !== undefined) return "Vehicles";
  return BY_TYPE[unit.type] ?? "Vehicles";
}

/** A chassis goes where its first sorted model goes; the bare base of an Omni has no record to go by. */
export function kindOfChassis({ models }: ChassisGroup<FanUnit>): UnitKind {
  const kinds = models.filter((unit) => unit.base !== true).map(kindOf);
  return kinds.find((kind) => kind !== "Vehicles") ?? "Vehicles";
}
