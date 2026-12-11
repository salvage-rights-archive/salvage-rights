// The unit designs BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed) prints with full stats, issues 0101 to 0204 (1987-1988),
// as figures only: nothing of the magazine's text or art is kept. Every figure was read on the page image (PDF index = printed page + 1), against
// the stat block and weapon table of each design.
//
// Owner ruling 2026-12-11: the magazine is canon from the year each issue was published to the end of FASA's licence (2001), so a design is offered,
// as printed, by every FASA-era book printed in or after the issue's year; in the FanPro and Catalyst books (the Master Rules Revised, Total Warfare and
// TechManual, the Core Rulebook and TechManual) it is apocryphal: a Licensed non-canon design of that book. `magazineEditionsOf` works that out from the
// book table, so a new edition needs no line here.
//
// Where the printed figures do not add up, the owner's ruling of 2026-12-10 holds: the figure the rules need is stored and the slip starts "Corrected from
// the original print: " (data/print-correction.ts), or, where the rules cannot say which figure is the slip, the print is kept and the slip says it is
// undetermined. The magazine prints no price, no Battle Value and no year of manufacture for any of these.
import { BOOKS, EDITIONS, LEGACY_EDITIONS, offeredEditions } from "./editions";
import { battletechnologyBook, BATTLETECHNOLOGY_ISSUES } from "./battletechnology-books";
import { buildsUnitType, partOffered, rulesetOf } from "./rulesets";
import { corrected } from "./print-correction";
import type { ReadyMadeDesign } from "./master-rules";
import type { PlacedItem, PrintedPlate } from "../rules/ready-made-mech";

type Armor = Readonly<Record<"HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL", PrintedPlate>>;

export interface MagazineMechSpec {
  family: "mech";
  /** The issue's id as the magazine numbers it ("0101"). */
  issue: string;
  /** The printed page of the stat block. */
  page: number;
  chassis: string;
  model: string;
  tons: number;
  /** The engine rating the sheet prints (a standard fusion engine). */
  engine: number;
  /** Every heat sink the sheet counts. */
  heatSinks: number;
  /** "lam": a Land-Air 'Mech (the conversion equipment is the rules' own, a tenth of the tonnage), offered only by the editions that print Land-Air 'Mech rules. Absent: a BattleMech. */
  configuration?: "lam";
  /** The armor factor the sheet prints, which its locations sometimes do not add up to. */
  armorFactor: number;
  armor: Armor;
  /** Placed as the sheet's weapon table lists them, jump jets included (the table gives their location and slots). */
  mounts: readonly PlacedItem[];
  /** Items the sheet lists that have no free slot to sit in, or no place at all: [catalog id, the location the sheet gives (null: none), how many, rear]. They stay on the record as mounts
   * with no slot, and the design's slips say why. */
  unplaced?: readonly (readonly [id: string, location: string | null, count?: number, rear?: true])[];
  slips?: readonly string[];
}

/** [catalog id, location (f, l, r, b, t or body), the tons of an ammunition bin or the size of an item chosen by weight]. */
export type VehiclePlaced = readonly [id: string, location: string, tons?: number];

/** A combat vehicle as the issue's stat block prints it. The weights the block derives from these (engine, control, lift, structure, turret) are the rules', not stored. */
export interface MagazineVehicleSpec {
  family: "vehicle";
  issue: string;
  page: number;
  chassis: string;
  /** "" where the issue names the vehicle by its chassis alone. */
  model: string;
  tons: number;
  motive: "tracked" | "wheeled" | "hover" | "hydrofoil" | "vtol";
  /** The cruising MP the sheet prints; the engine rating follows from it. */
  cruise: number;
  /** The engine type the sheet prints: "standard" (fusion) or "ice". */
  engine: "standard" | "ice";
  turret: boolean;
  /** The armor points of each location the sheet prints (f, l, r, b, t), and the tons it prints for them. */
  armor: Readonly<Record<string, number>>;
  armorTons: number;
  /** Every heat sink the sheet counts (a fusion engine gives ten free). */
  heatSinks: number;
  mounts: readonly VehiclePlaced[];
  slips?: readonly string[];
}

export type MagazineSpec = MagazineMechSpec | MagazineVehicleSpec;

/** A design's record id: the issue and the model (the chassis where the issue gives no model), the same in every edition that offers it (a copy taken into the units gets its own id). */
export const magazineDesignId = (spec: Pick<MagazineSpec, "issue" | "model" | "chassis">): string =>
  `battletechnology-${spec.issue}-${(spec.model === "" ? spec.chassis : spec.model).toLowerCase().replaceAll(/[^a-z0-9/]+/g, "-").replace(/^-|-$/g, "")}`;

