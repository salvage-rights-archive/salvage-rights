// Pleiades Mechworks' aerospace designs (r/NormalBattletech posts by u/PleiadesMechworks, CC BY-NC 4.0: credit and licence text in NOTICE.md beside
// this file and THIRD_PARTY.md at the repository root), as figures read from each post's record sheet image. Every figure is the sheet's; where the
// record needs one the sheet does not print, it is ours and the notes say so.
//
// The designs are built under the current AeroTech rules (Total Warfare / TechManual / Strategic Operations) at Fan-made, never OFFICIAL; their book is
// the post itself at page 1. rules/pleiades-aero.ts makes the records.
import type { AeroReadyMadeSpec } from "./aero-ready-made";
import { PLEIADES_AMPHISBAENA } from "./pleiades-books";

/** One item as the sheet places it: [arc, catalog id, tons of ammunition or of an item sold by the ton, "rear" for a wing weapon firing aft]. */
export type PleiadesAeroPlace = readonly [arc: string, id: string, amount?: number, rear?: "rear"];

export interface PleiadesAeroSpec extends Omit<AeroReadyMadeSpec, "edition" | "book" | "page" | "pages" | "source" | "mounts" | "model" | "bays"> {
  family: "aero";
  /** The post's book name (pleiades-books.ts). */
  book: string;
  name: string;
  model: string;
  year: number;
  /** The Battle Value the sheet prints. */
  bv: number;
  mounts: readonly PleiadesAeroPlace[];
  /** The transport bays; a special hold names its cargo. */
  bays: readonly { kind: string; capacity: number; doors: number; cargo?: string }[];
  /** Life boats and escape pods, as the sheet counts them. */
  boats: number;
  pods: number;
  /** Our own short line for the design (shown with it in the list). */
  note: string;
  slips?: readonly string[];
}

const times = (n: number, place: PleiadesAeroPlace): PleiadesAeroPlace[] => Array.from({ length: n }, () => place);

/** One wing's weapons: two PPCs, two machine guns and an SRM 6 forward, two large lasers, two machine guns and an SRM 6 firing aft, each pair of guns and
 * each rack with its own ton or two of ammunition. */
const wing = (arc: "LW" | "RW"): PleiadesAeroPlace[] => [
  ...times(2, [arc, "ppc-is"]),
  ...times(2, [arc, "large-laser-is", undefined, "rear"]),
  ...times(2, [arc, "machine-gun-is"]),
  [arc, "ammo-machine-gun-is", 1],
  ...times(2, [arc, "machine-gun-is", undefined, "rear"]),
  [arc, "ammo-machine-gun-is", 1],
  [arc, "srm-6-is"],
  [arc, "ammo-srm-6-is", 2],
  [arc, "srm-6-is", undefined, "rear"],
  [arc, "ammo-srm-6-is", 2],
];

