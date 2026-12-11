// The twenty-four BattleMechs the BattleTech, Fourth Edition box prints on its record sheets (S2-S14, S19-S29), as figures only: the
// sheet's tonnage, engine rating, heat sinks, armor, placements, printed Technology Base year and printed price (audit 8.1-8.3 of
// `edition-4th-1996-audit.md`). No sheet text, art or critical-table wording is kept; a mount is a catalog id at the sheet's first
// critical slot (zero-based, the sheet's "Roll 1-3" first six then "Roll 4-6"), and Rear marks an "(R)" weapon. The placed heat sinks
// are those the engine does not hold (engine sinks = rating / 25, down, audit 3.4); a standard biped's engine, gyro, cockpit, actuators
// and frame are the layout's, not mounts. Where the app cannot hold what a sheet prints (a structure this book has no rule for, a
// location code that is a slip), the table's figure is stored and `slips` says what the sheet prints in our words (owner ruling 15).
import { corrected } from "./print-correction";
import type { MechRecord } from "../rules/mech";
import type { ReadyMadeDesign } from "./master-rules";

/** [catalog id, first slot, count (default 1), rear (default false)]. */
export type Place = readonly [id: string, slot: number, count?: number, rear?: true];

export interface ReadyMadeSpec {
  /** The page of the box's sheets PDF: the sheets print no page number (S 1 is the blank sheet, S 2 the first 'Mech). */
  sheet: number;
  chassis: string;
  model: string;
  /** The variants the summary cards and the scenarios print where they differ from the sheet's title. */
  aliases?: readonly string[];
  tons: number;
  engine: number;
  /** Every heat sink the card counts, those in the engine included. */
  heatSinks: number;
  armor: MechRecord["armor"];
  arms?: MechRecord["arms"];
  mounts: Partial<Record<keyof MechRecord["armor"], readonly Place[]>>;
  /** The year the sheet prints beside "Technology Base": a field to sort by, not a date the availability check reads (ruling 29). */
  year: number;
  /** The C-bill total the sheet prints under its critical hit table. */
  cost: number;
  /** What the sheet prints where the app holds the table's figure instead, in our words. */
  slips?: readonly string[];
}

/** The title the sheets carry when a record cites them (the box's book of record sheets). */
export const FOURTH_EDITION_SHEETS = "FASA 1604 box record sheets";
/** The box and sheet a design's OFFICIAL mark names: "FASA 1604 box, sheet S 2". */
export const sheetNote = (sheet: number): string => `FASA 1604 box, sheet S ${String(sheet)}`;
/** A design's record id: stable, so a saved copy can say which design it started from. */
export const readyMadeId = (spec: Pick<ReadyMadeSpec, "model">): string => `fourth-edition-box-${spec.model.toLowerCase()}`;

