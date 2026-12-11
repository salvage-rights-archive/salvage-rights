// The filled-in sheets of AeroTech 2: Record Sheets (FanPro 10973, 2002) as ready-made units, taken tranche by tranche by the book each design comes from
// (the plan is .superpowers/at2-record-sheets-plan.md in the working copy). The book numbers its pages but its sheets carry no folio, so each design's
// page here is the sheet's place in the book (the page index of the printed volume, 3 for the first sheet). Every figure was read on the sheet's image:
// mass, Safe and Max Thrust, the structural integrity, the armor of each area, the weapons by area, the ammunition in rounds, the heat sinks, the weapon
// heat, the fuel points, the Battle Value and the C-bill cost the sheet prints. Those last figures ride on each design as `figures`, so a test can
// hold the record to what the sheet printed. Nothing of the book's art or text is kept.
//
// Tranche 1: the designs of Technical Readout: 3025 (the Revised Edition, FASA 8603, 1996, contents p. 2: the Boomerang of the vehicles, sixteen
// aerospace fighters from the Seydlitz to the Stuka, and four DropShips). A sheet is taken as one of them where its chassis is in that readout, its
// Technology Base is 3025 and the readout names the model or the kind of change (the prose of its Variants paragraph); the sheets of the same
// chassis with a later date (the 3054 refits) belong to the books that printed them.
import type { AeroPlace, AeroReadyMadeSpec } from "./aero-ready-made";
import { corrected } from "./print-correction";

export const AT2RS_BOOK = "AeroTech 2: Record Sheets";
export const AT2RS_EDITION = "aerotech2";
const TRO3025 = "TRO 3025";

const times = (n: number, place: AeroPlace): AeroPlace[] => Array.from({ length: n }, () => place);
/** One area's items as [count, catalog id] pairs. */
const at = (arc: string, ...items: readonly (readonly [number, string])[]): AeroPlace[] => items.flatMap(([count, id]) => times(count, [arc, id]));
const ML = "medium-laser-is";
const LL = "large-laser-is";
const SL = "small-laser-is";
const AC2 = "ac-2-is";
const AC5 = "ac-5-is";
const AC10 = "ac-10-is";
const AC20 = "ac-20-is";
const SRM2 = "srm-2-is";
const SRM4 = "srm-4-is";
const SRM6 = "srm-6-is";
const LRM10 = "lrm-10-is";
const LRM15 = "lrm-15-is";
const LRM20 = "lrm-20-is";
const PPC = "ppc-is";
/** The ton of ammunition a catalog weapon's rounds fill: [weapon id, rounds a ton]. */
const ROUNDS: Readonly<Record<string, number>> = { [AC2]: 45, [AC5]: 20, [AC10]: 10, [AC20]: 5, [SRM2]: 50, [SRM4]: 25, [SRM6]: 15, [LRM10]: 12, [LRM15]: 8, [LRM20]: 6 };
/** An ammunition bin from the rounds the sheet lists: the tons are the rounds over the rounds a ton, and the bin sits with its weapon's area. */
const bin = (arc: string, weapon: string, rounds: number): AeroPlace => [arc, `ammo-${weapon}`, rounds / (ROUNDS[weapon] ?? Number.NaN)];

/** What a fighter sheet prints beside the design, for the test to hold the record to (the design's own figures are the rest of the spec). */
export interface SheetFigures {
  /** Max Thrust. */
  max: number;
  /** Structural Integrity. */
  si: number;
  /** The fuel points the velocity record starts with. */
  fuelPoints: number;
  /** Total Weapon Heat. */
  weaponHeat: number;
  /** Total Heat Sinks (the free ten included). */
  sinks: number;
  bv: number;
  cost: number;
}

interface Fighter {
  page: number;
  chassis: string;
  model: string;
  tons: number;
  safe: number;
  figures: SheetFigures;
  /** The armor points of the nose, left wing, right wing and aft, as the sheet's four areas total them. */
  armor: readonly [number, number, number, number];
  mounts: readonly AeroPlace[];
  notes?: string;
  slips?: readonly string[];
  /** The book the design was first printed in where it is not Technical Readout: 3025 (the heading its row is listed under), and the year the sheet's Technology Base line gives. */
  source?: string;
  year?: number;
}

/** What a DropShip sheet prints beside the design, over a fighter's. */
export interface ShipFigures extends SheetFigures {
  /** The Heat Generation per Arc line: what each arc's weapons make (the sheet gives a wing or a side once, for each of the pair). */
  arcHeat: Readonly<Record<string, number>>;
  /** Crew Data: Crew and Other (the sheet's own word for the people it counts beside the crew; it prints Passengers 0 for all four). */
  crew: number;
  other: number;
  /** Life Boats / Escape Pods. */
  boats: number;
  pods: number;
  /** Launch Rate a turn. */
  launch: number;
}
const ship = (f: ShipFigures): ShipFigures => f;

const POD = "escape-pod-aerospace-is";
const LIFEBOAT = "lifeboat-aerospace-is";
/** The Leopard's weapons by arc as its sheet lists them (the "Left/Right Wing" bays are each wing's): both versions carry the same. */
const LEOPARD_WEAPONS: readonly AeroPlace[] = [
  ...at("NO", [2, PPC], [1, LRM20], [3, ML]),
  ...["LW", "RW"].flatMap((arc) => at(arc, [1, LRM20], [2, LL], [1, ML])),
  ...at("AF", [1, LL], [2, ML]),
];

