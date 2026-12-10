// Converting an aerospace unit (aerospace and conventional fighters, Small Craft, DropShips, JumpShips, WarShips and space stations) to an
// Alpha Strike card: the book's figures and identifiers only, each row with the page it was read from (against the page image) and
// `checked: "page"`. Book: Alpha Strike Companion (ASC, 2014) "BattleTech Conversions" pp. 90-137 and "Point Value Calculations" pp. 138-148,
// with its errata v1.6 (6 December 2022) and the Converting Heat errata v1.3 (2025). The rules that use these are in rules/as-convert-aero.ts
// and rules/as-pv-aero.ts; nothing here runs. Alpha Strike: Commander's Edition prints no conversion at all (its card chapter says to use
// the Companion), so the Companion is the one book for every aerospace type, space stations and WarShips included.
import type { AscCite } from "./as-convert";

const asc = (page: number, errata?: "v1.6" | "heat-v1.3"): AscCite => (errata ? { book: "Alpha Strike Companion", page, errata, checked: "page" } : { book: "Alpha Strike Companion", page, checked: "page" });

export const AERO_PAGES = {
  types: asc(91),
  size: asc(92),
  thrust: asc(92),
  modes: asc(93),
  stationKeeping: asc(95),
  armor: asc(95),
  threshold: asc(95),
  capitalArmor: asc(95),
  specialArmor: asc(96),
  specialArmorMore: asc(97, "v1.6"),
  structure: asc(98),
  arcsFighter: asc(100, "v1.6"),
  arcsCraft: asc(101),
  arcsSpheroid: asc(102),
  arcsWarShip: asc(103),
  ammunition: asc(101, "v1.6"),
  targeting: asc(101, "v1.6"),
  capitalTable: asc(114, "v1.6"),
  heat: asc(115, "heat-v1.3"),
  final: asc(116, "heat-v1.3"),
  roles: asc(136),
  rolesMore: asc(137),
} as const;

// ---- Unit type (p. 91) and size class (p. 92) ----------------------------------------------------------------------------------

/** Our unit type id to the Alpha Strike code; a Small Craft or DropShip's shape decides between DS (spheroid) and DA (aerodyne). */
export const AERO_TYPE_CODE = {
  "aerospace-fighter": "AF",
  "conventional-fighter": "CF",
  "small-craft": "SC",
  jumpship: "JS",
  warship: "WS",
  "space-station": "SS",
} as const;
export const DROPSHIP_CODES = { spheroid: "DS", aerodyne: "DA" } as const;

/** The Alpha Strike Size Class Table (p. 92): a size class by weight band. `under` is the first tonnage that leaves the band; null for the last. */
export interface AeroSizeBand {
  under: number | null;
  size: number;
  name: string;
}
export const AERO_SIZE_TABLE: Record<"fighter" | "craft" | "jumpship" | "warship", { bands: AeroSizeBand[]; cite: AscCite; checked: "page" }> = {
  fighter: { bands: [{ under: 50, size: 1, name: "Light" }, { under: 75, size: 2, name: "Medium" }, { under: null, size: 3, name: "Heavy" }], cite: AERO_PAGES.size, checked: "page" },
  craft: { bands: [{ under: 2500, size: 1, name: "Small" }, { under: 10000, size: 2, name: "Medium" }, { under: null, size: 3, name: "Large" }], cite: AERO_PAGES.size, checked: "page" },
  jumpship: { bands: [{ under: 100000, size: 1, name: "Small" }, { under: 300000, size: 2, name: "Medium" }, { under: null, size: 3, name: "Large" }], cite: AERO_PAGES.size, checked: "page" },
  warship: { bands: [{ under: 500000, size: 1, name: "Small" }, { under: 800000, size: 2, name: "Medium" }, { under: 1200000, size: 3, name: "Large" }, { under: null, size: 4, name: "Very Large" }], cite: AERO_PAGES.size, checked: "page" },
};

