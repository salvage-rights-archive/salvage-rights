// Refit classes A to F: what changing a 'Mech after it was built (the book calls it customization) costs in class, skill-check modifier, quality and time.
//
// DESIGN NOTE
// The book: Campaign Operations printed pp. 211-212 (corrected fourth printing, errata v5.0), with the Master Repair Table on pp. 205-207 for the replacement
// times. Strategic Operations (original) pp. 188-189 and its revised "Refitting" sheet hold the same rules in earlier words; Campaign Operations is the later
// book and wins where they differ (it adds engine-mounted heat sink changes to Class B, and the corrected fourth printing, with errata v5.0, adds a first power amplifier to Class C).
//
// What this module does. It takes two versions of one 'Mech (the saved original and the version being edited, or two designs) and reads each change as one
// piece of work: an item added, removed or moved, a weapon turned to the other facing, armor changed, a chassis part swapped. Each piece gets its class, the
// highest class is the class of the refit (the book multiplies the whole job by that class's multiplier), and each piece that has a replacement time in the Master
// Repair Table adds it. The refit kit variant halves the multiplier, takes 2 off the skill check and lowers engine work from E to D (p. 212). It is run twice, with and
// without a kit, by calling `classifyRefit` with `kit` set.
//
// What it reads from the book as the book says it, in order of precedence (Classes D to F override C, B and A):
//   A  armor type, amount or spread changed; a component removed with nothing added in the same refit.
//   B  a weapon turned to the other facing in its location; an engine-mounted heat sink changed in any way; a component added to a location where a component was
//      removed in the same refit (an item taken out and put back in the same location is no change at all).
//   C  a component added to a location where nothing was removed; a component moved to another location (a move beats B); a first power amplifier (errata).
//   D  CASE or CASE II added to a location that had neither; a component (not armor) that has to take slots in more than one location (the book names the
//      null-signature system and any item of 13 or more slots on a standard 'Mech); gyro type changed.
//   E  cockpit type changed (ejection and consoles likewise; the book says to treat it as a blown-off head); engine type or rating changed (D with a refit kit).
//   F  internal structure or myomer type changed; a fixed component of an OmniMech changed; a new turret.
//
// Where our reading fills a gap, `RefitWork.reading` says so, so the player can see it:
//   * A move or a facing change counts as one instance of the item's replacement time (the book's own examples count each moved jump jet as one 60 and the moved ammo bin as one 120).
//   * Heat sinks are timed once per location and direction ("per location; treat the engine as 1 location"), whatever their count, as the examples do.
//   * Armor is 5 minutes a point added or removed. With the armor type changed in a location, every old point comes out and every new point goes in (the Javelin example: 64 out, 89 in);
//     with the type kept, the difference in points is what is worked.
//   * A swapped engine or gyro is a removal and an addition (the Marauder example counts the engine twice). The same is read for structure and myomer, whose 360 minutes the book gives.
//     A cockpit is one replacement, timed as the blown-off head the book names.
//   * A heat sink changed in the engine is a removal and an addition of 90 minutes each when its type changes, and one of the two when only its number does.
//
// What it does not guess. The book gives no price for a general refit (only a kit's cost: its parts plus ten percent, the Omni adaptation of an item at a quarter of its
// base cost, and refurbishment at a tenth of the unit's value), no rule for changing a 'Mech's tonnage or body, and leaves extra time and rush jobs to the players. Those are
// reported as "the book leaves this to the players" in `leftToPlayers`, not worked out. Nothing here throws on a record it does not understand.
import type { Catalog } from "./catalog";
import { armorTypeAt, armsOf, engineRatingOf, sinksEngineHolds, slotsTaken, type LocationCode, type MechRecord } from "./mech";

export type RefitClass = "A" | "B" | "C" | "D" | "E" | "F";
export const REFIT_CLASSES: readonly RefitClass[] = ["A", "B", "C", "D", "E", "F"];