interface Ship {
  page: number;
  chassis: string;
  shape: "aerodyne" | "spheroid";
  year: number;
  tons: number;
  safe: number;
  si: number;
  fuelTons: number;
  /** The heat sinks bought: the sheet's total less the engine's free ones. */
  sinks: number;
  armorTons: number;
  armor: Readonly<Record<string, number>>;
  mounts: readonly AeroPlace[];
  bays: NonNullable<AeroReadyMadeSpec["bays"]>;
  figures: ShipFigures;
  /** The tons the weight tally leaves over once the crew quarters are weighed, beyond the cargo the sheet lists. */
  left: number;
  slips?: readonly string[];
}

/** The crew's quarters: the fewest officers that keep one to five regular crew (crew over six, rounded up), the rest in crew quarters. */
const crewQuarters = (crew: number): Record<string, number> => {
  const officers = Math.ceil(crew / 6);
  return { officers, crew: crew - officers };
};

const dropship = (s: Ship): AeroReadyMadeSpec => ({
  edition: AT2RS_EDITION, book: AT2RS_BOOK, source: TRO3025, page: s.page, chassis: s.chassis, model: "", unitType: "dropship", shape: s.shape, use: "military", year: s.year, tons: s.tons, safe: s.safe, si: s.si,
  fuelTons: s.fuelTons, armor: { type: "standard", tons: s.armorTons, points: { ...s.armor } }, heatSinks: { type: "single", count: s.sinks }, mounts: s.mounts, crew: s.figures.crew, quarters: crewQuarters(s.figures.crew), bays: s.bays, figures: s.figures,
  notes: {
    sheet: `Max Thrust ${String(s.figures.max)}, structural integrity ${String(s.si)}, ${s.figures.fuelPoints.toLocaleString("en-US")} fuel points, ${String(s.figures.sinks)} single heat sinks in all, weapon heat ${String(s.figures.weaponHeat)}. Crew ${String(s.figures.crew)}, passengers 0, other ${String(s.figures.other)}; ${String(s.figures.boats)} life boats and ${String(s.figures.pods)} escape pods; launch rate ${String(s.figures.launch)} a turn. The sheet prints a Battle Value of ${s.figures.bv.toLocaleString("en-US")} and a cost of ${s.figures.cost.toLocaleString("en-US")} C-bills, as the book's own software worked them out; the AeroTech 2 method here gives the same Battle Value and, for most designs, the same cost.`,
    ammunition: "The sheet lists its ammunition in rounds and names no area for it; the bins carry no arc, so each counts against all the weapons of its model in the Battle Value.",
    quarters: `The sheet prints no quarters. The record weighs the crew's as AeroTech 2: Revised Edition pp. 65 and 68 give them (7 tons for each of the crew and gunners, 10 for an officer, one officer for each five regular crew: that ratio is our reading), and counts the ${String(s.figures.other)} others as the bay personnel, whom the bays' own mass quarters (p. 68).`,
    ...(s.bays.some((b) => b.kind === "mech") ? { launch: "The sheet's launch rate counts only the fighter doors (two a turn for each); the app's rule also counts the doors of the 'Mech bays, so it works out a higher rate." } : {}),
  },
  slips: [
    `With the quarters weighed, the tally still leaves ${String(s.left)} tons over beyond the cargo the sheet lists. The rules cannot say which of the sheet's figures is short (undetermined), so the record keeps them as printed.`,
    ...(s.slips ?? []),
  ],
});

const AMMO_NOTE ="The sheet lists its ammunition in rounds and names no area for it; each bin is kept with the first weapon that fires from it.";
/** The figures the sheet prints that the record has no field for, in our words. */
const sheetNote = (f: SheetFigures): string =>
  `Max Thrust ${String(f.max)}, structural integrity ${String(f.si)}, ${String(f.fuelPoints)} fuel points, weapon heat ${String(f.weaponHeat)}. The sheet prints a Battle Value of ${f.bv.toLocaleString("en-US")} and a cost of ${f.cost.toLocaleString("en-US")} C-bills, as the book's own software worked them out; the AeroTech 2 method here gives the same Battle Value and, for most designs, the same cost.`;
const hasAmmo =(mounts: readonly AeroPlace[]): boolean => mounts.some(([, id]) => id.startsWith("ammo-"));

const fighter = (f: Fighter): AeroReadyMadeSpec => {
  const [NO, LW, RW, AF] = f.armor;
  return {
    edition: AT2RS_EDITION, book: AT2RS_BOOK, source: f.source ?? TRO3025, page: f.page, chassis: f.chassis, model: f.model, unitType: "aerospace-fighter", year: f.year ?? 3025, tons: f.tons, safe: f.safe,
    fuelTons: f.figures.fuelPoints / 80,
    armor: { type: "standard", tons: (NO + LW + RW + AF) / 16, points: { NO, LW, RW, AF } },
    heatSinks: { type: "single", count: f.figures.sinks - 10 },
    mounts: f.mounts, figures: f.figures,
    notes: { ...(f.notes === undefined ? {} : { printed: f.notes }), sheet: sheetNote(f.figures), ...(hasAmmo(f.mounts) ? { ammunition: AMMO_NOTE } : {}) },
    ...(f.slips === undefined ? {} : { slips: f.slips }),
  };
};

