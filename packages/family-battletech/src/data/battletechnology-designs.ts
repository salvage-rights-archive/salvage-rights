// The unit designs BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed) prints with full stats, issues 0101 to 15 (1987-1991),
// as figures only: nothing of the magazine's text or art is kept. Every figure was read on the page image, against the stat block and weapon table of
// each design. Pages cited are the printed ones.
//
// Owner ruling 2026-12-11: the magazine is canon from the year each issue was published to the end of FASA's licence (2001), so a design is offered,
// as printed, by every FASA-era book printed in or after the issue's year; in the FanPro and Catalyst books (the Master Rules Revised, Total Warfare and
// TechManual, the Core Rulebook and TechManual) it is apocryphal: a Licensed non-canon design of that book. `magazineEditionsOf` works that out from the
// book table, so a new edition needs no line here.
//
// Where the printed figures do not add up, the owner's ruling of 2026-12-10 holds: the figure the rules need is stored and the slip starts "Corrected from
// the original print: " (data/print-correction.ts), or, where the rules cannot say which figure is the slip, the print is kept and the slip says it is
// undetermined. The magazine prints no price and no Battle Value for any of these, and a year of manufacture for one only (the Wolfman, 2986).
export { magazineEditionsOf } from "./magazine-editions";
export type { PrintedEdition } from "./magazine-editions";
import { battletechnologyBook, BATTLETECHNOLOGY_ISSUES } from "./battletechnology-books";
import { BATTLETECHNOLOGY_NEW_DESIGNS, BATTLETECHNOLOGY_NEW_ISSUES } from "./battletechnology-16-21";
import { magazineEditionsOf } from "./magazine-editions";
import { OTHER_MAGAZINE_DESIGNS } from "./other-magazines";
import { OTHER_MAGAZINE_ISSUES, otherMagazineIssue } from "./other-magazines-books";
import { apocryphalIn, buildsUnitType, partOffered, rulesetOf, techBaseOffered } from "./rulesets";
import { corrected, undetermined } from "./print-correction";
import type { ReadyMadeDesign } from "./master-rules";
import type { PlacedItem, PrintedPlate } from "../rules/ready-made-mech";

type Torso = "HD" | "CT" | "LT" | "RT";
/** A biped's eight plates, or a four-legged design's (its front legs where the arms are). */
type Armor = Readonly<Record<Torso | "LA" | "RA" | "LL" | "RL", PrintedPlate>> | Readonly<Record<Torso | "FLL" | "FRL" | "RLL" | "RRL", PrintedPlate>> | Readonly<Record<"HD" | "CT" | "LM" | "RM" | "CM" | "LL" | "RL" | "CL", PrintedPlate>>;

export interface MagazineMechSpec {
  family: "mech";
  /** The issue's id as the magazine numbers it ("0101"). */
  issue: string;
  /** The printed page of the stat block. */
  page: number;
  chassis: string;
  model: string;
  tons: number;
  /** The engine rating the sheet prints (a standard fusion engine unless `engineType` says otherwise). */
  engine: number;
  /** "xl": an extralight fusion engine. Absent: standard. */
  engineType?: "xl" | "xl-clan";
  /** The internal structure the sheet prints (its slots are laid into the free ones, what does not fit staying unplaced). Absent: standard. */
  structure?: "endo-steel" | "endo-steel-clan" | "reinforced";
  /** The armor type the sheet prints. Absent: standard. */
  armorType?: "ferro-fibrous" | "ferro-fibrous-clan";
  /** A Clan design: every item id is the Clan row and the record is Clan tech. Absent: Inner Sphere. */
  clan?: true;
  /** Never OFFICIAL, in any edition: the magazine prints no sheet for the design, the record is built from the base design and what the magazine says of it, and says so in its slips; or the magazine itself is not canon (White Wolf). */
  apocryphal?: true;
  /** "double": every sink the sheet counts is a double heat sink. Absent: single. */
  heatSinkType?: "double" | "double-clan";
  /** "masc": the sheet mounts MASC; "tsm": triple-strength myomer (its six slots are placed as mounts). Absent: standard myomer. */
  myomer?: "masc" | "tsm";
  /** The arm actuators the sheet leaves out, or that its slot counts leave no room for. Absent: both arms whole. */
  arms?: Readonly<Partial<Record<"LA" | "RA", { lowerArm: boolean; hand: boolean }>>>;
  /** Items laid over two locations as the sheet's slot counts ask: [catalog id, location, first slot, second location, its first slot, slots there]. */
  split?: readonly (readonly [id: string, location: string, slot: number, other: string, otherSlot: number, otherSlots: number, spread?: readonly { location: string; slot: number; slots: number }[]])[];
  /** How many of the sheet's heat sinks have no room outside the engine and stay unplaced. */
  sinksUnplaced?: number;
  /** Every heat sink the sheet counts. */
  heatSinks: number;
  /** The year of manufacture the text prints, where it prints one (the Wolfman's 2986). Absent: the record takes the masthead year in a dated book. */
  printedYear?: number;
  /** "lam": a Land-Air 'Mech (the conversion equipment is the rules' own, a tenth of the tonnage), offered only by the editions that print Land-Air 'Mech rules. "quad": four-legged. "armless-tripod": Stardate's Hedgehog (data/hedgehog.ts). Absent: a biped. */
  configuration?: "lam" | "quad" | "armless-tripod";
  /** The armor factor the sheet prints, which its locations sometimes do not add up to. */
  armorFactor: number;
  /** A sheet of 1987-88 whose torsos carry front plus rear armor past twice the structure (the Manual of 1987 sets a most for each face and none on the two together): the record switches the
   * alternative rule "rear torso armor up to the front's maximum" on, which an edition that caps the two together offers at Licensed non-canon. Absent: the edition's own rule. */
  rearArmorOwnMaximum?: true;
  /** Our own line for the record's Overview note (a note on the design, never a print figure). */
  overview?: string;
  armor: Armor;
  /** Placed as the sheet's weapon table lists them, jump jets included (the table gives their location and slots). */
  mounts: readonly PlacedItem[];
  /** Items the sheet lists that have no free slot to sit in, or no place at all: [catalog id, the location the sheet gives (null: none), how many, rear]. They stay on the record as mounts
   * with no slot, and the design's slips say why. */
  unplaced?: readonly (readonly [id: string, location: string | null, count?: number, rear?: true])[];
  slips?: readonly string[];
  /** The name the article heading prints where it differs from the sheet (a heading is text, never a model code): kept as a name variant of the listing so a search finds it. */
  heading?: string;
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
  motive: "tracked" | "wheeled" | "hover" | "hydrofoil" | "vtol" | "submarine";
  /** The cruising MP the sheet prints; the engine rating follows from it. */
  cruise: number;
  /** The engine type the sheet prints: "standard" (fusion) or "ice". */
  engine: "standard" | "ice" | "xl";
  turret: boolean;
  /** The engine weight the sheet prints, kept where the rules' minimum is higher (the Roo Scout): the record carries it and its check reports the minimum. Absent: the rules' weight. */
  engineTons?: number;
  /** The armor points of each location the sheet prints (f, l, r, b, t), and the tons it prints for them. */
  armor: Readonly<Record<string, number>>;
  armorTons: number;
  /** "ferro-fibrous": the sheet names ferro-fibrous armor. Absent: standard. */
  armorType?: "ferro-fibrous";
  /** Every heat sink the sheet counts (a fusion engine gives ten free). */
  heatSinks: number;
  /** Never OFFICIAL, in any edition, as for a 'Mech. */
  apocryphal?: true;
  /** The sheet keeps the fractions of its weights instead of rounding up to the half ton: the record is built with fractional accounting where the edition has it (Maximum Tech p. 57). */
  fractional?: true;
  mounts: readonly VehiclePlaced[];
  slips?: readonly string[];
  /** The name the article heading prints where it differs from the sheet (a heading is text, never a model code): kept as a name variant of the listing so a search finds it. */
  heading?: string;
}

export type MagazineSpec = MagazineMechSpec | MagazineVehicleSpec;

/** A design's record id: the issue and the model (the chassis where the issue gives no model), the same in every edition that offers it (a copy taken into the units gets its own id). */
export const magazineDesignId = (spec: Pick<MagazineSpec, "issue" | "model" | "chassis">): string =>
  `${otherMagazineIssue(spec.issue) === undefined ? `battletechnology-${spec.issue}` : `magazine-${spec.issue.toLowerCase()}`}-${(spec.model === "" ? spec.chassis : spec.model).toLowerCase().replaceAll(/[^a-z0-9/]+/g, "-").replace(/^-|-$/g, "")}`;

