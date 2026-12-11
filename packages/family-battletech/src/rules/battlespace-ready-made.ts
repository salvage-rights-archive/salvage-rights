// The Sourcebook's catalog as units of the BattleSpace edition: each design of data/battlespace-catalog.ts laid out as an aerospace record whose `bs`
// section holds the weapon classes per arc and the book's other figures, OFFICIAL as printed with its Sourcebook page (owner ruling 15). Nothing is
// priced or given a Battle Value here; the printed cost stays on the section. A design whose printed figures disagree with each other keeps them,
// and the list row says how, in our words.
import { BS_CATALOG, BS_SOURCEBOOK, bsDesignId } from "../data/battlespace-catalog";
import type { BsDesign } from "../data/battlespace-types";
import type { ReadyMadeDesign } from "../data/master-rules";
import { newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { markAeroOfficial } from "./aero-checks";
import { BATTLESPACE, BS_UNIT_TYPE } from "./battlespace-section";
import type { BsSection } from "./battlespace-section";

/** The heading a design is listed under: the Sourcebook's own groupings. */
const SECTION: Record<BsDesign["kind"], string> = { fighter: "Fighters", "small-craft": "Small craft", dropship: "DropShips", jumpship: "JumpShips", warship: "WarShips", station: "Space stations" };

/** The name the book heads a design with, its class in brackets where it gives one. */
export const bsDesignName = (design: Pick<BsDesign, "name" | "designation">): string => (design.designation === undefined ? design.name : `${design.name} (${design.designation})`);

/** The section of the record a design gives: every printed figure the record's own fields do not hold. */
export function bsSectionFromDesign(design: BsDesign): BsSection {
  const rest: Partial<BsDesign> = structuredClone(design);
  for (const key of ["page", "name", "mass", "fuelTons", "safeThrust", "crew", "slips", "notes"] as const) delete rest[key];
  return rest as BsSection;
}

/** The unit a printed design is: an aerospace record of the BattleSpace edition, OFFICIAL as printed, under an id the caller may replace. */
export function bsRecordOf(design: BsDesign): AeroRecord {
  const shape = /spheroid/i.test(design.type ?? "") ? "spheroid" : "aerodyne";
  const use = /military/i.test(design.type ?? "") ? "military" : /civilian/i.test(design.type ?? "") ? "civilian" : undefined;
  const record = newAeroRecord(
    {
      id: bsDesignId(design),
      chassis: design.name,
      model: design.designation ?? "",
      unitType: BS_UNIT_TYPE[design.kind] as "dropship",
      ...(design.kind === "dropship" ? { shape } : {}),
      ...(design.kind === "dropship" && use !== undefined ? { use } : {}),
      techBase: /clan/i.test(design.tech ?? "") ? "clan" : "inner-sphere",
      year: design.introduced ?? null,
      tons: design.mass,
      safeThrust: design.safeThrust ?? 0,
    },
    BATTLESPACE,
  );
  record.fuelTons = design.fuelTons ?? 0;
  if (design.crew !== undefined) record.crew = design.crew;
  // The record's own armor and heat sink fields belong to the AeroTech parts; the book's values are on the section.
  record.armor = { type: "standard", tons: 0, points: {} };
  record.bs = bsSectionFromDesign(design);
  if (design.notes !== undefined) record.notes = { printed: design.notes };
  markAeroOfficial(record, BS_SOURCEBOOK, design.page);
  return record;
}

/** One design of the catalog as the unit it is, found by the id the list offers (never by a place in the list). */
export function bsReadyMadeOf(designId: string): AeroRecord {
  const design = BS_CATALOG.find((one) => bsDesignId(one) === designId);
  if (design === undefined) throw new Error(`${designId}: not one of BattleSpace's printed designs`);
  return bsRecordOf(design);
}

/** The catalog as the rows a screen shows (the shared ready-made list's rows). */
export const bsReadyMadeList: readonly ReadyMadeDesign[] = BS_CATALOG.map((design) => ({
  id: bsDesignId(design),
  name: bsDesignName(design),
  sheet: design.page,
  book: BS_SOURCEBOOK,
  section: SECTION[design.kind],
  ...(design.introduced === undefined ? {} : { year: design.introduced }),
  ...(design.slips === undefined || design.slips.length === 0 ? {} : { slips: design.slips }),
}));
