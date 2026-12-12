// The kinds of unit the Classic BattleTech home keeps apart: the page shows one at a time, picked by `?type=` (BattleMechs when it is absent or unknown),
// and its editor, list, ready-made designs and import are that kind's alone. Nothing of another kind is on the page until the player switches.
export type ClassicType = "mech" | "vehicle" | "support-vehicle" | "aero" | "protomech" | "battle-armor" | "infantry" | "building";

export interface ClassicTypeRow {
  id: ClassicType;
  /** The switch's label and the heading of the kind's list. */
  label: string;
  /** One unit of the kind, for a sentence ("Add a ...", "This file holds a ..."). */
  one: string;
  /** The label inside a sentence. */
  lower: string;
  /** What mordel.net calls the kind in its API; empty where mordel.net serves none of it (it has BattleMechs, IndustrialMechs, ProtoMechs and combat vehicles only). */
  mordel: readonly string[];
}

export const CLASSIC_TYPES: readonly ClassicTypeRow[] = [
  { id: "mech", label: "'Mechs", one: "'Mech", lower: "'Mechs", mordel: ["bm", "im"] },
  { id: "vehicle", label: "Combat vehicles", one: "combat vehicle", lower: "combat vehicles", mordel: ["cv"] },
  { id: "support-vehicle", label: "Support vehicles", one: "Support Vehicle", lower: "Support Vehicles", mordel: [] },
  { id: "aero", label: "Aerospace", one: "aerospace unit", lower: "aerospace units", mordel: [] },
  { id: "protomech", label: "ProtoMechs", one: "ProtoMech", lower: "ProtoMechs", mordel: ["pm"] },
  { id: "battle-armor", label: "Battle armor", one: "battle armor unit", lower: "battle armor", mordel: [] },
  { id: "infantry", label: "Infantry", one: "infantry platoon", lower: "infantry", mordel: [] },
  { id: "building", label: "Buildings", one: "building or gun emplacement", lower: "buildings", mordel: [] },
];

export const classicTypeRow = (id: ClassicType): ClassicTypeRow => CLASSIC_TYPES.find((row) => row.id === id) ?? CLASSIC_TYPES[0]!;

/** The kind a `?type=` value names; anything else is BattleMechs. */
export const parseClassicType = (value: string | null): ClassicType => CLASSIC_TYPES.find((row) => row.id === value)?.id ?? "mech";

/** The Classic home (or its Mordel import page) for one kind. */
export const homeHref = (type: ClassicType): string => `/battletech/classic/home${type === "mech" ? "" : `?type=${type}`}`;
export const mordelHref = (type: ClassicType): string => `/battletech/classic/import${type === "mech" ? "" : `?type=${type}`}`;