/**
 * The line a sheet of 1987-88 carries for torso armor past twice the structure with front and rear counted together. It is no slip: the Manual of 1987 (p. 80), the Second Edition (p. 40) and Battledroids (p. 25) give each
 * face a most of twice the structure and print no limit on the two together; the Compendium of 1990 (p. 113) is the first book to print one, and the Third Edition (p. 43, read on the page image) keeps it. The print stands.
 * "Not a slip" starts the line so the lists give it a line of its own, never "kept as printed".
 */
const torsoUnderManual = (printed: string): string =>
  `Not a slip: the sheet prints ${printed}. It follows the BattleTech Manual of 1987, which gives a torso's front and rear each a most of twice the structure and no limit on the two together; the Compendium of 1990 and every later book cap them together, so those books' armor check reports it, and the design carries the alternative rule "rear torso armor up to the front's maximum", which a book that caps them offers at Licensed non-canon.`;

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
    // Issue 0102, p. 39. The hybrid built in the field (a Wolverine and a Rifleman): two autocannon and two medium lasers, no jump jets. One of the first Frankenmechs (owner, 2026-12-11).
    family: "mech", issue: "0102", page: 39, chassis: "Wolfman", model: "WVR/RFL", tons: 55, engine: 275, heatSinks: 11, printedYear: 2986, armorFactor: 112,
    overview: "One of the first Frankenmechs: a hybrid built in the field from two other designs, a Wolverine and a Rifleman.",
    armor: { HD: 5, CT: { front: 19, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: 12, RA: 12, LL: 12, RL: 12 },
    mounts: [["ac-5-is", "RA"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "CT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"]],
    slips: [
      undetermined("the sheet prints an armor factor of 112 (7 tons); its locations add to 110. The rules do not say which points are the slip, so it is undetermined and the print is kept."),
      "The sheet prints 55 tons, but its own figures add to 54: its parts come to a ton less than the tonnage it prints. The Fourth, Third and Rules of Warfare books and the Manual and Compendium bar only a total over the tonnage, so no rule is broken there; the 1998 and Revised books bar a total under it too, and the unit is flagged under them. The ton is not printed anywhere, so no figure is invented to fill it.",
    ],
  },
  {
    // Issue 0201, p. 43. Two LRM 10 racks with a ton of rounds each side, a medium laser in each arm, four jump jets (two a side).
    // The side torsos of 24 front and 6 rear are no slip (owner, 2026-12-12): a sheet of 1988 follows the Manual of 1987, whose armor rule has no limit on a torso's front and rear together.
    family: "mech", issue: "0201", page: 43, chassis: "Gladiator", model: "GLD-3R", tons: 55, engine: 275, heatSinks: 12, armorFactor: 160, rearArmorOwnMaximum: true,
    armor: { HD: 9, CT: { front: 25, rear: 6 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 15, RA: 15, LL: 15, RL: 15 },
    mounts: [
      ["lrm-10-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "RT"], ["ammo-lrm-10-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
      ["jump-jet-is", "RT", 2], ["jump-jet-is", "LT", 2],
    ],
    slips: [torsoUnderManual("each side torso as 24 front and 6 rear, 30 points over 13 structure boxes, where the later limit is 26")],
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
    slips: [corrected("the sheet prints the AC/10 as 8 critical slots; every book gives it 7 (its 12 tons are right), which the record carries")],
  },
  {
    // Issue 0202, p. 45. The Charger refitted by a battalion in the field: four large lasers (arms and side torsos) and a medium laser in the head.
    family: "mech", issue: "0202", page: 45, chassis: "Challenger", model: "CGR-SB", tons: 80, engine: 240, heatSinks: 28, armorFactor: 248,
    armor: { HD: 9, CT: { front: 40, rear: 10 }, LT: { front: 24, rear: 10 }, RT: { front: 24, rear: 10 }, LA: 26, RA: 26, LL: 34, RL: 34 },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["large-laser-is", "RT"], ["large-laser-is", "LT"], ["medium-laser-is", "HD"]],
    slips: [undetermined("the sheet prints an armor factor of 248 (15.5 tons); its locations add to 247. The rules do not say which point is the slip, so it is undetermined and the print is kept.")],
  },
  {
    // Issue 0203, p. 41. Two PPCs, an SRM 6 and its rounds and an LRM 5 with a ton of rounds on each side torso, four jump jets in the legs (two to a leg).
    family: "mech", issue: "0203", page: 41, chassis: "Battleax", model: "BTX-7K", tons: 70, engine: 280, heatSinks: 15, armorFactor: 128,
    // The armor locations are a reconstruction (owner ruling 2026-12-12: by weight the 128 points are right): the sheet's eight printed locations add to 144, these add to 128 (the slip says where they come from).
    armor: { HD: 9, CT: { front: 19, rear: 6 }, LT: { front: 16, rear: 5 }, RT: { front: 16, rear: 5 }, LA: 12, RA: 12, LL: 14, RL: 14 },
    mounts: [
      ["ppc-is", "RA"], ["ppc-is", "LA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["lrm-5-is", "RT"], ["lrm-5-is", "LT"], ["ammo-lrm-5-is", "RT"],
      ["ammo-lrm-5-is", "LT"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2],
    ],
    slips: [
      "Reconstructed: the armor distribution is not the page's. The sheet prints an armor factor of 128 (8 tons), which with its other parts makes the exact 70 tons it prints, but its eight locations (center torso 20 front and 7 rear, side torsos 18 and 6, arms 14, legs 16) add to 144, which is 9 tons and a ton over. By weight the 128 is right (owner ruling 2026-12-12), so the record carries a distribution that adds to 128, taken from an outside build of the same 'Mech: center torso 19 front and 6 rear, side torsos 16 and 5, arms 12, legs 14, the head kept at its printed 9. The rest of the design is the page's.",
    ],
  },
  {
    // Issue 0204, p. 33. A large laser in the right arm and four medium lasers (one a side torso, two in the centre torso, one of them facing the rear).
    family: "mech", issue: "0204", page: 33, chassis: "Wolfhound", model: "WLF-1", tons: 35, engine: 210, heatSinks: 10, arms: { RA: { lowerArm: true, hand: false } }, armorFactor: 120,
    armor: { HD: 9, CT: { front: 16, rear: 6 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "CT"], ["medium-laser-is", "CT", 1, true], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"]],
    slips: [undetermined("the sheet prints an armor factor of 120 (7.5 tons); its locations add to 119, which the same 7.5 tons hold. The rules do not say which point is the slip, so it is undetermined and the print is kept.")],
  },
  {
    // Issue 0102, p. 37. The tracked assault tank: two AC/20 with two bins of ten rounds, an SRM 4 with its rounds and a flamer in the turret (the sheet says every
    // weapon but the three lasers fires all round), a medium laser in the front and a small laser to port and one to starboard (the text puts them on the forward hull; the sheet has no location column).
    family: "vehicle", issue: "0102", page: 37, chassis: "Devastator", model: "DVE-5B Mk III", tons: 80, motive: "tracked", cruise: 3, engine: "standard", turret: true,
    armor: { f: 40, l: 30, r: 30, b: 20, t: 40 }, armorTons: 10, heatSinks: 10,
    mounts: [
      ["ac-20-is", "t"], ["ac-20-is", "t"], ["ammo-ac-20-is", "body", 2], ["ammo-ac-20-is", "body", 2], ["srm-4-is", "t"], ["ammo-srm-4-is", "body", 1], ["flamer-is", "t"],
      ["medium-laser-is", "f"], ["small-laser-is", "l"], ["small-laser-is", "r"],
    ],
    slips: [
      corrected("the sheet prints an engine of 17 tons; the 240 engine the rules give (3 MP x 80 tons) weighs 11.5 tons, shielded one and a half times and taken up to the half ton, 17.5, which the record carries"),
      corrected("the sheet prints a turret of 3 tons; a tenth of the 31 tons of weapons it holds (both AC/20, the SRM 4 and the flamer: the sheet says every weapon but the three lasers fires all round), up to the half ton, is 3.5, which the record carries"),
      undetermined("the sheet's parts add to 80 tons with its own engine and turret; with the rules' weights for them the record weighs 81, and the weight check reports a ton over. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the ton."),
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
      undetermined("the sheet's parts add to 44.15 of its 45 tons (with the three tons of cargo space its note allots), not to 45; with the rules' weights the record weighs 47.5, and the weight check reports 2.5 tons over. The rules do not say which part is the slip, so it is undetermined."),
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
      undetermined("the sheet prints an armor factor of 320 (20 tons); its locations add to 304, which is 19 tons. The rules do not say which locations are the slip, so it is undetermined and the print is kept: the record carries the 304 points."),
      corrected("the sheet weighs its 22 heat sinks at 10 tons, as if the engine held twelve of them free; a 300 engine gives ten free sinks, so the other twelve weigh 12 tons, which the record carries"),
      undetermined("with the rules' heat sink weight and the 304 armor points the parts come to a ton over the 100 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the ton."),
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
      undetermined("with that ton the parts come to half a ton over the 55 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the half ton."),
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
      undetermined("the sheet prints an armor factor of 16 (1 ton); its locations add to 20. The rules do not say which points are the slip, so it is undetermined and the print is kept."),
      "The sheet prints eight jumping MP and two tons of jump jets for each leg, but two slots a leg, room for two jets of half a ton. Eight jets of half a ton are the four tons it prints, so the record carries eight; the two slots a leg hold four, and the other four sit in the left torso, a place the sheet does not print.",
      corrected("the sheet prints a gyro of 0.2 tons; the rules give a 135 engine a gyro of 2 tons (a hundredth of its rating, rounded up)"),
      undetermined("the sheet's parts add to 15.2 tons with its own gyro; with the rules' gyro the record weighs 17.0 tons, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined and no figure is invented to make up the difference."),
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
    family: "mech", issue: "09", page: 38, chassis: "Modified Griffin", model: "GFN-1 RG", tons: 55, engine: 275, heatSinks: 17, armorFactor: 160, rearArmorOwnMaximum: true,
    armor: { HD: 9, CT: { front: 20, rear: 9 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: 15, RA: 15, LL: 18, RL: 18 },
    mounts: [
      ["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "RT"], ["medium-laser-is", "CT"], ["small-laser-is", "RT"], ["small-laser-is", "LT"],
      ["machine-gun-is", "RT"], ["ammo-machine-gun-half-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-half-is", "LT"],
    ],
    slips: [
      "The model prints as GFN followed by a glyph that reads as a 1 or a capital I, then RG; the 1 is taken. The sheet is the Archon's guard 'Mech of an essay on the 2867 attempt on her life, not a design of the magazine's own day.",
      torsoUnderManual("each side torso as 20 front and 8 rear, 28 points over 13 structure boxes, where the later limit is 26"),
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
      undetermined("the sheet's own figures add to 21 tons, a ton over the 20 it prints, and the swap of the two lasers' weights changes nothing in that total; the weight check reports it. The rules do not say which part is the slip, so it is undetermined and no figure is invented to make up the ton."),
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
      "BattleTechnology issue 17 (p. 48) reprints this design's record sheet, headed TIA-Titan: 100 tons, 3/5/0, two PPCs, six medium lasers, four SRM 4 and an SRM 6, 22 heat sinks and the same critical table. It agrees with this record in every figure, so no second record is made.",
      corrected("the stat block's last ammunition row reads SRM-4s, 15 rounds, in the left torso; fifteen rounds a ton is the SRM 6's count, and the record sheet of the same issue names it SRM 6 ammunition, which the record carries"),
    ],
  },
  {
    // Issue 11, p. 57 (text only, under Variants), as the two after it: the Titan with a medium laser moved from each arm to the side torso beside it.
    family: "mech", issue: "11", page: 57, chassis: "Titan", model: "TI-1B", heading: "Titan II", tons: 100, engine: 300, heatSinks: 22, armorFactor: 304, apocryphal: true,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 35, rear: 7 }, RT: { front: 35, rear: 7 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["ppc-is", "RT"], ["ppc-is", "LT"], ["medium-laser-is", "RA", 2], ["medium-laser-is", "LA", 2], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["srm-4-is", "RT", 2], ["ammo-srm-4-is", "RT"],
      ["srm-4-is", "LT", 2], ["ammo-srm-4-is", "LT"], ["srm-6-is", "CT"], ["ammo-srm-6-is", "LT"],
    ],
    slips: [
      "The article describes this variant, the Titan II, in words, and its sheet is not printed in the magazine: one medium laser of each arm moves to the side torso.",
      "The article prints no sheet and no model code for it: the code and the layout follow jymset's record sheet on The LosTech Cache.",
    ],
  },
  {
    // The jumping variant.
    family: "mech", issue: "11", page: 57, chassis: "Titan", model: "TI-1J", tons: 100, engine: 300, heatSinks: 20, armorFactor: 304, apocryphal: true,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 35, rear: 7 }, RT: { front: 35, rear: 7 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["ppc-is", "RT"], ["ppc-is", "LT"], ["medium-laser-is", "RA", 3], ["medium-laser-is", "LA", 3], ["srm-4-is", "RT"], ["ammo-srm-4-is", "RT"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT"],
      ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"], ["jump-jet-is", "CT"], ["jump-jet-is", "LL"], ["jump-jet-is", "RL"],
    ],
    slips: [
      "The article describes this variant in words, and its sheet is not printed in the magazine: jump jets in place of two SRM 4s and two heat sinks. The six tons that frees are three jets of a 100-ton 'Mech.",
      "The article prints no sheet and no model code for it: the code and the layout follow jymset's record sheet on The LosTech Cache.",
    ],
  },
  {
    // The one its opponents call a suicide special, for the five tons of inferno rounds.
    family: "mech", issue: "11", page: 57, chassis: "Titan", model: "TI-1SS", tons: 100, engine: 300, heatSinks: 22, armorFactor: 304, apocryphal: true,
    armor: { HD: 9, CT: { front: 50, rear: 11 }, LT: { front: 35, rear: 7 }, RT: { front: 35, rear: 7 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [
      ["ppc-is", "RT"], ["ppc-is", "LT"], ["medium-laser-is", "RA", 3], ["medium-laser-is", "LA", 3], ["srm-4-is", "RT"], ["ammo-srm-4-is", "RT"], ["srm-4-is", "LT"], ["ammo-srm-4-is", "LT"],
      ["srm-4-is", "CT"], ["srm-2-is", "CT"], ["ammo-srm-2-is", "RT", 2], ["ammo-srm-2-is", "LT", 3],
    ],
    slips: [
      "The article describes this variant in words, and its sheet is not printed in the magazine: an SRM 4 for the SRM 6, less SRM 4 ammunition, and an SRM 2 with five tons of infernos. Read so it is 4 tons too heavy, so one SRM 4 of each side torso is left out, as jymset's record sheet does.",
      "The five tons of SRM 2 rounds are infernos: choose them as the ammunition.",
      "The article prints no sheet and no model code for it: the code and the layout follow jymset's record sheet on The LosTech Cache.",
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
    slips: ["Not a slip of the sheet: the Compendium of 1990 builds it clean. The Total Warfare and BCR/TM rules weigh the conversion gear differently, give it slots of its own and ask at least three jump jets of a Land-Air 'Mech, so there the checks report half a ton over, two shared slots and no jump jets."],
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
      "The sheet prints no heat sink count for the Beatie; the record carries the ten sinks the fusion engine supplies, which is a store-supplied figure and not a printed one.",
    ],
  },
  {
    // Issue 09, p. 43. The heavy VTOL: a PPC, two medium lasers and an SRM 2 with fifty rounds in the front, a medium laser facing the rear.
    family: "vehicle", issue: "09", page: 43, chassis: "Ki-Rin VTOL Gunship", model: "", tons: 30, motive: "vtol", cruise: 6, engine: "standard", turret: false,
    armor: { f: 27, l: 25, r: 25, b: 23, rot: 2 }, armorTons: 6.5, heatSinks: 12,
    mounts: [["ppc-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "b"], ["srm-2-is", "f"], ["ammo-srm-2-is", "body", 1]],
    slips: [
      corrected("the sheet prints control systems of 5 tons; the rules give a twentieth of the tonnage, 1.5, which the record carries"),
      undetermined("the sheet prints an armor of 104 points (6.5 tons); its locations add to 102. The rules do not say which points are the slip, so it is undetermined and the print is kept: the record carries the 102 points and the 6.5 tons."),
      undetermined("the sheet counts 12 heat sinks and weapons that make 19 points of heat; the heat check reports it. The rules do not say which figure is the slip, so it is undetermined and the print is kept."),
      undetermined("with the rules' weights the record weighs half a ton under its 30 tons, which the 1998 and Revised books, that bar a total under the tonnage, report. The rules do not say which part is the slip, so it is undetermined and no figure is invented to fill the half ton."),
    ],
  },
  {
    // Issue 09, p. 44. The first VTOL gunship: two medium lasers and an SRM 2 with fifty rounds in the front, a small laser facing the rear.
    family: "vehicle", issue: "09", page: 44, chassis: "Goshawk VTOL Gunship", model: "", tons: 25, motive: "vtol", cruise: 10, engine: "standard", turret: false,
    armor: { f: 25, l: 23, r: 23, b: 23, rot: 2 }, armorTons: 6, heatSinks: 11,
    mounts: [["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-2-is", "f"], ["ammo-srm-2-is", "body", 1], ["small-laser-is", "b"]],
    slips: [
      undetermined("the parts as printed add to 23 tons, 2 under the 25 tons the sheet prints (the rules' weights give 23.5, a ton and a half under). The 1998 and Revised books ask every ton to be used, so their weight check reports it; the Compendium does not. The rules do not say which part is the slip, so it is undetermined and the print stands."),
    ],
  },
  {
    // Issue 09, p. 45. The transport: a passenger bay of seven tons, a machine gun with a half ton of rounds, an internal combustion engine.
    family: "vehicle", issue: "09", page: 45, chassis: "Iroquois Transport VTOL", model: "", tons: 15, motive: "vtol", cruise: 9, engine: "ice", turret: false,
    armor: { f: 8, l: 7, r: 7, b: 4, rot: 2 }, armorTons: 2, heatSinks: 0,
    mounts: [["passenger-bay-is", "body", 7], ["machine-gun-is", "f"], ["ammo-machine-gun-is", "body", 0.5]],
    slips: [
      corrected("the sheet prints an armor of 100 points (6.25 tons), which is no lot (armor comes by the half ton) and which its five locations, adding to 28 points, do not hold; the record carries the locations' 28 points and the 2 tons they need, taken up to the half ton"),
      undetermined("the sheet's own figures add to 20 tons (its armor of 100 points weighed at 6.25), not to the 15 it prints; with the locations' armor, taken up to 2 tons, the parts still come to more than 15, and the weight check reports it. The rules do not say which part is the slip, so it is undetermined and no figure is invented to make up the weight."),
      "The sheet counts 10 heat sinks and weighs them at nothing on an internal combustion engine; the record carries none.",
    ],
  },
  {
    // Issue 09, p. 46. The medical evacuation VTOL: a medical bay of three and a half tons, no weapons, an internal combustion engine.
    family: "vehicle", issue: "09", page: 46, chassis: "Lifesaver Medical-Evacuation VTOL", model: "", tons: 10, motive: "vtol", cruise: 10, engine: "ice", turret: false,
    armor: { f: 5, l: 3, r: 3, b: 3, rot: 2 }, armorTons: 1, heatSinks: 0,
    mounts: [["medical-bay-is", "body", 3.5]],
    slips: ["The sheet counts 10 heat sinks and weighs them at nothing on an internal combustion engine; the record carries none."],
  },
  {
    // Issue 09, p. 49. The Davion gunship: a large laser, a medium laser and an SRM 4 with its rounds in the front, a small laser facing the rear.
    family: "vehicle", issue: "09", page: 49, chassis: "Wyvern VTOL Gunship", model: "", tons: 30, motive: "vtol", cruise: 9, engine: "standard", turret: false,
    armor: { f: 28, l: 24, r: 24, b: 22, rot: 2 }, armorTons: 6.5, heatSinks: 10,
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], ["small-laser-is", "b"]],
    slips: [
      corrected("the sheet prints an armor of 6.25 tons for its 100 points, which is no lot (armor comes by the half ton); the record carries the 6.5 tons the 100 points need, taken up to the half ton"),
      "The sheet's own figures add to exactly 30 tons with its armor of 6.25; the half ton over in the record comes from the armor lot (6.5) and the rules' rounding of the engine, not from a slip of the sheet, and the weight check reports it. No figure is invented to take it away.",
      undetermined("the sheet counts 10 heat sinks and weapons that make 12 points of heat; the heat check reports it. The rules do not say which figure is the slip, so it is undetermined and the print is kept."),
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
      corrected("the sheet prints an engine of 2.25 tons; the rules give 2.5 (the 60 engine, shielded, taken up to the half ton), which the record carries"),
      corrected("the sheet prints a turret of 2.75 tons; a tenth of the 28 tons of weapons it holds, taken up to the half ton, is 3.0, which the record carries"),
      "The sheet prints a flank speed of 1; the rules give 2 for a cruising speed of 1 (flank is worked out, not stored), so the print is a slip that changes nothing in the record.",
    ],
  },
  {
    // Issue 11, p. 45. The wheeled heavy: an AC/20 and its rounds in the turret, an SRM 6 with its rounds on each side, two machine guns to the front and each side, a small laser on the left and one to the rear, a flamer to the rear.
    family: "vehicle", issue: "11", page: 45, chassis: "Behemoth Belfry", model: "BMH-1T", tons: 80, motive: "wheeled", cruise: 2, engine: "standard", turret: true,
    armor: { f: 80, l: 60, r: 60, b: 40, t: 60 }, armorTons: 19, heatSinks: 13,
    mounts: [
      ["ac-20-is", "t"], ["ammo-ac-20-is", "t", 6], ["srm-6-is", "l"], ["ammo-srm-6-is", "l", 2], ["srm-6-is", "r"], ["ammo-srm-6-is", "r", 2],
      ["machine-gun-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "r"], ["machine-gun-is", "r"], ["machine-gun-is", "l"], ["machine-gun-is", "l"],
      ["ammo-machine-gun-is", "body", 1], ["small-laser-is", "l"], ["small-laser-is", "b"], ["vehicle-flamer-is", "b"],
    ],
    slips: [
      undetermined("the armament line lists three small lasers and thirteen weapon systems; the sheet has two small laser rows (left side and rear). No facing is printed for a third, so none is invented: the record weighs 78.5 tons, a ton and a half under the 80 (a third small laser would still leave a ton), which the 1998 and Revised books, that bar a total under the tonnage, report. The rules do not say which part is the slip, so it is undetermined."),
      corrected("the sheet prints a turret of 2.0 tons; a tenth of the 14 tons of weapons it holds (the AC/20, its ammunition left out), taken up to the half ton, is 1.5, which the record carries"),
      "The sheet lists a flamer and no rounds for it; the vehicle flamer of the books carries ammunition, so the ammunition check reports it. The rules do not say which figure is the slip, so it is undetermined and no ammunition is invented.",
    ],
  },
  // ---- Issues 12 to 15 ----------------------------------------------------------------------------------------------------------------------------------------------------
  {
    // Issue 12, p. 55, as its corrected reprint in issue 18 (p. 45) gives it: a Gauss rifle in the right torso with its rounds in the left behind CASE, an LRM 10 in the centre torso, two medium
    // lasers in the left arm and one in the right, a jump jet in each arm and leg, ten double sinks, no lower arm or hand actuators (the reprint says so).
    family: "mech", issue: "12", page: 55, chassis: "Osprey", model: "OSP-15", tons: 55, engine: 220, engineType: "xl", structure: "endo-steel", heatSinkType: "double", heatSinks: 10,
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } }, armorFactor: 184,
    armor: { HD: 9, CT: { front: 30, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 18, RA: 17, LL: 26, RL: 26 },
    mounts: [
      ["gauss-rifle-is", "RT"], ["ammo-gauss-rifle-is", "LT", 2], ["lrm-10-is", "CT"], ["ammo-lrm-10-is", "LT", 2], ["case-is", "LT"], ["medium-laser-is", "LA", 2], ["medium-laser-is", "RA"],
      ["jump-jet-is", "LL"], ["jump-jet-is", "RL"], ["jump-jet-is", "LA"], ["jump-jet-is", "RA"],
    ],
    slips: [
      corrected("the issue 12 sheet prints an armor factor of 207, jets in the legs alone and 20 Gauss rounds; the magazine reprinted the design in issue 18 (p. 45) saying the first print was incomplete and its armor wrong, and the record carries the reprint: 184 points, the jets split between arms and legs, 16 Gauss rounds"),
      "Issue 14 (p. 55) printed an errata notice between the two: head 9, centre torso 30 front and 6 rear, side torsos 20 and 6, arms 17 and 18, legs 25 (182 points). Issue 18's reprint, the latest print, gives the legs 26, and the record carries the later book's figures.",
      corrected("the sheet names the armor Ferro-Fibrous, but its 11.5 tons and the reprint's 184 points are standard armor exactly (ferro-fibrous would carry the 184 points on 10.5 tons, a ton short of the 55 the sheet adds to), so the record carries standard armor"),
      corrected("the sheet weighs the endo steel structure at 2.75 tons; the rules take it up to the half ton, 3.0, which makes the parts add up to the 55 tons (the print adds to 54.75)"),
      "The reprint puts a jump jet in each arm, which swivels to fire downward; the rules allow jets only in the torsos and legs, and the check says so. The print is kept.",
    ],
  },
  {
    // Issue 12, p. 57. The four-legged charger: a reinforced structure (twice the standard weight, as the text says), a ram plate in the centre torso, two medium lasers in each front leg, one in the
    // head and one in the left torso facing the rear.
    family: "mech", issue: "12", page: 57, chassis: "Rhino", model: "RHN-10", tons: 60, engine: 240, configuration: "quad", structure: "reinforced", heatSinks: 17, armorFactor: 184,
    armor: { HD: 9, CT: { front: 27, rear: 10 }, LT: { front: 25, rear: 8 }, RT: { front: 25, rear: 8 }, FLL: 18, FRL: 18, RLL: 18, RRL: 18 },
    mounts: [["ram-plate-is", "CT"], ["medium-laser-is", "FRL", 2], ["medium-laser-is", "FLL", 2], ["medium-laser-is", "HD"], ["medium-laser-is", "LT", 1, true]],
    slips: [
      corrected("the armament line lists seven medium lasers; the weapon table lists six, the text speaks of five and one to the rear, and only six make the parts add up to the 60 tons"),
      corrected("the sheet prints 10 points of structure in each front leg and 15 in each hind leg; the rules give each leg of a 60-ton four-legged Mech the same structure, which the record carries"),
      undetermined("the sheet prints each side torso as 25 front and 8 rear, 33 points over 14 structure boxes; the limit of twice the structure is 28. The armor factor of 184 adds up with them and the rules do not say which points are the slip, so it is undetermined and the print is kept. It is not the Manual's looser rule: the design needs a quad body, which the Manual of 1987 does not have, so it was built for the Compendium, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does."),
      "Reinforced structure comes into the rules after the issue: Level Three in the 1998 Master Rules, and dated from 3057 by the current books. Their checks say so, and the Compendium books, which have no such structure, do not offer the design.",
    ],
  },
  {
    // Issue 13, p. 52. The security Mech: five machine guns (arms and all three torsos) and two and a half tons of rounds in the right torso.
    family: "mech", issue: "13", page: 52, chassis: "Guardian", model: "GRD-1N", tons: 15, engine: 60, heatSinks: 10, armorFactor: 48,
    armor: { HD: 4, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [
      ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["machine-gun-is", "CT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-is", "RT", 2],
      ["ammo-machine-gun-half-is", "RT"],
    ],
    slips: ["A 15 ton design is Level Three in the 1998 Master Rules, whose check says so; the print is kept."],
  },
  {
    // Issue 13, p. 55. The infantry carrier: a medium pulse laser, three foot infantry carriers and the myomer whip in the arms, a Streak SRM 2 in the left arm with its rounds in the left torso,
    // a large laser, a one-shot LRM 5, a jump infantry carrier in the right torso, MASC across the legs.
    family: "mech", issue: "13", page: 55, chassis: "Brawler", model: "BLR-1A", tons: 80, engine: 400, engineType: "xl", structure: "endo-steel", heatSinkType: "double", heatSinks: 10, myomer: "masc", armorFactor: 208,
    armor: { HD: 9, CT: { front: 30, rear: 11 }, LT: { front: 22, rear: 8 }, RT: { front: 22, rear: 8 }, LA: 24, RA: 24, LL: 25, RL: 25 },
    mounts: [
      ["medium-pulse-laser-is", "RA"], ["streak-srm-2-is", "LA"], ["ammo-streak-srm-2-is", "LT"], ["large-laser-is", "LT"], ["lrm-5-os-is", "CT"], ["foot-infantry-carrier-is", "RA", 2],
      ["foot-infantry-carrier-is", "LA"], ["jump-infantry-carrier-is", "RT"], ["myomer-whip-is", "RA"],
    ],
    split: [["masc-is", "RL", 4, "LL", 4, 2]],
    slips: [
      corrected("the armament line lists a small laser that the weapon table does not; the table's weights make the 80 tons without it, so the record carries none"),
      corrected("the weapon table gives the large laser three slots and the one-shot LRM 5 two; they take two and one, which the record carries"),
      "The sheet splits the MASC between the two legs, two slots each, and the record keeps it so; the rules do not split MASC, and the check says so.",
      corrected("the sheet weighs the 400 XL engine at 26.25 tons; the rules take it up to the half ton, 26.5, which the record carries"),
      undetermined("with that engine the parts come to a quarter ton over the 80 tons the sheet prints, and the weight check reports it. The rules do not say which other part is the slip, so it is undetermined."),
    ],
  },
  {
    // Issue 13, p. 59. The Cossack rebuild of the Charger: a PPC, a large laser and three medium lasers.
    family: "mech", issue: "13", page: 59, chassis: "Charger-KH", model: "CGR-1A2", tons: 80, engine: 320, heatSinks: 22, armorFactor: 248,
    armor: { HD: 9, CT: { front: 30, rear: 20 }, LT: { front: 20, rear: 14 }, RT: { front: 20, rear: 14 }, LA: 26, RA: 26, LL: 34, RL: 34 },
    mounts: [["ppc-is", "LA"], ["large-laser-is", "RA"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["medium-laser-is", "CT"]],
    slips: [undetermined("the sheet prints an armor factor of 248 (15.5 tons); its locations add to 247. The rules do not say which point is the slip, so it is undetermined and the print is kept.")],
  },
  {
    // Issue 13, p. 45. The Mech a stranded agent builds from Star League parts in the scenario: no slot counts are printed. Twelve double sinks (the sheet's "24", two tons beyond the engine's ten).
    family: "mech", issue: "13", page: 45, chassis: "Monster", model: "", tons: 55, engine: 275, heatSinkType: "double", heatSinks: 12, armorFactor: 152,
    armor: { HD: 8, CT: { front: 23, rear: 7 }, LT: { front: 20, rear: 7 }, RT: { front: 20, rear: 7 }, LA: 12, RA: 12, LL: 16, RL: 16 },
    mounts: [["ppc-is", "RA"], ["srm-6-is", "LT"], ["ammo-srm-6-is", "CT"], ["small-laser-is", "HD"], ["large-laser-is", "LA"]],
    slips: [
      undetermined("the sheet prints an armor factor of 152 (9.5 tons); its locations add to 148. The rules do not say which points are the slip, so it is undetermined and the print is kept."),
      undetermined("the sheet prints each side torso as 20 front and 7 rear, 27 points over 13 structure boxes; the limit of twice the structure, in the books that apply it, is 26. The rules do not say which point is the slip, so it is undetermined and the print is kept. The design needs double heat sinks, which the Manual of 1987 does not have, so it was built for the Compendium, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does."),
    ],
  },
  {
    // Issue 13, p. 49. The garrison commander's Mech of the same scenario: no slot counts are printed. Nineteen double sinks (the sheet's "38").
    family: "mech", issue: "13", page: 49, chassis: "Brian", model: "BRN-1", tons: 90, engine: 270, heatSinkType: "double", heatSinks: 19, armorFactor: 312,
    armor: { HD: 9, CT: { front: 50, rear: 22 }, LT: { front: 44, rear: 20 }, RT: { front: 44, rear: 20 }, LA: 30, RA: 30, LL: 42, RL: 42 },
    mounts: [
      ["lrm-15-is", "LT"], ["ammo-swarm-is", "CT", 2], ["lrm-15-is", "RT"], ["large-laser-is", "RA"], ["srm-6-is", "RL"], ["medium-pulse-laser-is", "RA"], ["medium-pulse-laser-is", "LA"],
      ["medium-laser-is", "LL"], ["ams-is", "LL"],
    ],
    unplaced: [["ammo-srm-6-is", "RL"], ["ammo-ams-is", "LL"]],
    slips: [
      corrected("the sheet prints a 250 engine; 3 walking MP at 90 tons is a 270, whose 14.5 tons are the weight the sheet prints"),
      corrected("the sheet weighs the medium laser in the left leg at 2 tons; it weighs 1, which the record carries"),
      corrected("the sheet weighs the anti-missile ammunition at half a ton (6 shots); ammunition is carried by the whole ton, so the record carries one ton, 12 shots"),
      undetermined("the sheet prints an armor factor of 312 (19.5 tons); its locations add to 353, and the centre and side torsos each exceed twice their structure. The rules do not say which figures are the slip, so it is undetermined and the print is kept: the record carries the 353 points, and the armor and weight checks report them. The design needs double heat sinks, pulse lasers and Swarm missiles, none of them in the Manual of 1987, so it was built for the Compendium, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does."),
      "The Swarm missiles are Star League stock: the current books call them extinct in 3049, the year the issue is dated, and their check says so.",
      "The sheet prints no slot counts, and each leg is given more than its two free slots hold: the SRM ammunition and the anti-missile ammunition stay unplaced in the legs the sheet names.",
    ],
  },
  {
    // Issue 14, p. 50. The Star League assault prototype: two large lasers in each side torso, six medium lasers in each arm, three jump jets, eighteen double sinks.
    family: "mech", issue: "14", page: 50, chassis: "Omega", model: "137-A", tons: 100, engine: 300, heatSinkType: "double", heatSinks: 18, sinksUnplaced: 2, armorFactor: 304,
    armor: { HD: 9, CT: { front: 47, rear: 14 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 41, RL: 41 },
    mounts: [["large-laser-is", "RT", 2], ["large-laser-is", "LT", 2], ["medium-laser-is", "RA", 6], ["medium-laser-is", "LA", 6], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL"]],
    slips: [
      corrected("the weapon table lists an LRM 10 in the left arm that the armament line does not name, with no rounds; its 5 tons take the parts over the 100 tons the sheet prints, which they make exactly without it, so the record carries none"),
      corrected("the weapon table gives the jump jets two slots in each leg; 3 jumping MP are three jets, which with their 6 tons the record carries (two in one leg, one in the other)"),
      "The sheet places no heat sinks, and its weapons leave room for four of the six double sinks the engine does not hold: the other two stay unplaced.",
    ],
  },
  {
    // Issue 14, p. 52. The artillery carrier: two Thumper pieces, each 15 slots over a side torso and its arm, forty rounds, two LRM 10 and two medium lasers.
    family: "mech", issue: "14", page: 52, chassis: "Huntress", model: "HNT-1S", tons: 100, engine: 300, heatSinks: 14, armorFactor: 240,
    armor: { HD: 9, CT: { front: 40, rear: 15 }, LT: { front: 33, rear: 10 }, RT: { front: 33, rear: 10 }, LA: 20, RA: 20, LL: 25, RL: 25 },
    mounts: [["ammo-thumper-artillery-is", "CT", 2], ["lrm-10-is", "RA"], ["lrm-10-is", "LA"], ["ammo-lrm-10-is", "RA"], ["ammo-lrm-10-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"]],
    split: [["thumper-artillery-is", "RT", 0, "RA", 8, 3], ["thumper-artillery-is", "LT", 0, "LA", 8, 3]],
    slips: [
      "The sheet gives each Thumper 15 slots in a side torso, which has 12; the record lays the other three in the arm beside it.",
      "The text cuts three points of structure from each side torso (18, not 21) to fit the guns; the app builds the structure the rules give the tonnage.",
      undetermined("the sheet prints each side torso as 33 front and 10 rear, 43 points, one over twice the structure of a 100 ton design; the armor factor of 240 adds up with them, so it is undetermined and the print is kept. The sheet lays a Thumper over a torso and an arm, which the Manual of 1987 does not allow, so it was built for the Compendium (1990), and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does."),
      "A book that holds artillery to a higher rules level says so of the two Thumpers.",
    ],
  },
  {
    // Issue 15, p. 51. The recovered-technology heavy: an LRM 10 in each arm with a ton of rounds in each side torso, an SRM 6 in each leg, CASE in all three torsos, four jump jets.
    family: "mech", issue: "15", page: 51, chassis: "Templar", model: "TMPL-1R", tons: 65, engine: 325, engineType: "xl", structure: "endo-steel", heatSinkType: "double", heatSinks: 16, armorFactor: 192,
    armor: { HD: 9, CT: { front: 33, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: 20, RA: 20, LL: 21, RL: 21 },
    mounts: [
      ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["small-laser-is", "CT"], ["lrm-10-is", "LA"], ["lrm-10-is", "RA"], ["ammo-lrm-10-is", "RT"], ["case-is", "RT"],
      ["ammo-lrm-10-is", "LT"], ["case-is", "LT"], ["srm-6-is", "LL"], ["srm-6-is", "RL"], ["ammo-srm-6-is", "CT"], ["jump-jet-is", "RT", 2], ["jump-jet-is", "LT", 2],
    ],
    unplaced: [["case-is", "CT"]],
    slips: [
      corrected("the sheet weighs the endo steel structure at 3.25 tons and the 325 XL engine at 11.75; the rules take each up to the half ton, 3.5 and 12, which the record carries"),
      corrected("the sheet weighs the four jump jets (4 jumping MP, two in each side torso) at 2 tons in all; each weighs a ton at 65 tons, 4 in all, which the record carries"),
      "The sheet's own weights add to exactly 65.0 tons, so the print is sound as arithmetic: the 2.5 tons the record carries over come from the three corrections above alone (the rules' endo steel, engine and jump jet weights), and the weight check reports it.",
      "The sheet puts a small laser, a ton of SRM rounds and CASE in the centre torso, which has two free slots: the CASE stays unplaced there. The endo steel's slots the other items leave no room for stay unplaced too.",
    ],
  },
  {
    // Issue 15, p. 53. The two-seat assault: a Gauss rifle with sixteen rounds in each arm, two medium lasers in each side torso, TAG in the centre torso, and a second crewman's seat (the sheet's 6 ton dual cockpit).
    family: "mech", issue: "15", page: 53, chassis: "Ventilator", model: "VNT-1A", tons: 80, engine: 320, engineType: "xl", structure: "endo-steel", heatSinks: 10,
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } }, armorFactor: 247,
    armor: { HD: 9, CT: { front: 40, rear: 10 }, LT: { front: 30, rear: 4 }, RT: { front: 30, rear: 4 }, LA: 26, RA: 26, LL: 34, RL: 34 },
    mounts: [
      ["gauss-rifle-is", "LA"], ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "LA", 2], ["ammo-gauss-rifle-is", "RA", 2], ["medium-laser-is", "RT", 2], ["medium-laser-is", "LT", 2], ["tag-is", "CT"],
    ],
    unplaced: [["dual-cockpit-seat-is", "HD"]],
    slips: [
      corrected("the stat table calls the engine a Pitban 320 and weighs it at 11 tons; the text and the power plant line call it XL, which weighs 11.5, and with it the parts add up to the 80 tons (the print adds to 79.5)"),
      corrected("the sheet names the armor Ferro-Fibrous, but its 247 points on 15.5 tons are standard armor exactly, and ferro-fibrous would leave no room for its slots, so the record carries standard armor"),
      "The sheet gives each arm a 7-slot Gauss rifle and 2 slots of rounds, one more than an arm with a hand holds, so the record builds both arms without hands.",
    ],
  },
  {
    // Issue 15, p. 55. The rebuilt Centurion: a Gauss rifle with sixteen rounds in the right arm, CASE in each side torso, two medium pulse lasers in the left arm and two in the centre torso (one facing
    // the rear), an LRM 10 with Artemis IV and rounds in the left torso.
    family: "mech", issue: "15", page: 55, chassis: "Centurion Maximus", model: "CN-9-MAX", tons: 75, engine: 300, engineType: "xl", heatSinks: 14,
    arms: { RA: { lowerArm: true, hand: false } }, armorFactor: 240,
    armor: { HD: 9, CT: { front: 37, rear: 12 }, LT: { front: 25, rear: 9 }, RT: { front: 25, rear: 9 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [
      ["gauss-rifle-is", "RA"], ["ammo-gauss-rifle-is", "RA", 2], ["case-is", "RT"], ["medium-pulse-laser-is", "CT"], ["medium-pulse-laser-is", "CT", 1, true], ["medium-pulse-laser-is", "LA", 2],
      ["lrm-10-is", "LT"], ["artemis-iv-is", "LT"], ["ammo-lrm-10-is", "LT"], ["case-is", "LT"],
    ],
    slips: [
      undetermined("the sheet prints an armor factor of 240 (15 tons); its locations add to 238, and the centre and side torsos each exceed twice their structure. The rules do not say which points are the slip, so it is undetermined and the print is kept (a book whose limit it breaks flags it). The design needs a Gauss rifle, pulse lasers and CASE, none of them in the Manual of 1987, so it was built for the Compendium, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does."),
      "The heading prints the model as CNT-9; the stat block and the text call it CN-9-MAX, which is taken.",
      "The sheet gives the right arm a 7-slot Gauss rifle and 2 slots of rounds, one more than an arm with a hand holds, so the record builds it without one.",
    ],
  },
  // ---- Left-out items of issues 13 to 15, built from the magazine's text and the books that print the base designs --------------------------------------------------------------
  {
    // Issue 13, p. 52 (the Variants paragraph): the Guardian with one machine gun and half a ton of its rounds taken out for a medium laser. No designation and no sheet are printed.
    family: "mech", issue: "13", page: 52, chassis: "Guardian", model: "GRD-1N, medium laser", tons: 15, engine: 60, heatSinks: 10, armorFactor: 48, apocryphal: true,
    armor: { HD: 4, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: 4, RA: 4, LL: 5, RL: 5 },
    mounts: [
      ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["medium-laser-is", "CT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-is", "RT", 2],
    ],
    slips: [
      "Completed from the rules; not printed in the magazine: the text names the change (a machine gun and half a ton of rounds out, a medium laser in) and no sheet, so every other figure is the issue's own Guardian (p. 52). The text does not say which machine gun comes out, so the record takes the centre torso's and puts the laser there; that location is ours.",
      "A 15 ton design is Level Three in the 1998 Master Rules, whose check says so; the print is kept.",
    ],
  },
  {
    // Issue 14, p. 32 (a scenario's forces line): "Shadow Hawk-K (Replace the AC 5 and ammo with a PPC and 5 heat sinks)", on the standard SHD-2H of Technical Readout: 3025 (FASA, 1986), p. 67.
    family: "mech", issue: "14", page: 32, chassis: "Shadow Hawk-K", model: "", tons: 55, engine: 275, heatSinks: 17, armorFactor: 152, apocryphal: true,
    armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: 16, RA: 16, LL: 16, RL: 16 },
    mounts: [
      ["ppc-is", "LT"], ["lrm-5-is", "RT"], ["srm-2-is", "HD"], ["medium-laser-is", "RA"], ["ammo-lrm-5-is", "RT"], ["ammo-srm-2-is", "CT"],
      ["jump-jet-is", "LT"], ["jump-jet-is", "RT"], ["jump-jet-is", "CT"],
    ],
    slips: [
      "Completed from the rules and the standard design; not printed in the magazine: the scenario line names only the change, so every other figure is the SHD-2H sheet of Technical Readout: 3025 (FASA, 1986, p. 67), with the PPC in the left torso where the autocannon sat and the five sinks added to the sheet's twelve.",
      undetermined("the autocannon and its ton of rounds weigh 9 tons and the PPC and five sinks 12, so the line the scenario prints leaves the design 3 tons over the 55 of the standard Shadow Hawk, and the weight check reports it. The rules do not say which part is the slip, so the print is kept and no figure is invented to take the 3 tons away."),
    ],
  },
  {
    // Issue 15, p. 46 (the defenders' list): "Yamato Jiri, Marauder ... Modified: Autocannon replaced by large laser and 2 heat sinks", on the MAD-3R of Technical Readout: 3025 (FASA, 1986), p. 99.
    family: "mech", issue: "15", page: 46, chassis: "Modified Marauder", model: "", tons: 75, engine: 300, heatSinks: 18, armorFactor: 184, apocryphal: true,
    armor: { HD: 9, CT: { front: 35, rear: 10 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: 22, RA: 22, LL: 18, RL: 18 },
    mounts: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["large-laser-is", "RT"]],
    slips: [
      "Completed from the rules and the standard design; not printed in the magazine: the scenario line names only the change, so every other figure is the MAD-3R sheet of Technical Readout: 3025 (FASA, 1986, p. 99), with the large laser in the right torso where the autocannon sat and two sinks added to the sheet's sixteen. The line says nothing of the autocannon's ton of rounds; the record carries none for a gun it no longer has. The damage the line gives (5 armor off the centre torso, 4 off the right leg) is the scenario's state, not the design's, and is not carried.",
      undetermined("the autocannon (8 tons) is replaced by a large laser (5) and two sinks (2), a ton less, and its ton of rounds is gone, so the design is 2 tons under the 75 of the standard Marauder, which the 1998 and Revised books, that bar a total under the tonnage, report. The rules do not say which part is the slip, so the print is kept and no figure is invented to fill the 2 tons."),
    ],
  },
  ...(
    [
      ["A", [["srm-6-clan", "LA"], ["ammo-srm-6-clan", "LA"], ["case-clan", "LA"], ["artemis-iv-clan", "LA"], ["er-medium-laser-clan", "RA"], ["er-medium-laser-clan", "RT", 2], ["er-medium-laser-clan", "LT", 2]]],
      ["B", [["small-pulse-laser-clan", "LT"], ["er-ppc-clan", "LA"], ["small-pulse-laser-clan", "RA"], ["flamer-clan", "RT"]]],
      [
        "C",
        [
          ["er-medium-laser-clan", "LA", 2], ["active-probe-clan", "LA"], ["machine-gun-clan", "LT", 2], ["ammo-machine-gun-clan", "LT", 2], ["case-clan", "LT"], ["machine-gun-clan", "RT", 3],
          ["ammo-machine-gun-clan", "RT"], ["case-clan", "RT"], ["flamer-clan", "CT"], ["flamer-clan", "RA", 2],
        ],
      ],
      ["D", [["streak-srm-6-clan", "LA"], ["ammo-streak-srm-6-clan", "LA"], ["case-clan", "LA"], ["er-medium-laser-clan", "RA", 2], ["lrm-5-clan", "RT"], ["ammo-lrm-5-clan", "RT"], ["case-clan", "RT"], ["er-small-laser-clan", "LT"]]],
    ] as const
  ).map(
    // Issue 14, pp. 42-43 (the Alamut scenario's attacker lance: one chassis block and four weapon packages), on the Dragonfly of Technical Readout: 3050 (FASA, 1990), pp. 20-21, which prints the
    // same chassis (320 XL, endo steel, ferro-fibrous armor, eight fixed jump jets, ten double heat sinks) and the same four packages. Eight jets sit two to each torso and leg.
    ([config, pods]): MagazineMechSpec => ({
      family: "mech", issue: "14", page: 43, chassis: "Dragonfly", model: `Configuration ${config}`, tons: 40, engine: 320, engineType: "xl-clan", structure: "endo-steel-clan", armorType: "ferro-fibrous-clan",
      heatSinkType: "double-clan", heatSinks: 10, clan: true, armorFactor: 134,
      armor: { HD: 9, CT: { front: 16, rear: 7 }, LT: { front: 13, rear: 7 }, RT: { front: 13, rear: 7 }, LA: 12, RA: 12, LL: 19, RL: 19 },
      mounts: [["jump-jet-clan", "RT", 2], ["jump-jet-clan", "LT", 2], ["jump-jet-clan", "RL", 2], ["jump-jet-clan", "LL", 2], ...pods],
      slips: [
        "The magazine prints the chassis once and the four packages as the weapons of 'Alternate Configurations' of one 'Mech, and names none of its engine type, structure, armor, jump jet or heat sink placement. Those are the Dragonfly's of Technical Readout: 3050 (FASA, 1990, p. 20), which the magazine's walking, running and jumping MP, ten double sinks and armor of 134 agree with: a 320 XL engine, endo steel, ferro-fibrous armor, eight jump jets. The record is the configuration as one 'Mech: the pods are its equipment, and no pod space is tracked.",
        corrected("Technical Readout: 3050 (p. 20) weighs the 320 XL engine at 11.25 tons; the rules take an engine's weight up to the half ton, 11.5, which the record carries"),
        ...(config === "C" ? [corrected("the sheet prints the machine gun ammunition of the left torso as 200 rounds in 2 slots and 2 tons; a ton holds 200, and Technical Readout: 3050 (p. 21) prints 400 rounds there, which the record carries")] : []),
        ...(config === "C" ? [undetermined("with the engine at 11.5 the pods of this configuration (8.75 tons, the whole of the pod space the readout gives) bring the record to 40.25 tons, a quarter over the 40, and the weight check reports it. The rules do not say which part is the slip, so the print is kept and no figure is invented to take the quarter ton away.")] : []),
      ],
    }),
  ),
  // ---- Issues 12 and 14 vehicles --------------------------------------------------------------------------------------------------------------------------------------------
  {
    // Issue 14, p. 45. The jumping scout hover tank: two medium pulse lasers and a medium laser to the front, a machine gun with a half ton of rounds to the rear, six jumping MP of vehicle jump jets.
    family: "vehicle", issue: "14", page: 45, chassis: "Roo Scout", model: "RO-2A", tons: 20, motive: "hover", cruise: 8, engine: "standard", engineTons: 3, turret: false,
    armor: { f: 16, l: 10, r: 10, b: 12 }, armorTons: 3, heatSinks: 10,
    mounts: [
      ["medium-pulse-laser-is", "f"], ["medium-pulse-laser-is", "f"], ["medium-laser-is", "f"], ["machine-gun-is", "b"], ["ammo-machine-gun-is", "body", 0.5], ["vehicular-jump-jets-is", "body", 6],
    ],
    slips: [
      undetermined("the sheet prints an engine of 3 tons, which the record keeps as printed; a hover vehicle's engine weighs at least a fifth of its tonnage, 4 tons, in the books that print the minimum, and the engine check reports the one ton. The sheet's own parts add to exactly 20.0 tons with its engine of 3 tons, so the print is sound as arithmetic and the record weighs the 20 tons it prints."),
      undetermined("the sheet counts 10 heat sinks and energy weapons that make 11 points of heat; the heat check reports it. The rules do not say which figure is the slip, so it is undetermined and the print is kept."),
      "The Total Warfare and Core Rulebook dates have Inner Sphere vehicle jump jets extinct in 3050, and their check says so.",
    ],
  },
  {
    // Issue 12, p. 44. The two-seat scout submarine of the underwater rules: no weapons, a cargo space of 0.35 tons.
    family: "vehicle", issue: "12", page: 44, chassis: "Guppy Scout Submarine", model: "GU-2P", tons: 2, motive: "submarine", cruise: 25, engine: "standard", turret: false,
    armor: { f: 2, l: 2, r: 2, b: 2 }, armorTons: 0.5, heatSinks: 0,
    mounts: [["cargo-standard-is", "body", 0.35]],
    slips: [
      "The sheet's parts add to 2.1 tons, a tenth over the 2 it prints, and it weighs the engine, structure, controls and diving gear in fractions the rules take up to the half ton. The record carries the rules' weights, which come to well over 2 tons, and the weight check reports it. The sheet is kept as printed: no figure of it can be changed to make the rules agree.",
    ],
  },
  ...(
    [
      ["A", [["medium-laser-is", "f"], ["medium-laser-is", "f"]]],
      ["B", [["srt-2-is", "f"], ["ammo-srt-2-is", "b", 1]]],
      ["C", [["small-laser-is", "l"], ["small-laser-is", "r"], ["medium-laser-is", "f"]]],
      ["D", [["cargo-standard-is", "body", 2]]],
    ] as const
  ).map(
    // Issue 12, p. 44. The five-ton submarine in its four fits: two medium lasers; an SRT 2 with fifty rounds aft; a small laser to each side and a medium laser forward; a two-ton cargo pod.
    ([fit, mounts]): MagazineVehicleSpec => ({
      family: "vehicle", issue: "12", page: 44, chassis: "Minnow Submarine", model: `MNO-5W Type ${fit}`, tons: 5, motive: "submarine", cruise: 11, engine: "standard", turret: false,
      armor: { f: 4, l: 4, r: 4, b: 4 }, armorTons: 1, heatSinks: fit === "A" || fit === "C" ? 10 : 0,
      mounts,
      slips: [
        "The sheet weighs the engine at three quarters of a ton and the controls at a quarter, and its parts make the 5 tons with those figures; the rules take each up to the half ton, so the record weighs more than 5 tons and the weight check reports it. The sheet is kept as printed.",
        ...(fit === "A" || fit === "C" ? ["The record carries 10 heat sinks, which the sheet counts for the energy weapons of this fit; the sheet prints no sink weight, so the sinks are supplied by the store (the fusion engine's free ten), not a printed line."] : []),
      ],
    }),
  ),
];

/** Every design: issues 0101 to 15 above, issues 16 to 21 and the Special Editions from data/battletechnology-16-21.ts, the other magazines from data/other-magazines.ts. */
export const ALL_MAGAZINE_DESIGNS: readonly MagazineSpec[] = [...MAGAZINE_DESIGNS, ...BATTLETECHNOLOGY_NEW_DESIGNS, ...OTHER_MAGAZINE_DESIGNS];

/** Whether an edition builds combat vehicles of the motive type: its book has vehicle rules and its Vehicle Table names the type (the Second Edition's CityTech has no hydrofoil; the Third and Fourth Edition boxes have no vehicles at all). */
export const buildsMotive = (editionId: string, motive: string): boolean => {
  if (!buildsUnitType(editionId, "vehicle")) return false;
  const motives = rulesetOf(editionId).rules?.vehicle?.motives;
  return motives === undefined || motives.includes(motive);
};

/** The year of an issue's copyright line. */
export const issueYear = (issue: string): number => [...BATTLETECHNOLOGY_ISSUES, ...BATTLETECHNOLOGY_NEW_ISSUES, ...OTHER_MAGAZINE_ISSUES].find((one) => one.id === issue)?.year ?? 0;

/** The in-universe year of an issue's masthead, which a design at Licensed non-canon in a dated edition is given (the magazine prints no year of its own for a design). */
export const issueInUniverseYear = (issue: string): number => [...BATTLETECHNOLOGY_ISSUES, ...BATTLETECHNOLOGY_NEW_ISSUES, ...OTHER_MAGAZINE_ISSUES].find((one) => one.id === issue)?.inUniverse ?? 3025;

/** Where a design's year puts it: canon in the FASA-era books from its year on, apocryphal in the later ones. A Land-Air 'Mech printed after every FASA-era book that builds one (the Compendium of 1990 is the
 * last) is canon in the FASA-era books that build it, going back from its year (owner ruling 2026-12-11). `magazineOffer` then asks what each book can build. */
export function magazineEditionsFor(spec: MagazineSpec): { canon: string[]; apocryphal: string[] } {
  const base = magazineEditionsOf(issueYear(spec.issue));
  const lam = (id: string): boolean => partOffered("configuration", "lam", id, "standard");
  if (spec.family !== "mech" || spec.configuration !== "lam" || base.canon.some(lam)) return base;
  return { canon: [...new Set([...magazineEditionsOf(0).canon.filter(lam), ...base.canon])], apocryphal: base.apocryphal };
}

type OfferLevel = "standard" | "licensed-noncanon";

/** Whether an edition's vehicles can be built with fractional accounting (Maximum Tech p. 57), the only way to a tonnage that is not whole. */
export const hasFractional = (editionId: string): boolean => rulesetOf(editionId).rules?.vehicle?.levelThree !== undefined;

/** Whether a book can build the design at a level: its body and tech base, every chassis part past the standard biped's, and every item its list does not lack. */
const buildsMech = (spec: MagazineMechSpec, editionId: string, level: OfferLevel): boolean => {
  const parts: [string, string | undefined][] = [
    ["configuration", spec.configuration],
    ["engine", spec.engineType],
    ["structure", spec.structure],
    ["heatSink", spec.heatSinkType],
    ["armor", spec.armorType],
    ["myomer", spec.myomer],
  ];
  if (spec.clan === true && !techBaseOffered(rulesetOf(editionId), "clan")) return false;
  if (!parts.every(([kind, key]) => key === undefined || partOffered(kind, key, editionId, level))) return false;
  const listed = rulesetOf(editionId).equipment;
  const items = [...spec.mounts.map(([id]) => id), ...(spec.split ?? []).map(([id]) => id)];
  return listed === undefined || items.every((id) => listed.has(id) || (level === "licensed-noncanon" && apocryphalIn(editionId).has(id)));
};

/** Whether a book can build a vehicle at a level: its motive type, and its engine and armor where they are past the standard ones (an extralight engine, ferro-fibrous armor). */
const buildsVehicle = (spec: MagazineVehicleSpec, editionId: string, level: OfferLevel): boolean =>
  buildsMotive(editionId, spec.motive) && (Number.isInteger(spec.tons) || hasFractional(editionId)) && (spec.engine !== "xl" || partOffered("engine", "xl", editionId, level)) && (spec.armorType === undefined || partOffered("armor", spec.armorType, editionId, level));

/** How an edition offers a design: "canon", or apocryphal at a rules level; undefined where the book is older than the issue or has no such kind of unit at all (a box with no vehicles).
 * Owner ruling 2026-12-25: a design a later book cannot build as canon is not hidden there. It is apocryphal, at the first level that reaches its parts: Licensed non-canon, where an older book's
 * parts are open, or else Unlimited. */
export function magazineOffer(spec: MagazineSpec, editionId: string): "canon" | "licensed-noncanon" | "unlimited" | undefined {
  const { canon, apocryphal } = magazineEditionsFor(spec);
  const reached = canon.includes(editionId);
  if (!reached && !apocryphal.includes(editionId)) return undefined;
  if (spec.family === "vehicle" && !buildsUnitType(editionId, "vehicle")) return undefined;
  const builds = (level: OfferLevel): boolean => (spec.family === "vehicle" ? buildsVehicle(spec, editionId, level) : buildsMech(spec, editionId, level));
  if (reached && spec.apocryphal !== true && builds("standard")) return "canon";
  // A book older than the issue, reached by going back from its year, holds the design as canon or not at all.
  if (reached && !magazineEditionsOf(issueYear(spec.issue)).canon.includes(editionId)) return undefined;
  return builds("licensed-noncanon") ? "licensed-noncanon" : "unlimited";
}

/** The designs a book of the edition offers: each with its issue and page, OFFICIAL where the edition's book is FASA-era and Licensed non-canon where it is not. */
export function magazineListFor(editionId: string): readonly ReadyMadeDesign[] {
  const out: ReadyMadeDesign[] = [];
  for (const spec of ALL_MAGAZINE_DESIGNS) {
    const offer = magazineOffer(spec, editionId);
    if (offer === undefined) continue;
    out.push({
      id: magazineDesignId(spec),
      name: spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`,
      sheet: spec.page,
      book: battletechnologyBook(spec.issue),
      family: spec.family,
      ...(spec.slips === undefined ? {} : { slips: spec.slips }),
      ...(spec.heading === undefined ? {} : { aliases: [`${spec.heading} ${spec.chassis}`] }),
      ...(offer === "canon" ? {} : { official: false, apocryphal: true as const }),
      ...(offer === "unlimited" ? { unlimited: true as const } : {}),
    });
  }
  return out;
}

/** Whether a design id is one of the magazine's. */
export const isMagazineDesign = (designId: string): boolean => ALL_MAGAZINE_DESIGNS.some((spec) => magazineDesignId(spec) === designId);