/** The book's Customization Table (Campaign Operations p. 211): where the work can be done, the time multiplier and the skill-check modifier. */
export const CUSTOMIZATION_TABLE: Record<RefitClass, { type: "Field" | "Facility" | "Factory"; multiplier: number; modifier: number }> = {
  A: { type: "Field", multiplier: 2, modifier: 2 },
  B: { type: "Field", multiplier: 3, modifier: 3 },
  C: { type: "Facility", multiplier: 5, modifier: 3 },
  D: { type: "Facility", multiplier: 8, modifier: 4 },
  E: { type: "Factory", multiplier: 9, modifier: 4 },
  F: { type: "Factory", multiplier: 10, modifier: 5 },
};

/** The refit kit (Campaign Operations p. 212): half the time multiplier, 2 off the skill check, no automatic quality drop, the engine work one class lower, and a price of the parts plus 10 percent. */
export const REFIT_KIT = { multiplierFactor: 0.5, modifier: -2, costFactor: 1.1 } as const;

/** The replacement times, in minutes, that the Master Repair Table gives a 'Mech (Campaign Operations p. 205). */
export const REPLACEMENT_MINUTES = {
  weaponOrOther: 120,
  ammunition: 120,
  caseItem: 120,
  jumpJet: 60,
  heatSinkPerLocation: 90,
  actuator: 90,
  armorPerPoint: 5,
  engine: 360,
  gyro: 200,
  cockpit: 200, // treated as a blown-off head (p. 212)
  structureOrMyomer: 360, // the base replacement time p. 212 gives
} as const;

export interface RefitCite {
  book: string;
  page: number;
}
const CO = "Campaign Operations";
const CITE_FIELD: RefitCite = { book: CO, page: 211 };
const CITE_FACTORY: RefitCite = { book: CO, page: 212 };
const CITE_TIMES: RefitCite = { book: CO, page: 205 };
export const REFIT_CITES = { classesAtoC: CITE_FIELD, classesDtoF: CITE_FACTORY, kits: CITE_FACTORY, times: CITE_TIMES, table: CITE_FIELD } as const;

type ItemKind = "weapon" | "ammunition" | "heat-sink" | "jump-jet" | "case" | "actuator" | "other";

/** One component of a 'Mech as a refit sees it: placed in a location, or (location "ENG") a heat sink held by the engine. */
export interface RefitItem {
  /** What the item is: the catalog id, or the name for an item with none. Items of one key are interchangeable. */
  key: string;
  name: string;
  location: string;
  kind: ItemKind;
  rear?: boolean;
  /** Slots it takes in all. */
  slots: number;
  /** Part of an OmniMech's fixed equipment, not a pod item. */
  fixed?: boolean;
}

/** One version of a 'Mech reduced to what a refit compares. Build it with `refitSubjectOf`. */
export interface RefitSubject {
  tons: number;
  configuration: string;
  techBase: string;
  unitType: string;
  engine: { type: string; rating: number };
  gyro: string;
  cockpit: string;
  structure: string;
  myomer: string;
  /** The armor type worn at each location. */
  armorTypes: Record<string, string>;
  /** Armor points at each location, front and rear together. */
  armor: Record<string, number>;
  omni: boolean;
  items: RefitItem[];
}

export interface RefitWork {
  id: string;
  /** Our words: what was done. */
  label: string;
  cls: RefitClass;
  /** Minutes of replacement time this adds (before the class multiplier); 0 where the book gives no time for it. */
  minutes: number;
  /** The page the class rests on. */
  cite: RefitCite;
  /** The page the minutes rest on, when there are minutes. */
  timeCite?: RefitCite;
  /** A gap in the book that our reading fills, shown to the player. */
  reading?: string;
}

