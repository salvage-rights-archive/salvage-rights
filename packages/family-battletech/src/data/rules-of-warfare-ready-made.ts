// The ready-made units of BattleTech Compendium: The Rules of Warfare (FASA 1691, 1995) and CityTech, Second Edition (FASA 1608, 1994):
// figures only, nothing of either book's text or art. CityTech's twelve are read in `edition-citytech-2nd-1994-audit.md` s.14 (four Inner
// Sphere 'Mechs, pp. 74-77; four Clan OmniMechs, pp. 79-82; four vehicles, pp. 84-87); the eight designs of the Compendium's Technical
// Readout are printed pp. 125-132, read from the page images and recorded in `rules-of-warfare-audit-C.md` s.11, with the cost and Combat
// Value their record sheets print (pp. 159-166, audit C s.4). The Mad Cat is one design printed in both books. Neither book prints a Battle
// Value on these pages, and CityTech prints no price anywhere (design s.4 item 10): its units get a price from our own formulas, labelled
// computed. A mount is a catalog id at a location, its count and, for an ammunition bin, its tons.
import { corrected } from "./print-correction";
import type { ReadyMadeDesign } from "./master-rules";

/** What a design is: a plain BattleMech, an OmniMech (a chassis with a Prime configuration) or a combat vehicle. */
export type ReadyMadeFamily = "mech" | "omni" | "vehicle";

/** [catalog id, location, count (default 1), ammunition tons (default 1)]. */
export type ReadyPlace = readonly [id: string, location: string, count?: number, tons?: number];

export interface ReadyMadeSpec {
  /** Stable id the list offers the design under. */
  id: string;
  family: ReadyMadeFamily;
  /** The book's title, as a citation names it. */
  book: string;
  /** The printed page of the design, and of the sheet the box prints (CityTech prints its own sheets on the design's pages). */
  page: number;
  /** The other book that prints the same design, where both do. */
  also?: { book: string; sheet: number };
  chassis: string;
  model: string;
  /** The Clan or Inner Sphere name the other book prints for the same design. */
  aliases?: readonly string[];
  techBase: "inner-sphere" | "clan";
  tons: number;
  /** Engine type (an ENGINE_TYPES key) and rating. */
  engine: { type: string; rating: number };
  /** Structure and armor type (STRUCTURES and ARMOR keys) and the heat sinks the sheet counts. */
  structure: string;
  armorType: string;
  heatSinks: { type: "single" | "double"; count: number };
  /** Armor points by location: a number, or the front and rear of a torso. */
  armor: Record<string, number | { front: number; rear?: number }>;
  mounts: readonly ReadyPlace[];
  /** The Prime configuration's pods, on an OmniMech. */
  pods?: readonly ReadyPlace[];
  /** A vehicle's motive type and cruising MP, and whether it has a turret (and what the page says the turret weighs). */
  motive?: string;
  cruise?: number;
  turret?: boolean;
  turretTons?: number;
  /** The C-bill total the Compendium's own record sheet prints (audit C s.4). Absent: the box prints none. */
  cost?: number;
  /** What the page prints where our tables hold another figure, in our words. */
  slips?: readonly string[];
}

const ROW = "BattleTech Compendium: The Rules of Warfare";
const CT = "CityTech, Second Edition";
const idOf = (model: string): string => `rules-of-warfare-${model.toLowerCase().replaceAll(" ", "-")}`;