/** The movement code a unit's Move carries (p. 93): fighters "a"; Small Craft and DropShips "a" aerodyne, "p" spheroid; JumpShips and stations "k"; a WarShip none. */
export const AERO_MOVE_MODE = { fighter: "a", aerodyne: "a", spheroid: "p", stationKeeping: "k", warship: "" } as const;

// ---- Armor (pp. 95-97) and Threshold (p. 95), structure (p. 98) ------------------------------------------------------------------

/** The armor factor over this is the card's Armor (p. 95), rounded normally. */
export const AERO_ARMOR = {
  divisor: { value: 30, cite: AERO_PAGES.armor, checked: "page" as const },
  /** Capital armor (JumpShip, space station, WarShip): the sum of the capital armor points times this, rounded normally (p. 95). */
  capitalFactor: { value: 0.33, cite: AERO_PAGES.capitalArmor, checked: "page" as const },
  /** Threshold: Armor over 3, then over the number of firing arcs (1 for an aerospace fighter, 4 for any other unit), rounded up (p. 95). */
  threshold: { over: 3, arcsFighter: 1, arcsOther: 4, cite: AERO_PAGES.threshold, checked: "page" as const },
};

export interface AeroArmorRule {
  /** Our armor type id (data/aero.ts). */
  armorType: string;
  /** The armor factor is multiplied by this and rounded up before the division by 30 (ferro-lamellor only; p. 96). */
  multiplier: number;
  /** The special ability the armor earns when all of the unit's armor is of this type. */
  special?: string;
  cite: AscCite;
  checked: "page";
}
/**
 * The fighter armor types the book gives a conversion rule for. The errata v1.6 (p. 97) replaces the Reflective and Reactive paragraphs: those armors
 * earn their special (RFA, RCA) and no longer change the armor factor. A type not listed here (standard, the ferro-aluminum family, vehicular stealth)
 * has no rule for it and counts at its face value.
 */
export const AERO_ARMOR_RULES: AeroArmorRule[] = [
  { armorType: "ferro-lamellor", multiplier: 1.2, special: "CR", cite: AERO_PAGES.specialArmor, checked: "page" },
  { armorType: "laser-reflective", multiplier: 1, special: "RFA", cite: AERO_PAGES.specialArmorMore, checked: "page" },
  { armorType: "laser-reflective-clan", multiplier: 1, special: "RFA", cite: AERO_PAGES.specialArmorMore, checked: "page" },
  { armorType: "reactive", multiplier: 1, special: "RCA", cite: AERO_PAGES.specialArmorMore, checked: "page" },
  { armorType: "reactive-clan", multiplier: 1, special: "RCA", cite: AERO_PAGES.specialArmorMore, checked: "page" },
  { armorType: "anti-penetrative-ablation", multiplier: 1, special: "ABA", cite: AERO_PAGES.specialArmor, checked: "page" },
  { armorType: "ballistic-reinforced", multiplier: 1, special: "BRA", cite: AERO_PAGES.specialArmor, checked: "page" },
];

/** Structure (p. 98): half the Structural Integrity, rounded normally, for a fighter, Small Craft or DropShip; 1 for a JumpShip or space station; the SI itself for a WarShip. */
export const AERO_STRUCTURE = { half: { value: 0.5, cite: AERO_PAGES.structure, checked: "page" as const }, jumpshipOrStation: { value: 1, cite: AERO_PAGES.structure, checked: "page" as const }, warship: { cite: AERO_PAGES.structure, checked: "page" as const } };

// ---- Weapons: the capital and sub-capital table (p. 114, errata v1.6) ---------------------------------------------------------------

