// The ten Battledroids the Expert chapter of Battledroids, A Game of Armored Combat (FASA 1604, 1984) lists on pp. 16-17, and the three tanks, two
// jeeps and one infantry squad its play chapter prints on pp. 22-23. Every figure is read on the listing or the page (edition-battledroids-1984-audit.md
// sections 2 and 4): the sheet's tonnage, engine and its tons, walking, running and jumping MP with the jet tons, the heat sinks and the tons they add,
// the armor factor, tons and boxes, and each weapon's location and number of boxes. No listing text ships, and the slips are in our own words, each with
// the printed figure it departs from. The tanks, jeeps and squad are fixed units: the book gives no construction rules for them and no record sheet, so
// they are figures for a screen and a test, never a design the app builds.
import type { MechRecord } from "../rules/mech";
import type { FixedUnit, ReadyMadeDesign } from "./master-rules";

/** The book that prints the ten listings (pp. 16-17), and the name a cite of them carries. */
export const BATTLEDROIDS_SHEETS = "Battledroids";

/** [catalog id, location, how many (default 1), rear (default false)]. Each item takes the next free slots of its location; the listing prints how
 * many boxes it takes, not which ones, so the cells are ours. */
export type ReadyPlace = readonly [id: string, location: string, count?: number, rear?: true];

export interface BattledroidSpec {
  /** The printed page of the listing. */
  page: number;
  chassis: string;
  model: string;
  tons: number;
  /** Walking MP; the engine rating is the tonnage times it, and the running MP one and a half times it, rounded up (p. 3). */
  walk: number;
  /** The Jumping MP the listing prints; every jet weighs half a ton (p. 24). */
  jump: number;
  /** Every heat sink the listing's "Total Heat Sinks" line counts, the ten free ones included. */
  heatSinks: number;
  /** The engine the listing names, with its rating and its tons. */
  engine: { maker: string; rating: number; tons: number };
  /** The listing's armor: its factor, its tons and the boxes the page prints. */
  armor: { factor: number; tons: number; boxes: MechRecord["armor"] };
  mounts: readonly ReadyPlace[];
  /** What the listing prints where the app's figures come out another way, in our words. */
  slips?: readonly string[];
}

/** A design's record id: stable, so a saved copy can say which listing it started from. */
export const readyMadeId = (spec: Pick<BattledroidSpec, "model">): string => `battledroids-listing-${spec.model.toLowerCase()}`;

