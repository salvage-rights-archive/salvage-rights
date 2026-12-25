// What every edition's ready-made 'Mech has in common: an ordinary biped of standard gyro, cockpit and myomer, undated and at Standard level, its
// printed price (where the book prints one) kept in `source`, and marked OFFICIAL as printed (owner rulings 15 and 29). Each edition's builder
// (rules/*-ready-made.ts) places the mounts and reads its own sheet's figures; the record itself is made here, once.
import type { Catalog } from "./catalog";
import type { LocationCode, MechRecord, Mount } from "./mech";
import { markOfficial } from "./official";

// ---- Placing a sheet's items --------------------------------------------------------------------------------------------------------------
// Shared by every edition whose sheet prints a weapon's location and no first slot (the Third Edition's box, the Second Edition's book): the
// slots are the app's own, each item taking the first free run of its location. (The Fourth Edition's sheets print their slots: `explicitMounts`.)

/** [catalog id, location, how many (default 1), rear (default false)]. Each item takes the next free slots of its location. */
export type PlacedItem = readonly [id: string, location: string, count?: number, rear?: true, amount?: number];

/** The free slots of one location on a standard biped's sheet: the head's one open cell, a leg's last two, an arm's eight from its fourth slot
 * (from its third with no hand, its second with neither), a side torso's full twelve and the centre torso's last two beside the engine and gyro. */
function freeSlots(location: LocationCode, arms: MechRecord["arms"], sideEngine: number): number[] {
  const side = location === "LA" || location === "RA" ? arms?.[location] : undefined;
  if (location === "HD") return [3];
  if (["LL", "RL", "FLL", "FRL", "RLL", "RRL"].includes(location)) return [4, 5];
  if (location === "LA" || location === "RA") {
    const lowerArm = side?.lowerArm ?? true;
    const hand = side?.hand ?? true;
    const first = hand ? 4 : lowerArm ? 3 : 2;
    return Array.from({ length: 12 - first }, (_, i) => first + i);
  }
  if (location === "CT") return [10, 11];
  return Array.from({ length: 12 - sideEngine }, (_, i) => sideEngine + i);
}

