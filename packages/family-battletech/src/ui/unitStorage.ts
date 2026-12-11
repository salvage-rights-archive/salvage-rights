// What a unit type's pages keep on the device: saved units under `<kind>:` in the family store, and the unit file. A saved unit is
// read with the type's `withDefaults`, so one from an earlier or later version keeps what this version does not know; one that is
// not a record at all is reported, never thrown or dropped. Each unit type's storage.ts names its kind and words and gets the rest here.
//
// A unit type that has Omni units (a chassis with a base and configurations, rules/omni-core.ts) names a second kind of saved thing, its
// `chassis` spec: the chassis is saved under `<chassis.kind>:<id>` and has its own file kind. A chassis is listed beside the plain units,
// each once, and is read leniently like a unit (keys this version does not know are kept, a chassis that is not one is reported).
import { openStore } from "@salvage-rights/shared";
import { isChassis } from "../rules/omni-core";
import type { AnyChassis } from "../rules/omni-core";
import { downloadJson, isPicture } from "./storage";

export interface UnitEntry<R, Ch = never> {
  id: string;
  record?: R;
  /** Set (instead of `record`) when what is saved under the id is a chassis. */
  chassis?: Ch;
  unreadable?: string;
  savedAt?: string;
}

export interface UnitStorage<R, Ch = never> {
  persistent: boolean;
  list(): Promise<UnitEntry<R, Ch>[]>;
  /** The saved unit or chassis under the id. */
  get(id: string): Promise<UnitEntry<R, Ch> | undefined>;
  save(record: R): Promise<void>;
  /** Saves a chassis (every configuration of it) under `<chassis kind>:<id>`. Rejects where the type has no chassis. */
  saveChassis(chassis: Ch): Promise<void>;
  /** The chassis saved under the id; undefined where there is none or it cannot be read. */
  getChassis(id: string): Promise<Ch | undefined>;
  /** Replaces a saved plain unit with the chassis made from it, under the same id. */
  convertToChassis(chassis: Ch): Promise<void>;
  /** What is stored under the id, exactly as it is, readable or not. */
  raw(id: string): Promise<unknown>;
  /** Deletes whatever is saved under the id, a unit or a chassis. */
  remove(id: string): Promise<void>;
}

export interface UnitFile<R, K extends string> {
  app: "salvage-rights";
  kind: K;
  version: 1;
  record: R;
}

export interface ChassisFile<Ch> {
  app: "salvage-rights";
  kind: string;
  version: 1;
  chassis: Ch;
}

/** What a unit type says of its chassis. */
export interface ChassisSpec<Ch extends AnyChassis> {
  /** The prefix of the saved keys (with a colon): "vehicle-omni". */
  kind: string;
  /** The file's `kind`. */
  fileKind: string;
  /** Reads a chassis leniently; undefined for what is not one. */
  withDefaults(value: unknown): Ch | undefined;
}

interface UnitSpec<R, K extends string, Ch extends AnyChassis = never> {
  /** The file's `kind` and, with a colon, the prefix of the saved keys. */
  kind: K;
  withDefaults: (value: unknown, fallbackId: string) => R | undefined;
  /** The unit with its article, as a file message names it: "a vehicle", "an aerospace unit". */
  aUnit: string;
  /** What a saved one is called in a message: "unit" unless the type has its own word. */
  saved?: string;
  /** The file name when the unit has no name, and the part before `.json`. */
  fileName: string;
  extension: string;
  /** The file's `kind` where it differs from the prefix of the saved keys (a character is saved under `rpg:` in a file of kind `rpg-character`). */
  fileKind?: string;
  /** The file's field that holds the record; `record` unless the type's own file format says otherwise. */
  fileField?: string;
  /** The words of the file name, for a record with no `name.chassis` and `name.model`. */
  nameOf?: (record: R) => string;
  /** False for a type that holds no picture; otherwise a picture that is not one the app makes (`isPicture`) is left out. */
  pictures?: boolean;
  /** Present for a unit type with Omni units. */
  chassis?: ChassisSpec<Ch>;
}

