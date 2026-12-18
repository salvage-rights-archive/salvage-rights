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
  PLEIADES_ATLAS_KILLER_2, PLEIADES_BLACKBIRD, PLEIADES_BLACKJACK, PLEIADES_BLOOD_ASP, PLEIADES_GOTTERDAMMERUNG, PLEIADES_HAMMERHANDS_3H,
  PLEIADES_HAMMERHANDS_4P, PLEIADES_HOLLANDER, PLEIADES_HUNTSMAN, PLEIADES_HUNTSMAN_3050, PLEIADES_LINNORN, PLEIADES_MERMAN,
  PLEIADES_PIRANHA_IIC, PLEIADES_QUARTERBACK, PLEIADES_RIFLEMAN, PLEIADES_THAGOMIZER_1, PLEIADES_BATTLELOADER,
} from "./pleiades-books";

type Torso = "HD" | "CT" | "LT" | "RT";
type Place = Torso | "LA" | "RA" | "LL" | "RL" | "FLL" | "FRL" | "RLL" | "RRL";
/** How many of an item the sheet prints in each location. */
type Places = readonly (readonly [Place, number])[];
/** A biped's eight locations, or a four-legged 'Mech's (front and rear legs in place of arms and legs). */
type Armor = Readonly<Record<Torso | "LA" | "RA" | "LL" | "RL", PrintedPlate>> | Readonly<Record<Torso | "FLL" | "FRL" | "RLL" | "RRL", PrintedPlate>>;

export interface PleiadesMechSpec {
  family: "mech";
  /** Whose design it is, where it is not Pleiades Mechworks': the first word of its record id ("sampson"). */
  house?: string;
  /** A four-legged 'Mech; absent, a biped. */
  configuration?: "quad";
  /** The post's book name (pleiades-books.ts). */
  book: string;
  name: string;
  chassis: string;
  model: string;
  /** A configuration of an OmniMech: `model` is its code, and the specs of one chassis share the base. The first of them is the Primary. */
  omni?: true;
  tons: number;
  year: number;
  /** The price the sheet prints; absent where it prints none (Sampson's pages). */
  cost?: number;
  /** The Battle Value the sheet prints: its "Base" figure where it prints one for a better pilot beside it. Absent where it prints none. */
  bv?: number;
  /** The armor factor the sheet prints (the eight locations' points). */
  armorFactor: number;
  techBase?: "inner-sphere" | "mixed" | "clan";
  engine: number;
  engineType?: "xl" | "xl-clan";
  structure?: "industrial" | "endo-steel" | "endo-steel-clan";
  armorType?: "ferro-fibrous" | "ferro-fibrous-clan" | "hardened";
  heatSinkType?: "double" | "double-clan";
  heatSinks: number;
  /** Where the sheet prints the heat sinks outside the engine, the jump jets and the slots of the structure and armor. Absent: the builder finds the room. */
  sinksAt?: Places;
  jetsAt?: Places;
  structureAt?: Places;
  armorAt?: Places;
  /** The slots the sheet gives an item whose slots follow from the design (a targeting computer, a hatchet, claws), by catalog id. */
  cells?: Readonly<Record<string, number>>;
  myomer?: "tsm";
  cockpit?: string;
  unitType?: "industrialmech";
  /** Slots the sheet prints where the builder's own placement would put them elsewhere: [catalog id, location, slot index]. */
  printedSlots?: readonly (readonly [string, "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL", number])[];
  /** The sheet's layout does not fit: what finds no room stays unplaced, and a slip says so. */
  overflow?: true;
  /** The rules level the design needs, where it is above Fan-made (an Unlimited weapon). */
  rulesLevel?: "unlimited";
  /** An item the sheet lays over two adjacent locations (TechManual p. 57): [catalog id, first location, its first slot, second location, its first slot, slots there]. */
  splits?: readonly (readonly [string, Place, number, Place, number, number])[];
  arms?: Readonly<Partial<Record<"LA" | "RA", { lowerArm: boolean; hand: boolean }>>>;
  armor: Armor;
  mounts: readonly PlacedItem[];
  /** Jump jets placed by the builder from the "jump-jet-is" row; 0 when they are listed in `mounts` (improved jets). */
  jump: number;
  /** Underwater MP from the UMUs in `mounts`. */
  umu?: number;
  slips?: readonly string[];
  /** A reverse OmniMech (rules/power-packs.ts): the name of this sheet's power pack. The specs of one chassis with a pack are one 'Mech with each of them. */
  pack?: string;
  /** Our own short line for the design's notes (shown with the design in the list). */
  overview?: string;
}

export interface PleiadesVehicleSpec {
  family: "vehicle";
  /** Whose design it is, where it is not Pleiades Mechworks': the first word of its record id ("sampson"). */
  house?: string;
  book: string;
  /** Our own short line for the design (shown with it in the list). */
  note?: string;
  name: string;
  chassis: string;
  model: string;
  tons: number;
  year?: number;
  cost?: number;
  /** The Battle Value the sheet prints; absent where it prints none (Sampson's pages). */
  bv?: number;
  motive: "tracked" | "wheeled" | "hover" | "vtol" | "wige";
  cruise: number;
  engine: "standard" | "ice" | "fuel-cell";
  turret: boolean;
  armor: Readonly<Record<string, number>>;
  armorTons: number;
  armorType?: string;
  heatSinks: number;
  mounts: readonly VehiclePlaced[];
  slips?: readonly string[];
}

export type PleiadesSpec = PleiadesMechSpec | PleiadesVehicleSpec;

export const CREDIT_NOTE =
  "Homebrew by Pleiades Mechworks (u/PleiadesMechworks): the idea and the printed figures. Record sheet read, unit built and checked by the Salvage Rights Archive Team; any figure the sheet leaves out is ours. CC BY-NC 4.0.";
/** The sheets of these vehicles print no year: the year the record needs is our choice. */
const YEAR_OURS = " The sheet prints no year; 3025 is our choice (the era of its technology), credited to both teams.";