export const BATTLEDROIDS_READY_MADE: readonly BattledroidSpec[] = [
  {
    // A medium laser and a machine gun in the right arm, a machine gun in the left, its rounds in the centre torso.
    page: 16, chassis: "Stinger", model: "STG-3R", tons: 20, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 120, tons: 4 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 9 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 8 }, RL: { front: 8 } },
    },
    mounts: [["medium-laser-is", "RA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
    slips: ["The listing prints 20 tons, but its own figures add to 21: its 69 armor boxes are more than the 64 points its 4 tons of armor prints, and the rest of the sheet comes to 20 tons with 1 ton to spare (audit s. 3.6)."],
  },
  {
    // A PPC in the right arm, an LRM 10 and its two tons of rounds in the right torso; six jump jets.
    page: 16, chassis: "Griffin", model: "GRF-1N", tons: 55, walk: 5, jump: 6, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 144, tons: 9,
      boxes: { HD: { front: 8 }, CT: { front: 20, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 13 }, RA: { front: 13 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2]],
  },
  {
    // An LRM 20 in each side torso with two tons of rounds each, a medium laser in each arm, two in the centre torso firing to the rear.
    page: 16, chassis: "Archer", model: "ARC-2R", tons: 70, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "VOX", rating: 280, tons: 16 },
    armor: {
      factor: 208, tons: 13,
      boxes: { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 30, rear: 7 }, RT: { front: 30, rear: 7 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 25 }, RL: { front: 25 } },
    },
    mounts: [
      ["lrm-20-is", "RT"], ["lrm-20-is", "LT"], ["ammo-lrm-20-is", "RT", 2], ["ammo-lrm-20-is", "LT", 2],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 2, true],
    ],
  },
  {
    // Autocannon and its rounds in the left torso, an LRM 5 in the right, its rounds in the left, an SRM 2 in the head, a medium laser in the right arm.
    page: 16, chassis: "Shadow Hawk", model: "SHD-2H", tons: 55, walk: 5, jump: 3, heatSinks: 12,
    engine: { maker: "CoreTek", rating: 275, tons: 15.5 },
    armor: {
      factor: 152, tons: 9.5,
      boxes: { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "LT"], ["medium-laser-is", "RA"], ["srm-2-is", "HD"], ["ammo-srm-2-is", "LT"]],
  },
  {
    // A PPC in each arm, an SRM 6 and its rounds in the right torso, a medium laser in each side torso, a small laser and a machine gun in each.
    page: 16, chassis: "Warhammer", model: "WHM-6R", tons: 70, walk: 4, jump: 0, heatSinks: 18,
    engine: { maker: "VOX", rating: 280, tons: 16 },
    armor: {
      factor: 160, tons: 10,
      boxes: { HD: { front: 9 }, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 15 }, RL: { front: 15 } },
    },
    mounts: [
      ["ppc-is", "LA"], ["ppc-is", "RA"], ["srm-6-is", "RT"], ["ammo-srm-6-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"],
      ["small-laser-is", "RT"], ["small-laser-is", "LT"], ["machine-gun-is", "RT"], ["machine-gun-is", "LT"], ["ammo-machine-gun-is", "CT"],
    ],
  },
  {
    // A large laser and a medium in the right arm, a medium and a machine gun in the left, a machine gun in the right, its rounds in the centre torso.
    page: 17, chassis: "Phoenix Hawk", model: "PXH-1K", tons: 45, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 270, tons: 14.5 },
    armor: {
      factor: 128, tons: 8,
      boxes: { HD: { front: 6 }, CT: { front: 25, rear: 5 }, LT: { front: 18, rear: 3 }, RT: { front: 18, rear: 3 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"]],
  },
  {
    // A medium laser in the right arm, an SRM 2 in the left leg, its rounds in the centre torso; six jump jets.
    page: 17, chassis: "Wasp", model: "WSP-1A", tons: 20, walk: 6, jump: 6, heatSinks: 10,
    engine: { maker: "GM", rating: 120, tons: 4 },
    armor: {
      factor: 64, tons: 4,
      boxes: { HD: { front: 6 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 7 }, RL: { front: 7 } },
    },
    mounts: [["medium-laser-is", "RA"], ["srm-2-is", "LL"], ["ammo-srm-2-is", "CT"]],
    slips: ["The listing prints 20 tons, but its own figures add to 21, as the Stinger's do (audit s. 3.6)."],
  },
  {
    // An LRM 15 in each arm with a ton of rounds each in the side torsos, an SRM 6 in each leg, a medium laser and a machine gun in each arm.
    page: 17, chassis: "Crusader", model: "CRD-3R", tons: 65, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "Magna", rating: 260, tons: 13.5 },
    armor: {
      factor: 184, tons: 11.5,
      boxes: { HD: { front: 6 }, CT: { front: 30, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 20 }, RL: { front: 20 } },
    },
    mounts: [
      ["lrm-15-is", "RA"], ["lrm-15-is", "LA"], ["ammo-lrm-15-is", "RT"], ["ammo-lrm-15-is", "LT"], ["srm-6-is", "RL"], ["srm-6-is", "LL"], ["ammo-srm-6-is", "CT"],
      ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "CT"],
    ],
    slips: ["The listing prints 65 tons, but its own figures add to 64.5: its parts come to half a ton less than the tonnage it prints (audit s. 3.6)."],
  },
  {
    // A PPC and a medium laser in each arm, the autocannon in the right torso and its rounds in the left.
    page: 17, chassis: "Marauder", model: "MAD-3R", tons: 75, walk: 4, jump: 0, heatSinks: 16,
    engine: { maker: "Vlar", rating: 300, tons: 19 },
    armor: {
      factor: 184, tons: 11.5,
      boxes: { HD: { front: 9 }, CT: { front: 35, rear: 16 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 16 }, RL: { front: 16 } },
    },
    mounts: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["ac-5-is", "RT"], ["ammo-ac-5-is", "LT"]],
  },
  {
    // A large laser and an autocannon in each arm, the rounds in the centre torso.
    page: 17, chassis: "Rifleman", model: "RFL-3N", tons: 60, walk: 4, jump: 0, heatSinks: 10,
    engine: { maker: "VOX", rating: 260, tons: 13.5 },
    armor: {
      factor: 120, tons: 7.5,
      boxes: { HD: { front: 6 }, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 12 }, RL: { front: 12 } },
    },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["ac-5-is", "RA"], ["ac-5-is", "LA"], ["ammo-ac-5-is", "CT"]],
    slips: ["The listing names a VOX 260 engine at 13.5 tons, but 60 tons at 4 walking MP takes a 240 engine, which weighs 11.5 tons, and the book's Engine Table has no VOX 260: 260 is a Magna. The listing's own figures add to 60 tons only with the 260 it prints (audit s. 3.3 and 3.6)."],
  },
];