export const MAGAZINE_DESIGNS: readonly MagazineSpec[] = [
  {
    // Issue 0101, p. 41. Two Light Laser rows (the magazine's own weapon, no figures printed but half a ton and one slot), six jump jets in three-slot rows.
    family: "mech", issue: "0101", page: 41, chassis: "Falcon", model: "FLC-4N", tons: 30, engine: 180, heatSinks: 12, armorFactor: 96,
    armor: { HD: 9, CT: { front: 14, rear: 3 }, LT: { front: 12, rear: 2 }, RT: { front: 12, rear: 2 }, LA: 8, RA: 8, LL: 13, RL: 13 },
    mounts: [
      ["medium-laser-is", "RA"], ["light-laser-is", "RA"], ["light-laser-is", "LA"], ["machine-gun-is", "RT", 1, true], ["machine-gun-is", "LT", 1, true],
      ["ammo-machine-gun-is", "CT"], ["jump-jet-is", "RT", 3], ["jump-jet-is", "LT", 3],
    ],
  },
  {
    // Issue 0102, p. 39. The hybrid built in the field (a Wolverine and a Rifleman): two autocannon and two medium lasers, no jump jets.
    family: "mech", issue: "0102", page: 39, chassis: "Wolfman", model: "WVR/RFL", tons: 55, engine: 275, heatSinks: 11, armorFactor: 112,
    armor: { HD: 5, CT: { front: 19, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: 12, RA: 12, LL: 12, RL: 12 },
    mounts: [["ac-5-is", "RA"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "CT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"]],
    slips: [
      "The sheet prints an armor factor of 112 (7 tons); its locations add to 110. The rules do not say which points are the slip, so it is undetermined and the print is kept.",
      "The sheet prints 55 tons, but its own figures add to 54: its parts come to a ton less than the tonnage it prints. The Fourth, Third and Rules of Warfare books and the Manual and Compendium bar only a total over the tonnage, so no rule is broken there; the 1998 and Revised books bar a total under it too, and the unit is flagged under them. The ton is not printed anywhere, so no figure is invented to fill it.",
    ],
  },
  {
    // Issue 0201, p. 43. Two LRM 10 racks with a ton of rounds each side, a medium laser in each arm, four jump jets (two a side).
    family: "mech", issue: "0201", page: 43, chassis: "Gladiator", model: "GLD-3R", tons: 55, engine: 275, heatSinks: 12, armorFactor: 160,
    armor: { HD: 9, CT: { front: 25, rear: 6 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 15, RA: 15, LL: 15, RL: 15 },
    mounts: [
      ["lrm-10-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "RT"], ["ammo-lrm-10-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
      ["jump-jet-is", "RT", 2], ["jump-jet-is", "LT", 2],
    ],
    slips: [
      "The sheet prints each side torso as 24 front and 6 rear, 30 points over 13 structure boxes; the limit of twice the structure, in the books that apply it, is 26. The armor factor of 160 adds up with them and the rules do not say which points are the slip, so it is undetermined and the print is kept (a book whose limit it breaks flags it).",
    ],
  },
  {
    // Issue 0202, p. 43. The Steiner variant of the Banshee: an AC/10 and its rounds in the left torso, a PPC in the right torso and left arm, an SRM 6 with
    // its rounds in the right torso, two medium lasers in the right arm and two facing the rear from the centre torso, a small laser in the head and one in
    // the right torso.
    family: "mech", issue: "0202", page: 43, chassis: "Banshee-S", model: "BNC-3S", tons: 95, engine: 285, heatSinks: 22, armorFactor: 240,
    armor: { HD: 9, CT: { front: 40, rear: 17 }, LT: { front: 30, rear: 10 }, RT: { front: 30, rear: 10 }, LA: 21, RA: 21, LL: 26, RL: 26 },
    mounts: [
      ["ac-10-is", "LT"], ["ammo-ac-10-is", "LT"], ["ppc-is", "RT"], ["ppc-is", "LA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["medium-laser-is", "RA", 2],
      ["medium-laser-is", "CT", 2, true], ["small-laser-is", "HD"], ["small-laser-is", "RT"],
    ],
  },
  {
    // Issue 0202, p. 45. The Charger refitted by a battalion in the field: four large lasers (arms and side torsos) and a medium laser in the head.
    family: "mech", issue: "0202", page: 45, chassis: "Challenger", model: "CGR-SB", tons: 80, engine: 240, heatSinks: 28, armorFactor: 248,
    armor: { HD: 9, CT: { front: 40, rear: 10 }, LT: { front: 24, rear: 10 }, RT: { front: 24, rear: 10 }, LA: 26, RA: 26, LL: 34, RL: 34 },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["large-laser-is", "RT"], ["large-laser-is", "LT"], ["medium-laser-is", "HD"]],
    slips: ["The sheet prints an armor factor of 248 (15.5 tons); its locations add to 247. The rules do not say which point is the slip, so it is undetermined and the print is kept."],
  },
  {
    // Issue 0203, p. 41. Two PPCs, an SRM 6 and its rounds and an LRM 5 with a ton of rounds on each side torso, four jump jets in the legs (two to a leg).
    family: "mech", issue: "0203", page: 41, chassis: "Battleax", model: "BTX-7K", tons: 70, engine: 280, heatSinks: 15, armorFactor: 128,
    armor: { HD: 9, CT: { front: 20, rear: 7 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: 14, RA: 14, LL: 16, RL: 16 },
    mounts: [
      ["ppc-is", "RA"], ["ppc-is", "LA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["lrm-5-is", "RT"], ["lrm-5-is", "LT"], ["ammo-lrm-5-is", "RT"],
      ["ammo-lrm-5-is", "LT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    slips: [
      "The sheet prints an armor factor of 128 (8 tons), which with its other parts makes the 70 tons it prints; its locations add to 144, which is 9 tons. The rules do not say which locations are the slip, so it is undetermined and the print is kept: the record carries the 144 points and weighs a ton over its tonnage, which the weight check reports.",
    ],
  },
  {
    // Issue 0204, p. 33. A large laser in the right arm and four medium lasers (one a side torso, two in the centre torso, one of them facing the rear).
    family: "mech", issue: "0204", page: 33, chassis: "Wolfhound", model: "WLF-1", tons: 35, engine: 210, heatSinks: 10, armorFactor: 120,
    armor: { HD: 9, CT: { front: 16, rear: 6 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "CT"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"]],
    slips: ["The sheet prints an armor factor of 120 (7.5 tons); its locations add to 119, which the same 7.5 tons hold. The rules do not say which point is the slip, so it is undetermined and the print is kept."],
  },
  {
    // Issue 0102, p. 37. The tracked assault tank: two AC/20 with two bins of ten rounds, an SRM 4 with its rounds and a flamer in the turret (the sheet says every
    // weapon but the three lasers fires all round), a medium laser and two small lasers in the front.
    family: "vehicle", issue: "0102", page: 37, chassis: "Devastator", model: "DVE-5B Mk III", tons: 80, motive: "tracked", cruise: 3, engine: "standard", turret: true,
    armor: { f: 40, l: 30, r: 30, b: 20, t: 40 }, armorTons: 10, heatSinks: 10,
    mounts: [
      ["ac-20-is", "t"], ["ac-20-is", "t"], ["ammo-ac-20-is", "body", 2], ["ammo-ac-20-is", "body", 2], ["srm-4-is", "t"], ["ammo-srm-4-is", "body", 1], ["flamer-is", "t"],
      ["medium-laser-is", "f"], ["small-laser-is", "f"], ["small-laser-is", "f"],
    ],
    slips: [
      corrected("the sheet prints an engine of 17 tons; the 240 engine the rules give (3 MP x 80 tons) weighs 11.5 tons, shielded one and a half times and taken up to the half ton, 17.5, which the record carries"),
      corrected("the sheet prints a turret of 3 tons; a tenth of the 31 tons of weapons it holds (both AC/20, the SRM 4 and the flamer: the sheet says every weapon but the three lasers fires all round), up to the half ton, is 3.5, which the record carries"),
      "The sheet's parts add to 80 tons with its own engine and turret; with the rules' weights for them the record weighs 81, and the weight check reports a ton over. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the ton.",
    ],
  },
  {
    // Issue 0202, p. 49. The scout hover tank and armored carrier: two AC/2 and two medium lasers in the turret, ninety rounds, and three tons of cargo space.
    family: "vehicle", issue: "0202", page: 49, chassis: "Whirlwind", model: "", tons: 45, motive: "hover", cruise: 8, engine: "standard", turret: true,
    armor: { f: 22, l: 20, r: 20, b: 20, t: 22 }, armorTons: 6.5, heatSinks: 10,
    mounts: [["ac-2-is", "t"], ["ac-2-is", "t"], ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["ammo-ac-2-is", "body", 2], ["cargo-standard-is", "body", 3]],
    slips: [
      "The stat block prints 45 tons and the scenario text of the same issue calls the vehicle 40-ton. The stat block's own engine (rating 125 at 8 MP) needs the suspension factor of the 41 to 50 ton band (8 x 45 - 235 = 125; at 40 tons it would be 145), so the 45 tons stand and the scenario's 40 is the slip.",
      corrected("the sheet prints an engine of 6.0 tons; a hover vehicle's engine weighs at least a fifth of its tonnage, 9 tons (every book that builds vehicles prints this minimum: CityTech p. 31, the Manual p. 80, the Compendium p. 124, the Rules of Warfare p. 108, the Master Rules p. 118, the Revised Master Rules p. 127, TechManual p. 101), which the record carries"),
      corrected("the sheet prints control systems of 2.25 tons and a turret of 1.4; the rules take each up to the half ton, 2.5 and 1.5, which the record carries"),
      "The sheet's parts add to 44.15 of its 45 tons (with the three tons of cargo space its note allots), not to 45; with the rules' weights the record weighs 47.5, and the weight check reports 2.5 tons over. The rules do not say which part is the slip, so it is undetermined.",
    ],
  },
  {
    // Issue 0202, p. 49. The general-purpose heavy hover tank: a large laser and an SRM 4 in the front, a ton of rounds, a medium laser facing the rear. No turret.
    family: "vehicle", issue: "0202", page: 49, chassis: "Harrier", model: "", tons: 50, motive: "hover", cruise: 10, engine: "standard", turret: false,
    armor: { f: 30, l: 20, r: 20, b: 18 }, armorTons: 5.5, heatSinks: 12,
    mounts: [["large-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], ["medium-laser-is", "b"]],
    slips: [
      corrected("the sheet prints the SRM 4 ammunition as 15 rounds in a ton; an SRM 4 carries 25 rounds a ton (15 is the SRM 6 count), so the ton the sheet weighs holds 25"),
    ],
  },
  {
    // Issue 0203, p. 43. The tracked tank destroyer: an internal combustion engine and one AC/20 in the front with a ton of rounds. No turret.
    family: "vehicle", issue: "0203", page: 43, chassis: "Predator", model: "", tons: 45, motive: "tracked", cruise: 5, engine: "ice", turret: false,
    armor: { f: 30, l: 6, r: 6, b: 6 }, armorTons: 3, heatSinks: 0,
    mounts: [["ac-20-is", "f"], ["ammo-ac-20-is", "f", 1]],
    slips: [
      corrected("the sheet prints an engine rating of 240; the rules give 225 (5 MP x 45 tons, a tracked vehicle having no suspension factor), which its engine name (IC-225b) and its 20-ton weight agree with"),
      corrected("the sheet prints control systems of 2.25 tons; the rules take them up to the half ton, 2.5, which makes the parts add up to the 45 tons (the print adds to 44.75)"),
    ],
  },
  {
    // Issue 0204, p. 35. The self-propelled artillery piece: the Sniper in the front with ten rounds and the gunnery and targeting equipment the sheet weighs at a ton and a half.
    family: "vehicle", issue: "0204", page: 35, chassis: "Sniper (SP)", model: "", tons: 50, motive: "tracked", cruise: 4, engine: "ice", turret: false,
    armor: { f: 12, l: 12, r: 12, b: 12 }, armorTons: 3, heatSinks: 0,
    mounts: [["sniper-artillery-is", "f"], ["ammo-sniper-artillery-is", "body", 1], ["gunnery-targeting-equipment-is", "body"]],
  },
  {
    // Issue 0204, p. 35. The Sniper's ammunition carrier: an SRM 6 turret with a ton of rounds, ten tons of cargo bay, loading equipment and a passenger compartment.
    family: "vehicle", issue: "0204", page: 35, chassis: "Ammo Carrier (Sniper)", model: "", tons: 50, motive: "tracked", cruise: 4, engine: "ice", turret: true,
    armor: { f: 30, l: 25, r: 25, b: 20, t: 28 }, armorTons: 8, heatSinks: 0,
    mounts: [["srm-6-is", "t"], ["ammo-srm-6-is", "t", 1], ["cargo-standard-is", "body", 10], ["loading-equipment-is", "body"], ["passenger-compartment-is", "body"]],
    slips: [
      corrected("the sheet prints a turret of 0.4 tons; a tenth of the 3 tons of SRM 6 it holds, up to the half ton, is 0.5, which makes the parts add up to the 50 tons (the print adds to 49.9)"),
    ],
  },
  {
    // Issue 0204, p. 37. The hydrofoil: a large laser and an SRM 6 in the turret, a ton of rounds and a ton and a half of communications gear.
    family: "vehicle", issue: "0204", page: 37, chassis: "Viking", model: "", tons: 50, motive: "hydrofoil", cruise: 10, engine: "standard", turret: true,
    armor: { f: 30, l: 20, r: 20, b: 20, t: 38 }, armorTons: 8, heatSinks: 10,
    mounts: [["large-laser-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 1], ["communications-equipment-is", "body", 1.5]],
    slips: [
      corrected("the sheet prints lift equipment of 2.6 tons; the rules give a tenth of the tonnage, 5.0, which the record carries"),
      corrected("the sheet prints a turret of 0.9 tons; a tenth of the 8 tons it holds, up to the half ton, is 1.0, which with the lift equipment makes the parts add up to the 50 tons (the print adds to 47.5)"),
    ],
  },
  // ---- Issues 07 to 11 ----------------------------------------------------------------------------------------------------------------------------------------------------
  {
    // Issue 07, p. 55. Two AC/10 and an LRM 10 (rounds a ton a bin), a medium laser in the head and each arm. The sheet prints no jump jets (the text speaks of one prototype with a set).
    family: "mech", issue: "07", page: 55, chassis: "Alliance", model: "ALI-1A", tons: 100, engine: 300, heatSinks: 22, armorFactor: 320,
    armor: { HD: 9, CT: { front: 49, rear: 12 }, LT: { front: 30, rear: 12 }, RT: { front: 30, rear: 12 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["ac-10-is", "RT"], ["ac-10-is", "LT"], ["ammo-ac-10-is", "RT"], ["ammo-ac-10-is", "LT"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "LT"],
      ["medium-laser-is", "HD"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
    ],
    slips: [
      "The sheet prints an armor factor of 320 (20 tons); its locations add to 304, which is 19 tons. The rules do not say which locations are the slip, so it is undetermined and the print is kept: the record carries the 304 points.",
      corrected("the sheet weighs its 22 heat sinks at 10 tons, as if the engine held twelve of them free; a 300 engine gives ten free sinks, so the other twelve weigh 12 tons, which the record carries"),
      "With the rules' heat sink weight and the 304 armor points the parts come to a ton over the 100 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the ton.",
      "The sheet's third ammunition row prints a stray 2 beside its location (the left torso). It is read as one ton of LRM 10 rounds, the only reading that leaves the parts within a ton of the 100 tons.",
    ],
  },
  {
    // Issue 07, p. 56. The Phoenix Hawk's lighter cousin: a PPC and a medium laser in the right arm, a medium laser in the left, a modular missile pack in the right torso, jump jets (one centre, two a side).
    family: "mech", issue: "07", page: 56, chassis: "Screaming Hawk", model: "SCR-1A", tons: 55, engine: 275, heatSinks: 14, armorFactor: 160,
    armor: { HD: 9, CT: { front: 30, rear: 5 }, LT: { front: 20, rear: 4 }, RT: { front: 20, rear: 4 }, LA: 16, RA: 16, LL: 18, RL: 18 },
    mounts: [
      ["ppc-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "LT"], ["jump-jet-is", "CT"], ["jump-jet-is", "LT", 2], ["jump-jet-is", "RT", 2],
    ],
    slips: [
      "The sheet prints the right torso pack as an LRM 5 rack or an SRM 4 pack, one module that takes either, with a single bin of 12 rounds or 25. The record carries the LRM 5 rack, the one the sheet names first; the SRM 4 pack is the same design with the other module, not a second one.",
      corrected("the sheet prints the missile ammunition as half a ton in one slot (12 rounds of LRM 5, or 25 of SRM 4); missiles are carried by the whole ton (a half-ton bin is the machine gun's alone), so the record carries one ton, 24 rounds of LRM 5"),
      "With that ton the parts come to half a ton over the 55 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the half ton.",
    ],
  },
  {
    // Issue 07, p. 51. The Vega scenario's handout for the Dragon's experimental variant: a record-sheet block with no structure, no slots and no weights.
    family: "mech", issue: "07", page: 51, chassis: "Grand Dragon", model: "", tons: 60, engine: 300, heatSinks: 12, armorFactor: 160,
    armor: { HD: 9, CT: { front: 27, rear: 12 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: 14, RA: 14, LL: 18, RL: 18 },
    mounts: [["lrm-10-is", "CT"], ["ppc-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "LT", 1, true], ["medium-laser-is", "RT"]],
    unplaced: [["ammo-lrm-10-is", null, 2]],
    slips: [
      "The handout is a scenario sheet, not a stat block: it prints no engine, no structure, no critical slots and no weights. The engine is the rating the printed walking speed gives at 60 tons (5 x 60 = 300), which with the sheet's 12 heat sinks, its armor (160 points, 10 tons) and its weapons makes exactly the 60 tons it prints.",
      "The handout gives the ammunition only as 24 rounds of LRM 10 and no location, so the record carries two tons (12 rounds a ton) as unplaced mounts; no bin is placed where the sheet does not.",
    ],
  },
  {
    // Issue 08, p. 28. The light scout: a medium laser in the right torso and eight jump jets (the sheet's two rows of two slots and two tons).
    family: "mech", issue: "08", page: 28, chassis: "Flea", model: "FLE-14", tons: 15, engine: 135, heatSinks: 10, armorFactor: 16,
    armor: { HD: 2, CT: { front: 3, rear: 1 }, LT: { front: 2, rear: 1 }, RT: { front: 2, rear: 1 }, LA: 1, RA: 1, LL: 3, RL: 3 },
    mounts: [["medium-laser-is", "RT"], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LT", 4]],
    slips: [
      "The sheet prints an armor factor of 16 (1 ton); its locations add to 20. The rules do not say which points are the slip, so it is undetermined and the print is kept.",
      "The sheet prints eight jumping MP and two tons of jump jets for each leg, but two slots a leg, room for two jets of half a ton. Eight jets of half a ton are the four tons it prints, so the record carries eight; the two slots a leg hold four, and the other four sit in the left torso, a place the sheet does not print.",
      corrected("the sheet prints a gyro of 0.2 tons; the rules give a 135 engine a gyro of 2 tons (a hundredth of its rating, rounded up)"),
      "The sheet's parts add to 15.2 tons with its own gyro; with the rules' gyro the record weighs well over 15 tons, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the difference.",
    ],
  },
  {
    // Issue 08, p. 57. The Rifleman Team Banzai fielded with experimental heat sinks: two large lasers, two PPCs, three medium lasers (one facing the rear).
    family: "mech", issue: "08", page: 57, chassis: "Modified Rifleman", model: "", tons: 60, engine: 240, heatSinks: 10, armorFactor: 120,
    armor: { HD: 6, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: 15, RA: 15, LL: 12, RL: 12 },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "LT"], ["medium-laser-is", "RT"]],
    unplaced: [["experimental-double-heat-sink-is", null, 2]],
    slips: [
      "The sheet prints no engine rating, only 11.5 tons and 4 walking MP; at 60 tons that is the 240 engine (4 x 60), which weighs 11.5.",
      "The sheet counts twelve heat sinks, two of them double, and weighs them at 2 tons: the engine's ten are free, so the two doubles are a ton each. The magazine prints no slot count and no heat figure for the experimental double heat sink, so the record carries ten single sinks that dissipate and the two doubles as unplaced items with no heat figure of the app's; its heat reads ten sinks' worth, not twelve, until a book prints the double's figure.",
    ],
  },
  {
    // Issue 09, p. 38. The hypothetical 2867 guard 'Mech of the Steiner Archon's essay: a large laser and a medium laser in the right arm, a medium laser in each of the right and centre torsos, a small laser and a machine gun with a half ton of rounds in each side torso.
    family: "mech", issue: "09", page: 38, chassis: "Modified Griffin", model: "GFN-1 RG", tons: 55, engine: 275, heatSinks: 17, armorFactor: 160,
    armor: { HD: 9, CT: { front: 20, rear: 9 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 15, RA: 15, LL: 18, RL: 18 },
    mounts: [
      ["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "RT"], ["medium-laser-is", "CT"], ["small-laser-is", "RT"], ["small-laser-is", "LT"],
      ["machine-gun-is", "RT"], ["ammo-machine-gun-half-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-half-is", "LT"],
    ],
    slips: [
      "The model prints as GFN followed by a glyph that reads as a 1 or a capital I, then RG; the 1 is taken. The sheet is the Archon's guard 'Mech of an essay on the 2867 attempt on her life, not a design of the magazine's own day.",
      "The sheet prints each side torso as 20 front and 8 rear, 28 points over 13 structure boxes; the limit of twice the structure, in the books that apply it, is 26. The armor factor of 160 adds up with them and the rules do not say which points are the slip, so it is undetermined and the print is kept (a book whose limit it breaks flags it).",
    ],
  },
  {
    // Issue 09, p. 51. The medium 'Mech that thinks it is a heavy: a PPC in the right arm, an LRM 5 and its rounds, an SRM 4 and its rounds, three medium lasers (two in the left arm).
    family: "mech", issue: "09", page: 51, chassis: "Lynx", model: "LYN-5X", tons: 55, engine: 220, heatSinks: 17, armorFactor: 168,
    armor: { HD: 9, CT: { front: 25, rear: 10 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 16, RA: 16, LL: 20, RL: 20 },
    mounts: [
      ["ppc-is", "RA"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "CT"], ["ammo-lrm-5-is", "CT"], ["lrm-5-is", "RT"], ["medium-laser-is", "LA", 2], ["medium-laser-is", "LT"],
    ],
    slips: [
      corrected("the sheet prints the LRM 5 rack at 1 ton; it weighs 2 tons, which the record carries and which makes the parts add up to the 55 tons (the print adds to 54)"),
    ],
  },
  {
    // Issue 09, p. 58. The scout of the Tooth and Claw scenario, no model code printed: an LRM 5 with its rounds, a medium and a small laser, five jump jets.
    family: "mech", issue: "09", page: 58, chassis: "Hornet", model: "", tons: 20, engine: 100, heatSinks: 10, armorFactor: 64,
    armor: { HD: 8, CT: { front: 8, rear: 4 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: 6, RA: 6, LL: 6, RL: 6 },
    mounts: [["lrm-5-is", "RT"], ["ammo-lrm-5-is", "LT"], ["medium-laser-is", "RA"], ["small-laser-is", "LA"], ["medium-laser-is", "LT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "CT"]],
    slips: [
      corrected("the sheet prints the small laser at 1 ton and the medium laser in the left torso at half a ton; the weights are the other way about, half a ton for the small laser and one for the medium, which the record carries"),
      "With those weights the parts come to a ton over the 20 tons the sheet prints (its other figures add to the 20 only as the print has them), and the weight check reports it. The rules do not say which part is the slip, so it is undetermined and no figure is invented to make up the ton.",
    ],
  },
  {
    // Issue 11, p. 28. The Star League mid-weight: an LRM 10 and its rounds, an LRM 5 in each arm, a ton of LRM 5 rounds, a medium laser in the head and two in the left torso, five jump jets.
    family: "mech", issue: "11", page: 28, chassis: "Malleus", model: "MLS-1A", tons: 50, engine: 250, heatSinks: 12, armorFactor: 128,
    armor: { HD: 9, CT: { front: 27, rear: 4 }, LT: { front: 22, rear: 2 }, RT: { front: 22, rear: 2 }, LA: 8, RA: 8, LL: 12, RL: 12 },
    mounts: [
      ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT"], ["lrm-5-is", "LA"], ["lrm-5-is", "RA"], ["ammo-lrm-5-is", "CT"], ["medium-laser-is", "HD"], ["medium-laser-is", "LT", 2],
      ["jump-jet-is", "CT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
  },
  {
    // Issue 11, p. 58 (the stat block; the record sheet is the page before it). Two PPCs, six medium lasers (three to an arm), four SRM 4 and an SRM 6, 22 heat sinks. The model prints
    // four ways (TI-1A in the heading and the text's first line, TIT-1A over the stat block, TIA-1B in the text, TIA-Titan on the sheets); the heading's is taken.
    family: "mech", issue: "11", page: 58, chassis: "Titan", model: "TI-1A", tons: 100, engine: 300, heatSinks: 22, armorFactor: 304,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 35, rear: 7 }, RT: { front: 35, rear: 7 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["ppc-is", "RT"], ["ppc-is", "LT"], ["medium-laser-is", "RA", 3], ["medium-laser-is", "LA", 3], ["srm-4-is", "RT", 2], ["ammo-srm-4-is", "RT"], ["srm-4-is", "LT", 2], ["ammo-srm-4-is", "LT"],
      ["srm-6-is", "CT"], ["ammo-srm-6-is", "LT"],
    ],
    slips: [
      "The model prints four ways: TI-1A in the heading, TIT-1A over the stat block, TIA-1B in the text and TIA-Titan on the sheets. The heading's is taken.",
      corrected("the stat block's last ammunition row reads SRM-4s, 15 rounds, in the left torso; fifteen rounds a ton is the SRM 6's count, and the record sheet of the same issue names it SRM 6 ammunition, which the record carries"),
    ],
  },
  {
    // Issue 11, p. 53. The Defiance variant of the Dervish: an LRM 10 and its rounds in each side torso, an SRM 2 with its rounds in the right arm, an SRM 2 and a medium laser facing the rear
    // from the centre torso with the SRM's rounds, a small laser in each arm, five jump jets.
    family: "mech", issue: "11", page: 53, chassis: "Dervish", model: "DV-7S", tons: 55, engine: 275, heatSinks: 10, armorFactor: 120,
    armor: { HD: 8, CT: { front: 20, rear: 4 }, LT: { front: 15, rear: 4 }, RT: { front: 15, rear: 4 }, LA: 10, RA: 10, LL: 15, RL: 15 },
    mounts: [
      ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "LT"], ["srm-2-is", "RA"], ["ammo-srm-2-is", "RA"], ["srm-2-is", "CT", 1, true],
      ["ammo-srm-2-is", "CT"], ["small-laser-is", "LA"], ["small-laser-is", "RA"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    unplaced: [["medium-laser-is", "CT", 1, true], ["jump-jet-is", "CT"]],
    slips: [
      "The sheet puts four items in the centre torso (the rear SRM 2 and its rounds, the rear medium laser and a jump jet), which has only two free slots beside its engine and gyro. The first two take the slots and the medium laser and the jump jet stay unplaced in that location: the rules do not say which of the four does not belong, so none is moved.",
    ],
  },
  {
    // Issue 10, p. 54-55 (the stat block is on p. 55). The Phoenix Hawk LAM's predecessor: a large laser and a medium laser in the right arm, a medium and a small laser in the left; the conversion
    // equipment (2.5 tons in the centre torso and a ton in each side torso, 4.5 in all, a tenth of the 45 tons) is the rules' own.
    family: "mech", issue: "10", page: 55, chassis: "Munin", model: "MN-1B", configuration: "lam", tons: 45, engine: 225, heatSinks: 15, armorFactor: 120,
    armor: { HD: 9, CT: { front: 20, rear: 5 }, LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, LA: 10, RA: 10, LL: 15, RL: 15 },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["small-laser-is", "LA"]],
  },
  // ---- Issue 08 to 11 vehicles ------------------------------------------------------------------------------------------------------------------------------------------
  {
    // Issue 08, p. 51. The fire direction carrier: two machine guns and 200 rounds in the turret, three tons of communications and fire direction gear, a passenger compartment.
    family: "vehicle", issue: "08", page: 51, chassis: "Athena FDC Carrier", model: "", tons: 20, motive: "tracked", cruise: 5, engine: "ice", turret: true,
    armor: { f: 18, l: 12, r: 12, b: 10, t: 20 }, armorTons: 4.5, heatSinks: 0,
    mounts: [
      ["machine-gun-is", "t"], ["machine-gun-is", "t"], ["ammo-machine-gun-is", "t", 1], ["communications-fire-direction-equipment-is", "body"], ["passenger-compartment-is", "body"],
    ],
    slips: [
      corrected("the sheet prints a turret of 0.2 tons; a tenth of the 2 tons it holds is 0.2, which the rules take up to the half ton, 0.5, which makes the parts add up to the 20 tons (the print adds to 19.7)"),
    ],
  },
  {
    // Issue 09, p. 29. The Davion hover tank: a medium laser and two SRM 6 in the turret, two tons of rounds (15 a ton) in the body.
    family: "vehicle", issue: "09", page: 29, chassis: "Beatie", model: "BTE-3B", tons: 50, motive: "hover", cruise: 10, engine: "standard", turret: true,
    armor: { f: 30, l: 19, r: 19, b: 12, t: 24 }, armorTons: 6.5, heatSinks: 10,
    mounts: [["medium-laser-is", "t"], ["srm-6-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 2]],
    slips: [
      corrected("the sheet prints an armor of 72 points (4.5 tons); its five locations add to 104 points, 6.5 tons, which with every other part makes the 50 tons it prints (the print adds to 48), and which the record carries"),
    ],
  },
  {
    // Issue 09, p. 43. The heavy VTOL: a PPC, two medium lasers and an SRM 2 with fifty rounds in the front, a medium laser facing the rear.
    family: "vehicle", issue: "09", page: 43, chassis: "Ki-Rin VTOL Gunship", model: "", tons: 30, motive: "vtol", cruise: 6, engine: "standard", turret: false,
    armor: { f: 27, l: 25, r: 25, b: 23, rot: 2 }, armorTons: 6.5, heatSinks: 12,
    mounts: [["ppc-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "b"], ["srm-2-is", "f"], ["ammo-srm-2-is", "body", 1]],
    slips: [
      corrected("the sheet prints control systems of 5 tons; the rules give a twentieth of the tonnage, 1.5, which the record carries"),
      "The sheet prints an armor of 104 points (6.5 tons); its locations add to 102. The rules do not say which points are the slip, so it is undetermined and the print is kept: the record carries the 102 points and the 6.5 tons.",
      "The sheet counts 12 heat sinks and weapons that make 19 points of heat; the heat check reports it. The rules do not say which figure is the slip, so it is undetermined and the print is kept.",
      "With the rules' weights the record weighs half a ton under its 30 tons, which the 1998 and Revised books, that bar a total under the tonnage, report. The rules do not say which part is the slip, so it is undetermined and no figure is invented to fill the half ton.",
    ],
  },
  {
    // Issue 09, p. 44. The first VTOL gunship: two medium lasers and an SRM 2 with fifty rounds in the front, a small laser facing the rear.
    family: "vehicle", issue: "09", page: 44, chassis: "Goshawk VTOL Gunship", model: "", tons: 25, motive: "vtol", cruise: 10, engine: "standard", turret: false,
    armor: { f: 25, l: 23, r: 23, b: 23, rot: 2 }, armorTons: 6, heatSinks: 11,
    mounts: [["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-2-is", "f"], ["ammo-srm-2-is", "body", 1], ["small-laser-is", "b"]],
    slips: [
      "The parts as printed come to a ton and a half under the 25 tons. The 1998 and Revised books ask every ton to be used, so their weight check reports it; the Compendium does not. The rules do not say which part is the slip, so it is undetermined and the print stands.",
    ],
  },
  {
    // Issue 09, p. 45. The transport: a passenger bay of seven tons, a machine gun with a half ton of rounds, an internal combustion engine.
    family: "vehicle", issue: "09", page: 45, chassis: "Iroquois Transport VTOL", model: "", tons: 15, motive: "vtol", cruise: 9, engine: "ice", turret: false,
    armor: { f: 8, l: 7, r: 7, b: 4, rot: 2 }, armorTons: 2, heatSinks: 0,
    mounts: [["passenger-bay-is", "body", 7], ["machine-gun-is", "f"], ["ammo-machine-gun-is", "body", 0.5]],
    slips: [
      corrected("the sheet prints an armor of 100 points (6.25 tons), which is no lot (armor comes by the half ton) and which its five locations, adding to 28 points, do not hold; the record carries the locations' 28 points and the 2 tons they need, taken up to the half ton"),
      "With the locations' armor the parts still come to more than the 15 tons the sheet prints (its other figures add to 15 only with the armor of 100 points), and the weight check reports it. The rules do not say which part is the slip, so it is undetermined and no figure is invented to make up the weight.",
    ],
  },
  {
    // Issue 09, p. 46. The medical evacuation VTOL: a medical bay of three and a half tons, no weapons, an internal combustion engine.
    family: "vehicle", issue: "09", page: 46, chassis: "Lifesaver Medical-Evacuation VTOL", model: "", tons: 10, motive: "vtol", cruise: 10, engine: "ice", turret: false,
    armor: { f: 5, l: 3, r: 3, b: 3, rot: 2 }, armorTons: 1, heatSinks: 0,
    mounts: [["medical-bay-is", "body", 3.5]],
  },
  {
    // Issue 09, p. 49. The Davion gunship: a large laser, a medium laser and an SRM 4 with its rounds in the front, a small laser facing the rear.
    family: "vehicle", issue: "09", page: 49, chassis: "Wyvern VTOL Gunship", model: "", tons: 30, motive: "vtol", cruise: 9, engine: "standard", turret: false,
    armor: { f: 28, l: 24, r: 24, b: 22, rot: 2 }, armorTons: 6.5, heatSinks: 10,
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], ["small-laser-is", "b"]],
    slips: [
      corrected("the sheet prints an armor of 6.25 tons for its 100 points, which is no lot (armor comes by the half ton); the record carries the 6.5 tons the 100 points need, taken up to the half ton"),
      "With the armor at 6.5 tons the parts come to half a ton over the 30 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the half ton.",
      "The sheet counts 10 heat sinks and weapons that make 12 points of heat; the heat check reports it. The rules do not say which figure is the slip, so it is undetermined and the print is kept.",
    ],
  },
  {
    // Issue 11, p. 43. The wheeled anti-aircraft tank: two AC/20 in the turret, an SRM 6 and its rounds in the front, machine guns to the front and each side, two small lasers facing the rear.
    family: "vehicle", issue: "11", page: 43, chassis: "Leviathan Belfry", model: "LVN-1X", tons: 80, motive: "wheeled", cruise: 1, engine: "standard", turret: true,
    armor: { f: 80, l: 60, r: 60, b: 44, t: 60 }, armorTons: 19, heatSinks: 12,
    mounts: [
      ["ac-20-is", "t"], ["ac-20-is", "t"], ["ammo-ac-20-is", "body", 4], ["srm-6-is", "f"], ["ammo-srm-6-is", "f", 3], ["machine-gun-is", "f"], ["machine-gun-is", "l"], ["machine-gun-is", "r"],
      ["ammo-machine-gun-is", "body", 1], ["small-laser-is", "b"], ["small-laser-is", "b"],
    ],
    slips: [
      "The armament line lists four machine guns; the sheet has three rows (front, left, right) and no facing for a fourth, so none is invented. With the rules' weights the three rows already make the 80 tons.",
    ],
  },
  {
    // Issue 11, p. 45. The wheeled heavy: an AC/20 and its rounds in the turret, an SRM 6 with its rounds on each side, two machine guns to the front and each side, a small laser on the left and one to the rear, a flamer to the rear.
    family: "vehicle", issue: "11", page: 45, chassis: "Behemoth Belfry", model: "BMH-1T", tons: 80, motive: "wheeled", cruise: 2, engine: "standard", turret: true,
    armor: { f: 80, l: 60, r: 60, b: 40, t: 60 }, armorTons: 19, heatSinks: 13,
    mounts: [
      ["ac-20-is", "t"], ["ammo-ac-20-is", "t", 6], ["srm-6-is", "l"], ["ammo-srm-6-is", "l", 2], ["srm-6-is", "r"], ["ammo-srm-6-is", "r", 2],
      ["machine-gun-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "r"], ["machine-gun-is", "r"], ["machine-gun-is", "l"], ["machine-gun-is", "l"],
      ["ammo-machine-gun-is", "body", 1], ["small-laser-is", "l"], ["small-laser-is", "b"], ["flamer-is", "b"],
    ],
    slips: [
      "The armament line lists three small lasers and thirteen weapon systems; the sheet has two small laser rows (left side and rear). No facing is printed for a third, so none is invented: the record weighs a ton under the 80 tons (a third laser would still leave half a ton), which the 1998 and Revised books, that bar a total under the tonnage, report. The rules do not say which part is the slip, so it is undetermined.",
    ],
  },
];

/** Whether an edition builds combat vehicles of the motive type: its book has vehicle rules and its Vehicle Table names the type (the Second Edition's CityTech has no hydrofoil; the Third and Fourth Edition boxes have no vehicles at all). */
export const buildsMotive = (editionId: string, motive: string): boolean => {
  if (!buildsUnitType(editionId, "vehicle")) return false;
  const motives = rulesetOf(editionId).rules?.vehicle?.motives;
  return motives === undefined || motives.includes(motive);
};

/** The year of an issue's copyright line. */
export const issueYear = (issue: string): number => BATTLETECHNOLOGY_ISSUES.find((one) => one.id === issue)?.year ?? 0;

/** The in-universe year of an issue's masthead, which a design at Licensed non-canon in a dated edition is given (the magazine prints no year of its own for a design). */
export const issueInUniverseYear = (issue: string): number => BATTLETECHNOLOGY_ISSUES.find((one) => one.id === issue)?.inUniverse ?? 3025;

/** The year FASA's licence ended: a book printed after it is not FASA-era (owner ruling 2026-12-11). */
export const FASA_LICENCE_ENDED = 2001;

/** Where a design of the given year is canon (the FASA-era books printed in or after it) and where it is apocryphal (every later book), by edition id. */
export function magazineEditionsOf(year: number): { canon: string[]; apocryphal: string[] } {
  const canon: string[] = [];
  const apocryphal: string[] = [];
  const offered = new Set(offeredEditions().map((edition) => edition.id));
  for (const edition of [...EDITIONS, ...LEGACY_EDITIONS]) {
    const title = edition.books.find((book) => book.role === "play")?.title ?? "";
    const printed = Object.hasOwn(BOOKS, title) ? Number(BOOKS[title]?.printed.slice(0, 4)) : undefined;
    if (printed === undefined || !offered.has(edition.id) || printed < year) continue;
    (printed <= FASA_LICENCE_ENDED ? canon : apocryphal).push(edition.id);
  }
  return { canon, apocryphal };
}

/** The designs a book of the edition offers: each with its issue and page, OFFICIAL where the edition's book is FASA-era and Licensed non-canon where it is not. */
export function magazineListFor(editionId: string): readonly ReadyMadeDesign[] {
  const out: ReadyMadeDesign[] = [];
  for (const spec of MAGAZINE_DESIGNS) {
    const year = issueYear(spec.issue);
    const { canon, apocryphal } = magazineEditionsOf(year);
    const isCanon = canon.includes(editionId);
    if (!isCanon && !apocryphal.includes(editionId)) continue;
    if (spec.family === "vehicle" && !buildsMotive(editionId, spec.motive)) continue;
    // The Land-Air Mech is offered only where its book builds one clean as printed: the Compendium. Revised refuses the body at Licensed non-canon, and the Total Warfare and BCR/TM rules ask a different build (three jump jets, other conversion weights).
    if (spec.family === "mech" && spec.configuration === "lam" && !(isCanon && partOffered("configuration", "lam", editionId, "standard"))) continue;
    out.push({
      id: magazineDesignId(spec),
      name: spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`,
      sheet: spec.page,
      book: battletechnologyBook(spec.issue),
      family: spec.family,
      ...(spec.slips === undefined ? {} : { slips: spec.slips }),
      ...(isCanon ? {} : { official: false, apocryphal: true as const }),
    });
  }
  return out;
}

/** Whether a design id is one of the magazine's. */
export const isMagazineDesign = (designId: string): boolean => MAGAZINE_DESIGNS.some((spec) => magazineDesignId(spec) === designId);
