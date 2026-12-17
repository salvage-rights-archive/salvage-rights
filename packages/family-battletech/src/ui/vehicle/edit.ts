// What the vehicle pages decide before a record is touched: the edit callback type, the new-unit starting values, the equipment on offer and small
// edits to a record. Pure functions; every book figure comes from data/vehicle.ts and rules/vehicle.
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import type { Lack } from "../../rules/copy-edition";
import { isChassis } from "../../rules/omni-core";
import { copyVehicleChassisToEdition, copyVehicleToEdition } from "../../rules/vehicle/copy";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import type { VehicleStorage } from "./storage";
import { SMALL_BIN, armorLocations, levelThreeOf } from "../../rules/vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "../../rules/vehicle/vehicle";
import { equipmentOffered } from "../../rules/vehicle/availability";
import { asEquipment, defaultMunitionId, offeredChoices } from "../../rules/munitions";
import { motiveOf } from "../../data/vehicle";
import { stemOf, tidy } from "../../rules/walk";
import { EMPLACEMENT_FITTING, TANDEM_VTOL_LAYOUT } from "../doll/vehicle-doll";

/** An edit to a record, and the callback the page hands each panel: edits with the same `field` in a row (one visit to a field) are one Undo step. */
export type VehicleChange = (draft: VehicleRecord) => void;
export type VehicleOnEdit = (change: VehicleChange, field?: string) => void;

// The sentence a failed copy gives is shared with the other families (ui/editor/copyNotes.ts).
export { COPY_FAILED } from "../editor/copyNotes";

/** A copy of a vehicle or an OmniVehicle chassis under another edition, made but not yet saved: its id, what the edition lacks, and how to save it. Making it can fail on its own, apart from saving it. */
export interface MadeCopy {
  id: string;
  lacks: Lack[];
  save: (storage: VehicleStorage) => Promise<void>;
}
export function makeVehicleCopy(unit: VehicleRecord | VehicleChassis, target: string, catalog: Catalog): MadeCopy {
  if (isChassis(unit)) {
    const made = copyVehicleChassisToEdition(unit, target, catalog);
    return { id: made.chassis.id, lacks: made.lacks, save: async (storage) => storage.saveChassis(made.chassis) };
  }
  const made = copyVehicleToEdition(unit, target, catalog);
  return { id: made.record.id, lacks: made.lacks, save: async (storage) => storage.save(made.record) };
}

/** The sizes an item sold by size may be given: the unit, the least, the most (none for cargo space) and the step. */
export interface SizeRange {
  unit: string;
  min: number;
  max?: number;
  step: number;
}

/** The sizes allowed, in words: "0.5 tons or more, in steps of 0.5" where there is no most, "1 to 100 meters, in steps of 1" where there is. */
export const sizeAllowed = (size: SizeRange): string => `${size.max === undefined ? `${String(tidy(size.min))} ${size.unit} or more` : `${String(tidy(size.min))} to ${String(tidy(size.max))} ${size.unit}`}, in steps of ${String(tidy(size.step))}`;

const decimalsOf = (text: string): number => (text.includes(".") ? text.length - text.indexOf(".") - 1 : 0);

/**
 * What a typed size is: `size` where it is at least the least, at most the most and on the step (`complete` once it has as many decimal places as the step, so "2" is not yet the whole of a "2.5" being
 * typed), else `refused`, with the number typed where it was one.
 */
export function readSize(text: string, size: SizeRange): { kind: "size"; value: number; complete: boolean } | { kind: "refused"; typed: number | undefined } {
  const typed = text.trim();
  const n = typed === "" ? Number.NaN : Number(typed);
  if (!Number.isFinite(n)) return { kind: "refused", typed: undefined };
  const steps = n / size.step;
  if (n < size.min || (size.max !== undefined && n > size.max) || Math.abs(steps - Math.round(steps)) > 1e-9) return { kind: "refused", typed: n };
  return { kind: "size", value: n, complete: decimalsOf(typed) >= decimalsOf(String(size.step)) };
}

/** How a turret's weight is said as a share of what it may hold: "a tenth" for ten, "1/N" for any other figure. */
export const turretShare = (factor: number): string => (factor === 10 ? "a tenth" : `1/${String(factor)}`);

/** Where a motive type starts: a weight in its range that gives it a useful size (the heaviest it allows, or 20 tons for the light motive types). */
export const startTons = (motive: string): number => Math.min(motiveOf(motive)?.maxTons ?? 20, 20);

/** After the motive type or turret changes: a zero entry for each armor location the unit now has; points on a location it lacks stay (the rules check reports them), unless they are zero. */
export function syncArmorLocations(draft: VehicleRecord): void {
  const known = armorLocations(draft);
  for (const loc of known) draft.armor.points[loc] ??= 0;
  for (const [loc, n] of Object.entries(draft.armor.points)) if (n === 0 && !known.includes(loc)) delete draft.armor.points[loc];
}

/** The place a new item starts in: the one place its entry names under Maximum Tech's special additions (a bulldozer in the front, a MASH unit in the rear, amphibious equipment in the motive system), else the front for a
 * weapon and the body for the rest. */