export const PLEIADES_AERO: readonly PleiadesAeroSpec[] = [
  {
    // Concept Dropship - The Amphisbaena (2026-12-20): the Mechworks' own 8,000-ton aerodyne, built by Coriolis Shipyards. The sheet is a MegaMekLab
    // record sheet; it prints the ammunition in rounds (LRM 20 96, LRM 10 132, each pair of machine guns 200, each SRM 6 30), read here as tons at the
    // rules' shots a ton (16, 11, 1 and 2).
    family: "aero", book: PLEIADES_AMPHISBAENA, name: "Amphisbaena", chassis: "Amphisbaena", model: "", unitType: "dropship", shape: "aerodyne", use: "military",
    year: 3025, bv: 6173, tons: 8000, safe: 3, si: 20, fuelTons: 350,
    armor: { type: "standard", tons: 90, points: { NO: 400, LW: 335, RW: 335, AF: 270 } },
    heatSinks: { type: "single", count: 88 },
    mounts: [
      ...times(8, ["NO", "ppc-is"]),
      ["NO", "lrm-20-is"],
      ["NO", "ammo-lrm-20-is", 16],
      ...times(2, ["NO", "machine-gun-is"]),
      ["NO", "ammo-machine-gun-is", 1],
      ["NO", "srm-6-is"],
      ["NO", "ammo-srm-6-is", 2],
      ...wing("LW"),
      ...wing("RW"),
      ...times(4, ["AF", "large-laser-is"]),
      ["AF", "lrm-10-is"],
      ["AF", "ammo-lrm-10-is", 11],
      ...times(2, ["AF", "machine-gun-is"]),
      ["AF", "ammo-machine-gun-is", 1],
      ["AF", "srm-6-is"],
      ["AF", "ammo-srm-6-is", 2],
      ["AF", "small-laser-is"],
      ["FU", "mash-core-unit-is"],
      ...times(2, ["FU", "mash-added-theater-is"]),
      ["FU", "communications-equipment-is", 15],
      ["FU", "communications-equipment-is", 5],
      ...times(3, ["FU", "field-kitchen-is"]),
      ...times(4, ["FU", "searchlight-is"]),
      ["FU", "cargo-container-is"],
    ],
    crew: 261,
    quarters: { "first-class": 10, officers: 6, crew: 35, steerage: 25 },
    bays: [
      { kind: "mech", capacity: 4, doors: 1 },
      { kind: "mech", capacity: 4, doors: 1 },
      { kind: "fighter", capacity: 3, doors: 1 },
      { kind: "vehicle-heavy", capacity: 2, doors: 1 },
      { kind: "vehicle-light", capacity: 8, doors: 1 },
      { kind: "infantry-jump", capacity: 36, doors: 1 },
      { kind: "cargo", capacity: 1000, doors: 1 },
      { kind: "cargo", capacity: 20, doors: 0, cargo: "liquid" },
      { kind: "cargo", capacity: 20, doors: 0, cargo: "livestock" },
      { kind: "cargo", capacity: 20, doors: 0, cargo: "insulated" },
      { kind: "cargo", capacity: 20, doors: 0, cargo: "refrigerated" },
    ],
    boats: 51,
    pods: 51,
    note:
      "Homebrew by Pleiades Mechworks (u/PleiadesMechworks): the idea and the printed figures. Record sheet read, unit built and checked by the Salvage Rights Archive Team; any figure the sheet leaves out is ours. CC BY-NC 4.0. The sheet prints no year; 3025 is our choice (the era of its technology, and the author places it before 3062), credited to both teams.",
    slips: [
      "The sheet counts a crew of 261 with 10 passengers and 25 marines but prints no quarters; the weight its parts leave (530 tons) houses 76 of them at the rules' weights for quarters. MegaMekLab passes the design because it counts the 21 troopers of each of the 36 jump infantry platoons as bay personnel, which leaves no crew to house. The rules cannot say which figure is the slip (undetermined), so the record keeps the printed crew and spends the 530 tons on quarters for as many as they hold.",
    ],
    notes: {
      sheet:
        "Max Thrust 5, structural integrity 20, 10,500 fuel points, 166 single heat sinks. Crew 261, passengers 10, marines 25, battle armor 0, other 0; 51 life boats and 51 escape pods. Damage thresholds: nose 40, wings 34, aft 27. Heat by arc: nose 90, each wing 24 forward and 20 aft, aft 41. Battle Value 6,173; the sheet prints no cost.",
      bays: "The sheet's bays: two 'Mech bays of 4 with a door each, 3 fighters, 2 heavy and 8 light vehicles, 36 platoons of jump infantry (a door each), 1,000 tons of cargo with one door, and four door-less special holds: 18.2 tons of liquid, 16.6 of livestock, 17.4 insulated and 17.4 refrigerated. MegaMekLab prints what a hold carries; each is a 20-ton hold, which is what the record weighs.",
      quarters:
        "The sheet prints no quarters. The weight its parts leave is 530 tons, which the record spends on quarters: the 10 passengers in first class (the post calls their accommodation luxurious), 6 officers and 35 crew, and the 25 marines in steerage (our choice). The crews of the 'Mech, fighter and vehicle bays live in their bays, whose weight houses them.",
      bv: "The sheet's Battle Value of 6,173 is MegaMekLab's; the app works the design out at 6,269 by the TechManual method. The difference is not a slip of the post.",
      equipment: "Hull equipment as the sheet lists it: MASH with three theaters (the core unit and two added), 20 tons of communications gear (two pieces, 15 and 5 tons, as the rules sell one piece of up to 15), three field kitchens, four searchlights and the 10-ton cargo container the post hides behind a body panel.",
    },
  },
];

/** A design's record id: "pleiades-" and the name in lower-case words. */
export const pleiadesAeroId = (spec: Pick<PleiadesAeroSpec, "name">): string => `pleiades-${spec.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
