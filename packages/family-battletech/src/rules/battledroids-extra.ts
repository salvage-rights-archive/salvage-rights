// The Battledroids printed outside the book's ten listings (data/battledroids-units.ts `BATTLEDROIDS_OTHER_DESIGNS`): the book's own Merlin worked
// example, the SPI-5R Spider of Game News #3 and six biped sheets on the backs of the 1984 TCI Battledroids kit boxes. They are records of the
// edition, placed by the same rule as the listings (rules/battledroids-ready-made.ts), and only the Merlin is OFFICIAL, because only the book prints
// it. Also the TCI booklets' Locust LCT-1V, Griffin GRF-1N, Scorpion SCP-1N and Shadow Hawk SHD-2H (printed), and two reconstructions from the kits' labels (the
// Thunderbolt TDR-5S, the Battlemaster BLR-1G: `spec.reconstruction`, never printed, never OFFICIAL). No price and no year: none of these pages prints one. The Goliath GOL-1H on the Crabgunner box back is the one four-legged droid: the book has no
// quad rules and no quad sheet, so its body and its three special rules are the box back's (`EditionRules.quad`, the `quad-rules` check) and it is
// built on the quad body with its armor on the four legs.
import { BATTLEDROIDS_OTHER_DESIGNS } from "../data/battledroids-units";
import type { BattledroidOtherSpec } from "../data/battledroids-units";
import { placementMounts, READY_MADE_EDITION, readyMadeOf } from "./battledroids-ready-made";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { unmarkOfficial } from "./official";
import { readyMadeMech } from "./ready-made-mech";

/** One sheet's figures as a record of this edition: its engine is its tonnage times its walking speed, and its page is its source. */
const mechRecord = (spec: BattledroidOtherSpec, catalog: Catalog): MechRecord => {
  const record = readyMadeMech({
    id: spec.id,
    editionId: READY_MADE_EDITION,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.tons * spec.walk },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor.boxes,
    ...(spec.quad === true ? { configuration: "quad" } : {}),
    mounts: placementMounts(spec, catalog),
    cite: { book: spec.book, page: spec.page },
    // The mark is taken off again for every design the publisher did not print in one of its own books.
    official: { book: spec.book, page: spec.page },
  });
  if (!spec.official) unmarkOfficial(record);
  // A reconstruction says so on the record itself, so the note travels with a copy of it.
  if (spec.reconstruction !== undefined) {
    record.notes = { ...record.notes, overview: `Our reconstruction: not printed. ${spec.reconstruction.sources.map((one) => `${one.figure} (${one.from})`).join("; ")}.` };
  }
  return record;
};

/** Every design the edition prints outside its ten listings, in source order. */
export function battledroidsOtherMechs(catalog: Catalog): MechRecord[] {
  return BATTLEDROIDS_OTHER_DESIGNS.map((spec) => mechRecord(spec, catalog));
}

/** One of them as a record, found by the id its row names (never by a place in the list). */
export function otherMechOf(designId: string, catalog: Catalog): MechRecord {
  const spec = BATTLEDROIDS_OTHER_DESIGNS.find((one) => one.id === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the Battledroids printed outside the book's listings`);
  return mechRecord(spec, catalog);
}

/** Any design the edition offers, by id: one of the book's ten listings or one printed outside it (rules/ready-made.ts). */
export function battledroidDesignOf(designId: string, catalog: Catalog): MechRecord {
  return BATTLEDROIDS_OTHER_DESIGNS.some((one) => one.id === designId) ? otherMechOf(designId, catalog) : readyMadeOf(designId, catalog);
}