const sheet = (max: number, si: number, fuelPoints: number, weaponHeat: number, sinks: number, bv: number, cost: number): SheetFigures => ({ max, si, fuelPoints, weaponHeat, sinks, bv, cost });

/** The Technology Base line the sheets of this tranche print: Inner Sphere, Level 1, 3025 (Level 2 for the DropShips, dated by version). */
export const TRO3025_SHEETS: readonly AeroReadyMadeSpec[] = [
  // ---- the conventional fighter (a vehicle of the readout, p. 124) ------------------------------------------------------------------
  {
    edition: AT2RS_EDITION, book: AT2RS_BOOK, source: TRO3025, page: 3, chassis: "Boomerang Spotter Plane", model: "", unitType: "conventional-fighter", year: 3025, tons: 5, safe: 9, engine: "ice",
    fuelTons: 2, armor: { type: "standard", tons: 0, points: { NO: 0, LW: 0, RW: 0, AF: 0 } }, heatSinks: { type: "single", count: 0 },
    mounts: [["NO", "recon-camera-is"]],
    figures: { max: 14, si: 9, fuelPoints: 320, weaponHeat: 0, sinks: 0, bv: 28, cost: 68880 },
    notes: { printed: "Unarmored, unarmed and without heat sinks; the sheet's weapon list is empty. The half-ton recon camera in the nose is the readout's (TRO 3025 p. 125): the sheet leaves it off its list, and the plane's weight needs it." },
    slips: [
      corrected("the sheet lists no equipment, but its 2-ton turbine, 2 tons of fuel and half-ton cockpit leave half a ton, and the readout (TRO 3025 p. 125) lists a half-ton recon camera in the nose; the record carries the camera."),
      "The sheet prints 5 tons, as the readout does, under the 10 tons AeroTech 2 allows a conventional fighter, and its thrust, fuel, Battle Value and cost are all those of the 5-ton plane. The rules cannot say what the plane should weigh (undetermined), so the record keeps the printed 5 tons and opens with a weight error.",
    ],
  },
  // ---- Seydlitz ---------------------------------------------------------------------------------------------------------------------
  fighter({ page: 18, chassis: "Seydlitz", model: "SYD Z1", tons: 20, safe: 11, figures: sheet(17, 11, 240, 8, 10, 472, 1370380), armor: [10, 6, 6, 10], mounts: [["NO", LL]] }),
  fighter({ page: 19, chassis: "Seydlitz", model: "SYD Z2", tons: 20, safe: 11, figures: sheet(17, 11, 240, 15, 10, 616, 1480380), armor: [10, 6, 6, 10], mounts: [...at("NO", [3, ML]), ["LW", ML], ["RW", ML]] }),
  fighter({ page: 21, chassis: "Seydlitz", model: "SYD Z3", tons: 20, safe: 11, figures: sheet(17, 11, 240, 6, 10, 504, 1381380), armor: [25, 15, 15, 25], mounts: [["LW", ML], ["RW", ML]] }),
  // ---- Cheetah ----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 28, chassis: "Cheetah", model: "F-10", tons: 25, safe: 12, figures: sheet(18, 12, 320, 7, 10, 484, 1669462), armor: [13, 11, 11, 13], mounts: [["NO", SL], ["LW", ML], ["RW", ML]] }),
  fighter({ page: 29, chassis: "Cheetah", model: "F-11-R", tons: 25, safe: 12, figures: sheet(18, 12, 480, 1, 10, 236, 1579912), armor: [13, 11, 11, 13], mounts: [["NO", SL]] }),
  fighter({ page: 31, chassis: "Cheetah", model: "F-12-S", tons: 25, safe: 12, figures: sheet(18, 12, 240, 4, 10, 329, 1677112), armor: [13, 11, 11, 13], mounts: [["NO", SL], ["NO", SRM4], bin("NO", SRM4, 25)] }),
  // ---- Thrush -----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 35, chassis: "Thrush", model: "TR-7", tons: 25, safe: 12, figures: sheet(18, 12, 400, 9, 10, 529, 1685156), armor: [7, 6, 6, 5], mounts: [["NO", ML], ["LW", ML], ["RW", ML]] }),
  // ---- Sparrowhawk ------------------------------------------------------------------------------------------------------------------
  fighter({ page: 42, chassis: "Sparrowhawk", model: "SPR-H5", tons: 30, safe: 10, figures: sheet(15, 10, 400, 8, 10, 634, 1740870), armor: [38, 24, 24, 34], mounts: [...at("NO", [2, ML]), ["LW", SL], ["RW", SL]] }),
  fighter({ page: 43, chassis: "Sparrowhawk", model: "SPR-H5K", tons: 30, safe: 10, figures: sheet(15, 10, 400, 6, 10, 505, 1700620), armor: [38, 24, 24, 34], mounts: [...at("NO", [2, SL]), ...at("LW", [2, SL]), ...at("RW", [2, SL])] }),
  fighter({ page: 45, chassis: "Sparrowhawk", model: "SPR-8H", tons: 30, safe: 10, figures: sheet(15, 10, 400, 3, 10, 452, 1684232), armor: [45, 24, 24, 35], mounts: [["NO", SRM2], ["NO", SL], bin("NO", SRM2, 50)] }),
  // ---- Sholagar ---------------------------------------------------------------------------------------------------------------------
  fighter({ page: 54, chassis: "Sholagar", model: "SL-21", tons: 35, safe: 10, figures: sheet(15, 10, 400, 9, 10, 624, 2052353), armor: [30, 23, 23, 20], mounts: [["NO", SRM4], ["LW", ML], ["RW", ML], bin("NO", SRM4, 25)] }),
  fighter({ page: 55, chassis: "Sholagar", model: "SL-21L", tons: 35, safe: 10, figures: sheet(15, 10, 400, 12, 11, 734, 2046478), armor: [30, 23, 23, 20], mounts: [...at("NO", [2, ML]), ["LW", ML], ["RW", ML]] }),
  // ---- Corsair ----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 78, chassis: "Corsair", model: "CSR-V12", tons: 50, safe: 6, figures: sheet(9, 6, 400, 26, 16, 1006, 2293958), armor: [73, 50, 50, 43], mounts: [...at("NO", [2, LL], [2, SL]), ["LW", ML], ["RW", ML], ...at("AF", [2, SL])] }),
  fighter({ page: 79, chassis: "Corsair", model: "CSR-V20", tons: 50, safe: 6, figures: sheet(9, 6, 400, 20, 16, 986, 2271458), armor: [73, 50, 50, 43], mounts: [...at("NO", [2, LL]), ["NO", SRM6], bin("NO", SRM6, 15)] }),
  fighter({ page: 80, chassis: "Corsair", model: "CSR-V12M", tons: 50, safe: 6, figures: sheet(9, 6, 480, 16, 19, 1039, 2173583), armor: [73, 56, 56, 63], mounts: [["NO", LL], ...at("NO", [2, SL]), ["LW", ML], ["RW", ML]] }),
  // ---- Transit ----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 86, chassis: "Transit", model: "TR-10", tons: 50, safe: 6, figures: sheet(9, 6, 400, 19, 13, 919, 2442708), armor: [65, 35, 35, 33], mounts: [["NO", AC20], ...at("NO", [2, ML]), ["LW", ML], ["RW", ML], bin("NO", AC20, 10)] }),
  fighter({ page: 87, chassis: "Transit", model: "TR-11", tons: 50, safe: 6, figures: sheet(9, 6, 400, 7, 13, 774, 2242708), armor: [65, 35, 35, 33], mounts: [["NO", AC20], bin("NO", AC20, 10)], slips: ["The sheet lists only the autocannon and its ammunition, and the readout (TRO 3025 p. 158, Variants) says an enlarged cockpit with a sensor suite replaces the four medium lasers; neither prints a weight for them. The rules cannot say what the four tons the lasers weighed now hold (undetermined), so the record keeps what the sheet lists and leaves them unassigned."] }),
  // ---- Stingray ---------------------------------------------------------------------------------------------------------------------
  fighter({ page: 101, chassis: "Stingray", model: "F-90", tons: 60, safe: 6, figures: sheet(9, 6, 400, 32, 20, 1105, 2979080), armor: [60, 45, 45, 34], mounts: [["NO", PPC], ["LW", ML], ["RW", ML], ["LW", LL], ["RW", LL]] }),
  fighter({ page: 102, chassis: "Stingray", model: "F-90S", tons: 60, safe: 6, figures: sheet(9, 6, 400, 23, 19, 1036, 2871830), armor: [50, 42, 42, 34], mounts: [["NO", AC5], ["LW", ML], ["RW", ML], ["LW", LL], ["RW", LL], bin("NO", AC5, 20)] }),
  // ---- Lucifer ----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 111, chassis: "Lucifer", model: "LCF-R15", tons: 65, safe: 5, figures: sheet(8, 6, 400, 29, 20, 1079, 3162311), armor: [63, 38, 38, 37], mounts: [...at("NO", [2, LL], [1, LRM20]), ...at("LW", [2, SL]), ...at("RW", [2, SL]), ["AF", ML], bin("NO", LRM20, 30)] }),
  fighter({ page: 113, chassis: "Lucifer II", model: "LCF-R16K", tons: 65, safe: 6, figures: sheet(9, 6, 320, 33, 20, 959, 3458405), armor: [30, 24, 24, 26], mounts: [...at("NO", [2, LL], [1, SRM6], [1, LRM20]), ...at("LW", [2, SL]), ...at("RW", [2, SL]), ["AF", ML], bin("NO", LRM20, 6), bin("NO", SRM6, 15)] }),
  fighter({ page: 115, chassis: "Lucifer", model: "LCF-R20", tons: 65, safe: 5, figures: sheet(8, 6, 400, 23, 23, 1441, 2799261), armor: [135, 80, 80, 73], mounts: [...at("NO", [2, LL]), ...at("LW", [2, SL]), ...at("RW", [2, SL]), ["AF", ML]] }),
  // ---- Shilone ----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 116, chassis: "Shilone", model: "SL-17", tons: 65, safe: 6, figures: sheet(9, 6, 400, 23, 20, 1149, 3399045), armor: [60, 44, 44, 36], mounts: [["NO", LRM20], ["NO", LL], ["LW", ML], ["RW", ML], ["AF", SRM4], bin("AF", SRM4, 25), bin("NO", LRM20, 12)] }),
  fighter({ page: 117, chassis: "Shilone", model: "SL-17AC", tons: 65, safe: 6, figures: sheet(9, 6, 400, 19, 19, 1016, 3185720), armor: [60, 44, 44, 36], mounts: [...at("NO", [2, AC2], [1, LL]), ["LW", ML], ["RW", ML], ["AF", SRM4], bin("AF", SRM4, 25), bin("NO", AC2, 45)] }),
  // ---- Transgressor -----------------------------------------------------------------------------------------------------------------
  fighter({ page: 139, chassis: "Transgressor", model: "TR-13", tons: 75, safe: 6, figures: sheet(9, 7, 400, 36, 25, 1309, 4024281), armor: [82, 51, 51, 40], mounts: [["NO", LL], ["NO", ML], ["LW", LL], ["RW", LL], ["LW", ML], ["RW", ML], ["AF", ML]] }),
  fighter({ page: 141, chassis: "Transgressor AC", model: "TR-14", tons: 75, safe: 6, figures: sheet(9, 7, 400, 19, 25, 1185, 4038031), armor: [69, 50, 50, 39], mounts: [["NO", AC20], ["NO", ML], ["LW", ML], ["RW", ML], ["AF", ML], bin("NO", AC20, 10)] }),
  // ---- Slayer -----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 146, chassis: "Slayer", model: "SL-15", tons: 80, safe: 6, figures: sheet(9, 8, 800, 21, 20, 1279, 4454053), armor: [84, 50, 50, 48], mounts: [["NO", AC10], ["NO", ML], ...at("LW", [2, ML]), ...at("RW", [2, ML]), ["AF", ML], bin("NO", AC10, 20)] }),
  fighter({ page: 147, chassis: "Slayer", model: "SL-15A", tons: 80, safe: 6, figures: sheet(9, 8, 800, 27, 20, 1243, 4673853), armor: [84, 50, 50, 48], mounts: [["NO", LRM15], ["NO", SRM6], ["NO", ML], ...at("LW", [2, ML]), ...at("RW", [2, ML]), ["AF", ML], bin("NO", SRM6, 30), bin("NO", LRM15, 16)] }),
  fighter({ page: 148, chassis: "Slayer", model: "SL-15B", tons: 80, safe: 6, figures: sheet(9, 8, 800, 27, 20, 1243, 4673853), armor: [84, 50, 50, 48], mounts: [["NO", LRM15], ["NO", ML], ...at("LW", [2, ML]), ...at("RW", [2, ML]), ["AF", ML], ["AF", SRM6], bin("AF", SRM6, 30), bin("NO", LRM15, 16)] }),
  fighter({ page: 149, chassis: "Slayer", model: "SL-15C", tons: 80, safe: 6, figures: sheet(9, 8, 800, 27, 20, 1243, 4673853), armor: [84, 50, 50, 48], mounts: [["NO", SRM6], ["NO", ML], ...at("LW", [2, ML]), ...at("RW", [2, ML]), ["AF", ML], ["AF", LRM15], bin("NO", SRM6, 30), bin("AF", LRM15, 16)] }),
  // ---- Chippewa ---------------------------------------------------------------------------------------------------------------------
  fighter({ page: 160, chassis: "Chippewa", model: "CHP-W5", tons: 90, safe: 5, figures: sheet(8, 9, 400, 54, 25, 1154, 5410530), armor: [43, 24, 24, 29], mounts: [...at("NO", [2, LRM15], [1, SRM6], [2, ML]), ...at("LW", [2, LL]), ...at("RW", [2, LL]), ...at("AF", [2, SL]), bin("NO", SRM6, 15), bin("NO", LRM15, 32)] }),
  fighter({ page: 162, chassis: "Chippewa", model: "CHP-W10", tons: 90, safe: 5, figures: sheet(8, 9, 400, 38, 25, 1487, 5265530), armor: [86, 58, 58, 78], mounts: [...at("NO", [2, LRM15], [2, ML], [1, SRM6]), ["LW", LL], ["RW", LL], ...at("AF", [2, SL]), bin("NO", SRM6, 15), bin("NO", LRM15, 32)] }),
  // ---- Riever -----------------------------------------------------------------------------------------------------------------------
  fighter({ page: 178, chassis: "Riever", model: "F-100", tons: 100, safe: 5, figures: sheet(8, 10, 400, 27, 28, 1397, 6313500), armor: [86, 61, 61, 48], mounts: [["NO", AC20], ["NO", LRM10], ...at("LW", [2, SRM6]), ...at("RW", [2, SRM6]), bin("LW", SRM6, 60),bin("NO", LRM10, 24), bin("NO", AC20, 10)] }),
  fighter({ page: 179, chassis: "Riever", model: "F-100A", tons: 100, safe: 5, figures: sheet(8, 10, 400, 31, 28, 1381, 6354000), armor: [86, 61, 61, 48], mounts: [["NO", AC20], ...at("NO", [2, SRM6]), ...at("LW", [2, SRM6]), ...at("RW", [2, SRM6]), bin("NO", SRM6, 75), bin("NO", AC20, 10)] }),
  fighter({ page: 180, chassis: "Riever", model: "F-100B", tons: 100, safe: 5, figures: sheet(8, 10, 400, 13, 28, 1223, 5881500), armor: [66, 57, 57, 44], mounts: [["NO", AC20], ["NO", LRM10], ["LW", AC5], ["RW", AC5], bin("NO", AC20, 10), bin("NO", LRM10, 24), bin("LW", AC5, 40)] }),
  // ---- Stuka ------------------------------------------------------------------------------------------------------------------------
  fighter({ page: 183, chassis: "Stuka", model: "STU-K5", tons: 100, safe: 5, figures: sheet(8, 10, 400, 50, 30, 1537, 6156000), armor: [84, 54, 54, 48], mounts: [["NO", ML], ["NO", LRM20], ["NO", SRM4], ...at("LW", [2, LL]), ...at("RW", [2, LL]), ...at("AF", [2, ML]), bin("NO", SRM4, 25), bin("NO", LRM20, 12)] }),
  fighter({ page: 185, chassis: "Stuka", model: "STU-K10", tons: 100, safe: 5, figures: sheet(8, 10, 400, 48, 32, 1565, 6039000), armor: [84, 54, 54, 48], mounts: [["NO", LRM20], ...at("NO", [4, SL]), ...at("LW", [2, LL]), ...at("RW", [2, LL]), ...at("AF", [2, ML]), bin("NO", LRM20, 12)] }),
  fighter({ page: 186, chassis: "Stuka", model: "STU-K15", tons: 100, safe: 5, figures: sheet(8, 10, 400, 56, 30, 1403, 6212250), armor: [59, 45, 45, 43], mounts: [["NO", ML], ["NO", LRM20], ["NO", SRM4], ...at("LW", [2, LL], [3, SL]), ...at("RW", [2, LL], [3, SL]), ...at("AF", [2, ML]), bin("NO", SRM4, 25), bin("NO", LRM20, 12)] }),
  // ---- the DropShips (the "Obsolete Version" sheets: the designs as the readout prints them, built under AeroTech 2) ----------------------
  dropship({
    page: 202, chassis: "Leopard (Obsolete Version)", shape: "aerodyne", year: 2537, tons: 1900, safe: 4, si: 7, fuelTons: 137, sinks: 56, armorTons: 31.25, armor: { NO: 140, LW: 130, RW: 130, AF: 100 },
    mounts: [...LEOPARD_WEAPONS, bin("", LRM20, 36), ...times(2, ["", POD])],
    bays: [{ kind: "mech", capacity: 4, doors: 4 }, { kind: "fighter", capacity: 2, doors: 2 }, { kind: "cargo", capacity: 14, doors: 0 }],
    left: 19.26, figures: ship({ max: 6, si: 7, fuelPoints: 5480, weaponHeat: 99, sinks: 80, bv: 2579, cost: 171358128, arcHeat: { NO: 35, LW: 25, RW: 25, AF: 14 }, crew: 9, other: 12, boats: 0, pods: 2, launch: 4 }),
  }),
  dropship({
    page: 204, chassis: "Leopard CV (Obsolete Version)", shape: "aerodyne", year: 2581, tons: 1900, safe: 4, si: 7, fuelTons: 137, sinks: 3, armorTons: 31.25, armor: { NO: 140, LW: 130, RW: 130, AF: 100 },
    mounts: [...LEOPARD_WEAPONS, bin("", LRM20, 36), ...times(2, ["", POD])],
    bays: [{ kind: "fighter", capacity: 2, doors: 2 }, { kind: "fighter", capacity: 2, doors: 2 }, { kind: "fighter", capacity: 2, doors: 2 }, { kind: "cargo", capacity: 68, doors: 0 }],
    left: 18.26, figures: ship({ max: 6, si: 7, fuelPoints: 5480, weaponHeat: 99, sinks: 27, bv: 1745, cost: 167542128, arcHeat: { NO: 35, LW: 25, RW: 25, AF: 14 }, crew: 9, other: 12, boats: 0, pods: 2, launch: 12 }),
  }),
  dropship({
    page: 221, chassis: "Union (Obsolete Version)", shape: "spheroid", year: 2708, tons: 3600, safe: 3, si: 11, fuelTons: 215, sinks: 21, armorTons: 40, armor: { NO: 180, LS: 180, RS: 180, AF: 100 },
    mounts: [
      ...at("NO", [1, PPC], [2, AC5], [2, LRM20], [2, ML]),
      ...["FL", "FR"].flatMap((arc) => at(arc, [1, PPC], [2, AC5], [2, LRM20], [1, LL], [2, ML])),
      ...["AL", "AR", "AF"].flatMap((arc) => at(arc, [1, LL], [2, ML])),
      bin("", LRM20, 72), bin("", AC5, 100), ...times(7, ["", POD]),
    ],
    bays: [{ kind: "mech", capacity: 4, doors: 2 }, { kind: "mech", capacity: 8, doors: 2 }, { kind: "fighter", capacity: 2, doors: 2 }, { kind: "cargo", capacity: 32, doors: 2 }],
    left: 40.5, slips: ["The sheet gives the Union 40 tons of armor (640 points), over the 39.6 tons the structure of a 3600-ton DropShip allows. The rules cannot say which area's value is too high (undetermined), so the record keeps the printed values and opens with an armor error."], figures: ship({ max: 5, si: 11, fuelPoints: 6450, weaponHeat: 148, sinks: 90, bv: 3259, cost: 222554080, arcHeat: { NO: 30, FL: 38, FR: 38, AL: 14, AR: 14, AF: 14 }, crew: 14, other: 28, boats: 0, pods: 7, launch: 4 }),
  }),
  dropship({
    page: 247, chassis: "Overlord (Obsolete Version)", shape: "spheroid", year: 2762, tons: 9700, safe: 3, si: 18, fuelTons: 306, sinks: 7, armorTons: 49.375, armor: { NO: 220, LS: 210, RS: 210, AF: 150 },
    mounts: [
      ...at("NO", [2, PPC], [2, AC20], [2, AC5], [2, ML]),
      ...["FL", "FR"].flatMap((arc) => at(arc, [1, PPC], [1, AC5], [1, LRM20], [1, LL], [2, ML])),
      ...["AL", "AR"].flatMap((arc) => at(arc, [1, PPC], [1, LL], [2, ML])),
      ...at("AF", [2, AC5], [1, LRM20], [2, LL], [2, ML]),
      bin("", LRM20, 96), bin("", AC5, 200), bin("", AC20, 30), ...times(3, ["", LIFEBOAT]), ...times(3, ["", POD]),
    ],
    bays: [{ kind: "mech", capacity: 36, doors: 6 }, { kind: "cargo", capacity: 15, doors: 1 }, { kind: "fighter", capacity: 6, doors: 2 }],
    left: 114.055, figures: ship({ max: 5, si: 18, fuelPoints: 9180, weaponHeat: 182, sinks: 120, bv: 4164, cost: 334275872, arcHeat: { NO: 42, FL: 31, FR: 31, AL: 24, AR: 24, AF: 30 }, crew: 43, other: 84, boats: 3, pods: 3, launch: 4 }),
  }),
];

