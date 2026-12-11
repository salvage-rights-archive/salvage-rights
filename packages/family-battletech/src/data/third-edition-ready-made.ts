// The fourteen BattleMechs the BattleTech, Third Edition (FASA 1604, 1992) box prints on the pre-printed record sheets of its booklet, as
// figures only: the sheet's tonnage, Walking and Jumping MP, heat sinks, armor dot by dot, weapons, rounds of ammunition, printed
// "Technology Base" year and printed Cost (edition-3rd-1992-audit.md s. 10; the booklet's sheets are idx 59 to 72 of the scan and print no
// page number). No sheet text, art or critical-table wording is kept.
//
// Three calls, so a later reader knows what the page images settle and what they do not:
// - **Slots are ours, not the sheet's.** The audit records each weapon's location and no critical slot, so each mount takes the first free
//   slots of its location (rules/third-edition-ready-made.ts), in the order the Weapons Inventory lists it.
// - **Ammunition sits with its weapon** where that location has room, otherwise in the centre torso (the audit records the rounds printed,
//   not which bin holds them). The heat sinks the engine does not hold are placed by the same builder: the audit counts them and gives no place.
// - **The four costs the Master Rules formulas do not reproduce keep the sheet's figure**, and `slips` says in our words how ours comes out
//   (audit s. 6 and s. 12); the other ten reproduce to within 2 C-bills.
import type { MechRecord } from "../rules/mech";
import type { ReadyMadeDesign } from "./master-rules";

/** The book of sheets a design's cite names: the box's booklet of pre-printed sheets, which prints no page number of its own. */
export const THIRD_EDITION_SHEET = "BattleTech, Third Edition, record sheet";

/** [catalog id, location, how many (default 1), rear (default false)]. Each item takes the next free slots of its location. */
export type ReadyPlace = readonly [id: string, location: string, count?: number, rear?: true];

export interface ReadyMadeSpec {
  /** The sheet's place in the booklet, 1 to 14: the sheets print no page number. */
  sheet: number;
  chassis: string;
  model: string;
  tons: number;
  /** Walking MP; the engine rating is the tonnage times it (p. 42). */
  walk: number;
  /** The Jumping MP the sheet's jump boxes count. */
  jump: number;
  /** Every heat sink the sheet's "Total Single Heat Sinks" line counts, the engine's ten free ones included. */
  heatSinks: number;
  armor: MechRecord["armor"];
  /** The actuators the sheet's critical table leaves out (audit s. 10's notes). Absent: both arms are whole. */
  arms?: MechRecord["arms"];
  mounts: readonly ReadyPlace[];
  /** The year beside "Technology Base": a field to sort by, never a date the availability check reads (ruling 29). */
  year: number;
  /** The C-bill total at the foot of the sheet. */
  cost: number;
  /** What the sheet prints where our figures come out another way, in our words. */
  slips?: readonly string[];
}

/** A design's record id: stable, so a saved copy can say which sheet it started from. */
export const readyMadeId = (spec: Pick<ReadyMadeSpec, "model">): string => `third-edition-sheet-${spec.model.toLowerCase()}`;