/** The ten listings as a screen sorts and prints them: id, name, page and any slip (figures only). */
export const BATTLEDROIDS_READY_MADE_LIST: readonly ReadyMadeDesign[] = BATTLEDROIDS_READY_MADE.map((spec) => ({
  id: readyMadeId(spec),
  name: `${spec.model} ${spec.chassis}`,
  sheet: spec.page,
  book: BATTLEDROIDS_SHEETS,
  slips: spec.slips,
}));

/** A tank, a jeep or the squad: the play chapter gives no construction rules and no record sheet, only the figures on pp. 22-23. */
export const BATTLEDROIDS_FIXED_UNITS: readonly FixedUnit[] = [
  {
    id: "scorpion", name: "SCR-8N Scorpion", kind: "tank", page: 22,
    // Four MP in a turn it does not fire, three in a turn it does (p. 22); every tank carries the same armor.
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    loadouts: [[{ name: "SRM 6", shots: 15, count: 3, arc: "front" }]],
    notes: [{ text: "This tank has no turret, and its three 6-pack short-range missile launchers fire forward, 15 shots each (p. 22).", page: 22 }],
  },
  {
    id: "hunter", name: "HNT-3R Hunter", kind: "tank", page: 22,
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    loadouts: [[{ name: "LRM 20", shots: 18, arc: "front" }]],
    notes: [{ text: "This tank has no turret, and its 20-pack long-range missile launcher fires forward with ammunition for 18 shots (p. 22).", page: 22 }],
  },
  {
    id: "vedette", name: "VDE-3T Vedette", kind: "tank", page: 22,
    mp: { move: 4, fire: 3 },
    armor: { front: 20, side: 10, rear: 8, turret: 5 },
    turret: true,
    loadouts: [[{ name: "Auto Cannon", shots: 40, arc: "turret" }, { name: "Machine Gun", shots: 200, arc: "turret" }]],
    notes: [{ text: "Its turret carries an autocannon with 40 shots and a machine gun with 200, and fires in any direction (p. 22).", page: 22 }],
  },
  {
    id: "jeep-srm", name: "Jeep (SRM 2)", kind: "jeep", page: 22,
    // Six MP in a turn it does not fire, five in a turn it does; five points of damage kill it (p. 22).
    mp: { move: 6, fire: 5 },
    destroyedBy: 5,
    loadouts: [[{ name: "SRM 2", shots: 5, arc: "any" }]],
    notes: [{ text: "The launcher fires in any direction and carries enough ammunition for 5 shots (p. 22).", page: 22 }],
  },
  {
    id: "jeep-mg", name: "Jeep (machine gun)", kind: "jeep", page: 22,
    mp: { move: 6, fire: 5 },
    destroyedBy: 5,
    loadouts: [[{ name: "Machine Gun", shots: 10, arc: "any" }]],
    notes: [{ text: "The machine gun fires in any direction and carries enough ammunition for 10 shots (p. 22).", page: 22 }],
  },
  {
    id: "squad", name: "Infantry squad", kind: "infantry", page: 23,
    // Nine men, one hex a turn; one point of damage kills the unit (p. 23).
    troopers: 9,
    mp: 1,
    destroyedBy: 1,
    loadouts: [[{ name: "SRM 2", shots: 12, arc: "any" }], [{ name: "Machine Gun", shots: 25, arc: "any" }]],
    notes: [{ text: "A squad is nine men, and carries either a 2-pack short-range missile launcher with 12 shots or one machine gun with 25 (p. 23).", page: 23 }],
  },
];
