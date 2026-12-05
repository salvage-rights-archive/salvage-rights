// The Battle Value 1 a current-edition record comes to under the older edition whose item it carries (plan 1998, task 5, reading 2):
// a record with no such item has no figure to show, and one that carries something the older book lacks gets an "at least" figure.
import { BOOKS, editionName } from "../data/editions";
import { apocryphalIn } from "../data/rulesets";
import { battleValue1 } from "./bv1";
import { copyToEdition } from "./copy-edition";
import type { Apocryphal } from "../data/apocryphal";
import { copyVehicleToEdition } from "./vehicle/copy";
import { vehicleBattleValue1 } from "./vehicle/bv1";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";

export interface Bv1Beside {
  total: number;
  /** True where the older book lacks something the record carries, so the figure is at least this much. */
  atLeast: boolean;
  /** What the older book lacks, named as the copy names it. */
  leftOut: string[];
  /** The older edition whose rules worked the figure. */
  book: string;
}

/** The BV1 of the record fitted to the edition of the newest apocryphal item on it, or undefined when it carries none. */
export function bv1Beside(record: MechRecord, catalog: Catalog): Bv1Beside | undefined {
  const carried = new Set(record.mounts.map((mount) => mount.equipmentId).filter((id): id is string => id !== null));
  const found: Apocryphal[] = [...apocryphalIn(record.editionId).values()].filter((entry) => carried.has(entry.key));
  if (found.length === 0) return undefined;
  // The newest source book decides: a Maximum Tech item is later than one of the Master Rules book.
  const dated = (entry: Apocryphal): string => BOOKS[entry.listed.book]?.printed ?? "";
  const newest = found.reduce((best, entry) => (dated(entry) > dated(best) ? entry : best));
  const copy = copyToEdition(record, newest.from, catalog);
  const value = battleValue1(copy.record, catalog);
  return { total: value.total, atLeast: copy.lacks.length > 0, leftOut: copy.lacks.map((lack) => lack.what), book: editionName(newest.from) };
}

/** The same figure for a combat vehicle fitted to the edition of the newest apocryphal item on it. */
export function bv1BesideVehicle(record: VehicleRecord, catalog: Catalog): Bv1Beside | undefined {
  const carried = new Set(record.mounts.map((mount) => mount.equipmentId).filter((id): id is string => id !== null));
  const found: Apocryphal[] = [...apocryphalIn(record.editionId).values()].filter((entry) => carried.has(entry.key));
  if (found.length === 0) return undefined;
  const dated = (entry: Apocryphal): string => BOOKS[entry.listed.book]?.printed ?? "";
  const newest = found.reduce((best, entry) => (dated(entry) > dated(best) ? entry : best));
  const copy = copyVehicleToEdition(record, newest.from, catalog);
  const value = vehicleBattleValue1(copy.record, catalog);
  return { total: value.total, atLeast: copy.lacks.length > 0, leftOut: copy.lacks.map((lack) => lack.what), book: editionName(newest.from) };
}