export interface RefitReport {
  /** False when nothing the book treats as customization differs. */
  changed: boolean;
  kit: boolean;
  works: RefitWork[];
  /** The highest class among the works. */
  cls?: RefitClass;
  type?: "Field" | "Facility" | "Factory";
  multiplier?: number;
  /** The skill-check modifier from the Customization Table, with the kit's -2 where a kit is used. */
  modifier?: number;
  /** Sum of the works' replacement minutes. */
  baseMinutes: number;
  /** baseMinutes times the multiplier. */
  minutes?: number;
  /** The same if the skill check fails (the time doubles, p. 211). */
  minutesOnFailure?: number;
  /** Quality levels the unit loses with no help from the dice: one for work beyond Class B without a kit. A failed check costs one more (p. 211). */
  qualityDrop: 0 | 1;
  /** Changes the book gives no rule for, in our words, for the player to settle. */
  leftToPlayers: string[];
  /** Other things worth knowing about this refit, in our words. */
  notes: string[];
}

const CASE_ID = /^(prototype-)?case(-ii)?-(is|clan)$/;
const NULL_SIGNATURE = /^null-signature/;
const POWER_AMPLIFIER = /power-amplifier/;
const HEAT_SINK_ID = /heat-sink/;
const AMMO_ID = /^ammo-|-ammo$/;

function kindOf(id: string, row: ReturnType<Catalog["byId"]>): ItemKind {
  if (CASE_ID.test(id)) return "case";
  if (row?.kind === "heat-sink" || HEAT_SINK_ID.test(id)) return "heat-sink";
  if (row?.kind === "jump-jet" || /^(improved-|prototype-improved-|primitive-prototype-)?jump-jet/.test(id)) return "jump-jet";
  if (row?.kind === "ammunition" || AMMO_ID.test(id)) return "ammunition";
  return row?.kind === "weapon" ? "weapon" : "other";
}

/** Reads a record into the form `classifyRefit` compares. Mounts with no place yet, the slots that stand for a chassis part, and items carried inside another are not components of the finished 'Mech and are left out. */
export function refitSubjectOf(record: MechRecord, catalog: Pick<Catalog, "byId" | "factsOf">): RefitSubject {
  const items: RefitItem[] = [];
  const omni = record.omni !== undefined;
  for (const m of record.mounts) {
    if (m.part !== undefined || m.heldIn !== undefined || m.location === null) continue;
    const key = m.equipmentId ?? m.name;
    items.push({
      key,
      name: m.name,
      location: m.location,
      kind: kindOf(key, m.equipmentId === null ? undefined : catalog.byId(m.equipmentId)),
      ...(m.rear === true ? { rear: true } : {}),
      slots: slotsTaken(m, record, catalog.factsOf),
      ...(omni && m.pod !== true ? { fixed: true } : {}),
    });
  }
  // The heat sinks the engine holds: one for every 25 of rating (two of the compact kind), up to the sinks the unit has.
  const held = Math.min(record.chassis.heatSinks.count, Math.max(0, sinksEngineHolds(engineRatingOf(record), record.chassis.heatSinks.type)));
  for (let n = 0; n < held; n += 1) {
    items.push({ key: `heat-sink:${record.chassis.heatSinks.type}`, name: "Heat Sink", location: "ENG", kind: "heat-sink", slots: 0, ...(omni ? { fixed: true } : {}) });
  }
  const arms = armsOf(record);
  for (const loc of ["LA", "RA"] as const) {
    if (arms === undefined && record.configuration !== "biped" && record.configuration !== "tripod" && !/narrow-hull$/.test(record.configuration)) continue;
    if (!(loc in record.armor)) continue;
    const have = arms?.[loc] ?? { lowerArm: true, hand: true };
    if (have.lowerArm) items.push({ key: "actuator:lower-arm", name: "Lower Arm Actuator", location: loc, kind: "actuator", slots: 1, ...(omni ? { fixed: true } : {}) });
    if (have.hand) items.push({ key: "actuator:hand", name: "Hand Actuator", location: loc, kind: "actuator", slots: 1, ...(omni ? { fixed: true } : {}) });
  }
  const armor: Record<string, number> = {};
  const armorTypes: Record<string, string> = {};
  for (const [loc, a] of Object.entries(record.armor)) {
    armor[loc] = (a?.front ?? 0) + (a?.rear ?? 0);
    armorTypes[loc] = armorTypeAt(record, loc as LocationCode);
  }
  return {
    tons: record.tons,
    configuration: record.configuration,
    techBase: record.techBase,
    unitType: record.unitType ?? "battlemech",
    engine: { type: record.chassis.engine.type, rating: record.chassis.engine.rating },
    gyro: record.chassis.gyro,
    cockpit: record.chassis.cockpit,
    structure: record.chassis.structure,
    myomer: record.chassis.myomer,
    armorTypes,
    armor,
    omni,
    items,
  };
}

