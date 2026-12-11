// The BattleSpace section of an aerospace record (`AeroRecord.bs`): what the 1993 book prints for a craft that the AeroTech record has no place for.
// BattleSpace does not hold weapons one by one. Each firing arc has weapon CLASSES ("Laser", "Mixed", "AC", "NPPC"), and each class line prints its
// own heat and its damage at Short, Medium, Long and Extreme range (the book calls the damage a Fire Factor); armor is a value per facing; a ship also
// carries the book's other figures (fuel in thrust points, tons a burn-day, cargo bays, crew, marine points, sail and drive integrity). The section
// is those figures as printed, plus the few the record's own fields already hold (mass, Safe Thrust, fuel tons, crew), which stay there so the AeroTech
// parts that read them (the sheet's header, the weight line, copy) keep working. Plain data, no class; a section written by a later version keeps its keys.
import type {
  BsBay,
  BsBayPart,
  BsCargoBay,
  BsDamage,
  BsDesign,
  BsKind,
} from "../data/battlespace-types";

export type { BsBay, BsBayPart, BsCargoBay, BsDamage, BsKind };

/** The book's figures for one craft, as the record carries them. */
export interface BsSection extends Omit<BsDesign, "page" | "name" | "mass" | "fuelTons" | "safeThrust" | "crew" | "slips" | "notes"> {
  /** The weapons table is `weapons`; a station's is read "in each of N arcs" (`weaponsEachArc`). */
  weapons: BsBay[];
  /** The cost worksheet's quantities the player set, by row id (rules/battlespace-cost.ts); a quantity not set is the one the record gives. "compact-core" and "lithium-fusion" are 0 or 1. */
  costQuantities?: Record<string, number>;
}

export const BS_KINDS: readonly BsKind[] = ["fighter", "small-craft", "dropship", "jumpship", "warship", "station"];

/** The record's unit type for each kind of craft the book prints. */
export const BS_UNIT_TYPE: Record<BsKind, string> = {
  fighter: "aerospace-fighter",
  "small-craft": "small-craft",
  dropship: "dropship",
  jumpship: "jumpship",
  warship: "warship",
  station: "space-station",
};

export const BS_KIND_NAME: Record<BsKind, string> = {
  fighter: "Fighter",
  "small-craft": "Small craft",
  dropship: "DropShip",
  jumpship: "JumpShip",
  warship: "WarShip",
  station: "Space station",
};

/** The kind a unit type is built as under BattleSpace, or undefined for a type the book does not print. */
export function bsKindOfUnitType(unitType: string): BsKind | undefined {
  return BS_KINDS.find((kind) => BS_UNIT_TYPE[kind] === unitType);
}

/** The edition id of BattleSpace (data/aero.ts). */
export const BATTLESPACE = "battlespace";

/** An empty section for a craft of this kind: no weapons, no figures. */
export const emptyBs = (kind: BsKind): BsSection => ({ kind, weapons: [] });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const damage = (v: unknown): BsDamage => (isNumber(v) ? v : null);

function bayOf(v: Record<string, unknown>): BsBay {
  const bay: BsBay = { ...v, arc: isString(v.arc) ? v.arc : "", weaponClass: isString(v.weaponClass) ? v.weaponClass : "", heat: damage(v.heat), s: damage(v.s), m: damage(v.m), l: damage(v.l), e: damage(v.e) };
  if (isNumber(v.mounts)) bay.mounts = v.mounts;
  else delete bay.mounts;
  if (v.ftr === true) bay.ftr = true;
  else delete bay.ftr;
  if (Array.isArray(v.parts)) {
    bay.parts = v.parts
      .filter(isObject)
      .filter(
        (part) =>
          isString(part.weapon) && isNumber(part.count) && part.count > 0,
      )
      .map((part): BsBayPart =>
        part.fewShots === true
          ? {
              weapon: String(part.weapon),
              count: Number(part.count),
              fewShots: true,
            }
          : { weapon: String(part.weapon), count: Number(part.count) },
      );
  } else delete bay.parts;
  return bay;
}
const baysOf = (v: unknown): BsBay[] => (Array.isArray(v) ? v.filter(isObject).map(bayOf) : []);

/** Reads a section from storage or a file: the weapon lines are cleaned (a missing figure reads as a dash), every other key stays as it is. */
export function bsSectionOf(value: unknown, fallbackKind: BsKind = "dropship"): BsSection {
  const v = isObject(value) ? value : {};
  const section: BsSection = { ...v, kind: BS_KINDS.includes(v.kind as BsKind) ? (v.kind as BsKind) : fallbackKind, weapons: baysOf(v.weapons) };
  if (Array.isArray(v.alternate)) section.alternate = baysOf(v.alternate);
  else delete section.alternate;
  return section;
}

// ---- What the sheet totals --------------------------------------------------------------------------------------------------------

/** One arc's lines taken together, as the sheet's table prints them. */
export interface BsArcTotal {
  arc: string;
  heat: number;
  s: number;
  m: number;
  l: number;
  e: number;
  /** The classes in the arc, in the order the lines come. */
  classes: string[];
}

/** The weapon lines grouped by arc in the order the arcs first appear, each total the sum of its lines (a dash adds nothing). */
export function bsArcTotals(weapons: readonly BsBay[]): BsArcTotal[] {
  const arcs = new Map<string, BsArcTotal>();
  for (const line of weapons) {
    const total = arcs.get(line.arc) ?? { arc: line.arc, heat: 0, s: 0, m: 0, l: 0, e: 0, classes: [] };
    total.heat += line.heat ?? 0;
    total.s += line.s ?? 0;
    total.m += line.m ?? 0;
    total.l += line.l ?? 0;
    total.e += line.e ?? 0;
    if (!total.classes.includes(line.weaponClass)) total.classes.push(line.weaponClass);
    arcs.set(line.arc, total);
  }
  return [...arcs.values()];
}

/** The whole weapons table's heat, the figure a ship's heat sinks answer to. */
export const bsTotalHeat = (weapons: readonly BsBay[]): number => weapons.reduce((sum, line) => sum + (line.heat ?? 0), 0);

/** The printed name of a facing, as a short label for the editor ("Fore-Side" prints as written). */
export const bsArmorFacings = (kind: BsKind): readonly string[] => {
  switch (kind) {
    case "fighter":
    case "small-craft":
      return [];
    case "dropship":
      return ["Fore", "Side", "Aft"];
    case "jumpship":
    case "warship":
      return ["Fore", "Fore-Side", "Aft-Side", "Aft"];
    case "station":
      return [];
  }
};

/** Whether the section keeps the armor sections of a page of its own (a magazine page prints eight: Command, Cargo and Engine sections) instead of the four facings of the book: it has a key the facings of its kind lack. */
export function bsHasPrintedSections(bs: Pick<BsSection, "kind" | "armor">): boolean {
  const standard = bsArmorFacings(bs.kind);
  return standard.length > 0 && bs.armor !== undefined && Object.keys(bs.armor).some((key) => key !== "Nose" && !standard.includes(key));
}

/** The armor facings the editor and the checks list for a section: the four of the book for its kind, or the page's own sections in print order where the section keeps them. */
export const bsPrintedFacings = (bs: Pick<BsSection, "kind" | "armor">): readonly string[] =>
  bsHasPrintedSections(bs) ? Object.keys(bs.armor ?? {}) : bsArmorFacings(bs.kind);