export type CapitalClass = "cap" | "scap" | "msl";
export interface CapitalWeaponRow {
  /** Our catalog ids (the Inner Sphere and Clan ids share the row: the book's capital tables are identical across technology bases, p. 101). */
  ids: string[];
  name: string;
  heat: number;
  /** Short, Medium, Long, Extreme; null for a dash. */
  damage: [number | null, number | null, number | null, number | null];
  class: CapitalClass;
  /** The Notes column: "TELE" for tele-operated missiles. */
  notes: string[];
  cite: AscCite;
  checked: "page";
}
const both = (stem: string): string[] => [`${stem}-is`, `${stem}-clan`];
const cw = (stem: string, name: string, heat: number, damage: CapitalWeaponRow["damage"], cls: CapitalClass, notes: string[] = [], errata = false): CapitalWeaponRow => ({
  ids: both(stem),
  name,
  heat,
  damage,
  class: cls,
  notes,
  cite: errata ? AERO_PAGES.capitalTable : asc(114),
  checked: "page",
});
const N = null;
export const CAPITAL_WEAPON_TABLE: CapitalWeaponRow[] = [
  cw("light-mass-driver", "Light Mass Driver", 30, [54, 54, 54, N], "cap"),
  cw("medium-mass-driver", "Medium Mass Driver", 60, [90, 90, 90, N], "cap"),
  cw("heavy-mass-driver", "Heavy Mass Driver", 90, [126, 126, 126, N], "cap"),
  cw("nac-10", "Naval Autocannon/10 (NAC/10)", 30, [10, 10, 10, N], "cap"),
  cw("nac-20", "Naval Autocannon/20 (NAC/20)", 60, [20, 20, 20, N], "cap"),
  // The errata changes the NAC/25's Short damage from 23 to 25.
  cw("nac-25", "Naval Autocannon/25 (NAC/25)", 85, [25, 25, 25, N], "cap", [], true),
  cw("nac-30", "Naval Autocannon/30 (NAC/30)", 100, [30, 30, 30, N], "cap"),
  cw("nac-35", "Naval Autocannon/35 (NAC/35)", 120, [35, 35, N, N], "cap"),
  cw("nac-40", "Naval Autocannon/40 (NAC/40)", 135, [40, 40, N, N], "cap"),
  cw("light-n-gauss", "Light Naval Gauss", 9, [15, 15, 15, 15], "cap"),
  cw("medium-n-gauss", "Medium Naval Gauss", 15, [25, 25, 25, 25], "cap"),
  cw("heavy-n-gauss", "Heavy Naval Gauss", 18, [30, 30, 30, 30], "cap"),
  cw("light-n-ppc", "Light Naval PPC", 105, [7, 7, 7, N], "cap"),
  cw("medium-n-ppc", "Medium Naval PPC", 135, [9, 9, 9, 9], "cap"),
  cw("heavy-n-ppc", "Heavy Naval PPC", 225, [15, 15, 15, 15], "cap"),
  cw("nl-35", "Naval Laser 35 (NL35)", 52, [3.5, 3.5, 3.5, N], "cap"),
  cw("nl-45", "Naval Laser 45 (NL45)", 70, [4.5, 4.5, 4.5, 4.5], "cap"),
  cw("nl-55", "Naval Laser 55 (NL55)", 85, [5.5, 5.5, 5.5, 5.5], "cap"),
  cw("light-scc", "Light Sub-Capital Cannon", 12, [2, 2, 2, N], "scap"),
  cw("medium-scc", "Medium Sub-Capital Cannon", 30, [5, 5, N, N], "scap"),
  cw("heavy-scc", "Heavy Sub-Capital Cannon", 42, [7, 7, N, N], "scap"),
  cw("scl-1", "Sub-Capital Laser/1 (SCL/1)", 24, [1, 1, 1, N], "scap"),
  cw("scl-2", "Sub-Capital Laser/2 (SCL/2)", 28, [2, 2, N, N], "scap"),
  cw("scl-3", "Sub-Capital Laser/3 (SCL/3)", 32, [3, 3, N, N], "scap"),
  cw("killer-whale", "Killer Whale", 20, [4, 4, 4, 4], "msl"),
  cw("white-shark", "White Shark", 15, [3, 3, 3, 3], "msl"),
  cw("barracuda", "Barracuda", 10, [2, 2, 2, 2], "msl"),
  cw("ar-10-launcher", "AR 10 Launcher", 15, [3, 3, 3, 3], "msl"),
  cw("kraken-t", "Kraken-T", 50, [10, 10, 10, 10], "msl", ["TELE"]),
  cw("killer-whale-t", "Killer Whale-T", 20, [4, 4, 4, 4], "msl", ["TELE"]),
  cw("white-shark-t", "White Shark-T", 15, [3, 3, 3, 3], "msl", ["TELE"]),
  cw("barracuda-t", "Barracuda-T", 10, [2, 2, 2, 2], "msl", ["TELE"]),
  cw("piranha", "Piranha", 9, [3, 3, 3, N], "msl"),
  cw("stingray", "Stingray", 12, [3.5, 3.5, N, N], "msl"),
  cw("swordfish", "Swordfish", 15, [4.5, N, N, N], "msl"),
  cw("manta-ray", "Manta Ray", 21, [5, N, N, N], "msl"),
];