const BOOK_WORKS = (cls: RefitClass): RefitCite => (cls <= "C" ? CITE_FIELD : CITE_FACTORY);
const minutesOf = (item: RefitItem): number => {
  switch (item.kind) {
    case "jump-jet":
      return REPLACEMENT_MINUTES.jumpJet;
    case "heat-sink":
      return REPLACEMENT_MINUTES.heatSinkPerLocation;
    case "actuator":
      return REPLACEMENT_MINUTES.actuator;
    case "ammunition":
      return REPLACEMENT_MINUTES.ammunition;
    case "case":
      return REPLACEMENT_MINUTES.caseItem;
    default:
      return REPLACEMENT_MINUTES.weaponOrOther;
  }
};
const where = (loc: string): string => (loc === "ENG" ? "the engine" : loc);
const maxClass = (a: RefitClass, b: RefitClass): RefitClass => (a > b ? a : b);

interface Cell {
  front: RefitItem[];
  rear: RefitItem[];
}
const cellsOf = (items: RefitItem[]): Map<string, Map<string, Cell>> => {
  const byKey = new Map<string, Map<string, Cell>>();
  for (const item of items) {
    const locs = byKey.get(item.key) ?? new Map<string, Cell>();
    byKey.set(item.key, locs);
    const cell = locs.get(item.location) ?? { front: [], rear: [] };
    locs.set(item.location, cell);
    (item.rear === true ? cell.rear : cell.front).push(item);
  }
  return byKey;
};

