// The aerospace designs BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed) prints with full stats, as figures only: nothing of the
// magazine's text or art is kept. Every figure was read on the page image, against the stat block and the weapon table of each design. Pages cited are the printed ones.
//
// Owner ruling 2026-12-11, as for the 'Mechs and vehicles (data/battletechnology-designs.ts): the magazine is canon from the year each issue was published to the end of FASA's
// licence (2001), so a design is offered, as printed, by every FASA-era AeroTech edition printed in or after the issue's year and that builds the unit type, and it is apocryphal (Licensed
// non-canon, never OFFICIAL) in the later editions that build it (AeroTech 2: Revised, Total Warfare and TechManual). `magazineEditionsOf` works the split out from the book table.
//
// Where the printed figures do not add up, the owner's ruling of 2026-12-10 holds: the figure the rules need is stored and the slip starts "Corrected from the original print: "
// (data/print-correction.ts), or, where the rules cannot say which figure is the slip, the print is kept and the slip says it is undetermined. The magazine prints no price,
// no Battle Value and no year of manufacture for these designs.
import { AERO_EDITIONS, aeroFigures, aeroTypesFor } from "./aero";
import type { AeroReadyMadeSpec } from "./aero-ready-made";
import { battletechnologyBook } from "./battletechnology-books";
import { issueYear, magazineDesignId, magazineEditionsOf } from "./battletechnology-designs";
import type { ReadyMadeDesign } from "./master-rules";
import { corrected, undetermined } from "./print-correction";

/** An aerospace design of an issue, as its stat block prints it: the figures of an AeroTech ready-made design, named by the issue and page instead of an edition and a book. */
export interface MagazineAeroSpec extends Omit<AeroReadyMadeSpec, "edition" | "book" | "page" | "pages" | "source" | "year"> {
  family: "aero";
  /** The issue's id as the magazine numbers it ("10"). */
  issue: string;
  /** The printed page of the stat block. */
  page: number;
}

const ML = "medium-laser-is";
const LL = "large-laser-is";
const ARM = "service-refueling-arm-is";

const MG = "machine-gun-is";
const CARGO = "cargo-standard-is";
/** What both Wombat sheets print of the engine, against the rules. */
const WOMBAT_ENGINE = "the text and the engine fit a 40-ton fighter, which is stored. The sheet rates the engine 96 and weighs it at 4 tons, with 2 tons of ramjets; the rules ask 120 for 40 tons at Safe Thrust 3, and that engine weighs the same 6 tons. The ramjets' Overthrust of 6 is 5 by the rules.";
const WOMBAT_ARMOR = (points: number): string => undetermined(`the sheet's armor areas add to ${points} points, more than a conventional fighter of 40 tons may carry. No figure on the page says which area is too high, so the print is kept and the check reports it.`);
const WOMBAT_GEAR = (over: number): string => undetermined(`the Manual of 1987 weighs vertical takeoff gear at a tenth of the craft, 4 tons and not the 2 of later books, so there the parts are ${over} tons over the 40.`);

