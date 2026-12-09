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
import type { LocationCode, MechRecord, Mount } from "./mech";
import { THIRD_EDITION_READY_MADE, THIRD_EDITION_SHEET, readyMadeId } from "../data/third-edition-ready-made";
import type { ReadyMadeSpec } from "../data/third-edition-ready-made";
import { mountIds, readyMadeMech } from "./ready-made-mech";

export const READY_MADE_EDITION = "third-edition";

/** The free slots of one location on a standard biped's sheet (its p. 4 sample and the booklet's blanks): the head's one open cell, a leg's
 * last two, an arm's eight from its fourth slot (from its third with no hand, its second with neither), a side torso's full twelve and the
 * centre torso's last two beside the engine and the gyro. */
function freeSlots(location: LocationCode, arms: ReadyMadeSpec["arms"]): number[] {
  const side = location === "LA" || location === "RA" ? arms?.[location] : undefined;
  if (location === "HD") return [3];
  if (location === "LL" || location === "RL") return [4, 5];
  if (location === "LA" || location === "RA") {
    const lowerArm = side?.lowerArm ?? true;
    const hand = side?.hand ?? true;
    const first = hand ? 4 : lowerArm ? 3 : 2;
    return Array.from({ length: 12 - first }, (_, i) => first + i);
  }
  // The centre torso holds the engine's three cells and two for the gyro (p. 4), leaving its last two.
  if (location === "CT") return [10, 11];
  return Array.from({ length: 12 }, (_, i) => i);
}

/** The free slots of a design, taken as its sheet lists its items: the first free run of a location, never a fixed actuator's cell. */
class Slots {
  private readonly free = new Map<LocationCode, number[]>();
  constructor(private readonly arms: ReadyMadeSpec["arms"]) {}
  private cells(location: LocationCode): number[] {
    const free = this.free.get(location);
    if (free !== undefined) return free;
    const made = freeSlots(location, this.arms);
    this.free.set(location, made);
    return made;
  }
  /** The first free run of `slots` cells in a location, or undefined where the location has no room. */
  find(location: LocationCode, slots: number): number | undefined {
    const free = this.cells(location);
    return free.find((start) => Array.from({ length: slots }, (_, i) => start + i).every((slot) => free.includes(slot)));
  }
  /** The same, taking the cells: the first slot of the run. */
  take(location: LocationCode, slots: number): number | undefined {
    const start = this.find(location, slots);
    if (start === undefined) return undefined;
    const run = Array.from({ length: slots }, (_, i) => start + i);
    this.free.set(location, this.cells(location).filter((slot) => !run.includes(slot)));
    return start;
  }
}

/** The slots one catalog row takes in a location: its own, or one where the catalog has no row. */
const slotsOf = (equipmentId: string, catalog: Catalog): number => {
  const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
  return Math.max(1, Number(row?.slots ?? 1) || 1);
};

/** Every mount of a design: the sheet's weapons and rounds, then its jump jets, then the heat sinks the engine does not hold. */
function mountsOf(spec: ReadyMadeSpec, catalog: Catalog): Mount[] {
  const slots = new Slots(spec.arms);
  const mounts: Mount[] = [];
  const idOf = mountIds();
  /** The next free run of a location as a mount, under the catalog's name. */
  const put = (equipmentId: string, location: LocationCode, rear = false): void => {
    const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
    const slot = slots.take(location, slotsOf(equipmentId, catalog));
    if (slot === undefined) throw new Error(`${spec.model}: ${location} has no room for ${equipmentId}`);
    mounts.push({ id: idOf(equipmentId), equipmentId, name: row?.name ?? equipmentId, techBase: "inner-sphere", location, slot, ...(rear ? { rear: true as const } : {}) });
  };
  for (const [id, location, count = 1, rear] of spec.mounts) {
    for (let i = 0; i < count; i++) put(id, location as LocationCode, rear === true);
  }
  // Two jets to a leg, the rest to the side torsos (p. 43: one slot each, a leg or a torso).
  let jets = 0;
  for (const location of ["LL", "RL", "LT", "RT"] as LocationCode[]) {
    while (jets < spec.jump && slots.find(location, slotsOf("jump-jet-is", catalog)) !== undefined) {
      put("jump-jet-is", location);
      jets += 1;
    }
  }
  if (jets < spec.jump) throw new Error(`${spec.model}: no room for its ${String(spec.jump)} jump jets`);
  // The sinks the engine does not hold, the audit placing none: the legs, the side torsos, the arms, the centre torso and the head.
  const held = Math.min(spec.heatSinks, Math.floor((spec.tons * spec.walk) / 25));
  let placed = 0;
  for (const location of ["LL", "RL", "LT", "RT", "LA", "RA", "CT", "HD"] as LocationCode[]) {
    while (placed < spec.heatSinks - held && slots.find(location, slotsOf("heat-sink-is", catalog)) !== undefined) {
      put("heat-sink-is", location);
      placed += 1;
    }
  }
  if (placed < spec.heatSinks - held) throw new Error(`${spec.model}: no room for its ${String(spec.heatSinks - held)} placed heat sinks`);
  return mounts;
}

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
