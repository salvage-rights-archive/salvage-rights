// The ten listings of data/battledroids-units.ts as records: an ordinary standard biped of Battledroids (FASA 1604, 1984), each marked OFFICIAL as
// printed with its listing page named (owner ruling 15), and no price and no year, because the book prints neither. Nothing of the listing's text is
// kept, and the catalog supplies each mount's name.
//
// The listings print a location and a number of critical boxes, not which boxes, so the places are ours: each item takes the first free run of its
// location, in the order its listing gives it. The jump jets fill a leg's last two cells and then the side torsos, and every heat sink the listing
// counts takes a cell, the ten free ones too, because this book's engine holds none (pp. 24-25). A design whose own figures do not add to its
// tonnage keeps the printed figures and says so on the list (data/battledroids-units.ts `slips`).
import { BATTLEDROIDS_READY_MADE, BATTLEDROIDS_SHEETS, readyMadeId } from "../data/battledroids-units";
import type { BattledroidSpec, ReadyPlace } from "../data/battledroids-units";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import type { LocationCode, MechRecord, Mount } from "./mech";
import { mountIds, readyMadeMech } from "./ready-made-mech";

export const READY_MADE_EDITION = "battledroids";

/** The free cells of a location on a Battledroid's sheet (p. 25's Critical Hit Charts): the head's one open cell, a leg's last two, an arm's eight
 * from its fourth slot (no listing takes an actuator off), a side torso's full twelve and the centre torso's last two beside the engine and the gyro. */
function freeSlots(location: LocationCode): number[] {
  if (location === "HD") return [3];
  // A four-legged droid's legs are the same: the four fixed cells and the last two open.
  if (location === "LL" || location === "RL" || location === "FLL" || location === "FRL" || location === "RLL" || location === "RRL") return [4, 5];
  if (location === "LA" || location === "RA") return Array.from({ length: 8 }, (_, i) => 4 + i);
  if (location === "CT") return [10, 11];
  return Array.from({ length: 12 }, (_, i) => i);
}

/** The locations of six cells: the head and every leg; the torsos and arms have twelve. */
const SIX_CELLS: ReadonlySet<LocationCode> = new Set<LocationCode>(["HD", "LL", "RL", "FLL", "FRL", "RLL", "RRL"]);

