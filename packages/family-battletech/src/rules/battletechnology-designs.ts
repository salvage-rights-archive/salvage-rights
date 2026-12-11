// BattleTechnology's designs as units of an edition (data/battletechnology-designs.ts): an ordinary standard biped whose slots are the app's own
// (`placedMounts`), in the edition the player asks for. In a FASA-era book the unit is OFFICIAL as printed, naming the issue and its page (owner
// ruling 2026-12-11: the licensed magazine is canon there); in a later book it is a Licensed non-canon design with no OFFICIAL mark. The magazine
// prints no price and no year of manufacture, so the unit has no price and, in an undated book, no year.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { unmarkOfficial } from "./official";
import { placedMounts, readyMadeMech } from "./ready-made-mech";
import { rulesetOf } from "../data/rulesets";
import { MAGAZINE_DESIGNS, issueInUniverseYear, issueYear, magazineDesignId, magazineEditionsOf } from "../data/battletechnology-designs";
import type { MagazineMechSpec } from "../data/battletechnology-designs";
import { battletechnologyBook } from "../data/battletechnology-books";

const mechRecord = (spec: MagazineMechSpec, editionId: string, catalog: Catalog): MechRecord => {
  const book = battletechnologyBook(spec.issue);
  const record = readyMadeMech({
    id: magazineDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.engine },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor,
    mounts: placedMounts({ model: spec.model, editionId, catalog, items: spec.mounts, jump: 0, heatSinks: spec.heatSinks, engine: spec.engine }),
    cite: { book, page: spec.page },
    official: { book, page: spec.page },
  });
  // Apocryphal where the edition's book was printed after FASA's licence ended: Licensed non-canon, never OFFICIAL.
  if (!magazineEditionsOf(issueYear(spec.issue)).canon.includes(editionId)) {
    record.rulesLevel = "licensed-noncanon";
    unmarkOfficial(record);
    // A dated edition (the current books) asks a Licensed non-canon unit for a year: the masthead's, the date its stats are given as of.
    if (rulesetOf(editionId).dated) record.year = issueInUniverseYear(spec.issue);
  }
  return record;
};

/** One of the magazine's designs, as a unit of `editionId`, found by the id the list offers. */
export function magazineDesignOf(designId: string, editionId: string, catalog: Catalog): MechRecord {
  const spec = MAGAZINE_DESIGNS.find((one) => magazineDesignId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the magazine's designs`);
  return mechRecord(spec, editionId, catalog);
}
