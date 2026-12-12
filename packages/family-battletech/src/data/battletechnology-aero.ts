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
];

/** Whether an AeroTech edition builds the design's unit type at its tonnage through the AeroTech construction steps: its type row exists and the weight is inside the band. BattleSpace
 * builds on a section of its own (rules/battlespace-section.ts) and offers none of these. A design is hidden, not flagged, where it cannot be built. */
export function aeroEditionBuilds(editionId: string, spec: Pick<MagazineAeroSpec, "unitType" | "shape" | "tons">): boolean {
  const row = aeroTypesFor(editionId).find((one) => one.type === spec.unitType);
  if (row === undefined) return false;
  const figures = aeroFigures(row, spec.shape);
  if (figures.sheet === "battlespace") return false;
  const { min, max } = figures.weight;
  return (min === undefined || spec.tons >= min) && (max === undefined || spec.tons <= max);
}

/** The AeroTech editions that build the design, split into where it is canon and where it is apocryphal. */
export function magazineAeroEditionsOf(spec: Pick<MagazineAeroSpec, "issue" | "unitType" | "shape" | "tons">): { canon: string[]; apocryphal: string[] } {
  return magazineEditionsOf(issueYear(spec.issue), AERO_EDITIONS.filter((edition) => aeroEditionBuilds(edition.id, spec)));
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
