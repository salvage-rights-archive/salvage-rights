// The ready-made units the AeroTech editions' own books print, as figures a screen lists and a record is built from: the three DropShips and the
// seven fighters AeroTech (FASA 1609, 1986) prints (pp. 29-31, p. 34 and the worked Vulcan of pp. 32-33), the EST-R3 Eisensturm of AeroTech 2 (FASA 1718,
// worked through pp. 42-49) and the Eisensturm and the Mjolnir of AeroTech 2: Revised Edition (FanPro 35011, pp. 69-70). Every figure was read on the page
// images; nothing of a book's text or art is kept, and what a record cannot hold (an overthrust rating, a component table, the fire factors) is in
// our own words on the record's notes. Where a page's print is wrong and no errata covers it, the figure the rules need is stored and `slips` says so as "Corrected from the original print: ..."
// (`corrected`, data/print-correction.ts); where the rules cannot settle it the printed figure is kept and the slip says "undetermined". What the record cannot hold is a note, not a slip.
//
// Left out on purpose (the list says so on the owner's decisions): the BattleTech Manual (1987) prints three DropShip sheets that another branch builds as
// fixed units; its fighter chapter and the Compendium's (1990) print rules, no design; BattleSpace's catalog is held on its own section (data/battlespace-catalog.ts: weapon classes
// by arc), not here. AeroTech 2: Record Sheets (FanPro 10973) prints about three hundred filled sheets: its designs are taken tranche by tranche, by the
// book each was first printed in, in data/aero-record-sheets.ts (the plan is .superpowers/at2-record-sheets-plan.md in the main working copy).
import { AT2RS_BOOK, TRANCHE2_SHEETS, TRO3025_SHEETS } from "./aero-record-sheets";
import type { SheetFigures } from "./aero-record-sheets";
import type { ReadyMadeDesign } from "./master-rules";
import { corrected } from "./print-correction";

export const AT1_BOOK = "AeroTech";
export const AT2_BOOK = "AeroTech 2";
export const AT2R_BOOK = "AeroTech 2: Revised Edition";

/** [arc, catalog id, tons (ammunition: the tons of the bin)]. */
export type AeroPlace = readonly [arc: string, id: string, amount?: number];

export interface AeroReadyMadeSpec {
  /** The AeroTech edition the design is offered under (data/aero.ts). */
  edition: string;
  book: string;
  /** The printed page of the design (its first page where it runs over two). */
  page: number;
  /** The pages the design is read from, where they are more than the one. */
  pages?: string;
  chassis: string;
  model: string;
  unitType: "aerospace-fighter" | "conventional-fighter" | "small-craft" | "dropship" | "jumpship" | "warship";
  shape?: "aerodyne" | "spheroid";
  use?: "civilian" | "military";
  /** The year the book gives, where it gives one. */
  year?: number;
  techBase?: "inner-sphere" | "clan";
  tons: number;
  /** Safe Thrust (AeroTech 1986's Thrust). */
  safe: number;
  si?: number;
  engine?: string;
  /** A conventional fighter built with vertical or short takeoff equipment (the sheet says "with VSTOL"). */
  vstol?: boolean;
  fuelTons: number;
  armor: { type: string; tons: number; points: Readonly<Record<string, number>> };
  /** The heat sinks added beyond the engine's free ones. */
  heatSinks: { type: string; count: number };
  mounts: readonly AeroPlace[];
  systems?: Readonly<Record<string, number>>;
  crew?: number;
  bays?: readonly { kind: string; capacity: number; doors: number }[];
  quarters?: Readonly<Record<string, number>>;
  /** The book a design of a record-sheet book was first printed in, where the list groups by it (AeroTech 2: Record Sheets: "TRO 3025"). */
  source?: string;
  /** What the sheet prints beside the design (Max Thrust, structural integrity, fuel points, weapon heat, heat sinks, Battle Value, cost), kept to hold the record to. */
  figures?: SheetFigures;
  /** What the record has no field for, in our words. */
  notes?: Readonly<Record<string, string>>;
  /** What the page prints where the app's figure comes out another way, in our words: a line made with `corrected` where the rules settle it, else the printed figure kept and called undetermined. */
  slips?: readonly string[];
}

