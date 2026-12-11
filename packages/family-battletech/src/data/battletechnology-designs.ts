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
import { buildsUnitType, rulesetOf } from "./rulesets";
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
  /** The armor factor the sheet prints, which its locations sometimes do not add up to. */
  armorFactor: number;
  armor: Armor;
  /** Placed as the sheet's weapon table lists them, jump jets included (the table gives their location and slots). */
  mounts: readonly PlacedItem[];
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
  motive: "tracked" | "hover" | "hydrofoil";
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
