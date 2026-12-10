// The old record forms of the two books that print forms for vehicles, infantry and battle armor in a layout of their own: The BattleTech Manual (FASA
// 1626, 1987: the vehicle, VTOL and naval sheets and the infantry form, PDF pages 91 to 93) and The BattleTech Compendium (FASA 1640, 1990: the same
// four, and the BattleArmor sheets, PDF pages 142 to 145). Both books leave these sheets unnumbered, so a page here is the PDF page (the audits'
// own convention). Every label, count and figure was read on the page image; the sheets are drawn from this data in our own drawing, never from a page
// image. Plain data; nothing here runs. Notes are our own words.
import type { DamageColumn } from "./master-rules-units";

export type VehicleSheetKind = "ground" | "vtol" | "naval";

export interface InfantryFormData {
  /** The PDF page of the form. */
  page: number;
  title: string;
  /** The platoon blocks the form prints. */
  strips: number;
  /** The men a block runs from (28 down to 1). */
  men: number;
  /** The block's mark for where a jump platoon starts, and the count it points at. */
  jumpMark: string;
  jumpStart: number;
  /** The three rows of damage by the men left, as printed: 28 numbers each, from 28 men down to 1. */
  rows: readonly { label: string; column: DamageColumn; damage: readonly number[] }[];
  /** The table of to-hit numbers by range the form carries. A blank (`null`) is printed as the book prints it: nothing in the Manual, a dash in the Compendium. */
  toHit: { title: string; weaponHead: string; rangeHead: string; blank: string; weapons: readonly { label: string; values: readonly (number | null)[] }[] };
  /** What the form says about itself beside the Compendium's figures (our words), where the book's own pages disagree. */
  note?: string;
}

export interface VehicleFormData {
  pages: Record<VehicleSheetKind, number>;
  titles: Record<VehicleSheetKind, string>;
  /** The header of the weapons column: the ground sheet's names weapons and ammunition; the others' only weapons. */
  weaponsHeader: Record<VehicleSheetKind, string>;
  /** True where the ground sheet numbers its weapon rows (the Compendium's 1 to 9). */
  numberedRows: boolean;
  /** The ruled rows of the weapons column. */
  rows: Record<VehicleSheetKind, number>;
  /** The track beside the VTOL and naval weapons: its two column heads and its rows. */
  tracks: Record<"vtol" | "naval", { heads: readonly [string, string]; rows: number }>;
  /** "Left/Right Side:" as the book prints it (the Manual's S is a capital, the Compendium's small). */
  sideLabel: string;
  /** The name each armor area of the diagram carries on the sheet. */
  areaLabels: Record<VehicleSheetKind, { front: string; left: string; right: string; rear: string; turret?: string; rotor?: string }>;
}

export interface BattleArmorFormData {
  page: number;
  title: string;
  /** Point forms on the sheet, the troopers in each, and the boxes of a trooper's strip as labelled (10 down to 00). */
  points: number;
  troopers: number;
  boxes: readonly string[];
  /** The two boxes under a point's strips. */
  salvos: readonly [string, string];
  pointLabel: string;
  tables: {
    missiles: { title: string; columns: readonly string[]; lead: string };
    direct: { title: string; columns: readonly string[]; lead: string };
    leg: { title: string; head: readonly string[]; rows: readonly (readonly string[])[] };
    swarm: { title: string; head: readonly string[]; rows: readonly (readonly string[])[] };
    swarmHits: { title: string; head: readonly string[]; rows: readonly (readonly string[])[] };
  };
}

export interface BookForms {
  edition: string;
  /** The book as a cite names it. */
  book: string;
  infantry: InfantryFormData;
  vehicle: VehicleFormData;
  /** The BattleArmor sheet, where the book prints one: the Compendium alone. */
  battleArmor?: BattleArmorFormData;
}

const RIFLE = [7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1];
const MG_FLAMER = [10, 9, 9, 8, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1, 1];
const LASER_SRM = [14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1];
const ROWS: InfantryFormData["rows"] = [
  { label: "Rifle Platoon", column: "rifle", damage: RIFLE },
  { label: "Machine Gun or Flamer Platoon", column: "mg-flamer", damage: MG_FLAMER },
  { label: "Laser or SRM Platoon", column: "laser-srm", damage: LASER_SRM },
];