/** The free cells of a design, taken as its listing names its items: the first free run of a location, never a fixed actuator's cell. */
class Slots {
  private readonly free = new Map<LocationCode, number[]>();
  private readonly beyond = new Map<LocationCode, number>();
  private cells(location: LocationCode): number[] {
    const free = this.free.get(location);
    if (free !== undefined) return free;
    const made = freeSlots(location);
    this.free.set(location, made);
    return made;
  }
  /** The first free run of `slots` cells in a location, or undefined where the location has no room. */
  find(location: LocationCode, slots: number): number | undefined {
    const free = this.cells(location);
    return free.find((start) => Array.from({ length: slots }, (_, i) => start + i).every((slot) => free.includes(slot)));
  }
  /** Where an item goes that the location has no room for: past the last cell, as a design that overfills its location keeps it (the layout reports the overflow). */
  overflow(location: LocationCode, slots: number): number {
    const start = this.beyond.get(location) ?? (SIX_CELLS.has(location) ? 6 : 12);
    this.beyond.set(location, start + slots);
    return start;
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

/** The cells one catalog row takes in a location: its own, or one where the catalog has no row. */
const slotsOf = (equipmentId: string, catalog: Catalog): number => {
  const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
  return Math.max(1, Number(row?.slots ?? 1) || 1);
};

/** The figures a placement needs, from a listing or another printed sheet: its weapons, jets, sinks and the engine's tonnage. */
export interface PlacementSpec {
  model: string;
  tons: number;
  walk: number;
  jump: number;
  heatSinks: number;
  mounts: readonly ReadyPlace[];
  /** A four-legged droid: legs in the places of the arms and legs, and an item a location has no room for kept past its last cell, where the slip says so. */
  quad?: boolean;
}

/** Every mount of a design: the listing's weapons and rounds, then its jump jets, then the heat sinks the engine does not hold. */
export function placementMounts(spec: PlacementSpec, catalog: Catalog): Mount[] {
  const slots = new Slots();
  const mounts: Mount[] = [];
  const idOf = mountIds();
  /** The next free run of a location as a mount, under the catalog's name. */
  const put = (equipmentId: string, location: LocationCode, rear = false): void => {
    const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
    const need = slotsOf(equipmentId, catalog);
    const slot = slots.take(location, need) ?? (spec.quad === true ? slots.overflow(location, need) : undefined);
    if (slot === undefined) throw new Error(`${spec.model}: ${location} has no room for ${equipmentId}`);
    mounts.push({ id: idOf(equipmentId), equipmentId, name: row?.name ?? equipmentId, techBase: "inner-sphere", location, slot, ...(rear ? { rear: true as const } : {}) });
  };
  for (const [id, location, count = 1, rear] of spec.mounts) {
    for (let i = 0; i < count; i++) put(id, location as LocationCode, rear === true);
  }
  // Two jets to a leg, the rest to the side torsos: the book prints no cell for a jet, so its place is ours (audit s. 3).
  let jets = 0;
  for (const location of ["LL", "RL", "LT", "RT"] as LocationCode[]) {
    while (jets < spec.jump && slots.find(location, slotsOf("jump-jet-is", catalog)) !== undefined) {
      put("jump-jet-is", location);
      jets += 1;
    }
  }
  if (jets < spec.jump) throw new Error(`${spec.model}: no room for its ${String(spec.jump)} jump jets`);
  // Every heat sink takes a cell: the engine holds none of them (pp. 24-25), so the ten free ones are placed too. The listing gives them no
  // place; ours are the legs, the side torsos, the arms, the centre torso and the head, in that order.
  const engineHolds = rulesetOf(READY_MADE_EDITION).rules?.sinksInEngine ?? Math.floor((spec.tons * spec.walk) / 25);
  const held = Math.min(spec.heatSinks, engineHolds);
  let placed = 0;
  for (const location of (spec.quad === true ? ["RLL", "RRL", "FLL", "FRL", "LT", "RT", "CT", "HD"] : ["LL", "RL", "LT", "RT", "LA", "RA", "CT", "HD"]) as LocationCode[]) {
    while (placed < spec.heatSinks - held && slots.find(location, slotsOf("heat-sink-is", catalog)) !== undefined) {
      put("heat-sink-is", location);
      placed += 1;
    }
  }
  if (placed < spec.heatSinks - held) throw new Error(`${spec.model}: no room for its ${String(spec.heatSinks - held)} placed heat sinks`);
  return mounts;
}

/** One record from one listing's figures (rules/ready-made-mech.ts): the engine is its tonnage times its walking speed, and the listing is its source. */
const mechRecord = (spec: BattledroidSpec, catalog: Catalog): MechRecord =>
  readyMadeMech({
    id: readyMadeId(spec),
    editionId: READY_MADE_EDITION,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.tons * spec.walk },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor.boxes,
    mounts: placementMounts(spec, catalog),
    cite: { book: BATTLEDROIDS_SHEETS, page: spec.page },
    official: { book: BATTLEDROIDS_SHEETS, page: spec.page },
  });

/** The book's ten listings, in its order. */
export function battledroidsReadyMechs(catalog: Catalog): MechRecord[] {
  return BATTLEDROIDS_READY_MADE.map((spec) => mechRecord(spec, catalog));
}

/** One design of the edition's list as a record, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): MechRecord {
  const spec = BATTLEDROIDS_READY_MADE.find((one) => readyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the book's ready-made Battledroids`);
  return mechRecord(spec, catalog);
}