/** The changes to components, each with its class on the rules of Classes A to C and the exceptions that lift it. */
function itemWorks(before: RefitSubject, after: RefitSubject): RefitWork[] {
  const works: RefitWork[] = [];
  const hadCase = (loc: string) => before.items.some((i) => i.location === loc && i.kind === "case");
  const heatSinkTimed = new Set<string>();
  const beforeCells = cellsOf(before.items);
  const afterCells = cellsOf(after.items);
  type Unit = { item: RefitItem; location: string };
  const removed: Unit[] = [];
  const added: Unit[] = [];
  const facing: { item: RefitItem; location: string; toRear: boolean }[] = [];
  const keys = new Set([...beforeCells.keys(), ...afterCells.keys()]);
  for (const key of keys) {
    const locations = new Set([...(beforeCells.get(key)?.keys() ?? []), ...(afterCells.get(key)?.keys() ?? [])]);
    const removedHere: Unit[] = [];
    const addedHere: Unit[] = [];
    for (const location of locations) {
      const b = beforeCells.get(key)?.get(location) ?? { front: [], rear: [] };
      const a = afterCells.get(key)?.get(location) ?? { front: [], rear: [] };
      let bf = b.front.length - Math.min(b.front.length, a.front.length);
      let br = b.rear.length - Math.min(b.rear.length, a.rear.length);
      let af = a.front.length - Math.min(b.front.length, a.front.length);
      let ar = a.rear.length - Math.min(b.rear.length, a.rear.length);
      const toRear = Math.min(bf, ar);
      const toFront = Math.min(br, af);
      bf -= toRear;
      ar -= toRear;
      br -= toFront;
      af -= toFront;
      const sample = (a.front[0] ?? a.rear[0] ?? b.front[0] ?? b.rear[0]) as RefitItem;
      for (let n = 0; n < toRear; n += 1) facing.push({ item: sample, location, toRear: true });
      for (let n = 0; n < toFront; n += 1) facing.push({ item: sample, location, toRear: false });
      const gone = [...b.front.slice(b.front.length - bf), ...b.rear.slice(b.rear.length - br)];
      const came = [...a.front.slice(a.front.length - af), ...a.rear.slice(a.rear.length - ar)];
      for (const item of gone) removedHere.push({ item, location });
      for (const item of came) addedHere.push({ item, location });
    }
    // A removal in one location and an addition of the same item in another is a move.
    for (const add of [...addedHere]) {
      const at = removedHere.findIndex((r) => r.location !== add.location);
      if (at < 0) continue;
      const [from] = removedHere.splice(at, 1) as [Unit];
      addedHere.splice(addedHere.indexOf(add), 1);
      works.push(moveWork(from, add));
    }
    removed.push(...removedHere);
    added.push(...addedHere);
  }
  // Where something was taken out (and not merely moved away), a component put in is Class B.
  const clearedLocations = new Set(removed.map((r) => r.location));
  const timeOnce = (item: RefitItem, id: string): number => {
    if (item.kind !== "heat-sink") return minutesOf(item);
    if (heatSinkTimed.has(id)) return 0;
    heatSinkTimed.add(id);
    return minutesOf(item);
  };
  for (const r of removed) {
    works.push({
      id: r.item.kind === "heat-sink" ? `remove:${r.item.key}:${r.location}` : `remove:${r.item.key}:${r.location}:${String(works.length)}`,
      label: `Removed ${r.item.name} from ${where(r.location)}`,
      cls: omniFixed(before, r.item) ? "F" : "A",
      minutes: timeOnce(r.item, `hs-out:${r.location}`),
      cite: omniFixed(before, r.item) ? CITE_FACTORY : CITE_FIELD,
      timeCite: CITE_TIMES,
      ...(r.item.kind === "heat-sink" ? { reading: "Heat sinks are timed once for each location and direction, however many there are." } : {}),
    });
  }
  for (const a of added) {
    works.push(addWork(a.item, a.location, before, after, clearedLocations, hadCase, timeOnce(a.item, `hs-in:${a.location}`)));
  }
  for (const f of facing) {
    works.push({
      id: `facing:${f.item.key}:${f.location}:${String(works.length)}`,
      label: `${f.item.name} in ${where(f.location)} turned to fire ${f.toRear ? "to the rear" : "to the front"}`,
      cls: omniFixed(after, f.item) ? "F" : "B",
      minutes: minutesOf(f.item),
      cite: omniFixed(after, f.item) ? CITE_FACTORY : CITE_FIELD,
      timeCite: CITE_TIMES,
      reading: "A change of facing is counted as one instance of the item's replacement time.",
    });
  }
  return mergeHeatSinks(works);

  function moveWork(from: Unit, to: Unit): RefitWork {
    const item = to.item;
    const fixed = omniFixed(after, item) || omniFixed(before, from.item);
    let cls: RefitClass = "C";
    if (fixed) cls = "F";
    else if (item.kind === "case" && !hadCase(to.location)) cls = "D";
    else if (isMultiLocation(item)) cls = "D";
    return {
      id: `move:${item.key}:${from.location}:${to.location}`,
      label: `Moved ${item.name} from ${where(from.location)} to ${where(to.location)}`,
      cls,
      minutes: item.kind === "heat-sink" ? minutesOnce(`hs-move:${from.location}:${to.location}`, item) : minutesOf(item),
      cite: BOOK_WORKS(cls),
      timeCite: CITE_TIMES,
      ...(item.kind === "heat-sink" ? { reading: "Heat sinks are timed once for each location and direction, however many there are." } : { reading: "A move is counted as one instance of the item's replacement time." }),
    };
  }
  function minutesOnce(id: string, item: RefitItem): number {
    if (heatSinkTimed.has(id)) return 0;
    heatSinkTimed.add(id);
    return minutesOf(item);
  }
}

const isMultiLocation = (item: RefitItem): boolean => NULL_SIGNATURE.test(item.key) || item.slots >= 13;
const omniFixed = (subject: RefitSubject, item: RefitItem): boolean => subject.omni && item.fixed === true;