export const RULES_OF_WARFARE_READY_MADE: readonly ReadyMadeSpec[] = [
  // ---- CityTech, Inner Sphere 'Mechs (audit s.14.1, pp. 74-77) --------------------------------------------------------------------
  {
    id: idOf("JVN-10P"), family: "mech", book: CT, page: 74, chassis: "Javelin", model: "JVN-10P", techBase: "inner-sphere",
    tons: 30, engine: { type: "standard", rating: 180 }, structure: "standard", armorType: "standard", heatSinks: { type: "single", count: 10 },
    armor: { HD: 6, CT: { front: 8, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 6, RA: 6, LL: 8, RL: 8 },
    mounts: [
      ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["streak-srm-2-is", "LT", 2], ["ammo-streak-srm-2-is", "LT"],
      ["jump-jet-is", "CT", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2],
    ],
  },
  {
    id: idOf("CN9-D"), family: "mech", book: CT, page: 75, chassis: "Centurion", model: "CN9-D", techBase: "inner-sphere",
    tons: 50, engine: { type: "xl", rating: 300 }, structure: "endo-steel", armorType: "standard", heatSinks: { type: "single", count: 10 },
    armor: { HD: 9, CT: { front: 18, rear: 7 }, LT: { front: 13, rear: 6 }, RT: { front: 13, rear: 6 }, LA: 16, RA: 16, LL: 16, RL: 16 },
    mounts: [
      ["lb-10-x-ac-is", "RA"], ["ammo-lb-10-x-is", "RT", 2], ["case-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "RT", 2],
      ["artemis-iv-is", "LT"], ["medium-laser-is", "CT"], ["medium-laser-is", "CT"],
    ],
    slips: ["The second medium laser fires to the rear, as the sheet's \"(R)\" prints it."],
  },
  {
    id: idOf("ON1-M"), family: "mech", book: CT, page: 76, chassis: "Orion", model: "ON1-M", techBase: "inner-sphere",
    tons: 75, engine: { type: "xl", rating: 300 }, structure: "standard", armorType: "standard", heatSinks: { type: "double", count: 11 },
    armor: { HD: 9, CT: { front: 36, rear: 9 }, LT: { front: 22, rear: 10 }, RT: { front: 22, rear: 10 }, LA: 21, RA: 21, LL: 32, RL: 32 },
    mounts: [
      ["lb-10-x-ac-is", "RT"], ["ammo-lb-10-x-is", "RT", 2], ["case-is", "RT"], ["lrm-20-is", "LA"], ["ammo-lrm-20-is", "LT", 2],
      ["case-is", "LT"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT", 2], ["narc-missile-beacon-is", "CT"], ["ammo-narc-missile-beacon-is", "LT", 2],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
    ],
  },
  {
    id: idOf("VTR-9K"), family: "mech", book: CT, page: 77, chassis: "Victor", model: "VTR-9K", techBase: "inner-sphere",
    tons: 80, engine: { type: "standard", rating: 320 }, structure: "endo-steel", armorType: "standard", heatSinks: { type: "single", count: 15 },
    armor: { HD: 9, CT: { front: 34, rear: 15 }, LT: { front: 23, rear: 10 }, RT: { front: 23, rear: 10 }, LA: 18, RA: 18, LL: 20, RL: 20 },
    mounts: [
      ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "RT", 2], ["case-is", "RT"], ["medium-pulse-laser-is", "LA", 2],
      ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT"], ["case-is", "LT"], ["jump-jet-is", "CT", 2], ["jump-jet-is", "RL"], ["jump-jet-is", "LL"],
    ],
  },
  // ---- CityTech, Clan OmniMechs (s.14.2, pp. 79-82) ---------------------------------------------------------------------------------
  {
    id: idOf("Uller"), family: "omni", book: CT, page: 79, chassis: "Uller", model: "", techBase: "clan",
    tons: 30, engine: { type: "xl-clan", rating: 180 }, structure: "endo-steel-clan", armorType: "ferro-fibrous-clan", heatSinks: { type: "double", count: 10 },
    armor: { HD: 9, CT: { front: 9, rear: 5 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 7, RA: 7, LL: 8, RL: 8 },
    mounts: [],
    pods: [["er-large-laser-clan", "LA"], ["small-pulse-laser-clan", "LA"], ["streak-srm-4-clan", "RA"], ["ammo-streak-srm-4-clan", "RA"], ["lb-5-x-ac-clan", "RA"], ["ammo-lb-5-x-clan", "RA"]],
    slips: ["Armor 77 points at the printed 4 tons; our half-ton rounding gives 4.5 tons for those points, so this preset runs half a ton over 30."],
  },
  {
    id: idOf("Black Hawk"), family: "omni", book: CT, page: 80, chassis: "Black Hawk", model: "", techBase: "clan",
    tons: 50, engine: { type: "xl-clan", rating: 250 }, structure: "standard", armorType: "standard", heatSinks: { type: "double", count: 14 },
    armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 15, rear: 7 }, RT: { front: 15, rear: 7 }, LA: 16, RA: 16, LL: 20, RL: 20 },
    mounts: [["jump-jet-clan", "CT"], ["jump-jet-clan", "RL", 2], ["jump-jet-clan", "LL", 2]],
    pods: [
      ["er-medium-laser-clan", "LA", 6], ["double-heat-sink-clan", "LA"], ["double-heat-sink-clan", "LT"],
      ["er-medium-laser-clan", "RA", 6], ["double-heat-sink-clan", "RA"], ["double-heat-sink-clan", "RT"],
    ],
    slips: [
      corrected("The sheet prints armor factor 160 and a torso structure of 16; the printed location values add to 156 armor (built here) and a 50-ton torso has 12 structure, so the printed factors are the slip and the locations are kept."),
      "The box's own addition counts its four pod-mounted double heat sinks twice, in the fixed line and again in the pod space (31.5 + 2.5 jets + 16 = 50). Counted once, as a heat sink of the 'Mech is, the parts weigh 46, so the preset stands four tons under its 50-ton chassis and the underweight note shows (rulings 15 and 30).",
    ],
  },
  {
    id: idOf("Mad Cat"), family: "omni", book: CT, page: 81, also: { book: ROW, sheet: 132 }, chassis: "Mad Cat", model: "", aliases: ["Timber Wolf"], techBase: "clan", cost: 24_012_734,
    tons: 75, engine: { type: "xl-clan", rating: 375 }, structure: "endo-steel-clan", armorType: "ferro-fibrous-clan", heatSinks: { type: "double", count: 15 },
    armor: { HD: 9, CT: { front: 36, rear: 9 }, LT: { front: 25, rear: 7 }, RT: { front: 25, rear: 7 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [],
    pods: [
      ["machine-gun-clan", "CT"], ["er-large-laser-clan", "LA"], ["er-medium-laser-clan", "LA"], ["double-heat-sink-clan", "LA"],
      ["medium-pulse-laser-clan", "LT"], ["lrm-20-clan", "LT"], ["ammo-lrm-20-clan", "LT"], ["case-clan", "LT"],
      ["er-large-laser-clan", "RA"], ["er-medium-laser-clan", "RA"], ["double-heat-sink-clan", "RA"],
      ["machine-gun-clan", "RT"], ["ammo-machine-gun-clan", "RT"], ["lrm-20-clan", "RT"], ["ammo-lrm-20-clan", "RT"], ["case-clan", "RT"],
    ],
    slips: [
      corrected("Pod space 27.5 tons: the fixed 47.5 tons leave 27.5 and the pods add to 27.5, so the printed 28 is a slip (the same as the Compendium's p. 132)."),
      "The Compendium's page prints no CASE rows; the box's sheet prints CASE in each side torso at no weight, which is kept here.",
      "Its two pod-mounted double heat sinks are counted twice by the book's own addition, in the fixed 47.5 tons and again in the 27.5 tons of pods, so the parts weigh 73 rather than the chassis's 75 and the underweight note shows (rulings 15 and 30).",
    ],
  },
  {
    id: idOf("Daishi"), family: "omni", book: CT, page: 82, chassis: "Daishi", model: "", aliases: ["Dire Wolf"], techBase: "clan",
    tons: 100, engine: { type: "xl-clan", rating: 300 }, structure: "standard", armorType: "standard", heatSinks: { type: "double", count: 15 },
    armor: { HD: 9, CT: { front: 47, rear: 14 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [],
    pods: [
      ["double-heat-sink-clan", "CT"], ["er-large-laser-clan", "LA", 2], ["medium-pulse-laser-clan", "LA", 2], ["ultra-ac-5-clan", "LA"],
      ["ammo-ultra-ac-5-clan", "LA"], ["case-clan", "LA"], ["lrm-10-clan", "LT"], ["ammo-lrm-10-clan", "LT"], ["double-heat-sink-clan", "LT", 3], ["case-clan", "LT"],
      ["er-large-laser-clan", "RA", 2], ["medium-pulse-laser-clan", "RA", 2], ["ultra-ac-5-clan", "RA"], ["ammo-ultra-ac-5-clan", "RA"], ["case-clan", "RA"], ["double-heat-sink-clan", "RT", 3],
    ],
    slips: ["Its seven pod-mounted double heat sinks are counted twice by the book's own addition, in the fixed 49.5 tons and again in the 50.5 tons of pods, so the parts weigh 93 rather than the chassis's 100 and the underweight note shows (rulings 15 and 30)."],
  },
  // ---- CityTech, Inner Sphere vehicles (s.14.3, pp. 84-87) ---------------------------------------------------------------------------
  {
    id: idOf("Condor"), family: "vehicle", book: CT, page: 84, chassis: "Condor", model: "", techBase: "inner-sphere",
    tons: 50, motive: "hover", cruise: 8, turret: true, turretTons: 1, engine: { type: "ice", rating: 0 }, structure: "standard", armorType: "standard", heatSinks: { type: "single", count: 6 },
    armor: { f: 30, l: 15, r: 15, b: 14, t: 22 },
    mounts: [["medium-laser-is", "t", 2], ["ac-5-is", "t"], ["ammo-ac-5-is", "body"], ["machine-gun-is", "f"], ["ammo-machine-gun-is", "body", 1, 0.5]],
    slips: ["The parts add to 49.7 tons, three tenths short of 50: the book prints no shortfall rule, so this is a note and not an error (rulings 30 and 32)."],
  },
  {
    id: idOf("Vedette"), family: "vehicle", book: CT, page: 85, chassis: "Vedette", model: "", techBase: "inner-sphere",
    tons: 50, motive: "tracked", cruise: 5, turret: true, turretTons: 1, engine: { type: "ice", rating: 0 }, structure: "standard", armorType: "standard", heatSinks: { type: "single", count: 0 },
    armor: { f: 20, l: 18, r: 18, b: 20, t: 20 },
    mounts: [["ac-5-is", "t"], ["ammo-ac-5-is", "body"], ["machine-gun-is", "f"], ["ammo-machine-gun-is", "body", 1, 0.5]],
    slips: [corrected("The Compendium's sample sheet (p. 109) prints the turret at 0.8 ton, the unrounded tenth of the 8-ton autocannon; the rule (p. 108) takes a tenth of the turret's weapon tons and rounds it up to the half ton, which gives 1.0, and only 1.0 makes the parts add to 50. The record stores 1.0, as CityTech's readout page (p. 85) prints it.")],
  },
  {
    id: idOf("Hetzer"), family: "vehicle", book: CT, page: 86, chassis: "Hetzer", model: "", techBase: "inner-sphere",
    tons: 40, motive: "wheeled", cruise: 4, turret: false, engine: { type: "ice", rating: 0 }, structure: "standard", armorType: "standard", heatSinks: { type: "single", count: 0 },
    armor: { f: 30, l: 22, r: 22, b: 22 },
    mounts: [["ac-20-is", "f"], ["ammo-ac-20-is", "body", 1, 4]],
  },
  {
    id: idOf("Demolisher"), family: "vehicle", book: CT, page: 87, chassis: "Demolisher", model: "", techBase: "inner-sphere",
    tons: 80, motive: "tracked", cruise: 3, turret: true, turretTons: 3, engine: { type: "ice", rating: 0 }, structure: "standard", armorType: "standard", heatSinks: { type: "single", count: 0 },
    armor: { f: 40, l: 30, r: 30, b: 20, t: 40 },
    mounts: [["ac-20-is", "t", 2], ["ammo-ac-20-is", "body", 1, 4]],
  },
  // ---- The Technical Readout, pp. 125-132 (audit C s.11) ----------------------------------------------------------------------------
  {
    id: idOf("RVN-3L"), family: "mech", book: ROW, page: 125, chassis: "Raven", model: "RVN-3L", techBase: "inner-sphere",
    tons: 35, engine: { type: "xl", rating: 210 }, structure: "standard", armorType: "ferro-fibrous", heatSinks: { type: "single", count: 11 }, cost: 5_692_950,
    armor: { HD: 6, CT: { front: 11, rear: 4 }, LT: { front: 11, rear: 3 }, RT: { front: 11, rear: 3 }, LA: 8, RA: 8, LL: 8, RL: 8 },
    mounts: [
      ["srm-6-is", "RT"], ["ammo-srm-6-is", "LT"], ["case-is", "LT"], ["medium-laser-is", "RA", 2], ["beagle-active-probe-is", "CT"],
      ["guardian-ecm-suite-is", "LT"], ["narc-missile-beacon-is", "LA"], ["ammo-narc-missile-beacon-is", "LT", 2], ["tag-is", "RT"],
    ],
  },
  {
    id: idOf("BSW-X1"), family: "mech", book: ROW, page: 126, chassis: "Bushwacker", model: "BSW-X1", techBase: "inner-sphere",
    tons: 55, engine: { type: "xl", rating: 275 }, structure: "standard", armorType: "ferro-fibrous", heatSinks: { type: "double", count: 11 }, cost: 9_822_712,
    armor: { HD: 9, CT: { front: 26, rear: 8 }, LT: { front: 22, rear: 4 }, RT: { front: 22, rear: 4 }, LA: 11, RA: 11, LL: 22, RL: 22 },
    mounts: [
      ["ac-10-is", "RA"], ["ammo-ac-10-is", "RT"], ["lrm-5-is", "LA"], ["er-large-laser-is", "CT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"],
      ["ammo-machine-gun-is", "RT"], ["case-is", "RT"], ["lrm-5-is", "LT"], ["ammo-lrm-5-is", "LT"], ["case-is", "LT"],
    ],
    slips: ["Its 161 armor points are 9 tons on the page; at this tool's ferro-fibrous rate they round to 9.5, so the preset runs half a ton over its 55 and the over-weight note shows (rulings 15 and 30)."],
  },
  {
    id: idOf("AXM-2N"), family: "mech", book: ROW, page: 127, chassis: "Axman", model: "AXM-2N", techBase: "inner-sphere",
    tons: 65, engine: { type: "xl", rating: 260 }, structure: "standard", armorType: "ferro-fibrous", heatSinks: { type: "double", count: 10 }, cost: 11_989_010,
    armor: { HD: 9, CT: { front: 28, rear: 6 }, LT: { front: 21, rear: 6 }, RT: { front: 21, rear: 6 }, LA: 17, RA: 17, LL: 24, RL: 24 },
    mounts: [
      ["lrm-15-is", "RT"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 2], ["case-is", "LT"], ["medium-laser-is", "RA", 3],
      ["large-pulse-laser-is", "LA"], ["hatchet-is", "RA"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
  },
  {
    id: idOf("MAL-1R"), family: "mech", book: ROW, page: 128, chassis: "Mauler", model: "MAL-1R", techBase: "inner-sphere",
    tons: 90, engine: { type: "xl", rating: 270 }, structure: "standard", armorType: "ferro-fibrous", heatSinks: { type: "double", count: 11 }, cost: 18_399_600,
    armor: { HD: 9, CT: { front: 27, rear: 10 }, LT: { front: 26, rear: 10 }, RT: { front: 26, rear: 10 }, LA: 22, RA: 22, LL: 22, RL: 22 },
    mounts: [
      ["er-large-laser-is", "RA"], ["er-large-laser-is", "LA"], ["lrm-15-is", "RT"], ["ammo-lrm-15-is", "RT", 2], ["case-is", "RT"],
      ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT", 2], ["case-is", "LT"], ["ac-2-is", "RT", 2], ["ammo-ac-2-is", "RT"], ["ac-2-is", "LT", 2], ["ammo-ac-2-is", "LT"],
    ],
  },
  {
    id: idOf("Hunchback IIC"), family: "mech", book: ROW, page: 129, chassis: "Hunchback IIC", model: "", techBase: "clan",
    tons: 50, engine: { type: "xl-clan", rating: 200 }, structure: "endo-steel-clan", armorType: "standard", heatSinks: { type: "double", count: 12 }, cost: 7_960_000,
    armor: { HD: 8, CT: { front: 18, rear: 4 }, LT: { front: 12, rear: 3 }, RT: { front: 12, rear: 3 }, LA: 6, RA: 6, LL: 12, RL: 12 },
    mounts: [
      ["ultra-ac-20-clan", "RT"], ["ammo-ultra-ac-20-clan", "RT"], ["er-medium-laser-clan", "CT"], ["ultra-ac-20-clan", "LT"], ["ammo-ultra-ac-20-clan", "LT"],
      ["er-medium-laser-clan", "CT"], ["jump-jet-clan", "RL", 2], ["jump-jet-clan", "LL", 2],
    ],
  },
  {
    id: idOf("Vulture"), family: "omni", book: ROW, page: 130, chassis: "Vulture", model: "", aliases: ["Mad Dog"], techBase: "clan",
    tons: 60, engine: { type: "xl-clan", rating: 300 }, structure: "standard", armorType: "ferro-fibrous-clan", heatSinks: { type: "double", count: 12 }, cost: 15_092_000,
    armor: { HD: 9, CT: { front: 23, rear: 7 }, LT: { front: 16, rear: 7 }, RT: { front: 16, rear: 7 }, LA: 16, RA: 16, LL: 23, RL: 23 },
    mounts: [],
    pods: [
      ["large-pulse-laser-clan", "LA"], ["medium-pulse-laser-clan", "LA"], ["lrm-20-clan", "LT"], ["ammo-lrm-20-clan", "LT"],
      ["large-pulse-laser-clan", "RA"], ["medium-pulse-laser-clan", "RA"], ["lrm-20-clan", "RT"], ["ammo-lrm-20-clan", "RT"],
    ],
  },
  {
    id: idOf("Thor"), family: "omni", book: ROW, page: 131, chassis: "Thor", model: "", aliases: ["Summoner"], techBase: "clan",
    tons: 70, engine: { type: "xl-clan", rating: 350 }, structure: "standard", armorType: "ferro-fibrous-clan", heatSinks: { type: "double", count: 14 }, cost: 21_091_333,
    armor: { HD: 9, CT: { front: 27, rear: 8 }, LT: { front: 22, rear: 7 }, RT: { front: 22, rear: 7 }, LA: 17, RA: 17, LL: 23, RL: 23 },
    mounts: [["jump-jet-clan", "CT"], ["jump-jet-clan", "RL", 2], ["jump-jet-clan", "LL", 2]],
    pods: [["lb-10-x-ac-clan", "LA"], ["ammo-lb-10-x-clan", "LA"], ["streak-srm-6-clan", "LT"], ["ammo-streak-srm-6-clan", "RT", 2], ["er-ppc-clan", "RA"]],
    slips: [
      corrected("Page 131 prints 22.75 tons of pod space; the same page's equipment list (structure 7, engine 15, heat sinks 4, gyro 4, cockpit 3, armor 9.5) adds to 42.5 tons fixed, and with the five jump jets (5 tons) that leaves 22.5 of the chassis's 70, so 22.5 is the pod space the record carries."),
      "The pod list adds to 22 tons, half a ton under that pod space, so the design comes to 69.5 tons against its 70. The rules do not say which pod is the missing half ton, so the pod list is kept as printed and the half ton is a note, not an error.",
    ],
  },
];

/** The list a screen sorts and prints: each design's id, name, page, family, book, printed price (where one is printed) and slips. */
export const RULES_OF_WARFARE_READY_MADE_LIST: readonly ReadyMadeDesign[] = RULES_OF_WARFARE_READY_MADE.map((spec) => ({
  id: spec.id,
  name: spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`,
  aliases: spec.aliases,
  sheet: spec.page,
  cost: spec.cost,
  family: spec.family,
  book: spec.book,
  ...(spec.also === undefined ? {} : { also: spec.also }),
  slips: spec.slips,
}));