// ---- Arcs: how a unit's firing arcs become the card's (pp. 100-103) ---------------------------------------------------------------

/** One arc of the card: its name, and which of the unit's own arcs add to it (each with the share of their damage that counts). */
export interface ArcRecipe {
  name: string;
  from: { arc: string; share: number; aft?: boolean }[];
}
/**
 * How the BattleTech arcs fold into the card's arcs, by kind of unit:
 * - an aerodyne Small Craft or DropShip keeps Nose, Left Wing, Right Wing and Aft; a wing weapon that fires aft counts in the Aft arc (p. 102);
 * - a spheroid Small Craft, DropShip or JumpShip has Nose (its own plus half of Fore-Left and Fore-Right), a Left and a Right Side (half of the
 *   fore-side and half of the aft-side on that side) and Aft (its own plus half of Aft-Left and Aft-Right) (p. 102);
 * - a WarShip has four: Nose (Nose plus both Fore-Sides), the Left and Right Broadside (the broadside plus the aft-side on that side) and Aft (p. 103);
 * - a space station or satellite keeps its six arcs (p. 103).
 * A JumpShip is built with the spheroid's six arcs (data/aero.ts), so it folds as a spheroid.
 */
export const ARC_RECIPES: Record<"aerodyne" | "spheroid" | "warship" | "station", { arcs: ArcRecipe[]; cite: AscCite; checked: "page" }> = {
  aerodyne: {
    arcs: [
      { name: "Nose", from: [{ arc: "NO", share: 1 }] },
      { name: "Left Wing", from: [{ arc: "LW", share: 1 }] },
      { name: "Right Wing", from: [{ arc: "RW", share: 1 }] },
      { name: "Aft", from: [{ arc: "AF", share: 1 }, { arc: "LW", share: 1, aft: true }, { arc: "RW", share: 1, aft: true }] },
    ],
    cite: AERO_PAGES.arcsSpheroid,
    checked: "page",
  },
  spheroid: {
    arcs: [
      { name: "Nose", from: [{ arc: "NO", share: 1 }, { arc: "FL", share: 0.5 }, { arc: "FR", share: 0.5 }] },
      { name: "Left Side", from: [{ arc: "FL", share: 0.5 }, { arc: "AL", share: 0.5 }] },
      { name: "Right Side", from: [{ arc: "FR", share: 0.5 }, { arc: "AR", share: 0.5 }] },
      { name: "Aft", from: [{ arc: "AF", share: 1 }, { arc: "AL", share: 0.5 }, { arc: "AR", share: 0.5 }] },
    ],
    cite: AERO_PAGES.arcsSpheroid,
    checked: "page",
  },
  warship: {
    arcs: [
      { name: "Front", from: [{ arc: "NO", share: 1 }, { arc: "FL", share: 1 }, { arc: "FR", share: 1 }] },
      { name: "Left", from: [{ arc: "LB", share: 1 }, { arc: "AL", share: 1 }] },
      { name: "Right", from: [{ arc: "RB", share: 1 }, { arc: "AR", share: 1 }] },
      { name: "Rear", from: [{ arc: "AF", share: 1 }] },
    ],
    cite: AERO_PAGES.arcsWarShip,
    checked: "page",
  },
  station: {
    arcs: [
      { name: "Front", from: [{ arc: "NO", share: 1 }] },
      { name: "Fore-Left", from: [{ arc: "FL", share: 1 }] },
      { name: "Fore-Right", from: [{ arc: "FR", share: 1 }] },
      { name: "Aft-Left", from: [{ arc: "AL", share: 1 }] },
      { name: "Aft-Right", from: [{ arc: "AR", share: 1 }] },
      { name: "Aft", from: [{ arc: "AF", share: 1 }] },
    ],
    cite: AERO_PAGES.arcsWarShip,
    checked: "page",
  },
};

