// The ready-made units of the Second Edition: the sample 'Mechs of BattleTech (Second Edition, FASA 1604, 1985) pp. 36-41 and the 'Mechs and
// vehicles of CityTech (FASA 1608, 1986) pp. 43-44, as figures only; nothing of either book's text or art is kept. Every figure was read on
// the page images (the 1985 sheets are PDF indexes 45 to 50, CityTech's are 47 and 48). Neither book prints a price or a year, so none is kept
// (a unit's cost comes from our own tables where the edition has them), and neither prints a Battle Value.
//
// The count the canon audit gives (twelve sample 'Mechs in the 1985 book) is short: pp. 36-41 print fourteen (two a page to p. 39, the Locust
// alone on p. 40, five on p. 41). CityTech prints twelve 'Mechs, six of them the 1985 designs again with the same figures; those six are
// offered once, under the 1985 book, with CityTech named as the other printing (`also`), as the Mad Cat is in the Rules of Warfare's list.
//
// Three calls, so a later reader knows what the page images settle and what they do not:
// - **Slots are ours, not the sheet's.** Each sheet prints a weapon's location and its critical-slot count, never which slot, so each item takes
//   the first free slots of its location (rules/ready-made-mech.ts), in the order the sheet lists it. The jets a sheet places by location are
//   listed as mounts; the sinks the engine does not hold are placed by the builder, the sheets giving them no place.
// - **A vehicle sheet prints no weapon location** except the Condor's forward and aft flamers: weapons go in the turret where there is one and
//   the front where not, and a bin goes in the body. The printed armor and turret weights are kept as printed.
// - **Where the printed figures do not add up**, the figure the edition's own rules fix is stored and `slips` says so with `corrected` (data/print-correction.ts);
//   where the rules do not say which figure is the slip, the print is kept and the plain `slips` line says it is undetermined (as the Battledroids list does).
import { corrected } from "./print-correction";
import type { ReadyMadeDesign } from "./master-rules";
import type { PrintedPlate } from "../rules/ready-made-mech";
import type { PlacedItem } from "../rules/ready-made-mech";

/** The 1985 book and CityTech, as findings and the list name them. */
export const SECOND_EDITION_BOOK = "BattleTech (Second Edition)";
export const SECOND_EDITION_CITYTECH = "CityTech";

type Armor = Readonly<Record<"HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL", PrintedPlate>>;

export interface MechSpec {
  family: "mech";
  book: string;
  /** The printed page of the design. */
  page: number;
  /** CityTech's page where it prints the same design again. */
  also?: number;
  chassis: string;
  model: string;
  tons: number;
  /** The engine rating the sheet prints. */
  engine: number;
  /** Jump jets the sheet counts and does not place by location (the builder places them). */
  jump: number;
  /** Every heat sink the sheet counts, the engine's free ones included. */
  heatSinks: number;
  /** The armor factor the sheet prints, which the locations below sometimes do not add up to. */
  armorFactor: number;
  armor: Armor;
  mounts: readonly PlacedItem[];
  slips?: readonly string[];
}

/** [catalog id, location, count (default 1), tons of ammunition (default 1)]. */
export type VehiclePlace = readonly [id: string, location: string, count?: number, tons?: number];

export interface VehicleSpec {
  family: "vehicle";
  book: string;
  page: number;
  name: string;
  tons: number;
  motive: "hover" | "tracked" | "wheeled";
  cruise: number;
  /** The engine the sheet prints: internal combustion or fusion. */
  engine: "ice" | "standard";
  /** The turret's weight as printed (0 where there is no turret). */
  turretTons: number;
  armorTons: number;
  /** Points by location: front, left, right, back, turret. */
  armor: Readonly<Partial<Record<"f" | "l" | "r" | "b" | "t", number>>>;
  heatSinks: number;
  mounts: readonly VehiclePlace[];
  slips?: readonly string[];
}

export type SecondEditionSpec = MechSpec | VehicleSpec;

const B = SECOND_EDITION_BOOK;
const C = SECOND_EDITION_CITYTECH;

/** A design's record id: stable, so a saved copy can say which sheet it started from. */
export const readyMadeId = (spec: SecondEditionSpec): string =>
  `second-edition-${spec.family === "mech" ? spec.model.toLowerCase() : spec.name.toLowerCase().replaceAll(/[^a-z]+/g, "-")}`;


