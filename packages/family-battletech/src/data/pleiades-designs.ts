// Pleiades Mechworks' 'Mechs and vehicles (r/NormalBattletech posts by u/PleiadesMechworks, CC BY-NC 4.0: credit and licence
// text in NOTICE.md beside this file and THIRD_PARTY.md at the repository root), as figures read from each post's record
// sheet image. Every figure is the sheet's. Where a sheet does not add up (a slot count, a weight, an armor factor), the print
// is kept and `slips` says what the check will report, in the same way BattleTechnology's designs do.
//
// The designs are offered by the two current Classic editions (Total Warfare / TechManual and the Core Rulebook / TechManual):
// they are Fan-made level, never OFFICIAL, and their book is the post itself at page 1.
import { CURRENT_EDITIONS } from "./editions";
import type { ReadyMadeDesign } from "./master-rules";
import type { PlacedItem, PrintedPlate } from "../rules/ready-made-mech";
import type { VehiclePlaced } from "./battletechnology-designs";
import {
  PLEIADES_ATLAS_KILLER, PLEIADES_BISHOP, PLEIADES_BULLSEYE, PLEIADES_BUMBLEBEE, PLEIADES_CAVALIER, PLEIADES_CYCLONE, PLEIADES_DART, PLEIADES_GLASSFISH,
  PLEIADES_GONFALCON, PLEIADES_HYAS, PLEIADES_JOURNEYMAN, PLEIADES_LUGGER, PLEIADES_PACK_HUNTRESS, PLEIADES_PIPER, PLEIADES_RHINO, PLEIADES_SLIVER,
  PLEIADES_SPARROW, PLEIADES_THAGOMIZER_2, PLEIADES_WEASEL,
} from "./pleiades-books";

type Torso = "HD" | "CT" | "LT" | "RT";
type Armor = Readonly<Record<Torso | "LA" | "RA" | "LL" | "RL", PrintedPlate>>;

export interface PleiadesMechSpec {
  family: "mech";
  /** The post's book name (pleiades-books.ts). */
  book: string;
  name: string;
  chassis: string;
  model: string;
  tons: number;
  year: number;
  cost: number;
  /** The Battle Value the sheet prints. */
  bv: number;
  /** The armor factor the sheet prints (the eight locations' points). */
  armorFactor: number;
  techBase?: "inner-sphere" | "mixed";
  engine: number;
  engineType?: "xl" | "xl-clan";
  structure?: "industrial" | "endo-steel" | "endo-steel-clan";
  armorType?: "ferro-fibrous" | "hardened";
  heatSinkType?: "double" | "double-clan";
  heatSinks: number;
  /** A second heat-sink kind on the record (the Thagomizer 2's 10 double and 3 single: 23 points of cooling). */
  heatSinkExtra?: { type: "single"; count: number };
  myomer?: "tsm";
  cockpit?: string;
  unitType?: "industrialmech";
  /** Slots the sheet prints where the builder's own placement would put them elsewhere: [catalog id, location, slot index]. */
  printedSlots?: readonly (readonly [string, "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL", number])[];
  arms?: Readonly<Partial<Record<"LA" | "RA", { lowerArm: boolean; hand: boolean }>>>;
  armor: Armor;
  mounts: readonly PlacedItem[];
  /** Jump jets placed by the builder from the "jump-jet-is" row; 0 when they are listed in `mounts` (improved jets). */
  jump: number;
  slips?: readonly string[];
  /** Our own short line for the design's notes (shown with the design in the list). */
  overview?: string;
}

export interface PleiadesVehicleSpec {
  family: "vehicle";
  book: string;
  /** Our own short line for the design (shown with it in the list). */
  note?: string;
  name: string;
  chassis: string;
  model: string;
  tons: number;
  year?: number;
  cost?: number;
  bv: number;
  motive: "tracked" | "wheeled" | "hover" | "vtol" | "wige";
  cruise: number;
  engine: "standard" | "ice";
  turret: boolean;
  armor: Readonly<Record<string, number>>;
  armorTons: number;
  armorType?: string;
  heatSinks: number;
  mounts: readonly VehiclePlaced[];
  slips?: readonly string[];
}

