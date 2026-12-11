// The notes a ready-made design carries where its book's print is wrong and no errata covers it (the library holds no errata for the
// Battledroids, Second Edition, Rules of Warfare or Fourth Edition books): each unit says what the print had, as "Corrected from the original
// print: ...". The lines are the designs' own `slips` made with `corrected` (data/print-correction.ts); a slip that keeps the printed figure
// is not a correction and is left to the list's "Kept as printed" line. A record of another edition, or a copy with a new id, has none.
import type { MechRecord } from "./mech";
import { isPrintCorrection } from "../data/print-correction";
import type { ReadyMadeDesign } from "../data/master-rules";
import { BATTLEDROIDS_OTHER_DESIGNS_LIST, BATTLEDROIDS_READY_MADE_LIST } from "../data/battledroids-units";
import { SECOND_EDITION_READY_MADE_LIST } from "../data/second-edition-ready-made";
import { THIRD_EDITION_READY_MADE_LIST } from "../data/third-edition-ready-made";
import { FOURTH_EDITION_READY_MADE_LIST } from "../data/fourth-edition-ready-made";
import { RULES_OF_WARFARE_READY_MADE_LIST } from "../data/rules-of-warfare-ready-made";
import { magazineListFor } from "../data/battletechnology-designs";

/** Each edition's designs that print outside the other editions' lists, by the edition id a record of it carries. */
const LISTS: Readonly<Record<string, readonly ReadyMadeDesign[]>> = {
  battledroids: [...BATTLEDROIDS_READY_MADE_LIST, ...BATTLEDROIDS_OTHER_DESIGNS_LIST],
  "second-edition": SECOND_EDITION_READY_MADE_LIST,
  "third-edition": THIRD_EDITION_READY_MADE_LIST,
  "fourth-edition": FOURTH_EDITION_READY_MADE_LIST,
  "rules-of-warfare": RULES_OF_WARFARE_READY_MADE_LIST,
};

/** The correction lines of one list design: its slips made with `corrected`. */
export const correctionsOfDesign = (design: Pick<ReadyMadeDesign, "slips">): string[] => (design.slips ?? []).filter(isPrintCorrection);

/** What a ready-made design's print gets wrong, as notes for the unit's editor and sheet. */
export function printCorrectionsOf(record: Pick<MechRecord, "id" | "editionId">): string[] {
  const design = [...(LISTS[record.editionId] ?? []), ...magazineListFor(record.editionId)].find((one) => one.id === record.id);
  return design === undefined ? [] : correctionsOfDesign(design);
}