export function defaultPlace(record: Pick<VehicleRecord, "editionId">, row: EquipmentRow): string {
  const place = levelThreeOf(record)?.additions.find((a) => a.stems.includes(stemOf(row.id)))?.places?.[0];
  return place ?? (row.kind === "weapon" ? "f" : "body");
}

/** The paper doll's own codes for the record's locations (doll/vehicle-doll.tsx): with a second turret the first is its rear turret `bt` and the second its front turret `ft`, and a VTOL's chin turret is the doll's `t`. */
export function dollCodes(record: Pick<VehicleRecord, "motive" | "turret" | "editionId" | "levelThree">): Record<string, string> {
  const here = armorLocations(record);
  if (here.includes("t2")) return { t: "bt", t2: "ft" };
  return here.includes("ch") ? { ch: "t" } : {};
}

/** The fan-made tandem rotor (data/transformable-gear.ts): a VTOL that mounts it has a rotor fore and aft and no tail rotor. */
const TANDEM_ROTOR_IDS = new Set(["tandem-rotor-is"]);

/** The hull the paper doll draws the record with (doll/vehicle-doll.tsx): its motive type's, or for a VTOL with a tandem rotor the hull with two rotor heads. */
export function dollMotive(record: Pick<VehicleRecord, "motive" | "mounts">): string {
  return record.motive === "vtol" && record.mounts.some((m) => m.equipmentId !== null && TANDEM_ROTOR_IDS.has(m.equipmentId)) ? TANDEM_VTOL_LAYOUT : record.motive;
}

/** The team's conversion gear (data/transformable-gear.ts), which on a ground vehicle is its emplacement gear, and the tube artillery pieces such a
 * vehicle locks down to fire: a Thumper, a Sniper or a Long Tom, no cannon and no missile (docs/house-rule-lockdown-artillery.md, "What the unit needs"). */
const CONVERSION_GEAR_IDS = new Set(["conversion-gear-is"]);
const TUBE_ARTILLERY = /^(thumper|sniper|long-tom)-artillery(-|$)/;

/** What the paper doll draws around the record's hull that is no location (doll/vehicle-doll.tsx): the outriggers and recoil spades of an emplacement
 * vehicle, which is a tracked or wheeled vehicle with the gear and a tube artillery piece. */
export function dollFittings(record: Pick<VehicleRecord, "motive" | "mounts">): string[] {
  const mounts = (found: (id: string) => boolean): boolean => record.mounts.some((m) => m.equipmentId !== null && found(m.equipmentId));
  const emplacement = (record.motive === "tracked" || record.motive === "wheeled") && mounts((id) => CONVERSION_GEAR_IDS.has(id)) && mounts((id) => TUBE_ARTILLERY.test(id));
  return emplacement ? [EMPLACEMENT_FITTING] : [];
}

/** A mount id no mount of the record has. */
export function freshMountId(record: Pick<VehicleRecord, "mounts">): string {
  for (let n = record.mounts.length + 1; ; n += 1) if (!record.mounts.some((m) => m.id === `mount-${String(n)}`)) return `mount-${String(n)}`;
}

/** The mount for an item put in a location: ammunition starts at its least bin. Items with no firing arc (ammunition and the rest) default to the body. */
export function mountFor(record: Pick<VehicleRecord, "mounts" | "editionId">, row: EquipmentRow, location: string, catalog?: Catalog): VehicleMount {
  const small = SMALL_BIN.test(row.id.replace(/^ammo-/, ""));
  // A mine dispenser or grenade launcher starts with its default munition: a standard mine, a fragmentation grenade (rules/munitions.ts).
  const munition = catalog === undefined ? undefined : defaultMunitionId(row, catalog, record.editionId);
  return { id: freshMountId(record), equipmentId: row.id, name: row.name, location, ...(row.kind === "ammunition" ? { amount: small ? 0.5 : 1 } : {}), ...(munition === undefined ? {} : { munition }) };
}

/** The locations mounts sit in that the vehicle does not have, in the order first met: they stay visible and can be moved. */
export function strayLocations(record: Pick<VehicleRecord, "mounts">, known: string[]): string[] {
  return [...new Set(record.mounts.map((m) => m.location).filter((loc) => !known.includes(loc)))];
}

/** The catalog rows a vehicle is offered: those printed for vehicles at its level, tech base and time (`everything` lifts the tech base and time); `keep` stays on offer. */
export function offeredEquipment(record: VehicleRecord, catalog: Catalog, everything = false, keep?: string): EquipmentRow[] {
  const out: EquipmentRow[] = [];
  for (const base of catalog.all()) {
    const row = catalog.rowFor(base.id, record.editionId) ?? base;
    if (row.kind === "heat-sink" || row.kind === "jump-jet") continue;
    if (row.id === keep || equipmentOffered(row, record, catalog, everything)) out.push(row);
  }
  return out;
}


/** The munitions a vehicle is offered for an item: those printed for vehicles at its level, tech base and time, and the one it holds. Empty for an item with no choice. */
export const munitionChoices = (record: VehicleRecord, catalog: Catalog, row: EquipmentRow, current: string | undefined): EquipmentRow[] =>
  offeredChoices(row, catalog, record.editionId, current, (choice) => equipmentOffered(asEquipment(choice, "vehicle"), record, catalog));