// ---- Tranche 2: the designs of the vehicle book, the fighters of the first AeroTech and two of AeroTech 2's own pages ------------------------------
// The Technology Base line is Inner Sphere / Level 1 with the year the sheet prints (3026 for the conventional fighters, 3025 for the aerospace ones).
// Sources, from the books' own contents and tables: Technical Readout: 3026 (FASA 8606, 1987, contents p. 3) for the Guardian, the 'MechBuster and the
// Planetlifter, the Guardian B in the Guardian's Variants paragraph and the 'MechBuster's laser and SRM versions in its Variants paragraph;
// AeroTech (1986) p. 34 for the Sabre, Centurion, Lightning, Hellcat, Eagle and Thunderbird; the Boeing Jump Bomber (its Conventional Fighter Table names
// McCarron's Armored Cavalry as its origin) and the Samurai (AeroTech 2's errata v1.2 prints its statistics and says its record sheet is in this book) are
// AeroTech 2's own. The sheets are older than that errata (the sheets 2002, the errata 11 January 2003), which is why the sheets' energy-weapon fighters
// carry no heat sinks or power amplifier.
const TRO3026 = "TRO 3026";
const AT1 = "AeroTech (1986)";
const AT2 = "AeroTech 2";

/** What the sheets of the VSTOL conventional fighters print against the method: the Battle Value reads higher. */
const VSTOL_BV =
  "The Battle Value the sheet prints is higher than the method of AeroTech 2 p. 53 (Revised Edition p. 81) gives for this fighter, as it is for each of the four VSTOL conventional fighters on the sheets (all four fit a defensive multiplier of about 1.26, where the book's is 1.1, and the 'MechBusters without VSTOL fit 1.1): no book text says why, so the sheet's figure is kept and which is right is undetermined.";