function addWork(
  item: RefitItem,
  location: string,
  before: RefitSubject,
  after: RefitSubject,
  cleared: Set<string>,
  hadCase: (loc: string) => boolean,
  minutes: number,
): RefitWork {
  let cls: RefitClass = location === "ENG" && item.kind === "heat-sink" ? "B" : cleared.has(location) ? "B" : "C";
  let reason = "";
  if (item.kind === "case" && !hadCase(location)) cls = "D";
  else if (isMultiLocation(item)) cls = "D";
  else if (POWER_AMPLIFIER.test(item.key) && !before.items.some((i) => POWER_AMPLIFIER.test(i.key))) {
    cls = "C";
    reason = "A power amplifier added to a unit without one is Class C whatever else was removed (Campaign Operations p. 211, fourth printing and errata v5.0).";
  }
  if (omniFixed(after, item) || omniFixed(before, item)) cls = "F";
  return {
    id: `add:${item.key}:${location}`,
    label: `Added ${item.name} to ${where(location)}`,
    cls,
    minutes,
    cite: BOOK_WORKS(cls),
    timeCite: CITE_TIMES,
    ...(item.kind === "heat-sink" ? { reading: "Heat sinks are timed once for each location and direction, however many there are." } : {}),
    ...(reason ? { reading: reason } : {}),
  };
}

/** Changes to the chassis parts and the armor. */
function chassisWorks(before: RefitSubject, after: RefitSubject, kit: boolean): RefitWork[] {
  const works: RefitWork[] = [];
  const part = (id: string, label: string, cls: RefitClass, minutes: number, reading?: string, cite?: RefitCite) =>
    works.push({ id, label, cls, minutes, cite: cite ?? BOOK_WORKS(cls), timeCite: CITE_TIMES, ...(reading ? { reading } : {}) });
  if (before.engine.type !== after.engine.type || before.engine.rating !== after.engine.rating) {
    const cls: RefitClass = kit ? "D" : "E";
    part(
      "engine",
      `Engine changed from ${before.engine.type} ${String(before.engine.rating)} to ${after.engine.type} ${String(after.engine.rating)}`,
      cls,
      2 * REPLACEMENT_MINUTES.engine,
      kit ? "A refit kit that includes the engine drops the engine work from Class E to Class D." : "Taken out and put in, each at the engine's replacement time.",
      CITE_FACTORY,
    );
  }
  if (before.gyro !== after.gyro) part("gyro", `Gyro changed from ${before.gyro} to ${after.gyro}`, "D", 2 * REPLACEMENT_MINUTES.gyro, "Taken out and put in, each at the gyro's replacement time.", CITE_FACTORY);
  if (before.cockpit !== after.cockpit) part("cockpit", `Cockpit changed from ${before.cockpit} to ${after.cockpit}`, "E", REPLACEMENT_MINUTES.cockpit, "Timed as a replaced head, as the book says.", CITE_FACTORY);
  if (before.structure !== after.structure) part("structure", `Internal structure changed from ${before.structure} to ${after.structure}`, "F", 2 * REPLACEMENT_MINUTES.structureOrMyomer, "Taken out and put in, each at the book's 360 minutes.", CITE_FACTORY);
  if (before.myomer !== after.myomer) part("myomer", `Myomer changed from ${before.myomer} to ${after.myomer}`, "F", 2 * REPLACEMENT_MINUTES.structureOrMyomer, "Taken out and put in, each at the book's 360 minutes.", CITE_FACTORY);

  // Armor: type, amount and spread are all Class A; the time is 5 minutes a point worked.
  let points = 0;
  let typeChanged = false;
  let amountChanged = false;
  for (const loc of new Set([...Object.keys(before.armor), ...Object.keys(after.armor)])) {
    const b = before.armor[loc] ?? 0;
    const a = after.armor[loc] ?? 0;
    const bt = before.armorTypes[loc];
    const at = after.armorTypes[loc];
    if (bt !== at && bt !== undefined && at !== undefined) {
      typeChanged = true;
      points += b + a;
    } else if (a !== b) {
      amountChanged = true;
      points += Math.abs(a - b);
    }
  }
  if (typeChanged || amountChanged) {
    works.push({
      id: "armor",
      label: typeChanged ? "Armor type changed" : "Armor amount or spread changed",
      cls: "A",
      minutes: points * REPLACEMENT_MINUTES.armorPerPoint,
      cite: CITE_FIELD,
      timeCite: CITE_TIMES,
      reading: typeChanged
        ? "In a location with a new armor type every old point comes out and every new point goes in, 5 minutes each; elsewhere the points added or removed."
        : "5 minutes for each point added or removed.",
    });
  }
  return works;
}