/** What reading a file gives: the unit, and (where the type has a chassis) the chassis. */
export type FromFile<R, Ch> = { ok: true; record: R } | ([Ch] extends [never] ? never : { ok: true; chassis: Ch }) | { ok: false; message: string };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function unitStore<R extends { id: string; picture?: unknown }, K extends string, Ch extends AnyChassis = never>(spec: UnitSpec<R, K, Ch>) {
  const fileKind = spec.fileKind ?? spec.kind;
  const fileField = spec.fileField ?? "record";
  const prefix = `${spec.kind}:`;
  const chassisSpec = spec.chassis;
  const chassisPrefix = chassisSpec ? `${chassisSpec.kind}:` : undefined;
  const saved = spec.saved ?? "unit";
  const theUnit = spec.aUnit.replace(/^an? /, "");

  const read = (value: unknown, fallbackId: string): R | undefined => {
    const record = spec.withDefaults(value, fallbackId);
    if (record && spec.pictures !== false && !isPicture(record.picture)) delete record.picture;
    return record;
  };
  /** A chassis with no id of its own takes the key's. */
  const readChassis = (value: unknown, fallbackId: string): Ch | undefined => chassisSpec?.withDefaults(isObject(value) && typeof value.id !== "string" ? { ...value, id: fallbackId } : value);

  /** Whether what a page holds is this unit type's chassis and not a plain unit. */
  const isChassisOf = (unit: R | Ch): unit is Ch => chassisSpec !== undefined && isChassis(unit);

  function toFile(record: R): UnitFile<R, K>;
  function toFile(chassis: Ch): ChassisFile<Ch>;
  function toFile(unit: R | Ch): UnitFile<R, K> | ChassisFile<Ch> {
    if (chassisSpec && isChassisOf(unit)) return { app: "salvage-rights", kind: chassisSpec.fileKind, version: 1, chassis: structuredClone(unit) };
    return { app: "salvage-rights", kind: fileKind, version: 1, [fileField]: structuredClone(unit as R) } as unknown as UnitFile<R, K>;
  }

  /** Reads a unit file. A record without an id gets a fresh one. */
  const fromFile = (file: unknown, newId: () => string = () => crypto.randomUUID()): FromFile<R, Ch> => {
    if (!isObject(file)) return { ok: false, message: "This is not a Salvage Rights file." };
    if (file.app !== "salvage-rights") return { ok: false, message: "This file was not made by Salvage Rights." };
    const isChassisFile = chassisSpec !== undefined && file.kind === chassisSpec.fileKind;
    if (file.kind !== fileKind && !isChassisFile) return { ok: false, message: `This file does not hold ${spec.aUnit}.` };
    if (file.version !== 1) return { ok: false, message: "This file is from a version this app cannot read." };
    if (isChassisFile) {
      const chassis = readChassis(file.chassis, newId());
      return (chassis ? { ok: true, chassis } : { ok: false, message: `The ${theUnit} in this file is damaged or from a later version.` }) as FromFile<R, Ch>;
    }
    const record = read(file[fileField], newId());
    return record ? { ok: true, record } : { ok: false, message: `The ${theUnit} in this file is damaged or from a later version.` };
  };

  /** Hands the unit (or the chassis) to the browser as a file. */
  const download = (unit: R | Ch): void => {
    const named = (): string => {
      if (isChassisOf(unit)) return `${unit.name.chassis}-`;
      if (spec.nameOf) return spec.nameOf(unit as R);
      const { name } = unit as unknown as { name: { chassis: string; model: string } };
      return `${name.chassis}-${name.model}`;
    };
    const base = named().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    downloadJson(`${base || spec.fileName}.${isChassisOf(unit) && chassisSpec ? chassisSpec.fileKind : spec.extension}.json`, isChassisOf(unit) ? toFile(unit) : toFile(unit));
  };

  const entryOf = (id: string, stored: unknown): UnitEntry<R, Ch> => {
    if (!isObject(stored)) return { id, unreadable: `This saved ${saved} is not in a form the app understands.` };
    const savedAt = typeof stored.savedAt === "string" ? stored.savedAt : undefined;
    const record = read(stored.record, id);
    return record ? { id, record, savedAt } : { id, savedAt, unreadable: `This saved ${saved} is damaged or from a later version.` };
  };
  const chassisEntryOf = (id: string, stored: unknown): UnitEntry<R, Ch> => {
    if (!isObject(stored)) return { id, unreadable: `This saved ${saved} is not in a form the app understands.` };
    const savedAt = typeof stored.savedAt === "string" ? stored.savedAt : undefined;
    const chassis = readChassis(stored.chassis, id);
    return chassis ? { id, chassis, savedAt } : { id, savedAt, unreadable: `This saved ${saved} is damaged or from a later version.` };
  };

  const open = async (): Promise<UnitStorage<R, Ch>> => {
    const store = await openStore("battletech");
    const saveChassis = (chassis: Ch) => {
      const clean = readChassis(chassis, "");
      if (!chassisPrefix || !clean?.id) return Promise.reject(new Error(`This ${saved} is incomplete and cannot be saved.`));
      return store.set(chassisPrefix + clean.id, { chassis: clean, savedAt: new Date().toISOString() });
    };
    return {
      persistent: store.persistent,
      list: async () => {
        const keys = await store.keys();
        const units = keys.filter((k) => k.startsWith(prefix)).map(async (k) => entryOf(k.slice(prefix.length), await store.get<unknown>(k)));
        const chassis = chassisPrefix === undefined ? [] : keys.filter((k) => k.startsWith(chassisPrefix)).map(async (k) => chassisEntryOf(k.slice(chassisPrefix.length), await store.get<unknown>(k)));
        const entries = await Promise.all([...units, ...chassis]);
        return entries.sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""));
      },
      get: async (id) => {
        const stored = await store.get<unknown>(prefix + id);
        if (stored !== undefined) return entryOf(id, stored);
        const omni = chassisPrefix === undefined ? undefined : await store.get<unknown>(chassisPrefix + id);
        return omni === undefined ? undefined : chassisEntryOf(id, omni);
      },
      save: (record) => {
        const clean = read(record, "");
        if (!clean?.id) return Promise.reject(new Error(`This ${saved} is incomplete and cannot be saved.`));
        return store.set(prefix + clean.id, { record: clean, savedAt: new Date().toISOString() });
      },
      saveChassis,
      getChassis: async (id) => (chassisPrefix === undefined ? undefined : chassisEntryOf(id, await store.get<unknown>(chassisPrefix + id)).chassis),
      convertToChassis: async (chassis) => {
        await saveChassis(chassis);
        try {
          await store.delete(prefix + chassis.id);
        } catch (error) {
          // The plain unit stays, so the chassis is taken out again: two entries under one id would show as two units. The failure is the caller's to report.
          if (chassisPrefix !== undefined) await store.delete(chassisPrefix + chassis.id).catch(() => undefined);
          throw error;
        }
      },
      raw: async (id) => (await store.get<unknown>(prefix + id)) ?? (chassisPrefix === undefined ? undefined : await store.get<unknown>(chassisPrefix + id)),
      remove: async (id) => {
        await store.delete(prefix + id);
        if (chassisPrefix !== undefined) await store.delete(chassisPrefix + id);
      },
    };
  };

  return { toFile, fromFile, download, open };
}