export const SECOND_EDITION_READY_MADE: readonly SecondEditionSpec[] = [
  // ---- BattleTech (Second Edition) pp. 36-41: the sample 'Mechs --------------------------------------------------------------------
  {
    family: "mech", book: B, page: 36, also: 44, chassis: "Archer", model: "ARC-2R", tons: 70, engine: 280, jump: 0, heatSinks: 10, armorFactor: 208,
    armor: { HD: 9, CT: { front: 34, rear: 10 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 23, RA: 23, LL: 25, RL: 25 },
    mounts: [["lrm-20-is", "RT"], ["lrm-20-is", "LT"], ["ammo-lrm-20-is", "RT", 2], ["ammo-lrm-20-is", "LT", 2], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 2, true]],
    slips: ["The sheet prints an armor factor of 208 (13 tons); its locations add to 209, and each arm's 23 is over the 22 its 11 structure boxes hold. The rules do not say which points are the slip, so it is undetermined and the print is kept."],
  },
  {
    family: "mech", book: B, page: 36, also: 44, chassis: "Shadow Hawk", model: "SHD-2H", tons: 55, engine: 275, jump: 0, heatSinks: 12, armorFactor: 152,
    armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: 16, RA: 16, LL: 16, RL: 16 },
    mounts: [["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "RT"], ["srm-2-is", "HD"], ["ammo-srm-2-is", "CT"], ["medium-laser-is", "RA"], ["jump-jet-is", "LT"], ["jump-jet-is", "RT"], ["jump-jet-is", "CT"]],
  },
  {
    family: "mech", book: B, page: 37, also: 44, chassis: "Marauder", model: "MAD-3R", tons: 75, engine: 300, jump: 0, heatSinks: 16, armorFactor: 184,
    armor: { HD: 9, CT: { front: 34, rear: 12 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: 22, RA: 22, LL: 16, RL: 16 },
    mounts: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["ac-5-is", "RT"], ["ammo-ac-5-is", "LT"]],
    slips: ["The sheet prints an armor factor of 184 (11.5 tons); its locations add to 179, which its tons hold, so no rule is broken. The rules do not say which figure is the slip, so it is undetermined and the print is kept.", corrected("CityTech's copy of the sheet prints the left PPC as 1 ton; the 1985 sheet and the weapon's own weight say 7, which is kept.")],
  },
  {
    family: "mech", book: B, page: 37, chassis: "Thunderbolt", model: "TDR-5S", tons: 65, engine: 260, jump: 0, heatSinks: 15, armorFactor: 208,
    armor: { HD: 9, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 20, RA: 20, LL: 29, RL: 29 },
    mounts: [
      ["large-laser-is", "RA"], ["lrm-15-is", "RT"], ["ammo-lrm-15-is", "CT"], ["ammo-lrm-15-is", "RT"], ["medium-laser-is", "LT", 3], ["srm-2-is", "RT"], ["ammo-srm-2-is", "CT"],
      ["machine-gun-is", "LA", 2], ["ammo-machine-gun-is", "LA"],
    ],
    slips: [corrected("The Internal Structure Table (p. 38) prints 14 leg boxes for a 65-ton 'Mech and 15 for a 60-ton one, which would cap a leg's armor at 28 and put this sheet's 29 on each leg over it. The table's 60 and 65 rows are swapped: the book's own Merlin example (p. 38) reads a 60-ton leg as 14, and the 1987 Manual, the Compendium, CityTech and the later tables print 14 for 60 tons and 15 for 65. The record uses 15, which allows 30, so the sheet's 29 stands."), corrected("The sheet puts all three tons of its centre-torso ammunition (two of LRM rounds, one of SRM) in the centre torso, which has two free slots here; one ton of the LRM rounds sits in the right torso.")],
  },
  {
    family: "mech", book: B, page: 38, chassis: "Wasp", model: "WSP-1A", tons: 20, engine: 120, jump: 6, heatSinks: 10, armorFactor: 48,
    armor: { HD: 4, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [["medium-laser-is", "RA"], ["srm-2-is", "LL"], ["ammo-srm-2-is", "CT"]],
    slips: [corrected("The sheet lists three slots and three tons of jump jets in each leg for six jets, which weigh three tons in all and need six slots; a leg has two free. The six jets are kept, two to a leg and two in a side torso.")],
  },
  {
    family: "mech", book: B, page: 38, chassis: "Wolverine", model: "WVR-6R", tons: 55, engine: 275, jump: 0, heatSinks: 12, armorFactor: 152,
    armor: { HD: 8, CT: { front: 20, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 16, RL: 16 },
    mounts: [["ac-5-is", "RA"], ["ammo-ac-5-is", "RA"], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"], ["medium-laser-is", "HD"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "CT"]],
  },
  {
    family: "mech", book: B, page: 39, chassis: "Phoenix Hawk", model: "PXH-1", tons: 45, engine: 270, jump: 0, heatSinks: 10, armorFactor: 128,
    armor: { HD: 6, CT: { front: 23, rear: 5 }, LT: { front: 18, rear: 4 }, RT: { front: 18, rear: 4 }, LA: 10, RA: 10, LL: 15, RL: 15 },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"], ["jump-jet-is", "RT", 3], ["jump-jet-is", "LT", 3]],
  },
  {
    family: "mech", book: B, page: 39, also: 44, chassis: "Rifleman", model: "RFL-3N", tons: 60, engine: 240, jump: 0, heatSinks: 10, armorFactor: 120,
    armor: { HD: 6, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: 15, RA: 15, LL: 12, RL: 12 },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["ac-5-is", "RA"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "CT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"]],
  },
  {
    family: "mech", book: B, page: 40, chassis: "Locust", model: "LCT-1V", tons: 20, engine: 160, jump: 0, heatSinks: 10, armorFactor: 64,
    armor: { HD: 8, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 4, RA: 4, LL: 8, RL: 8 },
    mounts: [["medium-laser-is", "CT"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
  },
  {
    family: "mech", book: B, page: 41, also: 44, chassis: "Crusader", model: "CRD-3R", tons: 65, engine: 260, jump: 0, heatSinks: 10, armorFactor: 192,
    armor: { HD: 9, CT: { front: 34, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 20, RA: 20, LL: 25, RL: 25 },
    mounts: [
      ["lrm-15-is", "RA"], ["lrm-15-is", "LA"], ["ammo-lrm-15-is", "RT"], ["ammo-lrm-15-is", "LT"], ["srm-6-is", "RL"], ["srm-6-is", "LL"],
      ["ammo-srm-6-is", "CT"], ["ammo-machine-gun-is", "CT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"],
    ],
    slips: ["The sheet prints an armor factor of 192 (12 tons); its locations add to 201, nine over what the tons hold, so the parts weigh 66 of the 65 tons. The rules do not say which locations carry the extra points, so it is undetermined and the print is kept."],
  },
  {
    family: "mech", book: B, page: 41, chassis: "BattleMaster", model: "BLR-1G", tons: 85, engine: 340, jump: 0, heatSinks: 18, armorFactor: 232,
    armor: { HD: 9, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: 24, RA: 24, LL: 26, RL: 26 },
    mounts: [
      ["ppc-is", "RA"], ["medium-laser-is", "RT", 2], ["medium-laser-is", "RT", 1, true], ["machine-gun-is", "LA", 2], ["ammo-machine-gun-is", "LT"],
      ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT", 2], ["medium-laser-is", "LT", 2], ["medium-laser-is", "LT", 1, true],
    ],
  },
  {
    family: "mech", book: B, page: 41, chassis: "Stinger", model: "STG-3R", tons: 20, engine: 120, jump: 0, heatSinks: 10, armorFactor: 48,
    armor: { HD: 4, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [["medium-laser-is", "RA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"], ["jump-jet-is", "RT", 3], ["jump-jet-is", "LT", 3]],
  },
  {
    family: "mech", book: B, page: 41, chassis: "Griffin", model: "GRF-1N", tons: 55, engine: 275, jump: 0, heatSinks: 12, armorFactor: 152,
    armor: { HD: 9, CT: { front: 20, rear: 7 }, LT: { front: 20, rear: 7 }, RT: { front: 20, rear: 7 }, LA: 14, RA: 14, LL: 17, RL: 17 },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2], ["jump-jet-is", "RT", 2], ["jump-jet-is", "LT", 2], ["jump-jet-is", "CT"]],
  },
  {
    family: "mech", book: B, page: 41, also: 44, chassis: "Warhammer", model: "WHM-6R", tons: 70, engine: 280, jump: 0, heatSinks: 18, armorFactor: 160,
    armor: { HD: 9, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: 20, RA: 20, LL: 15, RL: 15 },
    mounts: [
      ["ppc-is", "RA"], ["ppc-is", "LA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"],
      ["small-laser-is", "RT"], ["small-laser-is", "LT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-is", "CT"],
    ],
  },
  // ---- CityTech p. 43: the six 'Mechs it prints beside the six of the 1985 book ----------------------------------------------------
  {
    family: "mech", book: C, page: 43, chassis: "Stalker", model: "STK-3F", tons: 85, engine: 255, jump: 0, heatSinks: 20, armorFactor: 216,
    armor: { HD: 9, CT: { front: 36, rear: 12 }, LT: { front: 25, rear: 7 }, RT: { front: 25, rear: 7 }, LA: 23, RA: 23, LL: 25, RL: 25 },
    mounts: [
      ["lrm-10-is", "RA"], ["lrm-10-is", "LA"], ["large-laser-is", "LT"], ["large-laser-is", "RT"], ["medium-laser-is", "RA", 2], ["medium-laser-is", "LA", 2],
      ["srm-6-is", "LT"], ["srm-6-is", "RT"], ["ammo-lrm-10-is", "LA"], ["ammo-lrm-10-is", "RA"], ["ammo-srm-6-is", "LT"], ["ammo-srm-6-is", "RT"],
    ],
    slips: ["The sheet prints an armor factor of 216 (13.5 tons); its locations add to 217, one over what the tons hold, so the parts weigh 85.5 of the 85 tons. The rules do not say which location carries the extra point, so it is undetermined and the print is kept.", corrected("The sheet gives the two tons of LRM rounds (left and right arm) three slots; they weigh and are placed as two.")],
  },
  {
    family: "mech", book: C, page: 43, chassis: "Hunchback", model: "HBK-4G", tons: 50, engine: 200, jump: 0, heatSinks: 13, armorFactor: 160,
    armor: { HD: 9, CT: { front: 27, rear: 10 }, LT: { front: 21, rear: 6 }, RT: { front: 21, rear: 6 }, LA: 16, RA: 16, LL: 18, RL: 18 },
    mounts: [["ac-20-is", "RT"], ["ammo-ac-20-is", "LT", 2], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["small-laser-is", "HD"]],
    slips: ["The sheet prints an armor factor of 160 (10 tons); its locations add to 168, eight over what the tons hold, so the parts weigh 50.5 of the 50 tons. The rules do not say which locations carry the extra points, so it is undetermined and the print is kept."],
  },
  {
    family: "mech", book: C, page: 43, chassis: "Spider", model: "SDR-5V", tons: 30, engine: 240, jump: 8, heatSinks: 10, armorFactor: 64,
    armor: { HD: 6, CT: { front: 10, rear: 4 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 6, RA: 6, LL: 6, RL: 6 },
    mounts: [["medium-laser-is", "CT", 2]],
    slips: [
      corrected("The sheet prints the gyro as 2.4 tons, the engine rating over 100 unrounded; a gyro weighs that figure rounded up to a whole ton (BattleTech Second Edition p. 38), so the record carries 3 tons."),
      "With the gyro at 3 tons the sheet's parts add to 30.5 of the 30 tons. The rules do not say which other figure (the armor, the jets, an engine or a weapon) is the slip, so it is undetermined and the print is kept.",
    ],
  },
  {
    family: "mech", book: C, page: 43, chassis: "Ostsol", model: "OTL-4D", tons: 60, engine: 300, jump: 0, heatSinks: 16, armorFactor: 144,
    armor: { HD: 8, CT: { front: 22, rear: 6 }, LT: { front: 22, rear: 4 }, RT: { front: 22, rear: 4 }, LA: 8, RA: 8, LL: 20, RL: 20 },
    mounts: [["large-laser-is", "RT"], ["large-laser-is", "LT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "CT", 2, true]],
  },
  {
    family: "mech", book: C, page: 43, chassis: "Ostroc", model: "OSR-2C", tons: 60, engine: 300, jump: 0, heatSinks: 16, armorFactor: 144,
    armor: { HD: 8, CT: { front: 22, rear: 6 }, LT: { front: 22, rear: 4 }, RT: { front: 22, rear: 4 }, LA: 8, RA: 8, LL: 20, RL: 20 },
    mounts: [["srm-4-is", "HD"], ["large-laser-is", "RT"], ["large-laser-is", "LT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["ammo-srm-4-is", "CT"]],
    slips: ["The sheet's parts add to 61 of the 60 tons. The rules do not say which part is the slip, so it is undetermined and the print is kept."],
  },
  {
    family: "mech", book: C, page: 43, chassis: "Ostcout", model: "OTT-7J", tons: 35, engine: 280, jump: 8, heatSinks: 10, armorFactor: 72,
    armor: { HD: 6, CT: { front: 12, rear: 4 }, LT: { front: 9, rear: 2 }, RT: { front: 9, rear: 2 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [["medium-laser-is", "CT"]],
  },
  // ---- CityTech pp. 43-44: the vehicles ------------------------------------------------------------------------------------------
  {
    family: "vehicle", book: C, page: 43, name: "Condor", tons: 50, motive: "hover", cruise: 8, engine: "ice", turretTons: 1, armorTons: 8.5, heatSinks: 9,
    armor: { f: 40, l: 25, r: 25, b: 21, t: 25 },
    mounts: [["medium-laser-is", "t", 3], ["flamer-is", "f"], ["flamer-is", "b"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "body", 1, 0.5]],
  },
  {
    family: "vehicle", book: C, page: 43, name: "J. Edgar", tons: 25, motive: "hover", cruise: 11, engine: "standard", turretTons: 1, armorTons: 5.5, heatSinks: 0,
    armor: { f: 26, l: 20, r: 20, b: 12, t: 20 },
    mounts: [["srm-2-is", "t", 2], ["ammo-srm-2-is", "body", 1, 1], ["medium-laser-is", "t"]],
    slips: [corrected("The sheet prints the side armor as 20/02, a misprint kept here as 20 on each side; its parts then add to 24.25 of the 25 tons, and its armor points to 98 where 5.5 tons give 88.")],
  },
  {
    family: "vehicle", book: C, page: 43, name: "Hunter", tons: 35, motive: "tracked", cruise: 5, engine: "standard", turretTons: 0, armorTons: 5.5, heatSinks: 10,
    armor: { f: 30, l: 22, r: 22, b: 14 },
    mounts: [["lrm-20-is", "f"], ["flamer-is", "f"], ["ammo-lrm-20-is", "body", 1, 2]],
    slips: ["The sheet prints an engine rating of 245 for a cruising speed of 5, and its parts add to 44.75 of the 35 tons. Rating over tonnage gives a cruising speed of 7, not 5, and the rules do not say which of the two is the slip, so it is undetermined and the print is kept (the record carries the cruising speed of 5)."],
  },
  {
    family: "vehicle", book: C, page: 44, name: "Vedette", tons: 50, motive: "tracked", cruise: 5, engine: "ice", turretTons: 1, armorTons: 6, heatSinks: 0,
    armor: { f: 30, l: 20, r: 20, b: 14, t: 22 },
    mounts: [["ac-5-is", "t"], ["machine-gun-is", "t"], ["ammo-ac-5-is", "body", 1, 1], ["ammo-machine-gun-is", "body", 1, 1]],
    slips: ["The sheet prints 6 tons of armor, which is 96 points; its locations add to 106, ten more. The rules do not say which locations carry the extra points, so it is undetermined and the print is kept."],
  },
  {
    family: "vehicle", book: C, page: 44, name: "Demolisher", tons: 80, motive: "tracked", cruise: 3, engine: "ice", turretTons: 3, armorTons: 10, heatSinks: 0,
    armor: { f: 40, l: 30, r: 30, b: 20, t: 40 },
    mounts: [["ac-20-is", "t", 2], ["ammo-ac-20-is", "body", 1, 4]],
  },
  {
    family: "vehicle", book: C, page: 44, name: "Wheeled Scout", tons: 20, motive: "wheeled", cruise: 7, engine: "ice", turretTons: 0, armorTons: 4, heatSinks: 3,
    armor: { f: 22, l: 15, r: 15, b: 12 },
    mounts: [["medium-laser-is", "f"]],
  },
];

/** The designs as a screen sorts and prints them: id, name, page, book and any slip (figures only; neither book prints a price or a year). */
export const SECOND_EDITION_READY_MADE_LIST: readonly ReadyMadeDesign[] = SECOND_EDITION_READY_MADE.map((spec) => ({
  id: readyMadeId(spec),
  name: spec.family === "mech" ? `${spec.model} ${spec.chassis}` : spec.name,
  sheet: spec.page,
  book: spec.book,
  family: spec.family,
  ...(spec.family === "mech" && spec.also !== undefined ? { also: { book: SECOND_EDITION_CITYTECH, sheet: spec.also } } : {}),
  ...(spec.slips === undefined ? {} : { slips: spec.slips }),
}));