export const MANUAL_1987_FORMS: BookForms = {
  edition: "manual-1987",
  book: "The BattleTech Manual: The Rules of Warfare",
  infantry: {
    page: 93,
    title: "INFANTRY RECORD FORM",
    strips: 6,
    men: 28,
    jumpMark: "Jump Platoons start here",
    jumpStart: 21,
    rows: ROWS,
    toHit: {
      title: "Base To-Hit Numbers",
      weaponHead: "Weapon Type",
      rangeHead: "Range in Hexes",
      blank: "",
      // The form prints the SRM's number at range 0 as 2; the table of p. 37 and the foldout print 3 (audit addendum).
      weapons: [
        { label: "Rifle", values: [2, 4, 6, null, null, null, null] },
        { label: "Flamer", values: [3, 4, 6, null, null, null, null] },
        { label: "MG", values: [2, 4, 6, 8, null, null, null] },
        { label: "Laser", values: [2, 4, 6, 8, null, null, null] },
        { label: "SRM", values: [2, 4, 4, 6, 6, 8, 8] },
      ],
    },
    note: "The form prints 2 for SRMs at range 0; the table on p. 37 prints 3.",
  },
  vehicle: {
    pages: { ground: 91, vtol: 91, naval: 92 },
    titles: { ground: "VEHICLE RECORD SHEET", vtol: "VTOL RECORD SHEET", naval: "NAVAL RECORD SHEET" },
    weaponsHeader: { ground: "Weapons and Ammo", vtol: "Weapons", naval: "Weapon" },
    numberedRows: false,
    rows: { ground: 9, vtol: 10, naval: 10 },
    tracks: { vtol: { heads: ["Turn", "Elevation"], rows: 17 }, naval: { heads: ["Turn", "Depth"], rows: 17 } },
    sideLabel: "Left/Right Side:",
    areaLabels: {
      ground: { front: "Front Armor", left: "Left Side Armor", right: "Right Side Armor", rear: "Rear Armor", turret: "Turret Armor" },
      vtol: { front: "FRONT", left: "LEFT SIDE", right: "RIGHT SIDE", rear: "REAR", rotor: "Rotor" },
      naval: { front: "FRONT ARMOR", left: "LEFT SIDE ARMOR", right: "RIGHT SIDE ARMOR", rear: "REAR ARMOR", turret: "TURRET" },
    },
  },
};

export const COMPENDIUM_1990_FORMS: BookForms = {
  edition: "compendium-1990",
  book: "The BattleTech Compendium",
  infantry: {
    page: 144,
    title: "Infantry Record Form",
    strips: 4,
    men: 28,
    jumpMark: "Jump Platoons Start Here",
    jumpStart: 21,
    rows: ROWS,
    toHit: {
      title: "To-Hit Numbers of Infantry Weapons",
      weaponHead: "Weapon Type",
      rangeHead: "Range in Hexes",
      blank: "-",
      weapons: [
        { label: "Rifle", values: [2, 4, 6, null, null, null, null] },
        { label: "Machine Gun", values: [2, 4, 6, 8, null, null, null] },
        { label: "Flamer", values: [3, 4, 6, null, null, null, null] },
        { label: "Portable Laser", values: [2, 4, 6, 8, null, null, null] },
        { label: "SRM Missiles", values: [3, 4, 4, 6, 6, 8, 8] },
      ],
    },
  },
  vehicle: {
    pages: { ground: 142, vtol: 142, naval: 143 },
    titles: { ground: "Vehicle Record Sheet", vtol: "VTOL Record Sheet", naval: "Naval Record Sheet" },
    weaponsHeader: { ground: "Weapons & Ammo", vtol: "Weapons", naval: "Weapons" },
    numberedRows: true,
    rows: { ground: 9, vtol: 10, naval: 10 },
    tracks: { vtol: { heads: ["Turn", "Elevation"], rows: 10 }, naval: { heads: ["Turn", "Depth"], rows: 10 } },
    sideLabel: "Left/Right side:",
    areaLabels: {
      ground: { front: "Front Armor", left: "Left Side Armor", right: "Right Side Armor", rear: "Rear Armor", turret: "Turret Armor" },
      vtol: { front: "Front", left: "Left Side", right: "Right Side", rear: "Rear" },
      naval: { front: "Front Armor", left: "Left Side Armor", right: "Right Side Armor", rear: "Rear Armor", turret: "Turret" },
    },
  },
  battleArmor: {
    page: 145,
    title: "BATTLEARMOR RECORD SHEETS",
    points: 10,
    troopers: 5,
    boxes: ["10", "09", "08", "07", "06", "05", "04", "03", "02", "01", "00"],
    salvos: ["Missile Salvo 1", "Missile Salvo 2"],
    pointLabel: "POINT NUMBER",
    tables: {
      missiles: { title: "BATTLEARMOR MISSILES (2D6)", lead: "Roll", columns: ["1 (2)", "2 (4)", "3 (6)", "4 (8)", "5 (10)"] },
      direct: { title: "BATTLEARMOR DIRECT FIRE (2D6)", lead: "Roll", columns: ["1", "2", "3", "4", "5"] },
      leg: {
        title: "LEG ATTACKS",
        head: ["Men in Platoon", "BattleArmor", "Base To-Hit"],
        rows: [["28-22", "4-5", "4"], ["21-16", "3", "7"], ["15-10", "2", "10"], ["9-5", "1", "12"], ["4-1", "", "no attack possible"]],
      },
      swarm: {
        title: "SWARM ATTACKS",
        head: ["Men in Platoon", "BattleArmor", "Base To-Hit"],
        rows: [["28-22", "4-5", "7"], ["21-16", "1-3", "10"], ["15-1", "", "no attack possible"]],
      },
      swarmHits: {
        title: "SWARM HIT LOCATIONS (2D6)",
        head: ["Roll", "Location"],
        rows: [["2", "Head"], ["3", "Rear Center Torso"], ["4", "Rear Right Torso"], ["5", "Front Right Torso"], ["6", "Right Arm"], ["7", "Front Center Torso"], ["8", "Left Arm"], ["9", "Front Left Torso"], ["10", "Rear Left Torso"], ["11", "Rear Center Torso"], ["12", "Head"]],
      },
    },
  },
};

const FORMS: readonly BookForms[] = [MANUAL_1987_FORMS, COMPENDIUM_1990_FORMS];

/** The forms of the edition's own book, or undefined where the edition has none of its own (every other edition keeps the sheets it had). */
export const bookFormsOf = (editionId: string): BookForms | undefined => FORMS.find((forms) => forms.edition === editionId);