export type PleiadesSpec = PleiadesMechSpec | PleiadesVehicleSpec;

const CREDIT_NOTE =
  "Homebrew by Pleiades Mechworks (u/PleiadesMechworks): the idea and the printed figures. Record sheet read, unit built and checked by the Salvage Rights Archive Team; any figure the sheet leaves out is ours. CC BY-NC 4.0.";
/** The sheets of these vehicles print no year: the year the record needs is our choice. */
const YEAR_OURS = " The sheet prints no year; 3025 is our choice (the era of its technology), credited to both teams.";

const BISHOP_ARMOR_SLIP =
  "The sheet prints an armor factor of 128; its eight locations add to 125 (head 6, center torso 17 and 6, side torsos 15 and 5, arms 12, legs 16). The rules do not say which points are the slip, so it is undetermined and the print is kept; 125 points still buy the same 8 tons.";

export const PLEIADES_DESIGNS: readonly PleiadesSpec[] = [
  // ---- BattleMechs ---------------------------------------------------------------------------------------------------------
  {
    family: "mech", book: PLEIADES_JOURNEYMAN, name: "Journeyman JNM-1", chassis: "Journeyman", model: "JNM-1", tons: 55, year: 3025, cost: 4_867_207, bv: 1351, armorFactor: 184, engine: 275, heatSinks: 13,
    armor: { HD: 9, CT: { front: 28, rear: 7 }, LT: { front: 19, rear: 7 }, RT: { front: 19, rear: 7 }, LA: 18, RA: 18, LL: 26, RL: 26 },
    mounts: [["medium-laser-is", "LT"], ["srm-4-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "RA"], ["large-laser-is", "LA"], ["ammo-srm-4-is", "RT"]],
    jump: 5, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_BISHOP, name: "Bishop BSP-1", chassis: "Bishop", model: "BSP-1", tons: 40, year: 2750, cost: 3_633_910, bv: 1026, armorFactor: 128, engine: 240, heatSinks: 12,
    armor: { HD: 6, CT: { front: 17, rear: 6 }, LT: { front: 15, rear: 5 }, RT: { front: 15, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["small-laser-is", "HD"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 1, true]],
    jump: 6, slips: [BISHOP_ARMOR_SLIP], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_CAVALIER, name: "Cavalier CAV-3", chassis: "Cavalier", model: "CAV-3", tons: 60, year: 3025, cost: 4_912_960, bv: 1096, armorFactor: 168, engine: 240, heatSinks: 10,
    armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 16, RA: 16, LL: 20, RL: 20 },
    mounts: [["ac-5-is", "RT"], ["ac-5-is", "LT"], ["ammo-ac-5-is", "RT", 2], ["ammo-ac-5-is", "LT", 2], ["medium-laser-is", "CT", 2]],
    jump: 4, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_SPARROW, name: "Sparrow SPA-1G", chassis: "Sparrow", model: "SPA-1G", tons: 30, year: 2750, cost: 2_420_340, bv: 514, armorFactor: 80, engine: 210, heatSinks: 10,
    armor: { HD: 6, CT: { front: 10, rear: 6 }, LT: { front: 10, rear: 2 }, RT: { front: 10, rear: 2 }, LA: 7, RA: 7, LL: 10, RL: 10 },
    mounts: [["ac-2-is", "LT"], ["ammo-ac-2-is", "LT"]],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_PACK_HUNTRESS, name: "Pack Huntress A", chassis: "Pack Huntress", model: "A", tons: 40, year: 3074, cost: 4_145_493, bv: 1488, armorFactor: 80, techBase: "mixed", engine: 280,
    armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 10,
    armor: { HD: 8, CT: { front: 12, rear: 4 }, LT: { front: 10, rear: 3 }, RT: { front: 10, rear: 3 }, LA: 5, RA: 5, LL: 10, RL: 10 },
    mounts: [["er-ppc-clan", "LT"]],
    jump: 7, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_ATLAS_KILLER, name: "Atlas Killer ASK-1", chassis: "Atlas Killer", model: "ASK-1", tons: 100, year: 3025, cost: 9_738_500, bv: 1986, armorFactor: 307, engine: 300, heatSinks: 21,
    armor: { HD: 9, CT: { front: 47, rear: 15 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 42, RL: 42 },
    mounts: [
      ["small-laser-is", "HD"], ["ppc-is", "RT"], ["lrm-15-is", "RT"], ["srm-4-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "RT", 1, true], ["ammo-lrm-15-is", "RT", 2],
      ["ppc-is", "LT"], ["srm-4-is", "LT"], ["medium-laser-is", "LT"], ["medium-laser-is", "LT", 1, true], ["ammo-srm-4-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
    ],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_SLIVER, name: "Sliver", chassis: "Sliver", model: "", tons: 20, year: 3025, cost: 1_552_640, bv: 303, armorFactor: 48, engine: 200, heatSinks: 10,
    armor: { HD: 7, CT: { front: 6, rear: 1 }, LT: { front: 6, rear: 1 }, RT: { front: 6, rear: 1 }, LA: 3, RA: 3, LL: 7, RL: 7 },
    mounts: [], jump: 3, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_BUMBLEBEE, name: "Bumblebee BBB-1", chassis: "Bumblebee", model: "BBB-1", tons: 25, year: 3025, cost: 1_944_688, bv: 588, armorFactor: 64, engine: 150, heatSinks: 10,
    arms: { RA: { lowerArm: false, hand: false } },
    armor: { HD: 6, CT: { front: 9, rear: 3 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 5, RA: 5, LL: 8, RL: 8 },
    mounts: [["large-laser-is", "RA"]], jump: 6, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_HYAS, name: "Hyas HY7-D", chassis: "Hyas", model: "HY7-D", tons: 55, year: 2750, cost: 4_265_548, bv: 1031, armorFactor: 152, engine: 220, heatSinks: 11,
    armor: { HD: 9, CT: { front: 23, rear: 6 }, LT: { front: 19, rear: 5 }, RT: { front: 19, rear: 5 }, LA: 14, RA: 14, LL: 19, RL: 19 },
    mounts: [
      ["lrm-5-is", "RT"], ["small-laser-is", "RT", 1, true], ["ammo-lrm-5-is", "RT"], ["ac-10-is", "LT"], ["srm-4-is", "LT"], ["small-laser-is", "LT", 1, true],
      ["ammo-srm-4-is", "LT"], ["ammo-ac-10-is", "LT", 2], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
    ],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_PIPER, name: "Piper BAG-1", chassis: "Piper", model: "BAG-1", tons: 50, year: 2750, cost: 4_265_750, bv: 770, armorFactor: 116, engine: 250, armorType: "ferro-fibrous", heatSinks: 10,
    armor: { HD: 9, CT: { front: 16, rear: 5 }, LT: { front: 15, rear: 4 }, RT: { front: 15, rear: 4 }, LA: 11, RA: 11, LL: 13, RL: 13 },
    mounts: [["communications-equipment-is", "RT", 1, undefined, 7], ["vehicle-flamer-is", "RT"], ["ammo-vehicle-flamer-is", "RT"], ["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"]],
    jump: 5, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_RHINO, name: "Rhino RHN-1", chassis: "Rhino", model: "RHN-1", tons: 40, year: 3025, cost: 2_930_177, bv: 1028, armorFactor: 128, engine: 200, heatSinks: 13,
    armor: { HD: 9, CT: { front: 17, rear: 6 }, LT: { front: 16, rear: 4 }, RT: { front: 16, rear: 4 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["small-laser-is", "HD"], ["large-laser-is", "LT"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-half-is", "RA"], ["medium-laser-is", "LL"], ["medium-laser-is", "RL"]],
    jump: 5, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_GLASSFISH, name: "Glassfish GFH", chassis: "Glassfish", model: "GFH", tons: 15, year: 2750, cost: 804_011, bv: 212, armorFactor: 48, engine: 30, structure: "industrial", cockpit: "industrial-afc", unitType: "industrialmech", heatSinks: 10,
    armor: { HD: 5, CT: { front: 6, rear: 3 }, LT: { front: 5, rear: 3 }, RT: { front: 5, rear: 3 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [["medium-laser-is", "CT"], ["machine-gun-is", "RA"], ["ammo-machine-gun-is", "RA"], ["small-laser-is", "LA"]],
    jump: 1, overview: CREDIT_NOTE,
    slips: ["The sheet's parts do not add up to its 15 tons; the check reports the unused tonnage. The print is kept."],
  },
  {
    family: "mech", book: PLEIADES_GONFALCON, name: "Gonfalcon GFY-1", chassis: "Gonfalcon", model: "GFY-1", tons: 20, year: 3025, cost: 1_486_640, bv: 393, armorFactor: 69, engine: 140, heatSinks: 10,
    armor: { HD: 9, CT: { front: 9, rear: 3 }, LT: { front: 7, rear: 3 }, RT: { front: 7, rear: 3 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [["srm-2-is", "LT"], ["ammo-srm-2-is", "LT"]],
    jump: 3, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_THAGOMIZER_2, name: "Thagomizer 2", chassis: "Thagomizer 2", model: "", tons: 55, year: 3132, cost: 15_805_040, bv: 1854, armorFactor: 132, techBase: "mixed", engine: 330, engineType: "xl-clan",
    structure: "endo-steel-clan", armorType: "hardened", myomer: "tsm", heatSinkType: "double", heatSinks: 10, heatSinkExtra: { type: "single", count: 3 },
    armor: { HD: 9, CT: { front: 18, rear: 5 }, LT: { front: 17, rear: 5 }, RT: { front: 17, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [
      ["partial-wing-clan", "LT"], ["partial-wing-clan", "RT"], ["hatchet-is", "RA"], ["tsm-is", "RA", 4], ["tsm-is", "LT"], ["tsm-is", "RT"],
      ["improved-jump-jet-is", "LT", 3], ["improved-jump-jet-is", "RT", 3], ["improved-jump-jet-is", "CT"], ["improved-jump-jet-is", "LL"], ["improved-jump-jet-is", "RL"],
    ],
    jump: 0, overview: CREDIT_NOTE,
    printedSlots: [
      ["hatchet-is", "RA", 4], ["tsm-is", "RA", 8], ["tsm-is", "RA", 9], ["tsm-is", "RA", 10], ["tsm-is", "RA", 11], ["tsm-is", "LT", 11], ["tsm-is", "RT", 11],
      ["partial-wing-clan", "LT", 2], ["partial-wing-clan", "RT", 2],
      ["improved-jump-jet-is", "LT", 5], ["improved-jump-jet-is", "LT", 7], ["improved-jump-jet-is", "LT", 9],
      ["improved-jump-jet-is", "RT", 5], ["improved-jump-jet-is", "RT", 7], ["improved-jump-jet-is", "RT", 9],
      ["improved-jump-jet-is", "CT", 10], ["improved-jump-jet-is", "LL", 4], ["improved-jump-jet-is", "RL", 4],
    ],
    slips: ["The sheet's parts add to 58 tons against its 55-ton frame (the 13 heat sinks that give 23 points of cooling, the hardened armor and the nine improved jump jets are the heavy parts), and it prints 10 double and 3 single heat sinks but no sink criticals, so the engine holds 10 and the 3 single sinks have no slot. The print is kept and the checks report the overage and the unplaced sinks."],
  },
  // ---- Vehicles -------------------------------------------------------------------------------------------------------------
  {
    family: "vehicle", book: PLEIADES_DART, name: "Dart SCT", chassis: "Dart", model: "SCT", tons: 10, year: 3025, cost: 168_000, bv: 167, motive: "wige", cruise: 12, engine: "standard", turret: false,
    armor: { f: 15, l: 14, r: 14, b: 13 }, armorTons: 3.5, heatSinks: 0, mounts: [["compartment-infantry-is", "body", 1]],
  },
  {
    family: "vehicle", book: PLEIADES_CYCLONE, name: "Cyclone", chassis: "Cyclone", model: "", tons: 35, year: 3025, note: CREDIT_NOTE + YEAR_OURS, cost: 859_917, bv: 418, motive: "hover", cruise: 7, engine: "ice", turret: false,
    armor: { f: 32, l: 30, r: 30, b: 20 }, armorTons: 7, heatSinks: 0, mounts: [["thumper-cannon-is", "f"], ["ammo-thumper-cannon-is", "body", 2]],
  },
  {
    family: "vehicle", book: PLEIADES_LUGGER, name: "Lugger Repair VTOL", chassis: "Lugger Repair VTOL", model: "", tons: 30, year: 3025, note: CREDIT_NOTE + YEAR_OURS, bv: 90, motive: "vtol", cruise: 4, engine: "standard", turret: false,
    armor: { f: 10, l: 7, r: 7, b: 7, rot: 2 }, armorTons: 1.5, armorType: "industrial", heatSinks: 0, mounts: [],
    slips: ["The sheet lists no weapons or equipment and prints BAR 7 industrial armor (1.5 tons, 33 points); the post's text adds a Mobile Field Base and a ton of stores, which the sheet does not weigh. The record keeps the sheet's figures; the armor check reports that the app's combat-vehicle armor list has no industrial type and that 1.5 tons of its standard armor would give 16 points."],
  },
  {
    family: "vehicle", book: PLEIADES_WEASEL, name: "Weasel", chassis: "Weasel Light Weapon Carrier", model: "", tons: 8, year: 3025, note: CREDIT_NOTE + YEAR_OURS, cost: 84_240, bv: 150, motive: "tracked", cruise: 7, engine: "ice", turret: false,
    armor: { f: 10, l: 10, r: 10, b: 10 }, armorTons: 2.5, heatSinks: 0, mounts: [["machine-gun-is", "f"], ["ammo-machine-gun-half-is", "body", 0.5]],
    slips: ["The sheet's half-ton magazine is the Machine Gun Ammo (Half Ton) row; the ammunition check pairs a gun only with its full-ton row, so it reports the gun as unloaded. The print is kept."],
  },
  {
    family: "vehicle", book: PLEIADES_BULLSEYE, name: "Bullseye BST-1", chassis: "Bullseye", model: "BST-1", tons: 20, year: 3025, note: CREDIT_NOTE + YEAR_OURS, cost: 483_000, bv: 474, motive: "tracked", cruise: 6, engine: "standard", turret: true,
    armor: { f: 22, l: 15, r: 15, b: 14, t: 22 }, armorTons: 5.5, heatSinks: 10, mounts: [["large-laser-is", "t"]],
  },
];

/** A design's record id: "pleiades-" and the name in lower-case words. */
export const pleiadesDesignId = (spec: Pick<PleiadesSpec, "name">): string => `pleiades-${spec.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

/** The Pleiades design with this record id, when there is one. */
export const pleiadesSpecOf = (designId: string): PleiadesSpec | undefined => PLEIADES_DESIGNS.find((one) => pleiadesDesignId(one) === designId);

/** Whether an edition offers Pleiades Mechworks' designs. */
export const offersPleiadesDesigns = (editionId: string): boolean => CURRENT_EDITIONS.includes(editionId);

/** The designs an edition offers, each as a ready-made row: never OFFICIAL, grouped under its post (the book). */
export function pleiadesListFor(editionId: string): readonly ReadyMadeDesign[] {
  if (!offersPleiadesDesigns(editionId)) return [];
  return PLEIADES_DESIGNS.map((spec) => ({
    id: pleiadesDesignId(spec),
    name: spec.name,
    sheet: 1,
    book: spec.book,
    family: spec.family,
    year: spec.year,
    cost: spec.cost,
    official: false,
    fanMade: true,
    note: spec.family === "mech" ? (spec.overview ?? CREDIT_NOTE) : (spec.note ?? CREDIT_NOTE),
    ...(spec.slips === undefined ? {} : { slips: spec.slips }),
  }));
}