/** The energy-weapon fighters of the vehicle book carry no sinks or amplifier on their sheets. */
const NO_SINKS = (heat: number): string =>
  `The sheet prints no heat sinks and no power amplifier for energy weapons that make ${String(heat)} heat, which AeroTech 2's errata v1.2 (p. 46) asks of a turbine conventional fighter, and its armor is over the weight the book allows a craft of this size (p. 46). The same book's appendix (p. 328) prints other figures for the design, so what the sheet should show is undetermined; the sheet is kept as printed.`;

interface Conventional {
  page: number;
  chassis: string;
  tons: number;
  safe: number;
  vstol: boolean;
  figures: SheetFigures;
  armor: readonly [number, number, number, number];
  mounts: readonly AeroPlace[];
  source: string;
  notes?: string;
  slips?: readonly string[];
}

const conventional = (f: Conventional): AeroReadyMadeSpec => {
  const [NO, LW, RW, AF] = f.armor;
  return {
    edition: AT2RS_EDITION, book: AT2RS_BOOK, source: f.source, page: f.page, chassis: f.chassis, model: "", unitType: "conventional-fighter", year: 3026, tons: f.tons, safe: f.safe, engine: "ice",
    ...(f.vstol ? { vstol: true } : {}),
    fuelTons: f.figures.fuelPoints / 160,
    armor: { type: "standard", tons: (NO + LW + RW + AF) / 16, points: { NO, LW, RW, AF } },
    heatSinks: { type: "single", count: f.figures.sinks },
    mounts: f.mounts, figures: f.figures,
    notes: { ...(f.notes === undefined ? {} : { printed: f.notes }), sheet: sheetNote(f.figures), ...(hasAmmo(f.mounts) ? { ammunition: AMMO_NOTE } : {}) },
    ...(f.slips === undefined ? {} : { slips: f.slips }),
  };
};