export const FOURTH_EDITION_READY_MADE: readonly ReadyMadeSpec[] = [
  {
    // S2: SRM 6 in the center torso with its ammunition in the left, the SRM 4 and its bin in the right.
    sheet: 2, chassis: "Commando", model: "COM-2D", tons: 25, engine: 150, heatSinks: 10, year: 2463, cost: 1_891_250,
    armor: { HD: { front: 6 }, CT: { front: 8, rear: 4 }, LT: { front: 6, rear: 3 }, RT: { front: 6, rear: 3 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 8 }, RL: { front: 8 } },
    mounts: {
      LA: [["medium-laser-is", 4]],
      LT: [["heat-sink-is", 0], ["heat-sink-is", 1], ["ammo-srm-6-is", 2]],
      RT: [["heat-sink-is", 0], ["heat-sink-is", 1], ["ammo-srm-4-is", 2]],
      RA: [["srm-4-is", 4]],
      CT: [["srm-6-is", 10]],
    },
  },
  {
    // S3: eight jump jets, four in each side torso; the tenth sink sits in the head.
    sheet: 3, chassis: "Spider", model: "SDR-5V", tons: 30, engine: 240, heatSinks: 10, year: 2650, cost: 2_984_540,
    armor: { HD: { front: 6 }, CT: { front: 8, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 5 }, RA: { front: 5 }, LL: { front: 6 }, RL: { front: 6 } },
    mounts: {
      HD: [["heat-sink-is", 3]],
      LT: [["jump-jet-is", 0, 4]],
      RT: [["jump-jet-is", 0, 4]],
      CT: [["medium-laser-is", 10, 2]],
    },
  },
  {
    // S4: no lower arm or hand actuators; two lasers in each arm, a jet in the center torso.
    sheet: 4, chassis: "Jenner", model: "JR7-D", tons: 35, engine: 245, heatSinks: 10, year: 2784, cost: 3_198_376,
    armor: { HD: { front: 7 }, CT: { front: 10, rear: 3 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 6 }, RL: { front: 6 } },
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    mounts: {
      HD: [["heat-sink-is", 3]],
      LA: [["medium-laser-is", 2, 2]],
      LT: [["jump-jet-is", 0, 2]],
      RT: [["jump-jet-is", 0, 2], ["ammo-srm-4-is", 2]],
      RA: [["medium-laser-is", 2, 2]],
      CT: [["jump-jet-is", 10], ["srm-4-is", 11]],
    },
    slips: [corrected("The summary card prints the second pair of jump jets in the right torso twice; the sheet has them in the left torso, and the sheet's place is kept.")],
  },
  {
    // S5: PPC in the right arm, SRM 4 in the center torso, eleven heat sinks in the legs and torsos.
    sheet: 5, chassis: "Panther", model: "PNT-9R", tons: 35, engine: 140, heatSinks: 13, year: 2739, cost: 2_485_711,
    armor: { HD: { front: 9 }, CT: { front: 14, rear: 7 }, LT: { front: 10, rear: 5 }, RT: { front: 10, rear: 5 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 12 }, RL: { front: 12 } },
    mounts: {
      LT: [["heat-sink-is", 0, 4], ["ammo-srm-4-is", 4]],
      RT: [["heat-sink-is", 0, 4]],
      RA: [["ppc-is", 4]],
      CT: [["srm-4-is", 10]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
    },
    slips: [
      corrected("The sheet prints \"Endo Steel\" in both legs' fifth and sixth slots, where its card puts two jump jets each and its four Jumping MP need them; the jets are recorded there, and the structure is plain 3.5 tons (the card's figure), as the box has no Endo Steel rule."),
    ],
  },
  {
    // S6: three jets in each side torso and one in the center; the laser sits where a hand would.
    sheet: 6, chassis: "Assassin", model: "ASN-21", tons: 40, engine: 280, heatSinks: 10, year: 2980, cost: 3_765_814,
    armor: { HD: { front: 8 }, CT: { front: 12, rear: 4 }, LT: { front: 10, rear: 2 }, RT: { front: 10, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 6 }, RL: { front: 6 } },
    arms: { RA: { lowerArm: true, hand: false } },
    mounts: {
      LT: [["srm-2-is", 0], ["ammo-srm-2-is", 1], ["jump-jet-is", 2, 3]],
      RT: [["lrm-5-is", 0], ["ammo-lrm-5-is", 1], ["jump-jet-is", 2, 3]],
      RA: [["medium-laser-is", 3]],
      CT: [["jump-jet-is", 10]],
    },
  },
  {
    // S7: no lower arm or hand actuators; a laser in each side torso, the small laser in the center.
    sheet: 7, chassis: "Cicada", model: "CDA-2A", tons: 40, engine: 320, heatSinks: 10, year: 2840, cost: 3_705_218,
    armor: { HD: { front: 9 }, CT: { front: 11, rear: 6 }, LT: { front: 6, rear: 3 }, RT: { front: 6, rear: 3 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 6 }, RL: { front: 6 } },
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    mounts: { LT: [["medium-laser-is", 0]], RT: [["medium-laser-is", 0]], CT: [["small-laser-is", 10]] },
  },
  {
    // S8: the autocannon across the arm's four cells, jets in both torsos and both legs.
    sheet: 8, chassis: "Clint", model: "CLNT-2-3T", tons: 40, engine: 240, heatSinks: 10, year: 2507, cost: 3_572_380,
    armor: { HD: { front: 9 }, CT: { front: 11, rear: 4 }, LT: { front: 6, rear: 4 }, RT: { front: 6, rear: 4 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 8 }, RL: { front: 8 } },
    arms: { RA: { lowerArm: true, hand: false } },
    mounts: {
      LT: [["jump-jet-is", 0], ["medium-laser-is", 1]],
      RT: [["jump-jet-is", 0], ["heat-sink-is", 1], ["ammo-ac-5-is", 2]],
      RA: [["ac-5-is", 3]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
      CT: [["medium-laser-is", 10]],
    },
  },
  {
    // S9: the sheet prints the autocannon's location "RI", a slip for RT (the quick-start sheet has RT).
    sheet: 9, chassis: "Hermes II", model: "HER-2S", tons: 40, engine: 240, heatSinks: 10, year: 2798, cost: 3_165_680,
    armor: { HD: { front: 9 }, CT: { front: 17, rear: 6 }, LT: { front: 14, rear: 5 }, RT: { front: 14, rear: 5 }, LA: { front: 11 }, RA: { front: 11 }, LL: { front: 14 }, RL: { front: 14 } },
    arms: { LA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["flamer-is", 3]],
      LT: [["heat-sink-is", 0], ["ammo-ac-5-is", 1]],
      RT: [["ac-5-is", 0]],
      RA: [["medium-laser-is", 4]],
    },
    slips: [corrected("The sheet prints the autocannon in \"RI\", which is no location; it is recorded in the right torso, where the quick-start sheet has it.")],
  },
  {
    // S10: two LRM 10s (a bin each), a laser in the head and each arm, jets in both legs.
    sheet: 10, chassis: "Whitworth", model: "WTH-1", aliases: ["WHT-1"], tons: 40, engine: 160, heatSinks: 10, year: 2610, cost: 2_912_934,
    armor: { HD: { front: 9 }, CT: { front: 16, rear: 7 }, LT: { front: 12, rear: 6 }, RT: { front: 12, rear: 6 }, LA: { front: 12 }, RA: { front: 12 }, LL: { front: 18 }, RL: { front: 18 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: {
      HD: [["medium-laser-is", 3]],
      LA: [["medium-laser-is", 3]],
      RA: [["medium-laser-is", 3]],
      LT: [["heat-sink-is", 0, 2], ["lrm-10-is", 2], ["ammo-lrm-10-is", 4]],
      RT: [["heat-sink-is", 0, 2], ["lrm-10-is", 2], ["ammo-lrm-10-is", 4]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
    },
  },
  {
    // S11: nine of the sixteen sinks in slots; two of the four jets in the center torso.
    sheet: 11, chassis: "Vindicator", model: "VND-1R", tons: 45, engine: 180, heatSinks: 16, year: 2826, cost: 3_181_083,
    armor: { HD: { front: 9 }, CT: { front: 18, rear: 9 }, LT: { front: 16, rear: 6 }, RT: { front: 16, rear: 6 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 18 }, RL: { front: 18 } },
    // The PPC fills the arm's fourth to sixth slots, where the hand actuator would be.
    arms: { RA: { lowerArm: true, hand: false } },
    mounts: {
      HD: [["medium-laser-is", 3]],
      LA: [["small-laser-is", 4]],
      LT: [["heat-sink-is", 0, 4], ["lrm-5-is", 4], ["ammo-lrm-5-is", 5]],
      RT: [["heat-sink-is", 0, 5]],
      RA: [["ppc-is", 3]],
      CT: [["jump-jet-is", 10, 2]],
      LL: [["jump-jet-is", 4]],
      RL: [["jump-jet-is", 4]],
    },
  },
  {
    // S12: no hand actuators; the AC/10 across seven cells of the right arm.
    sheet: 12, chassis: "Enforcer", model: "ENF-4R", tons: 50, engine: 200, heatSinks: 12, year: 2777, cost: 3_536_876,
    armor: { HD: { front: 9 }, CT: { front: 23, rear: 4 }, LT: { front: 17, rear: 3 }, RT: { front: 17, rear: 3 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 20 }, RL: { front: 20 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["large-laser-is", 3]],
      LT: [["heat-sink-is", 0, 2], ["small-laser-is", 2]],
      RT: [["heat-sink-is", 0, 2], ["ammo-ac-10-is", 2]],
      RA: [["ac-10-is", 3]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
    },
    slips: [corrected("The sheet prints the large laser's short range as 6; the table (p. 45) and the other sheets give 5, and the table's figure is kept.")],
  },
  {
    // S13: the AC/20 across the torso's ten cells, two bins in the left.
    sheet: 13, chassis: "Hunchback", model: "HBK-4G", tons: 50, engine: 200, heatSinks: 13, year: 2572, cost: 3_467_876,
    armor: { HD: { front: 9 }, CT: { front: 26, rear: 5 }, LT: { front: 20, rear: 4 }, RT: { front: 20, rear: 4 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 20 }, RL: { front: 20 } },
    mounts: {
      HD: [["small-laser-is", 3]],
      LA: [["medium-laser-is", 4]],
      RA: [["medium-laser-is", 4]],
      LT: [["ammo-ac-20-is", 0, 2]],
      RT: [["ac-20-is", 0]],
      CT: [["heat-sink-is", 10]],
      LL: [["heat-sink-is", 4, 2]],
      RL: [["heat-sink-is", 4, 2]],
    },
  },
  {
    // S14: the arms have no lower arm or hand; an LRM 15 in each, a bin with each.
    sheet: 14, chassis: "Trebuchet", model: "TBT-5N", tons: 50, engine: 250, heatSinks: 10, year: 2780, cost: 4_239_501,
    armor: { HD: { front: 9 }, CT: { front: 22, rear: 7 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    // The right arm's fourth slot is the first of its two lasers; the left arm keeps its hand.
    arms: { RA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["lrm-15-is", 4], ["medium-laser-is", 7]],
      RA: [["medium-laser-is", 3, 2]],
      LT: [["ammo-lrm-15-is", 0]],
      RT: [["lrm-15-is", 0], ["ammo-lrm-15-is", 3]],
    },
  },
  {
    // S19: two LRM 10s and two SRM 2s, a bin with each; five jets, two in each leg and one in the center torso.
    sheet: 19, chassis: "Dervish", model: "DV-6M", tons: 55, engine: 275, heatSinks: 10, year: 2520, cost: 4_980_668,
    armor: { HD: { front: 8 }, CT: { front: 20, rear: 4 }, LT: { front: 15, rear: 4 }, RT: { front: 15, rear: 4 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["medium-laser-is", 3], ["srm-2-is", 4], ["ammo-srm-2-is", 5]],
      RA: [["medium-laser-is", 3], ["srm-2-is", 4], ["ammo-srm-2-is", 5]],
      LT: [["lrm-10-is", 0], ["ammo-lrm-10-is", 2]],
      RT: [["lrm-10-is", 0], ["ammo-lrm-10-is", 2]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
      CT: [["jump-jet-is", 10]],
    },
  },
  {
    // S20: the laser in the left torso fires to the rear, as the sheet's "(R)" prints it.
    sheet: 20, chassis: "Dragon", model: "DRG-1N", tons: 60, engine: 300, heatSinks: 10, year: 2754, cost: 4_293_501,
    armor: { HD: { front: 9 }, CT: { front: 27, rear: 12 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 18 }, RL: { front: 18 } },
    // Both arms print a weapon in their fourth slot (the laser left, the autocannon right), so neither has a hand.
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["medium-laser-is", 4]],
      LT: [["medium-laser-is", 0, 1, true], ["ammo-lrm-10-is", 1, 2]],
      RT: [["ammo-ac-5-is", 0, 2]],
      RA: [["ac-5-is", 3]],
      CT: [["lrm-10-is", 10]],
    },
  },
  {
    // S21: two jets in each side torso and one in the center; two of the right torso's lasers fire to the rear.
    sheet: 21, chassis: "Quickdraw", model: "QKD-4G", aliases: ["QKG-4D"], tons: 60, engine: 300, heatSinks: 13, year: 2779, cost: 5_514_560,
    armor: { HD: { front: 9 }, CT: { front: 17, rear: 8 }, LT: { front: 14, rear: 7 }, RT: { front: 14, rear: 7 }, LA: { front: 11 }, RA: { front: 11 }, LL: { front: 15 }, RL: { front: 15 } },
    mounts: {
      HD: [["heat-sink-is", 3]],
      LA: [["medium-laser-is", 4]],
      RA: [["medium-laser-is", 4]],
      LT: [["jump-jet-is", 0, 2], ["lrm-10-is", 2], ["ammo-lrm-10-is", 4]],
      RT: [["jump-jet-is", 0, 2], ["medium-laser-is", 2, 2, true], ["ammo-srm-4-is", 4]],
      CT: [["jump-jet-is", 10], ["srm-4-is", 11]],
    },
  },
  {
    // S22: no lower arm or hand actuators; an LRM 15 in each arm, two jets in each side torso, two lasers in the center.
    sheet: 22, chassis: "Catapult", model: "CPLT-C1", tons: 65, engine: 260, heatSinks: 15, year: 2561, cost: 5_790_126,
    armor: { HD: { front: 9 }, CT: { front: 24, rear: 11 }, LT: { front: 19, rear: 8 }, RT: { front: 19, rear: 8 }, LA: { front: 13 }, RA: { front: 13 }, LL: { front: 18 }, RL: { front: 18 } },
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    mounts: {
      HD: [["heat-sink-is", 3]],
      LA: [["lrm-15-is", 2]],
      RA: [["lrm-15-is", 2]],
      LT: [["jump-jet-is", 0, 2], ["medium-laser-is", 2], ["ammo-lrm-15-is", 3]],
      RT: [["jump-jet-is", 0, 2], ["medium-laser-is", 2], ["ammo-lrm-15-is", 3]],
      LL: [["heat-sink-is", 4, 2]],
      RL: [["heat-sink-is", 4, 2]],
      CT: [["medium-laser-is", 10, 2]],
    },
  },
  {
    // S23: the arms have no lower arm or hand; autocannon 5s and 2s in each arm.
    sheet: 23, chassis: "Jagermech", model: "JM6-S", aliases: ["JagerMech"], tons: 65, engine: 260, heatSinks: 10, year: 2890, cost: 5_248_926,
    armor: { HD: { front: 9 }, CT: { front: 16, rear: 5 }, LT: { front: 13, rear: 3 }, RT: { front: 13, rear: 3 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 11 }, RL: { front: 11 } },
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
    mounts: {
      LA: [["ac-5-is", 2], ["ac-2-is", 6]],
      RA: [["ac-5-is", 2], ["ac-2-is", 6]],
      LT: [["medium-laser-is", 0], ["ammo-ac-5-is", 1]],
      RT: [["medium-laser-is", 0], ["ammo-ac-5-is", 1]],
      CT: [["ammo-ac-2-is", 10]],
    },
  },
  {
    // S24: eleven of the twenty-two sinks in slots; the large laser in the center torso, the LRM 5 in the head.
    sheet: 24, chassis: "Grasshopper", model: "GHR-5H", tons: 70, engine: 280, heatSinks: 22, year: 2786, cost: 6_024_574,
    armor: { HD: { front: 9 }, CT: { front: 30, rear: 13 }, LT: { front: 20, rear: 10 }, RT: { front: 20, rear: 10 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 26 }, RL: { front: 26 } },
    mounts: {
      HD: [["lrm-5-is", 3]],
      LA: [["heat-sink-is", 4], ["medium-laser-is", 5]],
      RA: [["heat-sink-is", 4], ["medium-laser-is", 5]],
      LT: [["heat-sink-is", 0, 5], ["medium-laser-is", 5]],
      RT: [["heat-sink-is", 0, 4], ["medium-laser-is", 4], ["ammo-lrm-5-is", 5]],
      LL: [["jump-jet-is", 4, 2]],
      RL: [["jump-jet-is", 4, 2]],
      CT: [["large-laser-is", 10]],
    },
  },
  {
    // S25: nineteen of the twenty-eight sinks in slots, spread through both torsos and the right arm.
    sheet: 25, chassis: "Awesome", model: "AWS-8Q", tons: 80, engine: 240, heatSinks: 28, year: 2665, cost: 6_598_170,
    armor: { HD: { front: 9 }, CT: { front: 30, rear: 19 }, LT: { front: 24, rear: 10 }, RT: { front: 24, rear: 10 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 33 }, RL: { front: 33 } },
    // The right arm's PPC fills its fourth to sixth slots, where the hand would be.
    arms: { RA: { lowerArm: true, hand: false } },
    mounts: {
      HD: [["small-laser-is", 3]],
      LT: [["ppc-is", 0], ["heat-sink-is", 3, 5]],
      RT: [["ppc-is", 0], ["heat-sink-is", 3, 3]],
      RA: [["ppc-is", 3], ["heat-sink-is", 6, 5]],
      LL: [["heat-sink-is", 4, 2]],
      RL: [["heat-sink-is", 4, 2]],
      CT: [["heat-sink-is", 10, 2]],
    },
  },
  {
    // S26: no hand in the left arm; the medium laser in the left torso fires to the rear.
    sheet: 26, chassis: "Zeus", model: "ZEU-6S", tons: 80, engine: 320, heatSinks: 17, year: 2439, cost: 7_617_901,
    armor: { HD: { front: 9 }, CT: { front: 26, rear: 9 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 24 }, RL: { front: 24 } },
    // Both autocannons fill the arms' fourth slot: no hand in either.
    arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    mounts: {
      LA: [["ac-5-is", 3], ["ammo-ac-5-is", 7]],
      LT: [["large-laser-is", 0], ["medium-laser-is", 2, 1, true]],
      RT: [["ammo-lrm-15-is", 0]],
      RA: [["lrm-15-is", 3]],
      CT: [["heat-sink-is", 10], ["medium-laser-is", 11]],
      LL: [["heat-sink-is", 4, 2]],
      RL: [["heat-sink-is", 4, 2]],
    },
  },
  {
    // S27: the AC/20 across the right torso's ten cells with two bins; two more bins in the left.
    sheet: 27, chassis: "Cyclops", model: "CP-10-Z", tons: 90, engine: 360, heatSinks: 12, year: 2710, cost: 9_375_360,
    armor: { HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 17 }, RL: { front: 17 } },
    mounts: {
      LA: [["medium-laser-is", 4]],
      RA: [["medium-laser-is", 4]],
      LT: [["lrm-10-is", 0], ["ammo-ac-20-is", 2, 2], ["ammo-lrm-10-is", 4]],
      RT: [["ac-20-is", 0], ["ammo-ac-20-is", 10, 2]],
      CT: [["srm-4-is", 10], ["ammo-srm-4-is", 11]],
    },
  },
  {
    // S28: one sink beyond the engine's fifteen, in the right leg.
    sheet: 28, chassis: "Banshee", model: "BNC-3E", tons: 95, engine: 380, heatSinks: 16, year: 2475, cost: 9_530_854,
    armor: { HD: { front: 9 }, CT: { front: 40, rear: 17 }, LT: { front: 30, rear: 10 }, RT: { front: 30, rear: 10 }, LA: { front: 21 }, RA: { front: 21 }, LL: { front: 26 }, RL: { front: 26 } },
    mounts: {
      HD: [["small-laser-is", 3]],
      LT: [["ac-5-is", 0], ["ammo-ac-5-is", 4]],
      RT: [["ppc-is", 0]],
      RL: [["heat-sink-is", 4]],
    },
  },
  {
    // S29: the two center-torso medium lasers fire to the rear; eight sinks beyond the engine's twelve.
    sheet: 29, chassis: "Atlas", model: "AS7-D", tons: 100, engine: 300, heatSinks: 20, year: 2751, cost: 9_682_000,
    armor: { HD: { front: 9 }, CT: { front: 47, rear: 14 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: { front: 34 }, RA: { front: 34 }, LL: { front: 41 }, RL: { front: 41 } },
    mounts: {
      HD: [["heat-sink-is", 3]],
      LA: [["heat-sink-is", 4], ["medium-laser-is", 5]],
      RA: [["heat-sink-is", 4], ["medium-laser-is", 5]],
      LT: [["heat-sink-is", 0], ["lrm-20-is", 1], ["srm-6-is", 6], ["ammo-lrm-20-is", 8, 2], ["ammo-srm-6-is", 10]],
      RT: [["ac-20-is", 0], ["ammo-ac-20-is", 10, 2]],
      CT: [["medium-laser-is", 10, 2, true]],
      LL: [["heat-sink-is", 4, 2]],
      RL: [["heat-sink-is", 4, 2]],
    },
  },
];

/** The 24 designs as a screen sorts and prints them: id, name, sheet, printed year, printed price and any slip (figures only). */
export const FOURTH_EDITION_READY_MADE_LIST: readonly ReadyMadeDesign[] = FOURTH_EDITION_READY_MADE.map((spec) => ({
  id: readyMadeId(spec),
  name: `${spec.model} ${spec.chassis}`,
  aliases: spec.aliases,
  sheet: spec.sheet,
  year: spec.year,
  cost: spec.cost,
  // The box's book of sheets, so a record's cite is read as the design's own and no other edition's sheet of the same number is (facts.ts).
  book: FOURTH_EDITION_SHEETS,
  slips: spec.slips,
}));
