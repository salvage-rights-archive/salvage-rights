// Canon 'Mechs whose printed record sheet leaves arm actuators out. Mordel's record does not say which actuators a design has, and the
// .mtf file that does is not always to hand, so the import falls back on this short table (keyed by the name Mordel gives the unit),
// and only for a unit Mordel marks canon. Every row was read on the sheet's page image; `page` is the PDF page of the book named.
import type { ArmActuators, MtfActuators } from "./mtf";

interface SheetRow {
  /** The sheet's arms; one left out is the full set (shoulder, upper, lower arm and hand). */
  arms: Partial<Record<"LA" | "RA", ArmActuators>>;
  book: string;
  page: number;
}

const SHOULDER_AND_UPPER: ArmActuators = { lowerArm: false, hand: false };
const NO_HAND: ArmActuators = { lowerArm: true, hand: false };
const XTRO_I = "Experimental Technical Readout: Primitives, Volume 1";
const XTRO_II = "Experimental Technical Readout: Primitives, Volume 2";

/** Keys are lower case. */
export const CANON_ARM_SHEETS: Readonly<Record<string, SheetRow>> = {
  "mackie msk-5s": { arms: { LA: SHOULDER_AND_UPPER, RA: SHOULDER_AND_UPPER }, book: XTRO_I, page: 23 },
  "mackie msk-6s": { arms: { LA: SHOULDER_AND_UPPER, RA: SHOULDER_AND_UPPER }, book: "Record Sheets: 3075 Unabridged, Age of War", page: 69 },
  "wasp wsp-1": { arms: { RA: NO_HAND }, book: XTRO_II, page: 18 },
  "ostwar owr-2m": { arms: { LA: NO_HAND, RA: NO_HAND }, book: XTRO_I, page: 21 },
  "helepolis hep-1h": { arms: { RA: SHOULDER_AND_UPPER }, book: XTRO_I, page: 22 },
  "icarus icr-1x": { arms: { LA: NO_HAND }, book: XTRO_II, page: 19 },
  "crossbow crs-x": { arms: { LA: NO_HAND, RA: NO_HAND }, book: XTRO_II, page: 21 },
  "battleaxe bkx-1x": { arms: { LA: NO_HAND, RA: NO_HAND }, book: XTRO_II, page: 22 },
};

/** The arms a canon unit's printed sheet gives it, or undefined for a unit not in the table or one Mordel does not mark canon. */
export function canonSheetActuators(name: unknown, canon: unknown): MtfActuators | undefined {
  if (canon !== true || typeof name !== "string") return undefined;
  const row = Object.hasOwn(CANON_ARM_SHEETS, name.trim().toLowerCase()) ? CANON_ARM_SHEETS[name.trim().toLowerCase()] : undefined;
  return row && { arms: row.arms, legsMissing: {}, sheet: { book: row.book, page: row.page } };
}
