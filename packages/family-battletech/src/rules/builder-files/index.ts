// Reading the files of the old 'Mech builders, the ones the old Solaris7 armories offer for download: Heavy Metal Pro (.hmp), The Drawing Board (.dbm), a builder
// that wrote .bmi and .bmc, one that wrote .mek, and Solaris Skunk Werks (.ssw). The kind is told by the file's first bytes, not by its name. A file becomes the
// text of a MegaMek unit file and goes through that importer (rules/mordel-files.ts), so its equipment matching, notes and rules level are the same.
// Heavy Metal Vehicle (.hmv) holds a combat vehicle, which has an entry of its own here.
import type { Catalog } from "../catalog";
import { weights } from "../mech";
import type { MechRecord } from "../mech";
import { fromMtf } from "../mordel-files";
import type { MtfImport } from "../mordel-files";
import type { VehicleMordelImport } from "../vehicle/mordel";
import { readBmi } from "./bmi";
import { readDbm } from "./dbm";
import { readHmp } from "./hmp";
import { fromHmv, readHmv } from "./hmv";
import { builderMtf } from "./mech";
import type { BuilderMech } from "./mech";
import { MEK_BYTES, readMek } from "./mek";
import { readSsw } from "./ssw";

export type BuilderKind = "hmp" | "dbm" | "bmi" | "mek" | "ssw" | "hmv" | "hma";
/** For the file picker. */
export const BUILDER_EXTENSIONS = [".hmp", ".dbm", ".bmi", ".bmc", ".mek", ".ssw"];
export const VEHICLE_BUILDER_EXTENSIONS = [".hmv"];

/** Which builder wrote a file, or undefined for any other file. */
export function builderKind(data: Uint8Array): BuilderKind | undefined {
  const head = new TextDecoder("windows-1252").decode(data.subarray(0, 400));
  if (head.startsWith("Drawing Board Mech")) return "dbm";
  if (head.startsWith("V5.00")) return "hmp";
  if (head.startsWith("V2.00")) return "hmv";
  if (head.startsWith("V1.00")) return "hma";
  if (head.startsWith("BM") && data.length === MEK_BYTES) return "mek";
  if (data[0] === 7 && data[1] === 9) return "bmi";
  if (/<mech\s[^>]*\bomnimech=/i.test(head)) return "ssw";
  return undefined;
}

const DAMAGED = "That file looks like an old unit builder's, but we could not read it to the end. It may be damaged.";
/** Said already, with what to do about it, by the reader's own note on an unknown number. */
const UNKNOWN_NOTE = /^(?:Unknown item \d+(?:, )?)+ (?:is|are) not in our equipment table/;
const MORDEL_NOTE = /^We read this from a file downloaded from mordel\.net/;

/** The design a file holds, before it becomes a record. Throws on a damaged file. */
export function readBuilder(kind: Exclude<BuilderKind, "hmv" | "hma">, data: Uint8Array, catalog: Catalog): BuilderMech {
  switch (kind) {
    case "hmp":
      return readHmp(data);
    case "dbm":
      return readDbm(data);
    case "bmi":
      return readBmi(data);
    case "mek":
      return readMek(data);
    case "ssw":
      return readSsw(new TextDecoder("utf-8").decode(data), catalog);
  }
}

/** The old builders rounded a ferro-fibrous armor's points up, so many a design has one point more than its armor's weight buys, and is half a ton over here. */
function pointTooMany(record: MechRecord, catalog: Catalog): boolean {
  const over = (of: MechRecord) => (weights(of, catalog.factsOf).total ?? 0) > of.tons;
  const center = record.armor.CT;
  return center !== undefined && over(record) && !over({ ...record, armor: { ...record.armor, CT: { ...center, front: center.front - 1 } } });
}

const AERO = "This is a Heavy Metal Aero file (.hma). We cannot read those yet. Nothing was imported.";

/** A vehicle builder's file as a record, unsaved, with notes for the player; `omni` marks an OmniVehicle. Undefined when the file is not one. */
export function fromVehicleBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): (VehicleMordelImport & { omni?: boolean }) | undefined {
  if (builderKind(data) !== "hmv") return undefined;
  try {
    const file = readHmv(data);
    if (!(file.tons > 0) || file.tons > 1000 || file.cruise > 40) return { ok: false, message: DAMAGED };
    const result = fromHmv(file, catalog, editionId, now, newId);
    if (!result.ok) return { ok: false, message: DAMAGED };
    return { ...result, notes: ["We read this from a file of Heavy Metal Vehicle. The file does not name its designer.", ...result.notes] };
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** An old builder's file as a record, unsaved, with notes for the player; undefined when the file is not one. */
export function fromBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): MtfImport | undefined {
  const kind = builderKind(data);
  if (!kind) return undefined;
  if (kind === "hmv") return { ok: false, message: "This is a Heavy Metal Vehicle file (.hmv). It holds a combat vehicle, not a 'Mech. Nothing was imported." };
  if (kind === "hma") return { ok: false, message: AERO };
  let mech: BuilderMech;
  try {
    mech = readBuilder(kind, data, catalog);
  } catch {
    return { ok: false, message: DAMAGED };
  }
  if (!(mech.tons > 0) || mech.tons > 200 || mech.walk > 40) return { ok: false, message: DAMAGED };
  const result = fromMtf(builderMtf(mech), catalog, editionId, now, newId);
  if (!result.ok) return { ok: false, message: `We read the file but could not build the 'Mech from it. ${result.message}` };
  // The design did not come from mordel.net, so it carries no credit to it.
  delete result.record.source;
  if (pointTooMany(result.record, catalog)) mech.notes.push("The design has one armor point more than the armor's weight buys, as its builder rounded up. By our rules that is half a ton too heavy; take one point off.");
  return {
    ...result,
    notes: [`We read this from a file of ${mech.tool}. It is not saved until you save it. The file does not name its designer.`, ...mech.notes, ...result.notes.filter((note) => !MORDEL_NOTE.test(note) && !UNKNOWN_NOTE.test(note)).map((note) => note.replace(/^Mordel does/, "The file does"))],
  };
}