/** The designs, in the order of the issues. */
export const MAGAZINE_AERO_DESIGNS: readonly MagazineAeroSpec[] = [
  {
    // Issue 10, p. 29 (the readout runs pp. 28-29): the Kalin Aerospace tanker, a hundred-ton fighter with a Collins 300 engine, 675 fuel points (45 tons) and two service refueling arms, one in
    // each wing. The issue prints no price, Battle Value or year.
    family: "aero", issue: "10", page: 29, chassis: "Wildcat", model: "AT-1B", unitType: "aerospace-fighter", tons: 100, safe: 5, fuelTons: 45,
    armor: { type: "standard", tons: 10, points: { CP: 15, NO: 40, LW: 20, RW: 20, FU: 45, EN: 30 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["NO", ML], ["AF", ML], ["LW", ARM], ["RW", ARM]],
    notes: { printed: "Overthrust 7. The fuel is frozen hydrogen: the page says it does not change how the simulator game plays the fighter, so the record holds it as the fighter's fuel tons at the rules' points a ton. The arms work in space and on the ground, not in flight, and reach ten meters; one is lost with its wing's armor." },
    slips: [
      corrected("the page prints Overthrust 7, but Safe Thrust 5 times the rules' 1.5 is 7.5, which they round up (AeroTech p. 7; the Compendium p. 80), so the record's Max Thrust is 8."),
      corrected("the sheet weighs its 300 engine at 38 tons (read again on the page image: the weight column prints 38 beside the engine, and the column adds to the 100 tons only with it); the Engine Table (AeroTech p. 33, the Compendium p. 127) weighs a 300 engine at 19 tons, which the record carries"),
      undetermined("with the engine at the table's 19 tons the parts come to 81 of the 100 tons the sheet prints, and the weight check reports the 19 left over. The rules do not say which other part (the 45 tons of fuel, for one) is the slip, so no figure is invented to fill them."),
    ],
  },
  {
    // Issue 10, p. 59 (the readout runs pp. 58-59): the Cobalt Enterprises attack fighter, a heavy laser and six medium lasers on fifty tons. The page heads it "CBR-6S" and its readout "CRB-6S".
    family: "aero", issue: "10", page: 59, chassis: "Cerberus", model: "CBR-6S", unitType: "aerospace-fighter", tons: 50, safe: 7, fuelTons: 6,
    armor: { type: "standard", tons: 12.5, points: { CP: 16, NO: 60, LW: 33, RW: 33, FU: 46, EN: 32 } },
    heatSinks: { type: "single", count: 5 },
    mounts: [["NO", LL], ["NO", ML], ["RW", ML], ["RW", ML], ["LW", ML], ["LW", ML], ["AF", ML]],
    notes: { printed: "Overthrust 11; the sheet counts 15 heat sinks, the engine's ten included, and prints the cockpit as 6 + 10 and the wings as one figure, read as each wing's." },
    slips: ["The armor areas the sheet prints (the cockpit as 6 + 10, each wing 33) add to 220 points with the cockpit's free 10; the 12.5 tons it prints buy 200 points, which the free 10 make 210. The rules cannot say which area is 10 points too high (undetermined), so the record keeps the printed values and the armor check reports the 10."],
  },
  {
    // Issue 12, p. 37 (the readout runs pp. 36-38): the Hammerdown Industries turbine fighter, two LRM 10 racks, five SRM 4 racks and a machine gun. The sheet names its weapon locations by armor
    // area: its "Engine" SRM 4 is read as the aft arc, and its "Fuselage" SRM ammunition is kept in the aft arc too, the sheet naming no arc for it.
    family: "aero", issue: "12", page: 37, chassis: "Striga", model: "STC-13", unitType: "conventional-fighter", tons: 50, safe: 3, engine: "ice", fuelTons: 6,
    armor: { type: "standard", tons: 3, points: { CP: 8, NO: 10, LW: 6, RW: 6, FU: 10, EN: 8 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [
      ["LW", "lrm-10-is"], ["LW", "ammo-lrm-10-is", 1], ["LW", "srm-4-is"], ["RW", "lrm-10-is"], ["RW", "ammo-lrm-10-is", 1], ["RW", "srm-4-is"],
      ["NO", "srm-4-is"], ["NO", "srm-4-is"], ["NO", "machine-gun-is"], ["NO", "ammo-machine-gun-is", 0.5], ["AF", "srm-4-is"], ["AF", "ammo-srm-4-is", 2],
    ],
    notes: { printed: "Thrust 5 and Overthrust 7; the text puts the design in 3030, with about 7,000 built. The text names two variants (no wing SRM 4s; the wing weapons and ammunition swapped for four medium lasers and sinks) and prints no figures for either, so neither is built." },
    slips: [
      corrected("the page prints Thrust 5 and Overthrust 7 beside a 150 engine, but a conventional fighter's engine rating is its tons times its Safe Thrust (the Compendium p. 127; AeroTech 2 p. 42), and with the 150 engine at the 11 tons the page gives it the parts come to the 50 tons, so the record stores Safe Thrust 3, and its Max Thrust is 5."),
    ],
  },
  {
    // Issue 12, p. 28 (the sheet runs pp. 28-29): the vid ship of "Star Vengeance", printed as if it existed. Its weapon groups are a nose, a forward and a rear group on each side, and a rear
    // group, read as the nose, each wing's (the two groups of a side together, an aerodyne having wing arcs alone) and the aft arc.
    family: "aero", issue: "12", page: 28, chassis: "Shrike", model: "SRK", unitType: "dropship", shape: "aerodyne", use: "military", tons: 2670, safe: 4, si: 7, fuelTons: 315,
    armor: { type: "standard", tons: 40, points: { NO: 132, RW: 122, LW: 122, FU: 172, EN: 92 } },
    heatSinks: { type: "single", count: 100 },
    mounts: [
      ...["NO", "AF"].flatMap((arc) => [[arc, "ppc-is"], [arc, "lrm-20-is"]] as const),
      ["NO", LL], ["NO", ML], ["NO", ML], ["NO", ML], ["AF", ML],
      ...["LW", "RW"].flatMap((arc) => [[arc, LL], [arc, LL], [arc, ML], [arc, ML], [arc, ML], [arc, ML], [arc, "lrm-20-is"]] as const),
      ...["NO", "LW", "RW", "AF"].map((arc) => [arc, "ammo-lrm-20-is", 2] as const),
    ],
    crew: 9,
    notes: {
      printed:
        "A prop of the vid \"Star Vengeance\", set out as if it existed (the sheet calls its drive special). Overthrust 6; the sheet counts 100 heat sinks of 1 ton each, 6 aerospace pilots besides the 9 crew, a bridge of 50 tons and 125 tons of cargo, and 21 small craft cubicles (7 bay doors) of 10 tons each, which the record does not carry (see the slips). The page names no place for the 8 tons of LRM ammunition: the record gives two to each of the four racks.",
    },
    slips: [
      "The sheet gives the engine 1,150 tons; the rules weigh the engine of a 2,670-ton DropShip at Safe Thrust 4 at about 694 tons. The 40 tons of armor it prints are over the 31.5 tons the structure of a ship that size allows, and 2,670 is not a step of 100 tons. The rules cannot say which of these figures is the slip (undetermined), so the record keeps the printed ones and its checks report the three.",
      "The sheet's 21 small craft cubicles weigh 210 tons; the rules weigh each cubicle at 200 tons, which 21 of would not fit the hull, so the record carries no small craft bay and the rest of the weight stays unused. The rules cannot say which figure is the slip (undetermined).",
    ],
  },
  // Stardate Vol. 3 No. 2 (1987), the GMBh Wombat (pp. 90-91): a medevac and cargo craft that takes off straight up, on a fusion engine with ramjets. The rules know it as a conventional fighter.
  // Its door guns are Slayer grenade launchers, one in each side door, read as the wings' arcs; the cargo space is held in the aft arc, the sheet naming none.
  {
    family: "aero", issue: "SD3-2", page: 91, chassis: "Wombat", model: "GMBh Mk. I", unitType: "conventional-fighter", tons: 40, safe: 3, vstol: true, fuelTons: 2,
    armor: { type: "standard", tons: 4, points: { CP: 12, NO: 12, LW: 10, RW: 10, FU: 16, EN: 4 } },
    heatSinks: { type: "single", count: 4 },
    mounts: [["NO", MG], ["NO", MG], ["NO", MG], ["NO", MG], ["NO", "ammo-machine-gun-is", 4], ["LW", "small-laser-is"], ["RW", "small-laser-is"], ["AF", CARGO, 11]],
    slips: [
      corrected(`the sheet's 39 tons are the sum of its parts, not a chassis weight; ${WOMBAT_ENGINE} The cargo space is printed as 10.8 tons and stored as 11, the rules counting half tons`),
      WOMBAT_ARMOR(64),
      WOMBAT_GEAR(2),
    ],
  },
  {
    family: "aero", issue: "SD3-2", page: 91, chassis: "Wombat", model: "GMBh Mk. II", unitType: "conventional-fighter", tons: 40, safe: 3, vstol: true, fuelTons: 2,
    armor: { type: "standard", tons: 3.5, points: { CP: 12, NO: 12, LW: 10, RW: 10, FU: 10, EN: 2 } },
    heatSinks: { type: "single", count: 8 },
    mounts: [
      ["NO", MG], ["NO", MG], ["NO", "ammo-machine-gun-is", 2], ["LW", "srm-2-is"], ["RW", "srm-2-is"],
      ["LW", "slayer-grenade-launcher-is"], ["RW", "slayer-grenade-launcher-is"], ["AF", "ammo-slayer-grenade-launcher-is", 2], ["AF", CARGO, 4],
    ],
    notes: { printed: "The page calls this one the Super Wombat too. Its SRM 2 racks are loaded once and carry no reloads." },
    slips: [
      corrected(`the sheet's 36.4 tons are the sum of its parts, not a chassis weight; ${WOMBAT_ENGINE} The cargo space is printed as 3.7 tons and stored as 4, the rules counting half tons`),
      WOMBAT_ARMOR(56),
      undetermined("the later books fold the six areas into four facings, each rounded up, which makes the 56 points 58, 2 more than the 3.5 tons buy."),
      undetermined("the two SRM 2 racks are printed loaded once, with no ammunition. The Manual and the Compendium have no rule for that and ask for a ton, so their checks report it."),
    ],
  },
  // Stardate Vol. 3 No. 3 (1987), "Five of a Kind", by John A. Theisen: a fighter for each Successor State (the sheets, pp. 132-133). Each weighs exactly what its sheet says.
  {
    family: "aero", issue: "SD3-3", page: 132, chassis: "Gadfly", model: "GDF-L4", unitType: "aerospace-fighter", tons: 15, safe: 11, fuelTons: 3,
    armor: { type: "standard", tons: 2.5, points: { CP: 10, NO: 9, LW: 6, RW: 6, FU: 13, EN: 6 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["NO", ML], ["NO", ML]],
  },
  {
    family: "aero", issue: "SD3-3", page: 132, chassis: "Traverse", model: "TR-11A", unitType: "aerospace-fighter", tons: 60, safe: 8, fuelTons: 10,
    armor: { type: "standard", tons: 11, points: { CP: 13, NO: 45, LW: 28, RW: 28, FU: 48, EN: 24 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["AF", "lrm-5-is"], ["AF", "ammo-lrm-5-is", 1]],
  },
  {
    family: "aero", issue: "SD3-3", page: 132, chassis: "Siren", model: "SL-23", unitType: "aerospace-fighter", tons: 30, safe: 4, fuelTons: 7,
    armor: { type: "standard", tons: 8, points: { CP: 14, NO: 31, LW: 17, RW: 17, FU: 43, EN: 16 } },
    heatSinks: { type: "single", count: 2 },
    mounts: [["NO", "ppc-is"], ["NO", "small-laser-is"], ["AF", ML]],
    notes: { printed: "The text says many pilots have the PPC taken out for four medium lasers and more heat sinks. It prints no figures for that, so it is not built." },
    slips: [corrected("the sheet weighs the small laser at 5 tons; it weighs half a ton, and with that the parts make the 30 tons")],
  },
  {
    family: "aero", issue: "SD3-3", page: 132, chassis: "Cyclone", model: "F-95", unitType: "aerospace-fighter", tons: 80, safe: 4, fuelTons: 10,
    armor: { type: "standard", tons: 15, points: { CP: 16, NO: 62, LW: 39, RW: 39, FU: 62, EN: 32 } },
    heatSinks: { type: "single", count: 12 },
    mounts: [
      ["NO", "srm-6-is"], ["NO", "ammo-srm-6-is", 2], ["NO", ML], ["NO", ML], ["NO", ML],
      ...["LW", "RW"].flatMap((arc) => [[arc, "lrm-15-is"], [arc, "ammo-lrm-15-is", 3], [arc, ML], [arc, ML]] as const), ["AF", ML], ["AF", ML],
    ],
  },
  {
    family: "aero", issue: "SD3-3", page: 133, chassis: "Ariane", model: "ARN-E1", unitType: "aerospace-fighter", tons: 25, safe: 4, fuelTons: 5,
    armor: { type: "standard", tons: 5.5, points: { CP: 13, NO: 23, LW: 11, RW: 11, FU: 29, EN: 11 } },
    heatSinks: { type: "single", count: 0 },
    mounts: [["NO", "ac-5-is"], ["NO", "ammo-ac-5-is", 1], ["NO", ML]],
  },
  // Stardate Vol. 3 No. 3 (1987), the Cavalier class DropShip, by C. W. Hess (pp. 181-184): one hull, printed as a courier and as a transport.
  // The sheets print heat sinks in total (42 and 47); the engine gives 9 free in each edition that builds a DropShip, so the record adds 33 and 38.
  {
    family: "aero", issue: "SD3-3", page: 183, chassis: "Cavalier", model: "Courier", unitType: "dropship", shape: "aerodyne", use: "military", tons: 600, safe: 5, si: 8, fuelTons: 83,
    armor: { type: "standard", tons: 30, points: { NO: 90, RW: 75, LW: 75, FU: 140, EN: 100 } },
    heatSinks: { type: "single", count: 33 },
    mounts: [
      ...["NO", "AF"].flatMap((arc) => [[arc, LL], [arc, ML], [arc, ML]] as const),
      ...["LW", "RW"].flatMap((arc) => [[arc, LL], [arc, "lrm-15-is"], [arc, "ammo-lrm-15-is", 1]] as const),
    ],
    crew: 6,
    bays: [{ kind: "small-craft", capacity: 1, doors: 1 }, { kind: "cargo", capacity: 15, doors: 1 }],
    notes: { printed: "Overthrust 8, 42 heat sinks in all and 1,162 fuel points at 14 a ton. The sheet also counts 4 passengers and the text an escape pod; neither has a printed weight, so the record leaves both out. The two tons of LRM ammunition are read as one for each wing's rack." },
    slips: [
      undetermined("the sheet prints 600 tons and no weights for the parts. By the rules the parts come to about 626 tons (the 195-ton engine and the 200-ton small craft bay are the largest), and the weight check reports the difference (26 or 27, by the edition's rounding). The rules do not say which figure is the slip, so the record keeps the printed ones."),
      undetermined("the sheet prints a crew of 6; the rules ask 5 to run the ship and 2 gunners, and the crew check reports the one missing."),
    ],
  },
  {
    family: "aero", issue: "SD3-3", page: 184, chassis: "Cavalier", model: "Transport", unitType: "dropship", shape: "aerodyne", use: "military", tons: 600, safe: 5, si: 8, fuelTons: 83,
    armor: { type: "standard", tons: 30, points: { NO: 90, RW: 75, LW: 75, FU: 140, EN: 100 } },
    heatSinks: { type: "single", count: 38 },
    mounts: [
      ...["NO", "AF"].flatMap((arc) => [[arc, LL], [arc, ML], [arc, ML]] as const),
      ...["LW", "RW"].flatMap((arc) => [[arc, "ppc-is"], [arc, "lrm-15-is"], [arc, "ammo-lrm-15-is", 2], [arc, ML], [arc, ML]] as const),
    ],
    crew: 6,
    bays: [{ kind: "cargo", capacity: 150, doors: 1 }, { kind: "cargo", capacity: 80, doors: 1 }],
    notes: { printed: "Overthrust 8, 47 heat sinks in all and 1,162 fuel points at 14 a ton. The 230 tons of cargo lie in an aft hold of 150 tons and a forward one of 80, and take 16 light vehicles at most. The text describes a rebuilt transport, the Vendetta (a nose PPC, LRM 20s and more wing lasers, for staterooms, a large laser and the LRM 15s), but prints no sheet for it, so it is not built." },
    slips: [
      undetermined("the sheet prints 600 tons and no weights for the parts. By the rules the parts come to about 656 tons (the 230 tons of cargo and the 195-ton engine are the largest), and the weight check reports the difference (56 or 57, by the edition's rounding). The rules do not say which figure is the slip, so the record keeps the printed ones."),
      undetermined("the sheet prints a crew of 6; the rules ask 5 to run the ship and 3 gunners, and the crew check reports the two missing."),
    ],
  },
];

/** Whether an AeroTech edition builds the design's unit type through the AeroTech construction steps. BattleSpace builds on a section of its own (rules/battlespace-section.ts) and takes the
 * designs by conversion instead. A design is hidden only where the edition has no such unit type at all. */
const aeroEditionHas = (editionId: string, spec: Pick<MagazineAeroSpec, "unitType" | "shape">): boolean => {
  const row = aeroTypesFor(editionId).find((one) => one.type === spec.unitType);
  return row !== undefined && aeroFigures(row, spec.shape).sheet !== "battlespace";
};

/** Whether it builds the type at the design's tonnage, the weight being inside the band. */
export function aeroEditionBuilds(editionId: string, spec: Pick<MagazineAeroSpec, "unitType" | "shape" | "tons">): boolean {
  const row = aeroTypesFor(editionId).find((one) => one.type === spec.unitType);
  if (row === undefined || !aeroEditionHas(editionId, spec)) return false;
  const { min, max } = aeroFigures(row, spec.shape).weight;
  return (min === undefined || spec.tons >= min) && (max === undefined || spec.tons <= max);
}

/** The AeroTech editions that have the design's unit type, split into where it is canon and where it is apocryphal: a FASA-era edition whose weights leave the design out holds it as apocryphal
 * (owner ruling 2026-12-25). */
export function magazineAeroEditionsOf(spec: Pick<MagazineAeroSpec, "issue" | "unitType" | "shape" | "tons">): { canon: string[]; apocryphal: string[] } {
  const { canon, apocryphal } = magazineEditionsOf(issueYear(spec.issue), AERO_EDITIONS.filter((edition) => aeroEditionHas(edition.id, spec)));
  const builds = (id: string): boolean => aeroEditionBuilds(id, spec);
  return { canon: canon.filter(builds), apocryphal: [...canon.filter((id) => !builds(id)), ...apocryphal] };
}

/** Whether the design is Licensed non-canon (a later book) rather than canon in the edition. */
export const aeroApocryphalIn = (spec: Pick<MagazineAeroSpec, "issue" | "unitType" | "shape" | "tons">, editionId: string): boolean => magazineAeroEditionsOf(spec).apocryphal.includes(editionId);

const SECTIONS: Record<string, string> = { "aerospace-fighter": "Fighters", "conventional-fighter": "Conventional fighters", dropship: "DropShips", jumpship: "JumpShips", warship: "WarShips" };

/** The designs an AeroTech edition takes from the magazine: each with its issue and page, OFFICIAL where the edition's book is FASA-era and Licensed non-canon where it is not. */
export function magazineAeroListFor(editionId: string, specs: readonly MagazineAeroSpec[] = MAGAZINE_AERO_DESIGNS): readonly ReadyMadeDesign[] {
  const out: ReadyMadeDesign[] = [];
  for (const spec of specs) {
    const { canon, apocryphal } = magazineAeroEditionsOf(spec);
    const isCanon = canon.includes(editionId);
    if (!isCanon && !apocryphal.includes(editionId)) continue;
    out.push({
      id: magazineDesignId(spec),
      name: spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`,
      sheet: spec.page,
      book: battletechnologyBook(spec.issue),
      section: SECTIONS[spec.unitType] ?? spec.unitType,
      ...(spec.slips === undefined ? {} : { slips: spec.slips }),
      ...(isCanon ? {} : { official: false, apocryphal: true as const }),
    });
  }
  return out;
}