// ---- Special abilities (pp. 116-133, errata v1.6) ------------------------------------------------------------------------------------

export const AERO_SPECIALS = {
  spc: { code: "SPC", cite: asc(131) },
  vstol: { code: "VSTOL", cite: asc(133) },
  atmo: { code: "ATMO", cite: asc(120) },
  fuel: { code: "FUEL", divisor: 20, cite: asc(124, "v1.6") },
  bomb: { code: "BOMB", cite: asc(121) },
  /** Size at which a Small Craft or DropShip is LG, VLG or SLG (pp. 125, 132, 133): a Small Craft is LG whatever its size, a DropShip by its Size Class. */
  large: { smallCraft: "LG", dropship: { 1: "LG", 2: "VLG", 3: "SLG" } as Record<number, string>, cite: asc(125), citeVlg: asc(133), citeSlg: asc(132) },
  /** CRW#: crew over 60 (DropShip), over 120 (JumpShip, space station, WarShip), rounded normally; none for under 1 (p. 122). */
  crew: { dropship: 60, capital: 120, cite: asc(122) },
  kf: { code: "KF", cite: asc(125) },
  lf: { code: "LF", ids: ["lithium-fusion-battery-is", "lithium-fusion-battery-clan"], cite: asc(126) },
  nc3: { code: "NC3", cite: asc(128) },
  dt: { code: "DT", cite: asc(123) },
  cargoKilotons: { ck: 1000, cite: asc(122) },
  /** Transport bays: the special each bay kind earns (p. 117 and following); the number is the bays or cubicles and, after D, the doors. */
  bays: {
    fighter: { code: "AT", cite: asc(117) },
    "small-craft": { code: "ST", cite: asc(131) },
    mech: { code: "MT", cite: asc(126) },
    protomech: { code: "PT", cite: asc(128) },
    "vehicle-light": { code: "VTM", cite: asc(133) },
    "vehicle-heavy": { code: "VTH", cite: asc(133) },
    "vehicle-superheavy": { code: "VTS", cite: asc(133) },
    infantry: { code: "IT", cite: asc(125) },
  } as Record<string, { code: string; cite: AscCite }>,
  /** Point Defense (p. 128): the Short-range attack values of the point-defense weapons, plus this much for each anti-missile system, rounded up. */
  pointDefense: { perAms: 0.3, cite: asc(128) },
  torpedoNotAdded: asc(132, "v1.6"),
};

// ---- Roles (pp. 136-137) -------------------------------------------------------------------------------------------------------------