const times = (n: number, place: AeroPlace): AeroPlace[] => Array.from({ length: n }, () => place);
/** One arc's items as [count, catalog id] pairs. */
const at = (arc: string, ...items: readonly (readonly [number, string])[]): AeroPlace[] => items.flatMap(([count, id]) => times(count, [arc, id]));
const ML = "medium-laser-is";
const LL = "large-laser-is";

/** The standard set of one arc of the Mjolnir: four ER large lasers, two LRM-20 and two SRM-6 racks (AeroTech 2: Revised Edition p. 70). */
const MJOLNIR_STANDARD = (arc: string): AeroPlace[] => [...times(4, [arc, "er-large-laser-is"]), ...times(2, [arc, "lrm-20-is"]), ...times(2, [arc, "srm-6-is"])];

export const AERO_READY_MADE: readonly AeroReadyMadeSpec[] = [
  // ---- AeroTech (1986): the fighter page and the Vulcan ----------------------------------------------------------------------------
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Sabre", model: "", unitType: "aerospace-fighter", tons: 25, safe: 11, fuelTons: 5,
    armor: { type: "standard", tons: 4, points: { CP: 10, NO: 15, LW: 10, RW: 10, FU: 19, EN: 10 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["NO", ML], ["LW", ML], ["RW", ML]],
    notes: { printed: "Overthrust 17. The sheet gives the engine as rated 250; the rating its thrust needs is 225 (25 tons times 9), and the 10 tons it prints are the 225's." },
    slips: [corrected("the page prints the engine as rated 250, but 25 tons at Thrust 11 needs a 225 (the Engine Table, p. 33, gives a 225 the 10 tons the sheet prints; a 250 would weigh 12.5), so the record stores the 225.")],
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Centurion", model: "", unitType: "aerospace-fighter", tons: 30, safe: 10, fuelTons: 5,
    armor: { type: "standard", tons: 7.5, points: { CP: 15, NO: 27, LW: 19, RW: 19, FU: 30, EN: 20 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["NO", ML], ["LW", ML], ["RW", ML]],
    notes: { printed: "Overthrust 15." },
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Lightning", model: "", unitType: "aerospace-fighter", tons: 50, safe: 6, fuelTons: 5,
    armor: { type: "standard", tons: 10.5, points: { CP: 13, NO: 54, LW: 25, RW: 25, FU: 38, EN: 23 } },
    heatSinks: { type: "single", count: 3 },
    mounts: [["NO", "ac-20-is"], ["NO", "ammo-ac-20-is", 2], ["AF", ML], ["NO", ML], ["LW", ML], ["RW", ML]],
    notes: { printed: "Overthrust 9; the ammunition is marked 10 shots." },
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Hellcat", model: "", unitType: "aerospace-fighter", tons: 60, safe: 6, fuelTons: 5,
    armor: { type: "standard", tons: 10.5, points: { CP: 15, NO: 42, LW: 30, RW: 30, FU: 38, EN: 23 } },
    heatSinks: { type: "single", count: 10 },
    mounts: [["NO", LL], ["LW", LL], ["RW", LL], ["NO", ML], ["NO", ML], ["RW", ML], ["LW", ML], ["AF", ML]],
    notes: { printed: "Overthrust 9." },
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Eagle", model: "", unitType: "aerospace-fighter", tons: 75, safe: 6, fuelTons: 5,
    armor: { type: "standard", tons: 14, points: { CP: 14, NO: 60, LW: 35, RW: 35, FU: 67, EN: 23 } },
    heatSinks: { type: "single", count: 15 },
    mounts: [["NO", LL], ["LW", LL], ["RW", LL], ["NO", ML], ["LW", ML], ["RW", ML], ["AF", ML]],
    notes: { printed: "Overthrust 9." },
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 34, chassis: "Thunderbird", model: "", unitType: "aerospace-fighter", tons: 100, safe: 5, fuelTons: 5,
    armor: { type: "standard", tons: 14, points: { CP: 14, NO: 60, LW: 35, RW: 35, FU: 67, EN: 23 } },
    heatSinks: { type: "single", count: 15 },
    mounts: [["NO", LL], ["LW", LL], ["RW", LL], ["LW", "lrm-20-is"], ["RW", "lrm-20-is"], ["LW", "ammo-lrm-20-is", 2], ["RW", "ammo-lrm-20-is", 2], ["AF", ML], ["AF", ML], ["NO", ML], ["LW", ML], ["RW", ML]],
    notes: { printed: "Overthrust 8; each LRM-20 bin is marked 12 shots." },
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 33, pages: "32-33", chassis: "Vulcan", model: "", unitType: "aerospace-fighter", tons: 80, safe: 5, fuelTons: 5,
    armor: { type: "standard", tons: 13.5, points: { CP: 15, NO: 55, LW: 36, RW: 36, FU: 63, EN: 23 } },
    heatSinks: { type: "single", count: 10 },
    mounts: [["NO", ML], ["NO", LL], ["NO", "srm-6-is"], ["NO", "ammo-srm-6-is"], ["LW", "ac-10-is"], ["LW", "ammo-ac-10-is"], ["RW", "ac-10-is"], ["RW", "ammo-ac-10-is"], ["AF", ML]],
    notes: { printed: "Overthrust 8. The book's worked example: the Vulcan of the design chapter, with the sheet's armor divided as the text gives it." },
    slips: ["The text buys 13.5 tons of armor (216 points) and divides it into 228 points over the six areas, the cockpit's 10 free points included, two over the 226 the tons and the cockpit give. The rules cannot say which area is two too high (undetermined), so the record keeps the printed figures."],
  },
  // ---- AeroTech (1986): the three DropShips ----------------------------------------------------------------------------------------
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 29, chassis: "Leopard", model: "", unitType: "dropship", shape: "aerodyne", use: "military", tons: 1700, safe: 4, si: 7, fuelTons: 123,
    armor: { type: "standard", tons: 30, points: { NO: 100, RW: 90, LW: 90, FU: 140, EN: 60 } },
    heatSinks: { type: "single", count: 64 },
    mounts: [
      ...at("NO", [2, "ppc-is"], [1, "lrm-20-is"], [3, ML]),
      ...at("LW", [1, "lrm-20-is"], [1, ML], [2, LL]),
      ...at("RW", [1, "lrm-20-is"], [1, ML], [2, LL]),
      ...at("AF", [2, ML], [1, LL]),
    ],
    notes: {
      printed:
        "Overthrust 6. Carries four 'Mechs (600 tons of cocoons) and two fighters (300), 15 people (150 tons), four doors, a 13-ton bridge and 360 tons of engines; fuel at 10 thrust points a ton. Fire factors: nose 5, wings 3, aft 2. A CV version carries six fighters. The wing group is read as each wing's, which is what brings the list to the printed totals.",
    },
    slips: ["The list of weapons prints no ammunition for its three LRM-20 racks, and the 60 tons it gives the weapons are 16 under what the Weapons Table makes of the list (76), with nothing left in the 1,700 tons for ammunition. The rules cannot say which figure is wrong (undetermined), so the record keeps the list and carries no ammunition, as the page does."],
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 30, chassis: "Union", model: "", unitType: "dropship", shape: "spheroid", use: "military", tons: 3500, safe: 3, si: 11, fuelTons: 209,
    armor: { type: "standard", tons: 40, points: { NO: 140, RS: 140, LS: 140, FU: 180, EN: 60 } },
    heatSinks: { type: "single", count: 27 },
    mounts: [
      ...at("NO", [2, "ac-5-is"], [2, "lrm-20-is"], [2, ML], [1, "ppc-is"]),
      ...at("FL", [2, "ac-5-is"], [2, "lrm-20-is"], [2, ML], [1, "ppc-is"], [1, LL]),
      ...at("FR", [2, "ac-5-is"], [2, "lrm-20-is"], [2, ML], [1, "ppc-is"], [1, LL]),
      ...at("AL", [2, ML], [1, LL]),
      ...at("AR", [2, ML], [1, LL]),
      ...at("AF", [2, ML], [1, LL]),
      ["NO", "ammo-lrm-20-is", 9],
      ["NO", "ammo-ac-5-is", 12],
    ],
    notes: {
      printed:
        "Overthrust 5. Carries twelve 'Mechs (1,800 tons of cocoons) and two fighters (300), 28 people (280 tons), four doors, a 27-ton bridge and 630 tons of engines; fuel at 6 thrust points a ton. Fire factors: nose 7, sides 6, rear sides 2, aft 2. The page groups the weapons as nose, sides, rear sides and aft; the sides and rear sides are read as each side's. The nine tons of missile and twelve of autocannon ammunition are kept in the nose group, the page naming no place.",
    },
    slips: ["The five armor values add to 660 points; the other two DropShips' values equal 16 points to the ton of their armor tons, which the 40 tons the page prints (and its 3,500-ton sum) would make 640. The rules cannot say which area is 20 points too high (undetermined), so the record keeps the printed values."],
  },
  {
    edition: "aerotech-1986", book: AT1_BOOK, page: 31, chassis: "Overlord", model: "", unitType: "dropship", shape: "spheroid", use: "military", tons: 9700, safe: 3, si: 18, fuelTons: 306,
    armor: { type: "standard", tons: 50, points: { NO: 170, RS: 160, LS: 160, FU: 210, EN: 100 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [
      ...at("NO", [2, "ac-20-is"], [2, "ac-5-is"], [2, "ppc-is"], [2, ML]),
      ...at("FL", [1, "ppc-is"], [1, "ac-5-is"], [1, "lrm-20-is"], [2, ML], [1, LL]),
      ...at("FR", [1, "ppc-is"], [1, "ac-5-is"], [1, "lrm-20-is"], [2, ML], [1, LL]),
      ...at("AL", [1, "ppc-is"], [2, ML], [1, LL]),
      ...at("AR", [1, "ppc-is"], [2, ML], [1, LL]),
      ...at("AF", [2, "ac-5-is"], [1, "lrm-20-is"], [2, ML], [2, LL]),
      ["NO", "ammo-lrm-20-is", 16],
      ["NO", "ammo-ac-5-is", 10],
      ["NO", "ammo-ac-20-is", 6],
    ],
    notes: {
      printed:
        "Overthrust 5. Carries 36 'Mechs (5,400 tons of cocoons) and six fighters (900), 85 people (850 tons), six doors, an 82-ton bridge and 1,890 tons of engines; fuel at 4 thrust points a ton; the 120 heat sinks come with the engines, so none are added. Fire factors: nose 8, sides 5, rear sides 3, aft 5. The sides and rear sides are read as each side's, and the ammunition (16 tons of missiles, 10 of AC/5, 6 of AC/20) is kept in the nose group, the page naming no place.",
    },
  },
  // ---- AeroTech 2 ------------------------------------------------------------------------------------------------------------------
  {
    edition: "aerotech2", book: AT2_BOOK, page: 49, pages: "42-49", chassis: "Eisensturm", model: "EST-R3", unitType: "aerospace-fighter", year: 3061, tons: 95, safe: 6, engine: "xl", fuelTons: 5,
    armor: { type: "ferro-aluminum", tons: 19.5, points: { NO: 110, LW: 85, RW: 85, AF: 69 } },
    heatSinks: { type: "double", count: 1 },
    mounts: [["LW", LL], ["RW", LL], ["NO", ML], ["NO", ML], ["NO", "gauss-rifle-is"], ["NO", "gauss-rifle-is"], ["NO", "ammo-gauss-rifle-is", 4]],
    notes: { printed: "Doug's worked example: a Lyran heavy fighter, Max Thrust 9, 11 heat sinks (22 points), the Gauss ammunition 32 shots." },
  },
  // ---- AeroTech 2: Revised Edition -------------------------------------------------------------------------------------------------
  {
    edition: "aerotech2-revised", book: AT2R_BOOK, page: 70, pages: "61-70", chassis: "Eisensturm", model: "EST-R3", unitType: "aerospace-fighter", year: 3061, tons: 95, safe: 6, engine: "xl", fuelTons: 5,
    armor: { type: "ferro-aluminum", tons: 19.5, points: { NO: 110, LW: 85, RW: 85, AF: 69 } },
    heatSinks: { type: "double", count: 1 },
    mounts: [["LW", LL], ["RW", LL], ["NO", ML], ["NO", ML], ["NO", "gauss-rifle-is"], ["NO", "gauss-rifle-is"], ["NO", "ammo-gauss-rifle-is", 4]],
    notes: { printed: "The worked example's completed fighter: Max Thrust 9, SI 9, 11 heat sinks (22 points); the Gauss ammunition is 32 shots." },
  },
  {
    edition: "aerotech2-revised", book: AT2R_BOOK, page: 70, pages: "61-70", chassis: "Mjolnir", model: "", unitType: "warship", tons: 1350000, safe: 4, si: 140, fuelTons: 2376,
    armor: { type: "ferro-carbide", tons: 3500, points: { NO: 504, FL: 479, FR: 479, AL: 474, AR: 474, AF: 474 } },
    heatSinks: { type: "double", count: 470 },
    systems: { "docking-hardpoint": 4, "grav-deck-medium": 1 },
    mounts: [
      ...["NO", "FL", "FR", "LB", "RB", "AL", "AR", "AF"].flatMap(MJOLNIR_STANDARD),
      ...at("NO", [2, "nac-30-is"], [2, "nac-40-is"], [2, "heavy-n-ppc-is"], [2, "heavy-n-gauss-is"], [2, "ar-10-launcher-is"]),
      ...["FL", "FR", "AL", "AR"].flatMap((arc) => at(arc, [2, "nac-35-is"], [2, "medium-n-ppc-is"], [2, "ar-10-launcher-is"])),
      ...["LB", "RB"].flatMap((arc) => at(arc, [2, "nac-30-is"], [3, "nac-40-is"], [2, "heavy-n-ppc-is"])),
      ...at("AF", [2, "nac-30-is"], [2, "heavy-n-ppc-is"], [2, "heavy-n-gauss-is"], [2, "ar-10-launcher-is"]),
    ],
    notes: {
      printed:
        "A battlecruiser; Star League tech. Fighters 36, DropShips 4, life boats 10, escape pods 35, cargo 15,400.5 tons; K-F core integrity 26, sail integrity 6; Max Thrust 6. The page lists each arc's weapons as a group of the same kind, with the fore and aft sides as one line each and the broadsides as one.",
      artemis: "The record holds the LRM-20 and SRM-6 racks without the Artemis systems the page names, and the AR10 launchers without their missile mix (9 KW, 9 WS, 9 B in the nose and aft, 8 of each in the fore and aft sides): the catalog has no linked row for either.",
      unbuilt: "The record carries no crew, quarters, fighter bays, life boats, escape pods or ammunition bins (the page prints counts and rounds, the catalog tons), so its weight tally leaves 46,390 tons over where the page prints 15,400.5 tons of cargo.",
    },
    slips: [corrected("the page's SI range (p. 62, the construction text) tops at 360 where thirty times the Max Thrust of 6 gives 180; the rules' thirty times is what the record's checks use, and the Mjolnir's own SI of 140 is inside both.")],
  },
  // ---- AeroTech 2: Record Sheets, by the book each design was first printed in --------------------------------------------------------
  ...TRO3025_SHEETS,
  ...TRANCHE2_SHEETS,
];

/** A design's record id: stable, so a copy taken from the list can say which design it started from. The Record Sheets' designs say so ("sheet"), since a design may also be a book's own worked one. */
export const aeroReadyMadeId = (spec: Pick<AeroReadyMadeSpec, "edition" | "chassis" | "model" | "book">): string =>
  `${spec.edition}-${spec.book === AT2RS_BOOK ? "sheet" : "printed"}-${`${spec.chassis} ${spec.model}`.trim().toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "")}`;

/** The name the book gives a design: its model then its chassis, as the list shows it. */
export const aeroReadyMadeName = (spec: Pick<AeroReadyMadeSpec, "chassis" | "model">): string => `${spec.model} ${spec.chassis}`.trim();

/** The heading a design is listed under. */
const SECTIONS: Record<AeroReadyMadeSpec["unitType"], string> = { "aerospace-fighter": "Fighters", "conventional-fighter": "Conventional fighters", "small-craft": "Small craft", dropship: "DropShips", jumpship: "JumpShips", warship: "WarShips" };
const sectionOf = (spec: AeroReadyMadeSpec): string => (spec.source === undefined ? SECTIONS[spec.unitType] : `Record Sheets, from ${spec.source}: ${SECTIONS[spec.unitType]}`);

/** An edition's list as the rows a screen shows (the shared ready-made list's rows). */
export function aeroReadyMadeDesigns(editionId: string): readonly ReadyMadeDesign[] {
  return AERO_READY_MADE.filter((spec) => spec.edition === editionId).map((spec) => ({
    id: aeroReadyMadeId(spec),
    name: aeroReadyMadeName(spec),
    sheet: spec.page,
    book: spec.book,
    section: sectionOf(spec),
    ...(spec.slips === undefined ? {} : { slips: spec.slips }),
  }));
}