export const THIRD_EDITION_READY_MADE: readonly ReadyMadeSpec[] = [
  {
    // Medium laser in the center torso, a machine gun in each arm with its rounds in the left.
    sheet: 1, chassis: "Locust", model: "LCT-1V", tons: 20, walk: 8, jump: 0, heatSinks: 10, year: 2499, cost: 1_512_401,
    armor: { HD: { front: 8 }, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 8 }, RL: { front: 8 } },
    // No lower arm or hand: the machine gun sits in the arm's third slot.
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    mounts: [["medium-laser-is", "CT"], ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "LA"]],
  },
  {
    // Both arms carry a machine gun, the laser the right; six jump jets.
    sheet: 2, chassis: "Stinger", model: "STG-3R", tons: 20, walk: 6, jump: 6, heatSinks: 10, year: 2479, cost: 1_615_440,
    armor: { HD: { front: 4 }, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 5 }, RL: { front: 5 } },
    mounts: [["medium-laser-is", "RA"], ["machine-gun-is", "LA"], ["machine-gun-is", "RA"], ["ammo-machine-gun-is", "LA"]],
  },
  {
    // The SRM 2 sits in the left leg with its rounds: two slots of the leg's two.
    sheet: 3, chassis: "Wasp", model: "WSP-1A", tons: 20, walk: 6, jump: 6, heatSinks: 10, year: 2471, cost: 1_646_640,
    armor: { HD: { front: 4 }, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 5 }, RL: { front: 5 } },
    mounts: [["medium-laser-is", "RA"], ["srm-2-is", "LL"], ["ammo-srm-2-is", "LL"]],
  },
  {
    // The large laser and a medium in the right arm, a medium and a machine gun in the left; six jump jets.
    sheet: 4, chassis: "Phoenix Hawk", model: "PXH-1", tons: 45, walk: 6, jump: 6, heatSinks: 10, year: 3025, cost: 4_067_540,
    armor: { HD: { front: 6 }, CT: { front: 23, rear: 5 }, LT: { front: 18, rear: 4 }, RT: { front: 18, rear: 4 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    mounts: [["large-laser-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["machine-gun-is", "LA"], ["machine-gun-is", "RA"], ["ammo-machine-gun-is", "LA"]],
  },
  {
    // PPC in the right arm, LRM 10 and two tons of its rounds in the right torso; five jump jets.
    sheet: 5, chassis: "Griffin", model: "GRF-1N", tons: 55, walk: 5, jump: 5, heatSinks: 12, year: 2492, cost: 4_957_108,
    armor: { HD: { front: 9 }, CT: { front: 20, rear: 7 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 18 }, RL: { front: 18 } },
    mounts: [["ppc-is", "RA"], ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT", 2]],
  },
  {
    // Autocannon 5 in the left torso, LRM 5 in the right, SRM 2 in the head with its rounds in the center torso.
    sheet: 6, chassis: "Shadow Hawk", model: "SHD-2H", tons: 55, walk: 5, jump: 3, heatSinks: 12, year: 2550, cost: 4_539_383,
    armor: { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    mounts: [["ac-5-is", "LT"], ["lrm-5-is", "RT"], ["srm-2-is", "HD"], ["medium-laser-is", "RA"], ["ammo-ac-5-is", "LT"], ["ammo-lrm-5-is", "RT"], ["ammo-srm-2-is", "CT"]],
  },
  {
    // Autocannon 5 in the right arm, SRM 6 in the left torso, medium laser in the head; five jump jets.
    sheet: 7, chassis: "Wolverine", model: "WVR-6R", tons: 55, walk: 5, jump: 5, heatSinks: 12, year: 2932, cost: 4_827_683,
    armor: { HD: { front: 8 }, CT: { front: 20, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    mounts: [["ac-5-is", "RA"], ["srm-6-is", "LT"], ["medium-laser-is", "HD"], ["ammo-ac-5-is", "RA"], ["ammo-srm-6-is", "LT"]],
  },
  {
    // The same pair in each arm, a laser in each side torso; no hand.
    sheet: 8, chassis: "Rifleman", model: "RFL-3N", tons: 60, walk: 4, jump: 0, heatSinks: 10, year: 2505, cost: 4_869_600,
    armor: { HD: { front: 6 }, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 12 }, RL: { front: 12 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: [["large-laser-is", "RA"], ["large-laser-is", "LA"], ["ac-5-is", "LA"], ["ac-5-is", "RA"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"], ["ammo-ac-5-is", "RA"]],
  },
  {
    // An LRM 15 in each arm, an SRM 6 in each leg, a laser and a machine gun in each arm; the rounds with their weapon where the arm holds them.
    sheet: 9, chassis: "Crusader", model: "CRD-3R", tons: 65, walk: 4, jump: 0, heatSinks: 10, year: 3025, cost: 5_547_411,
    armor: { HD: { front: 9 }, CT: { front: 33, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 21 }, RL: { front: 21 } },
    mounts: [
      ["lrm-15-is", "RA"], ["lrm-15-is", "LA"], ["srm-6-is", "LL"], ["srm-6-is", "RL"],
      ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["machine-gun-is", "LA"], ["machine-gun-is", "RA"],
      ["ammo-lrm-15-is", "RA", 2], ["ammo-srm-6-is", "CT"], ["ammo-machine-gun-is", "LA"],
    ],
    slips: ["The sheet prints 5,547,411 C-bills; the audit's check of the borrowed Master Rules formulas comes out 84,000 higher before the tonnage multiplier, so the sheet's own total is kept (audit s. 6 and s. 12). The Third Edition prints no cost rule, so its own rules cannot settle the figure: it is undetermined."],
  },
  {
    // Large laser in the right arm, LRM 15 in the right torso, three mediums and an SRM 2 in the left, two machine guns in the left arm.
    sheet: 10, chassis: "Thunderbolt", model: "TDR-5S", tons: 65, walk: 4, jump: 0, heatSinks: 15, year: 2491, cost: 5_446_761,
    armor: { HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 29 }, RL: { front: 29 } },
    mounts: [
      ["large-laser-is", "RA"], ["lrm-15-is", "RT"], ["medium-laser-is", "LT", 3], ["srm-2-is", "RT"], ["machine-gun-is", "LA", 2],
      ["ammo-lrm-15-is", "RT", 2], ["ammo-srm-2-is", "RT"], ["ammo-machine-gun-is", "LA"],
    ],
    slips: ["The sheet prints 5,446,761 C-bills; the audit's check of the borrowed Master Rules formulas comes out 20,000 lower before the tonnage multiplier, so the sheet's own total is kept (audit s. 6 and s. 12). The Third Edition prints no cost rule, so its own rules cannot settle the figure: it is undetermined."],
  },
  {
    // An LRM 20 in each side torso with four tons of rounds, a laser in each arm, two in the center torso firing to the rear.
    sheet: 11, chassis: "Archer", model: "ARC-2R", tons: 70, walk: 4, jump: 0, heatSinks: 10, year: 2474, cost: 6_384_974,
    armor: { HD: { front: 9 }, CT: { front: 33, rear: 10 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 26 }, RL: { front: 26 } },
    mounts: [["lrm-20-is", "RT"], ["lrm-20-is", "LT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"], ["medium-laser-is", "CT", 2, true], ["ammo-lrm-20-is", "RT", 4]],
  },
  {
    // A PPC in each arm, an SRM 6 and a laser in the right torso, a laser, a small laser and a machine gun in the left, and the same small laser and machine gun mirrored.
    sheet: 12, chassis: "Warhammer", model: "WHM-6R", tons: 70, walk: 4, jump: 0, heatSinks: 18, year: 2515, cost: 6_026_784,
    armor: { HD: { front: 9 }, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 15 }, RL: { front: 15 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: [
      ["ppc-is", "RA"], ["ppc-is", "LA"], ["srm-6-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "LT"],
      ["small-laser-is", "LT"], ["small-laser-is", "RT"], ["machine-gun-is", "LT"], ["machine-gun-is", "RT"],
      ["ammo-srm-6-is", "RT"], ["ammo-machine-gun-is", "LT"],
    ],
    slips: ["The sheet prints 6,026,784 C-bills; the audit's check of the borrowed Master Rules formulas comes out 26,000 higher before the tonnage multiplier, so the sheet's own total is kept (audit s. 6 and s. 12). The Third Edition prints no cost rule, so its own rules cannot settle the figure: it is undetermined."],
  },
  {
    // A PPC and a medium laser in each arm, the autocannon 5 in the right torso; no hand.
    sheet: 13, chassis: "Marauder", model: "MAD-3R", tons: 75, walk: 4, jump: 0, heatSinks: 16, year: 2600, cost: 6_635_125,
    armor: { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 18 }, RL: { front: 18 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["ac-5-is", "RT"], ["ammo-ac-5-is", "RT"]],
  },
  {
    // The PPC in the right arm, two laser pairs in each side torso with one of each pair firing to the rear, a pair of machine guns and the SRM 6 in the left torso.
    sheet: 14, chassis: "Battlemaster", model: "BLR-1G", tons: 85, walk: 4, jump: 0, heatSinks: 18, year: 2830, cost: 8_549_344,
    armor: { HD: { front: 9 }, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 26 }, RL: { front: 26 } },
    mounts: [
      ["ppc-is", "RA"], ["medium-laser-is", "LT", 2], ["medium-laser-is", "LT", 1, true], ["medium-laser-is", "RT", 2], ["medium-laser-is", "RT", 1, true],
      ["machine-gun-is", "LA", 2], ["srm-6-is", "LT"], ["ammo-machine-gun-is", "LA"], ["ammo-srm-6-is", "LT", 2],
    ],
    slips: ["The sheet prints 8,549,344 C-bills; the audit's check of the borrowed Master Rules formulas comes out 26,000 lower before the tonnage multiplier, so the sheet's own total is kept (audit s. 6 and s. 12). The Third Edition prints no cost rule, so its own rules cannot settle the figure: it is undetermined."],
  },
];

/** The fourteen designs as a screen sorts and prints them: id, name, sheet, printed year, printed cost and any slip (figures only). */
export const THIRD_EDITION_READY_MADE_LIST: readonly ReadyMadeDesign[] = THIRD_EDITION_READY_MADE.map((spec) => ({
  id: readyMadeId(spec),
  name: `${spec.model} ${spec.chassis}`,
  sheet: spec.sheet,
  year: spec.year,
  cost: spec.cost,
  book: THIRD_EDITION_SHEET,
  slips: spec.slips,
}));
