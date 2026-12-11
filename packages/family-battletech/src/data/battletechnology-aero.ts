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

/** An aerospace design of an issue, as its stat block prints it: the figures of an AeroTech ready-made design, named by the issue and page instead of an edition and a book. */
export interface MagazineAeroSpec extends Omit<AeroReadyMadeSpec, "edition" | "book" | "page" | "pages" | "source" | "year"> {
  family: "aero";
  /** The issue's id as the magazine numbers it ("10"). */
  issue: string;
  /** The printed page of the stat block. */
  page: number;
}

/** The designs, in the order of the issues. */
export const MAGAZINE_AERO_DESIGNS: readonly MagazineAeroSpec[] = [];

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