/** Why our Battle Value is above the sheet's on a 'Mech with Triple Strength Myomer and a hatchet (TechManual p. 317; mordel.net and MegaMek count it the same way). */
const TSM_HATCHET = "we count the hatchet at the double damage Triple Strength Myomer gives it, as TechManual p. 317 says.";
/** Why our Battle Value is above the sheet's on the two Darts: without the +1 ours is the printed figure exactly. */
const WIGE_BV = "an airborne WiGE is harder to hit by 1 (Total Warfare p. 117), and we count that.";

const SPARROW_PACKS = "Not an OmniMech: the post calls it a \u201creverse omnimech\u201d. The weapons are fixed and the engine is what swaps, a 210 for the SPA-1G and a 180 with six jump jets for the SPA-1J. Our house rule Reverse OmniMech (Fan-made) puts that idea into game rules, so each carries both power packs and can trade one for the other in the editor or on its record sheet. The idea, the sheets and the prices are Pleiades Mechworks'; we only wrote the rules down so that others can use it.";

const PIRANHA_OMNI = "An OmniMech with two configurations, the Prime and the L, as the post says. Its sheets print each as a plain 'Mech; the base here is what the two share: frame, armor, engine and heat sinks. Every weapon and other item is a pod.";
const NO_HANDS = { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } } as const;
const NO_ARM_ACTUATORS = { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } } as const;
/** All four Quarterbacks wear the same 13.5 tons. */
const QUARTERBACK_ARMOR: Armor = { HD: 9, CT: { front: 34, rear: 9 }, LT: { front: 24, rear: 8 }, RT: { front: 24, rear: 8 }, LA: 22, RA: 22, LL: 28, RL: 28 };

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
    armor: { HD: 9, CT: { front: 17, rear: 6 }, LT: { front: 15, rear: 5 }, RT: { front: 15, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["small-laser-is", "HD"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 1, true]],
    jump: 6, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_BISHOP, name: "Bishop BSP-00", chassis: "Bishop", model: "BSP-00", tons: 40, year: 2750, cost: 3_542_560, bv: 912, armorFactor: 128, engine: 240,
    heatSinks: 10, sinksAt: [["CT", 1]],
    armor: { HD: 9, CT: { front: 18, rear: 5 }, LT: { front: 16, rear: 4 }, RT: { front: 16, rear: 4 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [
      ["medium-laser-is", "CT", 1, true], ["machine-gun-is", "LT"], ["ammo-srm-2-is", "LT"], ["srm-2-is", "LT"], ["ammo-machine-gun-half-is", "RT"], ["machine-gun-is", "RT"], ["srm-2-is", "RT"],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
    ],
    jump: 6, jetsAt: [["LT", 1], ["RT", 1], ["LL", 2], ["RL", 2]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_CAVALIER, name: "Cavalier CAV-1", chassis: "Cavalier", model: "CAV-1", tons: 60, year: 3025, cost: 4_965_760, bv: 1086, armorFactor: 144, engine: 300, heatSinks: 10, sinksAt: [],
    armor: { HD: 9, CT: { front: 20, rear: 5 }, LT: { front: 18, rear: 5 }, RT: { front: 18, rear: 5 }, LA: 14, RA: 14, LL: 18, RL: 18 },
    mounts: [["medium-laser-is", "LA"], ["ammo-ac-5-is", "LA"], ["ac-5-is", "LA"], ["medium-laser-is", "RA"], ["ac-5-is", "RA"], ["ammo-ac-5-is", "RA"]],
    jump: 0, jetsAt: [], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_CAVALIER, name: "Cavalier CAV-3", chassis: "Cavalier", model: "CAV-3", tons: 60, year: 3025, cost: 4_912_960, bv: 1096, armorFactor: 168, engine: 240, heatSinks: 10,
    armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 16, RA: 16, LL: 20, RL: 20 },
    mounts: [["ac-5-is", "RT"], ["ac-5-is", "LT"], ["ammo-ac-5-is", "RT", 2], ["ammo-ac-5-is", "LT", 2], ["medium-laser-is", "CT", 2]],
    jump: 4, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_SPARROW, name: "Sparrow SPA-1G", chassis: "Sparrow", model: "SPA-1G", tons: 30, year: 2750, cost: 2_420_340, bv: 514, armorFactor: 80, engine: 210, heatSinks: 10, sinksAt: [["CT", 2]], pack: "Ground",
    armor: { HD: 9, CT: { front: 10, rear: 3 }, LT: { front: 10, rear: 2 }, RT: { front: 10, rear: 2 }, LA: 7, RA: 7, LL: 10, RL: 10 },
    mounts: [["ammo-ac-2-is", "LT"], ["ac-2-is", "LT"]],
    jump: 0, overview: `${CREDIT_NOTE} ${SPARROW_PACKS}`,
  },
  {
    family: "mech", book: PLEIADES_SPARROW, name: "Sparrow SPA-1J", chassis: "Sparrow", model: "SPA-1J", tons: 30, year: 2750, cost: 2_233_140, bv: 496, armorFactor: 80, engine: 180,
    heatSinks: 10, sinksAt: [["LT", 1], ["CT", 2]], pack: "Jump",
    armor: { HD: 9, CT: { front: 10, rear: 3 }, LT: { front: 10, rear: 2 }, RT: { front: 10, rear: 2 }, LA: 7, RA: 7, LL: 10, RL: 10 },
    mounts: [["ammo-ac-2-is", "LT"], ["ac-2-is", "LT"]],
    jump: 6, jetsAt: [["LT", 3], ["RT", 3]], overview: `${CREDIT_NOTE} ${SPARROW_PACKS}`,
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
    family: "mech", book: PLEIADES_THAGOMIZER_2, name: "Thagomizer 2", chassis: "Thagomizer 2", model: "", tons: 55, year: 3132, cost: 15_805_040, bv: 1426, armorFactor: 132, techBase: "mixed", engine: 330, engineType: "xl-clan",
    structure: "endo-steel-clan", armorType: "hardened", myomer: "tsm", heatSinkType: "double", heatSinks: 10, sinksAt: [],
    armor: { HD: 9, CT: { front: 18, rear: 5 }, LT: { front: 17, rear: 5 }, RT: { front: 17, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [
      ["partial-wing-clan", "LT"], ["partial-wing-clan", "RT"], ["hatchet-is", "RA"], ["tsm-is", "RA", 4], ["tsm-is", "LT"], ["tsm-is", "RT"],
      ["improved-jump-jet-is", "LT", 3], ["improved-jump-jet-is", "RT", 3], ["improved-jump-jet-is", "CT"], ["improved-jump-jet-is", "LL"], ["improved-jump-jet-is", "RL"],
    ],
    jump: 0, overview: `${CREDIT_NOTE} Our Battle Value is 1,467 against the base 1,426 the sheet prints (1,854 for its 4/3 pilot): ${TSM_HATCHET}`,
    printedSlots: [
      ["hatchet-is", "RA", 4], ["tsm-is", "RA", 8], ["tsm-is", "RA", 9], ["tsm-is", "RA", 10], ["tsm-is", "RA", 11], ["tsm-is", "LT", 11], ["tsm-is", "RT", 11],
      ["partial-wing-clan", "LT", 2], ["partial-wing-clan", "RT", 2],
      ["improved-jump-jet-is", "LT", 5], ["improved-jump-jet-is", "LT", 7], ["improved-jump-jet-is", "LT", 9],
      ["improved-jump-jet-is", "RT", 5], ["improved-jump-jet-is", "RT", 7], ["improved-jump-jet-is", "RT", 9],
      ["improved-jump-jet-is", "CT", 10], ["improved-jump-jet-is", "LL", 4], ["improved-jump-jet-is", "RL", 4],
    ],
  },
  {
    family: "mech", book: PLEIADES_THAGOMIZER_2, name: "Thagomizer 2.5", chassis: "Thagomizer 2.5", model: "", tons: 30, year: 3132, cost: 8_708_440, bv: 832, armorFactor: 56, techBase: "mixed", engine: 270, engineType: "xl-clan",
    structure: "endo-steel-clan", structureAt: [["LA", 6], ["HD", 1]], armorType: "hardened", myomer: "tsm", heatSinkType: "double", heatSinks: 10, sinksAt: [],
    armor: { HD: 8, CT: { front: 8, rear: 2 }, LT: { front: 7, rear: 1 }, RT: { front: 7, rear: 1 }, LA: 5, RA: 5, LL: 6, RL: 6 },
    mounts: [
      ["partial-wing-clan", "LT"], ["partial-wing-clan", "RT"], ["hatchet-is", "RA"], ["tsm-is", "RA", 4], ["tsm-is", "LT"], ["tsm-is", "RT"],
      ...(["LA", "RA", "LT", "RT", "CT", "LL", "RL"] as const).map((at) => ["null-signature-system-is", at] as const),
      ...(["LA", "RA", "LT", "RT", "LL", "RL"] as const).map((at) => ["chameleon-lps-is", at] as const),
    ],
    jump: 9, jetsAt: [["CT", 1], ["LT", 4], ["RT", 4]],
    overview: `${CREDIT_NOTE} Our Battle Value is 859 against the 832 the sheet prints: ${TSM_HATCHET}`,
    printedSlots: [
      ["hatchet-is", "RA", 4], ["tsm-is", "RA", 6], ["tsm-is", "RA", 7], ["tsm-is", "RA", 8], ["tsm-is", "RA", 9], ["tsm-is", "LT", 9], ["tsm-is", "RT", 9],
      ["partial-wing-clan", "LT", 2], ["partial-wing-clan", "RT", 2],
      ...(["LT", "RT"] as const).flatMap((at) => [5, 6, 7, 8].map((slot) => ["jump-jet-is", at, slot] as const)), ["jump-jet-is", "CT", 10],
      ...(["LA", "RA", "LT", "RT"] as const).map((at) => ["null-signature-system-is", at, 10] as const), ["null-signature-system-is", "CT", 11], ["null-signature-system-is", "LL", 4], ["null-signature-system-is", "RL", 4],
      ...(["LA", "RA", "LT", "RT"] as const).map((at) => ["chameleon-lps-is", at, 11] as const), ["chameleon-lps-is", "LL", 5], ["chameleon-lps-is", "RL", 5],
    ],
  },
  // ---- BattleMechs of the posts read on 2026-12-17 (the jump jets, sinks and slots sit where the sheets print them) ----------
  {
    family: "mech", book: PLEIADES_PIRANHA_IIC, name: "Piranha IIC Prime", chassis: "Piranha IIC", model: "Prime", omni: true, tons: 25, year: 3070, cost: 5_441_146, bv: 645, armorFactor: 67, techBase: "mixed", engine: 275, engineType: "xl-clan",
    structure: "endo-steel", armorType: "ferro-fibrous-clan", heatSinkType: "double-clan", heatSinks: 10, sinksAt: [],
    structureAt: [["LA", 2], ["RA", 2], ["CT", 1], ["LT", 4], ["RT", 3], ["LL", 1], ["RL", 1]], armorAt: [["LA", 1], ["RA", 1], ["LT", 2], ["RT", 3]],
    armor: { HD: 7, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [
      ["machine-gun-clan", "HD"], ["machine-gun-clan", "CT"], ["machine-gun-clan", "RT", 4], ["machine-gun-clan", "LT", 4], ["machine-gun-clan", "RA", 4], ["machine-gun-clan", "LA", 4], ["machine-gun-clan", "RL"], ["machine-gun-clan", "LL"],
      ["ammo-machine-gun-half-clan", "LA"], ["ammo-machine-gun-half-clan", "RA"], ["case-clan", "LA"], ["case-clan", "RA"],
    ],
    slips: ["The sheet prints Clan CASE in both arms. The rules give Clan CASE only to a Clan internal structure, and this frame is Inner Sphere endo steel, so the check reports both. The print is kept; CASE here has no weight or slot."],
    jump: 0, overview: `${CREDIT_NOTE} ${PIRANHA_OMNI}`,
  },
  {
    family: "mech", book: PLEIADES_PIRANHA_IIC, name: "Piranha IIC L", chassis: "Piranha IIC", model: "L", omni: true, tons: 25, year: 3070, cost: 5_503_646, bv: 800, armorFactor: 67, techBase: "mixed", engine: 275, engineType: "xl-clan",
    structure: "endo-steel", armorType: "ferro-fibrous-clan", heatSinkType: "double-clan", heatSinks: 10, sinksAt: [],
    structureAt: [["LA", 2], ["RA", 2], ["CT", 1], ["LT", 4], ["RT", 3], ["LL", 1], ["RL", 1]], armorAt: [["LA", 1], ["RA", 1], ["LT", 2], ["RT", 3]],
    armor: { HD: 7, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [
      ["light-active-probe-clan", "HD"], ["targeting-computer-clan", "CT"], ["er-micro-laser-clan", "RT", 4], ["er-micro-laser-clan", "LT", 4], ["er-micro-laser-clan", "RA", 4], ["er-micro-laser-clan", "LA", 4],
      ["er-micro-laser-clan", "RL"], ["er-micro-laser-clan", "LL"],
    ],
    jump: 0, overview: `${CREDIT_NOTE} ${PIRANHA_OMNI}`,
  },
  {
    family: "mech", book: PLEIADES_HAMMERHANDS_3H, name: "Hammerhands HMH-3H \"Hot Hammer\"", chassis: "Hammerhands", model: "HMH-3H \"Hot Hammer\"", tons: 75, year: 3070, cost: 7_406_000, bv: 2201, armorFactor: 231, engine: 225,
    heatSinkType: "double", heatSinks: 12, sinksAt: [["LA", 1], ["RA", 1], ["RT", 1]], arms: NO_HANDS, cells: { "targeting-computer-is": 4 },
    armor: { HD: 9, CT: { front: 35, rear: 11 }, LT: { front: 24, rear: 8 }, RT: { front: 24, rear: 8 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [
      ["srm-6-is", "RT"], ["targeting-computer-is", "RT"], ["ammo-srm-6-is", "RT"], ["ammo-plasma-rifle-is", "RT"], ["case-is", "RT"],
      ["ams-is", "LT"], ["guardian-ecm-suite-is", "LT"], ["ammo-ams-is", "LT"], ["ammo-plasma-rifle-is", "LT"], ["case-is", "LT"],
      ["plasma-rifle-is", "LA"], ["medium-laser-is", "LA", 2], ["ammo-plasma-rifle-is", "LA"], ["plasma-rifle-is", "RA"], ["medium-laser-is", "RA", 2], ["ammo-plasma-rifle-is", "RA"],
    ],
    jump: 3, jetsAt: [["CT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_HAMMERHANDS_4P, name: "Hammerhands HMH-4P", chassis: "Hammerhands", model: "HMH-4P", tons: 75, year: 3070, cost: 6_713_000, bv: 1423, armorFactor: 184, engine: 225,
    heatSinks: 13, sinksAt: [["CT", 1], ["RT", 1], ["LL", 1], ["RL", 1]], arms: NO_HANDS,
    armor: { HD: 9, CT: { front: 30, rear: 9 }, LT: { front: 20, rear: 5 }, RT: { front: 20, rear: 5 }, LA: 20, RA: 20, LL: 23, RL: 23 },
    mounts: [
      ["lb-10-x-ac-is", "LA"], ["ammo-lb-10-x-is", "LA"], ["ammo-lb-10-x-cluster-is", "LA"], ["medium-laser-is", "LA"], ["thumper-cannon-is", "RA"], ["ammo-thumper-cannon-is", "RA"], ["medium-laser-is", "RA"],
      ["ammo-lb-10-x-is", "LT"], ["medium-laser-is", "LT", 1, true], ["case-is", "LT"], ["srm-6-is", "RT"], ["ammo-thumper-cannon-is", "RT"], ["ammo-srm-6-is", "RT"], ["case-is", "RT"],
    ],
    jump: 3, jetsAt: [["CT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_HAMMERHANDS_4P, name: "Hammerhands HMH-3P", chassis: "Hammerhands", model: "HMH-3P", tons: 75, year: 2750, cost: 6_818_000, bv: 1474, armorFactor: 184, engine: 225,
    heatSinks: 13, sinksAt: [["CT", 1], ["RT", 1], ["LL", 1], ["RL", 1]], arms: NO_HANDS,
    armor: { HD: 9, CT: { front: 30, rear: 9 }, LT: { front: 20, rear: 5 }, RT: { front: 20, rear: 5 }, LA: 20, RA: 20, LL: 23, RL: 23 },
    mounts: [
      ["lb-10-x-ac-is", "LA"], ["ammo-lb-10-x-cluster-is", "LA", 2], ["medium-laser-is", "LA"], ["lb-10-x-ac-is", "RA"], ["ammo-lb-10-x-cluster-is", "RA"], ["ammo-lb-10-x-is", "RA"], ["medium-laser-is", "RA"],
      ["ammo-lb-10-x-is", "LT"], ["srm-6-is", "RT"], ["ammo-lb-10-x-is", "RT"], ["ammo-srm-6-is", "RT"],
    ],
    jump: 3, jetsAt: [["CT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_LINNORN, name: "Linnorn LNN-2", chassis: "Linnorn", model: "LNN-2", tons: 30, year: 3083, cost: 2_217_540, bv: 539, armorFactor: 80, engine: 180,
    heatSinks: 10, sinksAt: [["LT", 1], ["RT", 1], ["CT", 1]],
    armor: { HD: 6, CT: { front: 11, rear: 3 }, LT: { front: 11, rear: 2 }, RT: { front: 11, rear: 2 }, LA: 10, RA: 6, LL: 9, RL: 9 },
    mounts: [
      ["narc-missile-beacon-is", "LA"], ["ammo-bola-narc-pods-is", "LA"], ["light-machine-gun-is", "LA"], ["ammo-narc-explosive-is", "LA"], ["aes-arm-is", "LA"], ["light-machine-gun-is", "RA"],
      ["ammo-light-machine-gun-half-is", "RT"], ["case-is", "RT"], ["case-is", "LT"],
    ],
    jump: 3, jetsAt: [["CT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_HUNTSMAN, name: "Huntsman HMN-1", chassis: "Huntsman", model: "HMN-1", tons: 80, year: 3025, cost: 6_712_200, bv: 1408, armorFactor: 184, engine: 240,
    heatSinks: 16, sinksAt: [["CT", 2], ["LL", 2], ["RL", 2], ["RA", 1]], arms: NO_HANDS,
    armor: { HD: 9, CT: { front: 28, rear: 7 }, LT: { front: 23, rear: 6 }, RT: { front: 23, rear: 6 }, LA: 18, RA: 18, LL: 23, RL: 23 },
    mounts: [
      ["ac-10-is", "LA"], ["ammo-ac-10-is", "LA", 2], ["ppc-is", "RA"], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"], ["medium-laser-is", "LT"],
      ["lrm-15-is", "RT"], ["machine-gun-is", "RT"], ["ammo-machine-gun-half-is", "RT"], ["ammo-lrm-15-is", "RT", 2], ["medium-laser-is", "RT"],
    ],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_HUNTSMAN_3050, name: "Huntsman HMN-2", chassis: "Huntsman", model: "HMN-2", tons: 80, year: 2750, cost: 7_840_800, bv: 1682, armorFactor: 216, engine: 240,
    heatSinkType: "double", heatSinks: 12, sinksAt: [["RA", 2], ["RT", 1]], arms: NO_HANDS,
    armor: { HD: 9, CT: { front: 34, rear: 9 }, LT: { front: 25, rear: 9 }, RT: { front: 25, rear: 9 }, LA: 21, RA: 21, LL: 27, RL: 27 },
    mounts: [
      ["lb-10-x-ac-is", "LA"], ["ammo-lb-10-x-is", "LA", 2], ["ammo-lb-10-x-cluster-is", "LA"], ["er-ppc-is", "RA"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 2], ["small-pulse-laser-is", "LT"],
      ["ams-is", "RT"], ["ammo-ams-is", "RT"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["small-pulse-laser-is", "RT"], ["guardian-ecm-suite-is", "CT"],
    ],
    jump: 0, overview: `${CREDIT_NOTE} The sheet's year is 2750, as its technology allows; the post places the refit in 3050.`,
  },
  {
    family: "mech", book: PLEIADES_HUNTSMAN_3050, name: "Huntsman (first draft)", chassis: "Huntsman", model: "(first draft)", tons: 80, year: 3070, cost: 9_140_400, bv: 2478, armorFactor: 208, techBase: "clan", engine: 240,
    structure: "endo-steel-clan", heatSinkType: "double-clan", heatSinks: 15, sinksAt: [["RA", 3], ["RT", 1], ["LL", 1], ["RL", 1]], arms: NO_HANDS, cells: { "targeting-computer-clan": 5 },
    armor: { HD: 9, CT: { front: 31, rear: 8 }, LT: { front: 27, rear: 7 }, RT: { front: 27, rear: 7 }, LA: 20, RA: 20, LL: 26, RL: 26 },
    mounts: [
      ["active-probe-clan", "HD"], ["ecm-suite-clan", "CT"], ["medium-pulse-laser-clan", "CT", 1, true], ["lb-10-x-ac-clan", "LA"], ["ammo-lb-10-x-clan", "LA"], ["ammo-lb-10-x-cluster-clan", "LA", 2], ["er-ppc-clan", "RA"],
      ["lrm-15-clan", "LT"], ["targeting-computer-clan", "LT"], ["ammo-lrm-15-clan", "LT", 2], ["er-medium-laser-clan", "LT"], ["micro-pulse-laser-clan", "LT"],
      ["ams-clan", "RT"], ["ammo-ams-clan", "RT"], ["srm-6-clan", "RT"], ["ammo-srm-6-clan", "RT"], ["er-medium-laser-clan", "RT"], ["micro-pulse-laser-clan", "RT"],
      ["case-clan", "LA"], ["case-clan", "LT"], ["case-clan", "RT"],
    ],
    jump: 0, overview: `${CREDIT_NOTE} The sheet has no name on it: "first draft" is what the post calls it.`,
  },
  {
    family: "mech", book: PLEIADES_ATLAS_KILLER_2, name: "Atlas Killer 2", chassis: "Atlas Killer 2", model: "", tons: 100, year: 2750, cost: 10_435_000, bv: 2282, armorFactor: 304, engine: 300,
    heatSinkType: "double", heatSinks: 14, sinksAt: [["LA", 1], ["RA", 1]],
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 33, RA: 33, LL: 42, RL: 42 },
    mounts: [
      ["ppc-is", "RT"], ["srm-4-is", "RT", 2], ["ammo-srm-4-is", "RT"], ["small-laser-is", "RT"], ["medium-laser-is", "RT", 1, true], ["case-is", "RT"],
      ["ppc-is", "LT"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 2], ["small-laser-is", "LT"], ["medium-laser-is", "LT", 1, true], ["case-is", "LT"],
      ["medium-laser-is", "LA", 2], ["medium-laser-is", "RA", 2],
    ],
    jump: 3, jetsAt: [["CT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_GOTTERDAMMERUNG, name: "Gotterdammerung GDM-1", chassis: "Gotterdammerung", model: "GDM-1", tons: 85, year: 3132, cost: 20_872_193, bv: 3029, armorFactor: 263, techBase: "clan", engine: 340, engineType: "xl-clan",
    structure: "endo-steel-clan", structureAt: [["LA", 4], ["RA", 3]], heatSinkType: "double-clan", heatSinks: 19, sinksAt: [["LA", 1], ["RA", 1], ["LT", 2], ["LL", 1], ["RL", 1]], cells: { "targeting-computer-clan": 5 },
    armor: { HD: 9, CT: { front: 41, rear: 13 }, LT: { front: 27, rear: 9 }, RT: { front: 27, rear: 9 }, LA: 28, RA: 28, LL: 36, RL: 36 },
    mounts: [["ecm-suite-clan", "HD"], ["large-pulse-laser-clan", "CT"], ["large-pulse-laser-clan", "RT"], ["targeting-computer-clan", "RT"], ["light-active-probe-clan", "RT"], ["large-pulse-laser-clan", "LT", 2]],
    jump: 4, jetsAt: [["LT", 2], ["RT", 2]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_RIFLEMAN, name: "Rifleman RFL-3P", chassis: "Rifleman", model: "RFL-3P", tons: 60, year: 2772, cost: 4_731_200, bv: 1093, armorFactor: 152, engine: 240,
    heatSinks: 12, sinksAt: [["CT", 1], ["LL", 1], ["RL", 1]], arms: NO_ARM_ACTUATORS,
    armor: { HD: 9, CT: { front: 26, rear: 5 }, LT: { front: 18, rear: 5 }, RT: { front: 18, rear: 5 }, LA: 16, RA: 16, LL: 17, RL: 17 },
    mounts: [["large-laser-is", "LA"], ["ac-2-is", "LA"], ["large-laser-is", "RA"], ["ac-2-is", "RA"], ["medium-laser-is", "LT"], ["medium-laser-is", "RT"], ["ammo-ac-2-is", "CT"]],
    jump: 0, overview: `${CREDIT_NOTE} The sheet prints 2750; the author's reply under the post corrects the year to 2772.`,
  },
  {
    family: "mech", book: PLEIADES_BLOOD_ASP, name: "Blood Asp P", chassis: "Blood Asp", model: "P", tons: 90, year: 3070, cost: 23_202_800, bv: 2797, armorFactor: 256, techBase: "clan", engine: 360, engineType: "xl-clan",
    structure: "endo-steel-clan", structureAt: [["HD", 1], ["LA", 3], ["RA", 1], ["LT", 1], ["RT", 1]], heatSinkType: "double-clan", heatSinks: 18, sinksAt: [["RA", 1], ["LT", 1], ["LL", 1], ["RL", 1]], arms: NO_HANDS,
    armor: { HD: 9, CT: { front: 40, rear: 13 }, LT: { front: 24, rear: 11 }, RT: { front: 24, rear: 11 }, LA: 28, RA: 28, LL: 34, RL: 34 },
    mounts: [
      ["streak-srm-6-clan", "CT"], ["gauss-rifle-clan", "RT"], ["ammo-gauss-rifle-clan", "RT"], ["ammo-streak-srm-6-clan", "RT"], ["gauss-rifle-clan", "LT"], ["ammo-gauss-rifle-clan", "LT"],
      ["er-medium-laser-clan", "LA", 2], ["medium-pulse-laser-clan", "LA"], ["er-medium-laser-clan", "RA", 2], ["medium-pulse-laser-clan", "RA"], ["case-clan", "LT"], ["case-clan", "RT"],
    ],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_MERMAN, name: "Merman MMN-1", chassis: "Merman", model: "MMN-1", tons: 45, year: 3132, cost: 11_417_590, bv: 1221, armorFactor: 137, engine: 270, engineType: "xl", myomer: "tsm",
    heatSinks: 10, sinksAt: [], cells: { "hatchet-is": 3 },
    armor: { HD: 9, CT: { front: 18, rear: 6 }, LT: { front: 15, rear: 5 }, RT: { front: 15, rear: 5 }, LA: 12, RA: 12, LL: 20, RL: 20 },
    mounts: [
      ["full-head-ejection-system-is", "HD"], ["hatchet-is", "RA"], ["tsm-is", "RA", 5], ["tsm-is", "RT"], ["medium-laser-is", "LA"], ["guardian-ecm-suite-is", "LT"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT"], ["umu-is", "LT", 3],
      ["lrt-10-is", "RT"], ["ammo-lrt-10-is", "RT"], ["umu-is", "RT", 3], ["case-is", "RT"],
    ],
    jump: 0, umu: 6, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_BLACKJACK, name: "Blackjack BJ-3XP \"Sandy\"", chassis: "Blackjack", model: "BJ-3XP \"Sandy\"", tons: 45, year: 3070, cost: 4_513_125, bv: 1302, armorFactor: 111, engine: 270,
    heatSinkType: "double", heatSinks: 10, sinksAt: [["LA", 2], ["RA", 2], ["LT", 3], ["RT", 3]], arms: NO_ARM_ACTUATORS,
    armor: { HD: 9, CT: { front: 16, rear: 4 }, LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, LA: 10, RA: 10, LL: 13, RL: 13 },
    mounts: [["light-ppc-is", "LA"], ["medium-laser-is", "LA"], ["light-ppc-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LT"], ["medium-laser-is", "RT"]],
    jump: 6, jetsAt: [["CT", 2], ["LL", 2], ["RL", 2]],
    overview: `${CREDIT_NOTE} The post titles it BJ-3P; the sheet, BJ-3XP. Its ten double heat sinks all sit outside the engine, as the sheet prints them: the post says they are prototypes.`,
    slips: ["The sheet places all ten double heat sinks outside the engine, weighing nothing as the engine's own ten do. The check counts the ten the 270 engine could hold as well and reports 20 against the 10 listed. The print is kept."],
  },
  {
    family: "mech", book: PLEIADES_BLACKBIRD, name: "Blackbird BBD", chassis: "Blackbird", model: "BBD", tons: 40, year: 3025, cost: 3_739_493, bv: 867, armorFactor: 112, engine: 280, heatSinks: 10, sinksAt: [],
    armor: { HD: 9, CT: { front: 16, rear: 5 }, LT: { front: 13, rear: 5 }, RT: { front: 13, rear: 5 }, LA: 10, RA: 10, LL: 13, RL: 13 },
    mounts: [["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["machine-gun-is", "LT"], ["machine-gun-is", "RT"], ["ammo-machine-gun-half-is", "CT"]],
    jump: 7, jetsAt: [["CT", 1], ["LT", 1], ["RT", 1], ["LL", 2], ["RL", 2]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_BLACKBIRD, name: "Jewel Wasp JWP-1", chassis: "Jewel Wasp", model: "JWP-1", tons: 40, year: 3025, cost: 3_725_213, bv: 852, armorFactor: 88, engine: 280, heatSinks: 10, sinksAt: [],
    arms: { RA: { lowerArm: false, hand: false } },
    armor: { HD: 9, CT: { front: 13, rear: 4 }, LT: { front: 11, rear: 3 }, RT: { front: 11, rear: 3 }, LA: 7, RA: 7, LL: 10, RL: 10 },
    mounts: [["large-laser-is", "RA"]],
    jump: 7, jetsAt: [["CT", 1], ["LT", 1], ["RT", 1], ["LL", 2], ["RL", 2]], overview: `${CREDIT_NOTE} The sheet is the one the Blackbird post links.`,
  },
  {
    family: "mech", book: PLEIADES_THAGOMIZER_1, name: "Thagomizer THA-G", chassis: "Thagomizer", model: "THA-G", tons: 70, year: 3060, cost: 16_743_963, bv: 1799, armorFactor: 216, engine: 350, engineType: "xl",
    structure: "endo-steel", structureAt: [["LA", 3], ["RA", 4], ["LT", 3], ["RT", 4]], heatSinkType: "double", heatSinks: 11, sinksAt: [], arms: NO_HANDS, cells: { "claws-is": 5 },
    armor: { HD: 9, CT: { front: 34, rear: 9 }, LT: { front: 22, rear: 8 }, RT: { front: 22, rear: 8 }, LA: 22, RA: 22, LL: 30, RL: 30 },
    mounts: [
      ["ams-is", "HD"], ["ams-is", "CT"], ["guardian-ecm-suite-is", "LT"], ["medium-pulse-laser-is", "LT", 2], ["medium-pulse-laser-is", "RT", 2], ["binary-laser-is", "RA"], ["ammo-ams-is", "RA"], ["claws-is", "LA"],
    ],
    jump: 5, jetsAt: [["CT", 1], ["LL", 2], ["RL", 2]], overview: `${CREDIT_NOTE} The author's reply under the post says the sheet's year, 3025, is a leftover and the design has no date yet: 3060 is our choice, the first year all its parts are in production but the binary laser cannon.`,
    slips: ["The post says the design is built with fractional accounting. Rounded to the half ton, as the app does, its parts weigh 70.5 tons on a 70-ton frame, and the check reports it. The print is kept."],
  },
  {
    family: "mech", book: PLEIADES_HOLLANDER, name: "Hollander BZK-P3", chassis: "Hollander", model: "BZK-P3", tons: 35, year: 3060, cost: 2_767_410, bv: 508, armorFactor: 71, engine: 175,
    structure: "endo-steel", structureAt: [["LA", 2], ["RA", 2], ["LT", 6], ["LL", 2], ["RL", 2]], armorType: "ferro-fibrous", armorAt: [["LA", 6], ["RA", 6], ["LT", 2]], heatSinks: 10, sinksAt: [["HD", 1], ["RT", 2]],
    armor: { HD: 9, CT: { front: 10, rear: 2 }, LT: { front: 9, rear: 2 }, RT: { front: 9, rear: 2 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [["sniper-cannon-is", "RT"], ["ammo-sniper-cannon-is", "CT", 2]],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_QUARTERBACK, name: "Quarterback QBK-1", chassis: "Quarterback", model: "QBK-1", tons: 75, year: 3025, cost: 6_884_500, bv: 1552, armorFactor: 216, engine: 300,
    heatSinks: 16, sinksAt: [["LA", 1], ["LT", 1], ["LL", 1], ["RL", 1]], armor: QUARTERBACK_ARMOR,
    mounts: [
      ["medium-laser-is", "CT"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT", 2], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"], ["medium-laser-is", "LT"], ["large-laser-is", "LA"], ["large-laser-is", "RA"],
    ],
    jump: 4, jetsAt: [["LT", 1], ["RT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_QUARTERBACK, name: "Quarterback QBK-2", chassis: "Quarterback", model: "QBK-2", tons: 75, year: 3025, cost: 6_882_750, bv: 1480, armorFactor: 216, engine: 300,
    heatSinks: 13, sinksAt: [["LT", 1]], armor: QUARTERBACK_ARMOR,
    mounts: [
      ["medium-laser-is", "CT"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT", 2], ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT"], ["medium-laser-is", "LT"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "LA"], ["large-laser-is", "RA"],
    ],
    jump: 4, jetsAt: [["LT", 1], ["RT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_QUARTERBACK, name: "Quarterback QBK-3", chassis: "Quarterback", model: "QBK-3", tons: 75, year: 3025, cost: 6_508_688, bv: 1467, armorFactor: 216, engine: 300,
    heatSinks: 18, sinksAt: [["LA", 1], ["LT", 1], ["LL", 2], ["RL", 2]], armor: QUARTERBACK_ARMOR,
    mounts: [
      ["small-laser-is", "HD"], ["medium-laser-is", "CT", 2], ["medium-laser-is", "RT", 2], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"], ["medium-laser-is", "LT"], ["large-laser-is", "RA"], ["machine-gun-is", "RA", 2],
      ["ammo-machine-gun-half-is", "RA"], ["large-laser-is", "LA"],
    ],
    jump: 0, overview: CREDIT_NOTE,
  },
  {
    family: "mech", book: PLEIADES_QUARTERBACK, name: "Quarterback QBK-4", chassis: "Quarterback", model: "QBK-4", tons: 75, year: 3025, cost: 6_758_500, bv: 1543, armorFactor: 216, engine: 300,
    heatSinks: 20, sinksAt: [["LA", 1], ["RA", 1], ["LT", 2], ["RT", 2], ["LL", 1], ["RL", 1]], armor: QUARTERBACK_ARMOR,
    mounts: [["medium-laser-is", "CT"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT", 2], ["medium-laser-is", "LT"], ["large-laser-is", "LA"], ["large-laser-is", "RA"]],
    jump: 4, jetsAt: [["LT", 1], ["RT", 1], ["LL", 1], ["RL", 1]], overview: CREDIT_NOTE,
  },
  // ---- Vehicles -------------------------------------------------------------------------------------------------------------
  {
    family: "vehicle", book: PLEIADES_DART, name: "Dart SCT", chassis: "Dart", model: "SCT", tons: 10, year: 3025, cost: 168_000, bv: 167, motive: "wige", cruise: 12, engine: "standard", turret: false,
    armor: { f: 15, l: 14, r: 14, b: 13 }, armorTons: 3.5, heatSinks: 0, mounts: [["compartment-infantry-is", "body", 1]],
    note: `${CREDIT_NOTE} Our Battle Value is 177 against the 167 the sheet prints: ${WIGE_BV}`,
  },
  {
    family: "vehicle", book: PLEIADES_DART, name: "Dart SCT-I", chassis: "Dart", model: "SCT-I", tons: 10, year: 3025, cost: 101_500, bv: 125, motive: "wige", cruise: 12, engine: "ice", turret: false,
    armor: { f: 10, l: 10, r: 10, b: 10 }, armorTons: 2.5, heatSinks: 0, mounts: [["compartment-infantry-is", "body", 1]],
    note: `${CREDIT_NOTE} Our Battle Value is 132 against the 125 the sheet prints: ${WIGE_BV}`,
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
  },
  {
    family: "vehicle", book: PLEIADES_BULLSEYE, name: "Bullseye BST-1", chassis: "Bullseye", model: "BST-1", tons: 20, year: 3025, note: CREDIT_NOTE + YEAR_OURS, cost: 483_000, bv: 474, motive: "tracked", cruise: 6, engine: "standard", turret: true,
    armor: { f: 22, l: 15, r: 15, b: 14, t: 22 }, armorTons: 5.5, heatSinks: 10, mounts: [["large-laser-is", "t"]],
  },
  {
    family: "vehicle", book: PLEIADES_BATTLELOADER, name: "BattleLoader", chassis: "BattleLoader", model: "", tons: 40, year: 2750, cost: 778_213, bv: 470, motive: "tracked", cruise: 4, engine: "fuel-cell", turret: false,
    note: `${CREDIT_NOTE} This is the vehicle of the BattleLoader System. The post also describes the 20-ton IndustrialMech it tows, but prints no record sheet for it, so that half is not built here.`,
    armor: { f: 40, l: 38, r: 38, b: 36 }, armorTons: 9.5, heatSinks: 0,
    mounts: [["bulldozer-is", "f"], ["trailer-hitch-is", "b"], ["lift-hoist-is", "body"], ["cargo-standard-is", "body", 10], ["cargo-liquid-is", "body", 2]],
  },
];

/** A design's record id: "pleiades-" (or its own house) and the name in lower-case words. */
export const pleiadesDesignId = (spec: Pick<PleiadesSpec, "name"> & { house?: string }): string =>
  `${spec.house ?? "pleiades"}-${spec.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

/** The record id of an OmniMech's chassis, and the id of one of its configurations on it. */
export const pleiadesChassisId = (spec: Pick<PleiadesMechSpec, "chassis">): string => pleiadesDesignId({ name: spec.chassis });
export const pleiadesConfigurationId = (spec: Pick<PleiadesMechSpec, "model">): string => spec.model.toLowerCase();

const isOmni = (spec: PleiadesSpec): spec is PleiadesMechSpec => spec.family === "mech" && spec.omni === true;

/** The configurations of the OmniMech this spec belongs to, the Primary first; undefined for any other design. */
export const pleiadesConfigurationsOf = (spec: PleiadesSpec): readonly PleiadesMechSpec[] | undefined =>
  isOmni(spec) ? PLEIADES_DESIGNS.filter(isOmni).filter((one) => one.chassis === spec.chassis) : undefined;

/** The Pleiades design with this record id, when there is one: an OmniMech's chassis id gives its Primary configuration. */
export const pleiadesSpecOf = (designId: string): PleiadesSpec | undefined =>
  PLEIADES_DESIGNS.find((one) => pleiadesDesignId(one) === designId) ?? PLEIADES_DESIGNS.find((one) => isOmni(one) && pleiadesChassisId(one) === designId);

/** The sheets of the reverse OmniMech this spec belongs to, one for each power pack, in their printed order; undefined for any other design. */
export const pleiadesPacksOf = (spec: PleiadesMechSpec): readonly PleiadesMechSpec[] | undefined =>
  spec.pack === undefined ? undefined : PLEIADES_DESIGNS.filter((one): one is PleiadesMechSpec => one.family === "mech" && one.pack !== undefined && one.chassis === spec.chassis);

/** The designs as units: an OmniMech once, by its Primary configuration. */
export const PLEIADES_UNITS: readonly PleiadesSpec[] = PLEIADES_DESIGNS.filter((spec) => (pleiadesConfigurationsOf(spec)?.[0] ?? spec) === spec);

/** Whether an edition offers Pleiades Mechworks' designs. */
export const offersPleiadesDesigns = (editionId: string): boolean => CURRENT_EDITIONS.includes(editionId);

/** The designs an edition offers, each as a ready-made row: never OFFICIAL, grouped under its post (the book). */
export function pleiadesListFor(editionId: string): readonly ReadyMadeDesign[] {
  if (!offersPleiadesDesigns(editionId)) return [];
  return PLEIADES_UNITS.map((spec) => ({
    id: isOmni(spec) ? pleiadesChassisId(spec) : pleiadesDesignId(spec),
    name: isOmni(spec) ? spec.chassis : spec.name,
    sheet: 1,
    book: spec.book,
    family: isOmni(spec) ? "omni" : spec.family,
    year: spec.year,
    cost: spec.cost,
    official: false,
    fanMade: true,
    note: spec.family === "mech" ? (spec.overview ?? CREDIT_NOTE) : (spec.note ?? CREDIT_NOTE),
    ...(spec.slips === undefined ? {} : { slips: spec.slips }),
  }));
}