export const TRANCHE2_SHEETS: readonly AeroReadyMadeSpec[] = [
  // ---- the conventional fighters ------------------------------------------------------------------------------------------------------
  conventional({ page: 5, chassis: "Boeing Jump Bomber", tons: 20, safe: 9, vstol: true, source: AT2, figures: sheet(14, 9, 320, 0, 0, 103, 159060), armor: [7, 3, 3, 3], mounts: [], notes: "The sheet lists no weapon or equipment.", slips: [VSTOL_BV] }),
  conventional({ page: 6, chassis: "Guardian Fighter", tons: 20, safe: 7, vstol: true, source: TRO3026, figures: sheet(11, 7, 320, 0, 0, 182, 253293), armor: [6, 3, 3, 4], mounts: [["NO", SRM6], bin("NO", SRM6, 15)], slips: [VSTOL_BV] }),
  conventional({ page: 7, chassis: "Guardian B Fighter", tons: 20, safe: 6, vstol: true, source: TRO3026, figures: sheet(9, 6, 320, 3, 0, 110, 175560), armor: [5, 5, 5, 5], mounts: [["NO", ML]], slips: [NO_SINKS(3), VSTOL_BV, "The sheet prints a cost of 175,560 C-bills; the appendix prints 193,160 and a Battle Value of 164."] }),
  conventional({ page: 10, chassis: "'Mechbuster", tons: 50, safe: 5, vstol: false, source: TRO3026, figures: sheet(8, 5, 320, 0, 0, 434, 767792), armor: [18, 10, 10, 10], mounts: [["NO", AC20], bin("NO", AC20, 5)] }),
  conventional({ page: 11, chassis: "'MechBuster (Laser Variant)", tons: 50, safe: 5, vstol: false, source: TRO3026, figures: sheet(8, 5, 320, 9, 0, 234, 544042), armor: [18, 11, 11, 10], mounts: at("NO", [3, ML]), slips: [NO_SINKS(9), "The sheet prints a Battle Value of 234 and a cost of 544,042 C-bills; the appendix prints 378 and 576,542."] }),
  conventional({ page: 12, chassis: "'MechBuster (SRM Variant)", tons: 50, safe: 5, vstol: false, source: TRO3026, figures: sheet(8, 5, 480, 0, 0, 484, 848042), armor: [18, 10, 10, 10], mounts: [...at("NO", [4, SRM6]), bin("NO", SRM6, 30)] }),
  conventional({ page: 13, chassis: "Planetlifter Air Tansport", tons: 50, safe: 4, vstol: true, source: TRO3026, figures: sheet(6, 5, 320, 0, 0, 189, 343833), armor: [22, 7, 7, 12], mounts: [], notes: "The sheet lists no weapon or cargo: what the weight tally leaves over (20.5 tons) is the transport's cargo space.", slips: [VSTOL_BV] }),
  // ---- the six fighters of AeroTech (1986) p. 34 and the Samurai ------------------------------------------------------------------------
  fighter({ page: 33, chassis: "Sabre", model: "", tons: 25, safe: 11, source: AT1, figures: sheet(17, 11, 400, 9, 10, 600, 1610156), armor: [19, 15, 15, 15], mounts: [["NO", ML], ["LW", ML], ["RW", ML]] }),
  fighter({ page: 36, chassis: "Centurion", model: "", tons: 30, safe: 10, source: AT1, figures: sheet(15, 10, 400, 9, 10, 698, 1760995), armor: [40, 26, 26, 28], mounts: [["NO", ML], ["LW", ML], ["RW", ML]] }),
  fighter({ page: 84, chassis: "Lightning", model: "", tons: 50, safe: 6, source: AT1, figures: sheet(9, 6, 400, 19, 13, 919, 2442708), armor: [65, 35, 35, 33], mounts: [["NO", AC20], ["NO", ML], ["LW", ML], ["RW", ML], ["AF", ML], bin("NO", AC20, 10)] }),
  fighter({ page: 85, chassis: "Samurai", model: "SL-25", tons: 50, safe: 7, source: AT2, figures: sheet(11, 7, 640, 22, 19, 969, 2473042), armor: [53, 33, 33, 33], mounts: [...at("NO", [3, ML], [1, SL]), ["LW", ML], ["RW", ML], ["LW", SL], ["RW", SL], ["AF", ML], ["AF", SL]] }),
  fighter({ page: 100, chassis: "Hellcat", model: "HCT-213", tons: 60, safe: 6, source: AT1, figures: sheet(9, 6, 400, 39, 20, 1079, 2992080), armor: [55, 40, 40, 33], mounts: [["NO", LL], ...at("NO", [2, ML]), ["LW", LL], ["RW", LL], ["LW", ML], ["RW", ML], ["AF", ML]] }),
  fighter({ page: 129, chassis: "Eagle", model: "", tons: 75, safe: 6, source: AT1, figures: sheet(9, 7, 400, 36, 25, 1309, 4024281), armor: [80, 52, 52, 40], mounts: [["NO", LL], ["NO", ML], ["LW", LL], ["RW", LL], ["LW", ML], ["RW", ML], ["AF", ML]] }),
  fighter({ page: 187, chassis: "Thunderbird", model: "", tons: 100, safe: 5, source: AT1, figures: sheet(8, 10, 400, 51, 25, 1525, 6610500), armor: [80, 52, 52, 40], mounts: [["NO", LL], ["NO", ML], ["LW", LL], ["RW", LL], ["LW", ML], ["RW", ML], ["LW", LRM20], ["RW", LRM20], ...at("AF", [2, ML]), bin("LW", LRM20, 12), bin("RW", LRM20, 12)] }),
];