export interface AeroRoleRule {
  role: string;
  /** Thrust band, inclusive; `to` null is open-ended. */
  thrust: { from: number; to: number | null };
  range: "short" | "medium" | "long";
  cite: AscCite;
}
export const AERO_ROLES: AeroRoleRule[] = [
  { role: "Attack Fighter", thrust: { from: 0, to: 5 }, range: "short", cite: asc(136) },
  { role: "Dogfighter", thrust: { from: 5, to: 7 }, range: "medium", cite: asc(137) },
  { role: "Fast Dogfighter", thrust: { from: 7, to: 9 }, range: "medium", cite: asc(137) },
  { role: "Fire Support", thrust: { from: 5, to: 7 }, range: "long", cite: asc(137) },
  { role: "Interceptor", thrust: { from: 10, to: null }, range: "medium", cite: asc(137) },
];
/** A Transport (p. 137): any aerospace unit with one of the transport-bay abilities; with only a generic cargo capacity, 50 tons or more. */
export const TRANSPORT_CODES = ["CK", "CT", "IT", "AT", "PT", "VTM", "VTH", "VTS", "MT", "ST"];
export const TRANSPORT_MIN_CARGO_TONS = 50;

// ---- Point Value (pp. 142-144, errata v1.6) -------------------------------------------------------------------------------------------------

export const AERO_PV_PAGES = { fighter: asc(142), offenseTable: asc(143), large: asc(144), errataDefense: asc(142, "v1.6"), errataThrust: asc(144, "v1.6") };

/** Offensive special ability factors for aerospace units (p. 143). */
export const AERO_PV_OFFENSE = {
  /** Artillery weapon: its damage times this, for each artillery weapon. */
  artxPerDamage: 4,
  /** Booby trap: the unit's Size times its highest Move times this. */
  btMoveFactor: 0.5,
  cnarc: 0.5,
  inarc: 1,
  snarc: 1,
  /** Overheat Long: the unit's OV times this. */
  ovlPerOv: 0.25,
  /** Heat: the highest rating, plus this if the Medium rating is above 0. */
  htMediumBonus: 0.5,
};
/** Blanket offensive multipliers (p. 143): base 1, plus 0.1 for ATAC and VRT, less 0.1 for each of BFC, SHLD and DRO. */
export const AERO_PV_BLANKET = { base: 1, plus: { ATAC: 0.1, VRT: 0.1 }, minus: { codes: ["BFC", "SHLD", "DRO"], each: 0.1 } };
/** Defensive special factors (p. 143): PNT# is its rating, RCA one per 3 Armor (down), STL 2; BAR halves RCA. */
export const AERO_PV_DEFENSE = { PNT: 1, RCA: 1, STL: 2 };
/** Force bonuses (p. 143). */
export const AERO_PV_FORCE: Record<string, number> = { AECM: 3, BH: 2, C3RS: 2, ECM: 2, LECM: 0.5, PRB: 1, LPRB: 1, RCN: 2 };
/** The Movement Factor and its errata (p. 142, 144, v1.6). */
export const AERO_PV_MOVEMENT = { perThrust: 0.25, mid: { from: 7, to: 9, add: 0.5 }, high: { from: 10, add: 2 }, printedHighAdd: 1 };
/** The errata's armor multiplier (p. 142): 1.3 plus a tenth of the Threshold, at most 1.9, for fighters, Small Craft and DropShips; JumpShips, WarShips and stations use the printed 1.5 (p. 144). */
export const AERO_PV_ARMOR = { fighterBase: 1.3, fighterPerThreshold: 0.1, fighterMax: 1.9, large: 1.5 };
/** The Defense Factor's Type and Feature Modifiers for an aerospace unit (errata v1.6 p. 140, 142): has Thrust +2, an airborne DropShip -2 (the errata's own example), a Large unit -1, stealth armor +1. */
export const AERO_PV_DEFENSE_MODIFIERS = { thrust: 2, dropship: -2, large: -1, stealth: 1 };
export const AERO_PV_LARGE = { capShare: { aerodyne: 0.25, spheroid: 0.2 }, divisor: { warship: 4, spheroidCraft: 4, jumpship: 3, station: 3, satellite: 3 }, thresholdSizeDivisor: 2 };

