// Design quirks of a Support Vehicle. Who may take what is in data/quirks.ts: a ground or naval unit or a VTOL is judged as a vehicle,
// less what the books keep for Combat Vehicles; a fixed-wing unit and an airship by their own units of the table.
import type { QuirkRow, QuirkUnit } from "../../data/quirks";
import type { Catalog } from "../catalog";
import { needsEnergy } from "../catalog";
import type { Finding } from "../checks";
import { quirkFindings, quirkTotals, quirkWeapons, vehicleQuirkSubject, weaponDamage } from "../quirk-checks";
import type { QuirkSubject } from "../quirk-checks";
import { quirkRow, quirksOffered } from "../quirks";
import type { VehicleRecord } from "../vehicle/vehicle";
import { isAir, needsFuel, rowOf, svLocationName } from "./sv";
import type { SupportVehicleRecord } from "./sv";

/** The kind of unit the quirk table knows this one as. */
export const svQuirkUnit = (record: Pick<SupportVehicleRecord, "motive">): QuirkUnit => (record.motive === "fixed-wing" ? "fixed-wing" : record.motive === "airship" ? "airship" : "vehicle");

/** Whether the editor offers this quirk of the unit's column to it. */
export const svOffersQuirk = (record: Pick<SupportVehicleRecord, "motive">, row: QuirkRow): boolean => isAir(record) || row.combatOnly === undefined;

/** The unit as the shared quirk checks see it. A row of identical items is listed once with its quirks, then bare for each further one,
 * so that counts and damage take them all. */
function svQuirkSubject(record: SupportVehicleRecord, catalog: Catalog): QuirkSubject {
  const base = vehicleQuirkSubject({ ...record, omni: undefined } as unknown as VehicleRecord, catalog);
  const mounts = base.mounts.flatMap((seen, i) => {
    const mount = record.mounts[i];
    if (mount === undefined) return [seen];
    const row = rowOf(mount, record, catalog);
    // A Small unit's Light or Medium weapon is an infantry weapon in our table.
    const one = row?.infantry === undefined ? seen : { ...seen, notWeapon: undefined, weapon: { energy: needsEnergy(row), missile: false, ...weaponDamage({ ...row, damage: String(Math.round(row.infantry.damage)) }) } };
    const more = Math.max(1, Math.floor(mount.qty ?? 1)) - 1;
    return [one, ...Array.from({ length: more }, () => ({ ...one, quirks: undefined }))];
  });
  return { ...base, unit: svQuirkUnit(record), mounts, facts: { ...base.facts, omni: record.structure.mods.includes("omni") } };
}

export const svQuirkTotals = (record: SupportVehicleRecord, catalog: Catalog): { positive: number; negative: number } => quirkTotals(svQuirkSubject(record, catalog));

/** The weapons the editor offers quirks for: a row of identical weapons once. */
export function svQuirkWeapons(record: SupportVehicleRecord, catalog: Catalog): ReturnType<typeof quirkWeapons> {
  const single = { ...record, mounts: record.mounts.map((m) => ({ ...m, qty: 1 })) };
  return quirkWeapons(svQuirkSubject(single, catalog), (code) => svLocationName(code, record));
}

// The balance note is said here, of all the unit's quirks, not of those handed to the shared check.
const BALANCE = "Positive quirks are worth";
function balanceNote(subject: QuirkSubject): Finding[] {
  const { positive, negative } = quirkTotals(subject);
  if (positive <= negative) return [];
  return [{ check: "quirks", level: "note", message: `${BALANCE} ${String(positive)} points and negative ones ${String(negative)}. The book recommends balancing them, and leaves it to the group.`, where: { field: "quirks" } }];
}

export function svQuirkFindings(record: SupportVehicleRecord, catalog: Catalog): Finding[] {
  const subject = svQuirkSubject(record, catalog);
  if (!quirksOffered(record.editionId)) return quirkFindings(subject);
  const has = (id: string) => subject.quirks?.some((q) => q.id === id) === true;
  const where: Finding["where"] = { field: "quirks" };
  // Where a Support Vehicle's rule differs from what the shared check asks of a Combat Vehicle, ours takes its place (undefined: nothing to say).
  const replaced = new Map<string, Finding | undefined>();
  const replace = (id: string, message: string | undefined, cite = quirkRow(id, "unit")?.cite) => {
    if (has(id)) replaced.set(id, message === undefined ? undefined : { check: "quirks", level: "warning", message, where, cite });
  };
  // No size of Support Vehicle is barred from a Rumble Seat (the owner's ruling).
  replace("rumble_seat", undefined);
  const name = (id: string) => quirkRow(id, "unit")?.name ?? id;
  if (!isAir(record)) {
    for (const q of subject.quirks ?? []) {
      const cite = quirkRow(q.id, "unit")?.combatOnly;
      if (cite) replace(q.id, `${name(q.id)} is for Combat Vehicles only; a Support Vehicle cannot take it.`, cite);
    }
    // Only fusion and fission power bars it (a ground or naval unit); steam, battery and solar units may take it.
    const barred = record.motive !== "vtol" && (record.engine.type === "fusion" || record.engine.type === "fission");
    replace("gas_hog", barred ? "Gas Hog cannot be taken by a fusion or fission powered ground or naval unit." : undefined);
  } else {
    // The engine bars on these two are for the vehicle column and for ground and naval units. An airship is only offered them by our own
    // choice, which rests on its having fuel to lose.
    const dry = record.motive === "airship" && !needsFuel(record);
    for (const id of ["gas_hog", "fragile_fuel"]) replace(id, dry ? `${name(id)} is for a unit that burns fuel; this one burns none.` : undefined);
    const seat = record.mounts.some((m) => m.equipmentId?.startsWith("ejection-seat-") === true);
    if (record.motive === "airship" && !seat) replace("difficult_eject", "Difficult Ejection needs an ejection seat on an airship.");
  }
  const rest = quirkFindings({ ...subject, quirks: subject.quirks?.filter((q) => !replaced.has(q.id)) }).filter((f) => !f.message.startsWith(BALANCE));
  return [...rest, ...[...replaced.values()].filter((f): f is Finding => f !== undefined), ...balanceNote(subject)];
}