/** Reads the changes between two versions of a 'Mech into the book's refit class, skill modifier, quality loss and time. `kit` is true for work done with a refit kit. */
export function classifyRefit(before: RefitSubject, after: RefitSubject, options: { kit?: boolean } = {}): RefitReport {
  const kit = options.kit === true;
  const works = [...chassisWorks(before, after, kit), ...itemWorks(before, after)];
  const leftToPlayers: string[] = [];
  const notes: string[] = [];
  if (before.tons !== after.tons) leftToPlayers.push(`The tonnage changed from ${String(before.tons)} to ${String(after.tons)}. The book's customization rules do not cover a change of weight class: it is a different 'Mech, and the book leaves this to the players.`);
  if (before.configuration !== after.configuration) leftToPlayers.push(`The body changed from ${before.configuration} to ${after.configuration}. The book gives no class for a change of body, and leaves this to the players.`);
  if (before.unitType !== after.unitType) leftToPlayers.push("The kind of 'Mech changed. The book gives no class for it, and leaves this to the players.");
  if (before.omni !== after.omni) leftToPlayers.push("An OmniMech cannot be made from a non-Omni 'Mech by customization, and the reverse is not covered either (Campaign Operations p. 212).");
  if (works.length === 0) return { changed: false, kit, works, baseMinutes: 0, qualityDrop: 0, leftToPlayers, notes };
  const cls = works.reduce<RefitClass>((top, w) => maxClass(top, w.cls), "A");
  const row = CUSTOMIZATION_TABLE[cls];
  const multiplier = kit ? row.multiplier * REFIT_KIT.multiplierFactor : row.multiplier;
  const baseMinutes = works.reduce((sum, w) => sum + w.minutes, 0);
  const minutes = baseMinutes * multiplier;
  if (kit) notes.push("A kit works only on the unit it was made for, for the refit it was meant for, and costs its parts plus 10 percent (Campaign Operations p. 212).");
  if (before.techBase !== after.techBase) notes.push("Mixing Clan and Inner Sphere parts is allowed in a customization and makes the unit's technology base Mixed (Campaign Operations p. 211).");
  return {
    changed: true,
    kit,
    works,
    cls,
    type: row.type,
    multiplier,
    modifier: row.modifier + (kit ? REFIT_KIT.modifier : 0),
    baseMinutes,
    minutes,
    minutesOnFailure: minutes * 2,
    qualityDrop: !kit && cls > "B" ? 1 : 0,
    leftToPlayers,
    notes,
  };
}

/** Heat sinks are timed once for each location and direction, so the sinks of one location and direction are one piece of work, named with their number. */
function mergeHeatSinks(works: RefitWork[]): RefitWork[] {
  const merged: RefitWork[] = [];
  const seen = new Map<string, { work: RefitWork; count: number }>();
  for (const w of works) {
    const merge = w.id.startsWith("remove:heat-sink") || w.id.startsWith("add:heat-sink") || w.id.startsWith("add:double-heat-sink");
    const same = merge ? seen.get(w.id) : undefined;
    if (same) {
      same.count += 1;
      same.work.label = w.label.replace(/^(Removed|Added) /, `$1 ${String(same.count)} × `);
      continue;
    }
    const copy = { ...w };
    merged.push(copy);
    if (merge) seen.set(w.id, { work: copy, count: 1 });
  }
  return merged;
}