// ---- Artillery on an aerospace unit (pp. 101, 111, 120, 143, errata v1.6) -----------------------------------------------------------------

/**
 * The artillery weapons (not the cannons) an aerospace unit can carry, by the code the ART ability takes (data/as-convert-specials.ts ARTILLERY_CODES): the heat
 * (the p. 111 table) and the damage the errata v1.6 table gives (p. 111, "Update the Damage for all artillery weapons"). Where the errata prints two figures (the
 * Long Tom 3/1, the larger cruise missiles), `damage` is the first (inner) and `outer` the second; `radius` is the Area of Effect in inches from the Revised Artillery
 * Range and Damage Table (p. 28), which the Point Value's slash rule reads (AERO_ARTILLERY_SLASH).
 */
export const AERO_ARTILLERY: Record<string, { heat: number; damage: number; outer?: number; radius: number; cite: AscCite; checked: "page" }> = {
  AIS: { heat: 10, damage: 2, radius: 2, cite: asc(111, "v1.6"), checked: "page" },
  AC: { heat: 10, damage: 2, radius: 2, cite: asc(111, "v1.6"), checked: "page" },
  T: { heat: 6, damage: 1, radius: 2, cite: asc(111, "v1.6"), checked: "page" },
  S: { heat: 10, damage: 2, radius: 2, cite: asc(111, "v1.6"), checked: "page" },
  LT: { heat: 20, damage: 3, outer: 1, radius: 6, cite: asc(111, "v1.6"), checked: "page" },
  CM5: { heat: 50, damage: 5, radius: 2, cite: asc(111, "v1.6"), checked: "page" },
  CM7: { heat: 70, damage: 7, outer: 2, radius: 6, cite: asc(111, "v1.6"), checked: "page" },
  CM9: { heat: 90, damage: 9, outer: 4, radius: 6, cite: asc(111, "v1.6"), checked: "page" },
  CM12: { heat: 120, damage: 12, outer: 5, radius: 6, cite: asc(111, "v1.6"), checked: "page" },
};
/**
 * Artillery with a slashed damage value (p. 143's "Damage x 4**"): the ** footnote, printed under the ground table on p. 139, adds 2 points for each point of the
 * second (outer) damage and 2 points for every full 2 inches of blast radius past 2 inches, on top of the first damage times 4. Errata v1.6 replaces that footnote
 * for the ground table only (times 6, plus 3 and 3, with the ground factor raised to times 6); the aerospace table keeps times 4, so we keep the footnote's own
 * times-4 figures for it. Our reading: see the `pv-artillery-slash` finding.
 */
export const AERO_ARTILLERY_SLASH = { perOuter: 2, perTwoInchesOver: 2, freeRadius: 2, cite: asc(139) };
export const AERO_ARTILLERY_CITES = {
  /** Artillery weapons are a special ability and add no damage, except an artillery cannon on an aerospace unit (p. 101). */
  rule: asc(101),
  /** The ART ability (p. 120). */
  ability: asc(120),
  /** The errata: artillery cannons give an aerospace unit no ART ability and count as standard damage (p. 143). */
  cannons: asc(143, "v1.6"),
};

// ---- Explosive components and CASE (pp. 122-123, errata v1.6) ------------------------------------------------------------------------

/** Capital and sub-capital weapon rows that use ammunition (a naval autocannon or Gauss, a mass driver, a sub-capital cannon; every capital missile too): a name test on the p. 114 row. */
export const CAPITAL_AMMO_NAME = /Autocannon|Gauss|Mass Driver|Cannon/;
export const AERO_EXPLOSIVE_CITE = asc(123, "v1.6");
export const AERO_CASE_CITE = asc(122, "v1.6");
