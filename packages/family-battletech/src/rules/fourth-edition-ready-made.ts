// The Fourth Edition box's twenty-four ready-made 'Mechs as records: the figures of data/fourth-edition-ready-made.ts laid out as an
// ordinary standard biped of this edition, each marked OFFICIAL as printed with its sheet named (owner ruling 15), its printed price
// kept in `source` and its printed year left to the design list (ruling 29). Nothing of the sheet's text, art or wording is kept, and
// the catalog supplies each mount's name. A design the app cannot hold as printed keeps the table's figure; the slip is recorded on the
// design (data/fourth-edition-ready-made.ts `slips`). The record itself is made by rules/ready-made-mech.ts, as every edition's is.
import type { MechRecord } from "./mech";
import type { Catalog } from "./catalog";
import { FOURTH_EDITION_READY_MADE, FOURTH_EDITION_SHEETS, readyMadeId, sheetNote } from "../data/fourth-edition-ready-made";
import type { ReadyMadeSpec } from "../data/fourth-edition-ready-made";
import { explicitMounts, readyMadeMech } from "./ready-made-mech";

/** One record from one sheet's figures: a standard biped of the edition, its printed price in `source`, OFFICIAL with the sheet named. */
const readyMadeMechOf = (spec: ReadyMadeSpec, catalog: Catalog): MechRecord =>
  readyMadeMech({
    id: readyMadeId(spec),
    editionId: "fourth-edition",
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.engine },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor,
    arms: spec.arms,
    mounts: explicitMounts(spec.mounts, catalog),
    cite: { book: FOURTH_EDITION_SHEETS, page: spec.sheet },
    cost: spec.cost,
    // The sheets print no page number, so the mark names the box and sheet in place of a book and page.
    official: { book: sheetNote(spec.sheet) },
  });

/** The box's twenty-four designs, in the sheets' order. */
export function fourthEditionReadyMechs(catalog: Catalog): MechRecord[] {
  return FOURTH_EDITION_READY_MADE.map((spec) => readyMadeMechOf(spec, catalog));
}

/**
 * What a box design's sheet prints that the app could not hold, as notes for the unit's editor and sheet. No errata covers these slips, so the
 * unit carries the figure the rules need and says what was printed. A record of another edition, or a copy with a new id, has none.
 */
export function printCorrectionsOf(record: Pick<MechRecord, "id" | "editionId">): string[] {
  if (record.editionId !== "fourth-edition") return [];
  const spec = FOURTH_EDITION_READY_MADE.find((one) => readyMadeId(one) === record.id);
  return (spec?.slips ?? []).map((slip) => `Corrected from the original print: ${slip}`);
}

/** One design of the edition's list as a record, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): MechRecord {
  const spec = FOURTH_EDITION_READY_MADE.find((one) => readyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the box's ready-made 'Mechs`);
  return readyMadeMechOf(spec, catalog);
}