/** The free slots of a design, taken as its sheet lists its items: the first free run of a location, never a fixed actuator's cell. */
class Slots {
  private readonly free = new Map<LocationCode, number[]>();
  constructor(
    private readonly arms: MechRecord["arms"],
    private readonly sideEngine = 0,
    private readonly center = 12,
  ) {}
  private cells(location: LocationCode): number[] {
    const free = this.free.get(location);
    if (free !== undefined) return free;
    const made = freeSlots(location, this.arms, this.sideEngine);
    if (location === "CT") for (let slot = 12; slot < this.center; slot++) made.push(slot);
    this.free.set(location, made);
    return made;
  }
  /** The first free run of `slots` cells in a location, or undefined where the location has no room. */
  find(location: LocationCode, slots: number): number | undefined {
    const free = this.cells(location);
    return free.find((start) => Array.from({ length: slots }, (_, i) => start + i).every((slot) => free.includes(slot)));
  }
  /** Takes `count` cells from `slot` on, whatever holds them: an item the sheet places itself (a split weapon). */
  reserve(location: LocationCode, slot: number, count: number): void {
    this.free.set(location, this.cells(location).filter((cell) => cell < slot || cell >= slot + count));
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

export interface PlacedMounts {
  model: string;
  editionId: string;
  catalog: Catalog;
  items: readonly PlacedItem[];
  arms?: MechRecord["arms"];
  /** Jump jets the sheet does not place: two to a leg, then the side torsos (Third Edition p. 43). */
  jump: number;
  /** The jump jet those are. Absent: the Inner Sphere one. */
  jetId?: string;
  /** Every heat sink the sheet counts, the engine's free ones included. */
  heatSinks: number;
  /** The engine's rating: a sink for each 25 of it sits in the engine. */
  engine: number;
  /** The heat sink the sinks outside the engine are. Absent: the single one. */
  sinkId?: string;
  /** The slots of an item whose row gives a formula instead of a number, as the sheet prints them, by catalog id. */
  cells?: Readonly<Record<string, number>>;
  /** The engine's slots at the top of each side torso (an XL engine's three). Absent: none. */
  sideEngine?: number;
  /** A sheet whose layout does not fit: an item that finds no room stays unplaced (the slot check reports it) instead of stopping the build. */
  overflow?: true;
  /** Items the sheet lays over two locations, which the caller places afterwards: one that finds no room here stays unplaced without stopping the build. */
  split?: readonly string[];
  /** A four-legged 'Mech, whether or not the sheet puts an item in a front leg. */
  quad?: true;
  /** The slots of a center torso that has more than 12 (the armless tripod's 18). */
  center?: number;
  /** Cells the sheet fills itself, kept out of the builder's way: [location, first slot, count]. */
  reserve?: readonly (readonly [LocationCode, number, number])[];
}

/** Every mount of a design: the sheet's weapons and rounds, then its unplaced jump jets, then the heat sinks the engine does not hold. */
export function placedMounts(spec: PlacedMounts): Mount[] {
  const { catalog, editionId, sinkId = "heat-sink-is", jetId = "jump-jet-is" } = spec;
  const slots = new Slots(spec.arms, spec.sideEngine, spec.center);
  for (const [location, slot, count] of spec.reserve ?? []) slots.reserve(location, slot, count);
  const mounts: Mount[] = [];
  const idOf = mountIds();
  const rowOf = (equipmentId: string) => catalog.rowFor(equipmentId, editionId) ?? catalog.byId(equipmentId);
  // An item the book gives no slot (a Clan CASE) takes none; an item sold by size (a claw weighed by the sheet's own tons) takes a slot for each ton; any other takes at least one.
  const slotsOf = (equipmentId: string, amount?: number): number =>
    spec.cells?.[equipmentId] ?? (rowOf(equipmentId)?.slots === 0 ? 0 : Math.max(1, amount !== undefined && typeof rowOf(equipmentId)?.slots === "string" ? Math.ceil(amount) : Number(rowOf(equipmentId)?.slots ?? 1) || 1));
  const put = (equipmentId: string, location: LocationCode, rear = false, amount?: number): void => {
    const needed = slotsOf(equipmentId, amount);
    const slot = needed === 0 ? (slots.find(location, 0) ?? 0) : slots.take(location, needed);
    if (slot === undefined && spec.overflow !== true && spec.split?.includes(equipmentId) !== true) throw new Error(`${spec.model}: ${location} has no room for ${equipmentId}`);
    const at = slot === undefined ? { location: null, slot: null } : { location, slot };
    mounts.push({ id: idOf(equipmentId), equipmentId, name: rowOf(equipmentId)?.name ?? equipmentId, techBase: "inner-sphere", ...at, ...(rear ? { rear: true as const } : {}), ...(amount === undefined ? {} : { amount }) });
  };
  // A four-legged design (one with an item in a front leg) has four legs where a biped has its legs and arms.
  const quad = spec.quad === true || spec.items.some(([, location]) => location === "FLL" || location === "FRL");
  for (const [id, location, count = 1, rear, amount] of spec.items) {
    for (let i = 0; i < count; i++) put(id, location as LocationCode, rear === true, amount);
  }
  let jets = 0;
  for (const location of (quad ? ["RLL", "RRL", "FLL", "FRL", "LT", "RT"] : ["LL", "RL", "LT", "RT"]) as LocationCode[]) {
    while (jets < spec.jump && slots.find(location, slotsOf(jetId)) !== undefined) {
      put(jetId, location);
      jets += 1;
    }
  }
  if (jets < spec.jump && spec.overflow !== true) throw new Error(`${spec.model}: no room for its ${String(spec.jump)} jump jets`);
  for (; jets < spec.jump; jets++) put(jetId, "CT");
  // The sinks the engine does not hold, the sheets placing none: the legs, the side torsos, the arms, the centre torso and the head.
  const held = Math.min(spec.heatSinks, Math.floor(spec.engine / 25));
  let placed = 0;
  for (const location of (quad ? ["FLL", "FRL", "RLL", "RRL", "LT", "RT", "CT", "HD"] : ["LL", "RL", "LT", "RT", "LA", "RA", "CT", "HD"]) as LocationCode[]) {
    while (placed < spec.heatSinks - held && slots.find(location, slotsOf(sinkId)) !== undefined) {
      put(sinkId, location);
      placed += 1;
    }
  }
  if (placed < spec.heatSinks - held && spec.overflow !== true) throw new Error(`${spec.model}: no room for its ${String(spec.heatSinks - held)} placed heat sinks`);
  for (; placed < spec.heatSinks - held; placed++) put(sinkId, "CT");
  return mounts;
}

/** A sheet's mounts at the slots it prints them in: [catalog id, first slot, count (default 1), rear] by location (the Fourth Edition's sheets). */
export type PrintedPlace = readonly [id: string, first: number, count?: number, rear?: true];
export function explicitMounts(placed: Readonly<Partial<Record<NonNullable<Mount["location"]>, readonly PrintedPlace[]>>>, catalog: Catalog): Mount[] {
  const idOf = mountIds();
  const mounts: Mount[] = [];
  for (const [location, places] of Object.entries(placed) as [NonNullable<Mount["location"]>, readonly PrintedPlace[]][]) {
    for (const [id, first, count = 1, rear] of places) {
      for (let i = 0; i < count; i++) {
        mounts.push({ id: idOf(id), equipmentId: id, name: catalog.byId(id)?.name ?? id, techBase: "inner-sphere", location, slot: first + i, ...(rear ? { rear: true as const } : {}) });
      }
    }
  }
  return mounts;
}

/** One location's armor as a sheet prints it: a front figure alone, or front and rear. */
export type PrintedPlate = number | { front: number; rear?: number };

/** The figures of one ready-made 'Mech. */
export interface ReadyMech {
  id: string;
  editionId: string;
  chassis: string;
  model: string;
  techBase: MechRecord["techBase"];
  tons: number;
  engine: MechRecord["chassis"]["engine"];
  structure?: MechRecord["chassis"]["structure"];
  armorType?: MechRecord["chassis"]["armorType"];
  heatSinks: MechRecord["chassis"]["heatSinks"];
  armor: Readonly<Partial<Record<keyof MechRecord["armor"], PrintedPlate | undefined>>>;
  arms?: MechRecord["arms"];
  /** The body: a biped unless the sheet is a four-legged one (Battledroids' kit box back). */
  configuration?: string;
  mounts: Mount[];
  /** The page the design is printed on, and the price that page prints. */
  cite: { book: string; page: number };
  cost?: number;
  /** What the OFFICIAL mark names: the book and page, or a note in place of a book (the Fourth Edition's unnumbered sheets) and no page. */
  official: { book: string; page?: number };
}

/** A sheet's armor as the record keeps it, location by location. */
export function armorOf(printed: ReadyMech["armor"]): MechRecord["armor"] {
  const armor: MechRecord["armor"] = {};
  for (const [location, points] of Object.entries(printed) as [keyof MechRecord["armor"], PrintedPlate | undefined][]) {
    if (points === undefined) continue;
    armor[location] = typeof points === "number" ? { front: points } : { front: points.front, ...(points.rear === undefined ? {} : { rear: points.rear }) };
  }
  return armor;
}

/** Mount ids as the builders number them: the item's id and its count so far (`medium-laser-is-1`, `medium-laser-is-2`). */
export function mountIds(): (equipmentId: string) => string {
  const made = new Map<string, number>();
  return (equipmentId) => {
    const n = (made.get(equipmentId) ?? 0) + 1;
    made.set(equipmentId, n);
    return `${equipmentId}-${String(n)}`;
  };
}

/** The record of one ready-made 'Mech, marked OFFICIAL as printed. */
export function readyMadeMech(spec: ReadyMech): MechRecord {
  const record: MechRecord = {
    schema: 1,
    id: spec.id,
    editionId: spec.editionId,
    name: { chassis: spec.chassis, model: spec.model },
    techBase: spec.techBase,
    // No book dates these designs as a rule the availability check reads (ruling 29): a printed year sorts the edition's list and is not a field of the design.
    year: null,
    rulesLevel: "standard",
    tons: spec.tons,
    configuration: spec.configuration ?? "biped",
    chassis: {
      engine: { ...spec.engine },
      gyro: "standard",
      cockpit: "standard",
      structure: spec.structure ?? "standard",
      armorType: spec.armorType ?? "standard",
      myomer: "standard",
      heatSinks: { ...spec.heatSinks },
    },
    armor: armorOf(spec.armor),
    ...(spec.arms === undefined ? {} : { arms: structuredClone(spec.arms) }),
    mounts: spec.mounts,
    notes: {},
    source: { kind: "book", cite: { ...spec.cite }, values: spec.cost === undefined ? {} : { cost: spec.cost } },
  };
  markOfficial(record, spec.official.book, spec.official.page);
  return record;
}
