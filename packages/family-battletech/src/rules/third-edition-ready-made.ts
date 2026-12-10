// The Third Edition box's fourteen ready-made 'Mechs as records: the figures of data/third-edition-ready-made.ts laid out as an ordinary
// standard biped of this edition, each marked OFFICIAL as printed with its sheet named (owner ruling 15), its printed price kept in `source`
// and its printed year left to the design list (ruling 29). Nothing of the sheet's text, art or wording is kept, and the catalog supplies each
// mount's name. A design the audit reads with a figure our arithmetic does not reproduce keeps the sheet's figure; the slip is recorded on the
// design (data/third-edition-ready-made.ts `slips`).
//
// The audit records a weapon's location and no slot, so the places are the app's own: each item takes the first free slots of its location, in
// the order its sheet lists it (a head's one open cell, an arm's eight from its fourth slot, a leg's last two, a torso's twelve). The jump jets
// go two to a leg and then to the side torsos (p. 43: a leg or a torso), and the sinks the engine does not hold fill the legs, the side
// torsos, the arms, the centre torso and the head, the audit giving them no place.
import type { Catalog } from "./catalog";
import type { MechRecord, Mount } from "./mech";
import { THIRD_EDITION_READY_MADE, THIRD_EDITION_SHEET, readyMadeId } from "../data/third-edition-ready-made";
import type { ReadyMadeSpec } from "../data/third-edition-ready-made";
import { placedMounts, readyMadeMech } from "./ready-made-mech";

export const READY_MADE_EDITION = "third-edition";

/** Every mount of a design: the sheet's weapons and rounds, then its jump jets, then the heat sinks the engine does not hold (rules/ready-made-mech.ts). */
const mountsOf = (spec: ReadyMadeSpec, catalog: Catalog): Mount[] =>
  placedMounts({ model: spec.model, editionId: READY_MADE_EDITION, catalog, items: spec.mounts, arms: spec.arms, jump: spec.jump, heatSinks: spec.heatSinks, engine: spec.tons * spec.walk });

/** One record from one sheet's figures (rules/ready-made-mech.ts): the engine is its tons times its walking speed, the price and the sheet in `source`. */
const mechRecord = (spec: ReadyMadeSpec, catalog: Catalog): MechRecord =>
  readyMadeMech({
    id: readyMadeId(spec),
    editionId: READY_MADE_EDITION,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.tons * spec.walk },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor,
    arms: spec.arms,
    mounts: mountsOf(spec, catalog),
    cite: { book: THIRD_EDITION_SHEET, page: spec.sheet },
    cost: spec.cost,
    official: { book: THIRD_EDITION_SHEET, page: spec.sheet },
  });

/** The box's fourteen designs, in the booklet's order. */
export function thirdEditionReadyMechs(catalog: Catalog): MechRecord[] {
  return THIRD_EDITION_READY_MADE.map((spec) => mechRecord(spec, catalog));
}

/** One design of the edition's list as a record, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): MechRecord {
  const spec = THIRD_EDITION_READY_MADE.find((one) => readyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the box's ready-made 'Mechs`);
  return mechRecord(spec, catalog);
}
