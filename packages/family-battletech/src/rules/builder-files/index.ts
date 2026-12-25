// Reading the files of the old 'Mech builders, the ones the old Solaris7 armories offer for download: Heavy Metal Pro (.hmp), The Drawing Board (.dbm), BattleMech
// Designer (.bmi, .bmc), MechWorks (.mek), MechEngineer Professional (.mep), Solaris Skunk Werks (.ssw), RemLab (.xml), meX (.mech), Lance Generator (.mec), MechSheet (.mek), Btech (.mec), The Mech Editor (.mch), MechEd (text), Mech Designer (.dat) and MechFactory (its files end in the design's tons). The kind is told by the file's first bytes, not by its name. A file becomes the
// text of a MegaMek unit file and goes through that importer (rules/mordel-files.ts), so its equipment matching, notes and rules level are the same.
// Heavy Metal Vehicle (.hmv), Solaris Armor Werks (.saw), RemLab's vehicles (.xml) and meX's (.vehicle) hold a combat vehicle, which has an entry of its own here, as have the aerospace units and ProtoMechs.
import type { AeroImport } from "../aero-blk-read";
import type { BaImport } from "../battlearmor/blk";
import type { BuildingImport } from "../building/blk";
import type { Catalog } from "../catalog";
import { weights } from "../mech";
import type { MechRecord } from "../mech";
import { fromMtf } from "../mordel-files";
import type { MtfImport } from "../mordel-files";
import type { ProtoImport } from "../protomech/blk";
import { bmiLoadouts, readBmi } from "./bmi";
import { btechCount, isBtech, readBtech } from "./btech";
import { readDbm } from "./dbm";
import { isOldHmp, readHmp } from "./hmp";
import { fromHmaFile } from "./hma";
import { fromHmbFile } from "./hmb";
import { fromHmlFile } from "./hml";
import { isHst } from "./hst";
import { fromHmv, readHmv } from "./hmv";
import { builderMtf } from "./mech";
import type { BuilderMech } from "./mech";
import { isMek, mekLoadouts, readMek } from "./mek";
import { isMechDesigner, readMechDesigner } from "./mech-designer";
import { isMechEditor, mechEditorCount, readMechEditor } from "./mech-editor";
import { isMechEd, readMechEd } from "./meched";
import { isMechFactory, readMechFactory } from "./mechfactory";
import { isMep, readMep } from "./mep";
import { mexKind, mexLoadouts, mexTechs, readMex } from "./mex";
import { fromMexAero, fromMexVehicle, mexSideNote, nearest } from "./mex-craft";
import { fromSaw } from "./saw";
import type { SawImport } from "./saw";
import { readRemlab, remlabKind } from "./remlab";
import { fromRemlabAero } from "./remlab-aero";
import { fromRemlabBuilding } from "./remlab-building";
import { fromRemlabProto } from "./remlab-proto";
import { fromRemlabVehicle } from "./remlab-vehicle";
import { isLance, isMechSheet, readLance, readMechSheet } from "./slot-text";
import { readSsw, sswLoadouts } from "./ssw";
import { readSheet, sheetLayouts, sheetText, sheetsIn } from "./text-sheet";

export type BuilderKind = "hmp" | "dbm" | "hst" | "bmi" | "mek" | "mep" | "ssw" | "remlab" | "remlab-vehicle" | "remlab-aero" | "remlab-proto" | "remlab-building" | "mex" | "mex-vehicle" | "mex-aero" | "lance" | "mechsheet" | "btech" | "mech-editor" | "meched" | "mech-designer" | "mechfactory" | "saw" | "hmv" | "hma" | "hmb" | "hml" | "sheet";
/** For the file picker. */
export const AERO_BUILDER_EXTENSIONS = [".hma", ".xml", ".air"];
export const PROTO_BUILDER_EXTENSIONS = [".hml", ".xml"];
export const BA_BUILDER_EXTENSIONS = [".hmb"];
export const BUILDER_EXTENSIONS = [".hmp", ".dbm", ".hst", ".bmi", ".bmc", ".mek", ".mec", ".mep", ".ssw", ".__!", ".xml", ".mech", ".mch", ".dat", ".htm", ".html"];
export const VEHICLE_BUILDER_EXTENSIONS = [".hmv", ".saw", ".xml", ".vehicle"];
/** MechFactory's files end in the design's tons. */
export const TONS_EXTENSIONS = Array.from({ length: 17 }, (_, i) => `.${String(20 + 5 * i)}`);
/** Whether a builder's file holds a combat vehicle, which `fromVehicleBuilderFile` reads. */
export const isVehicleBuilder = (kind: BuilderKind | undefined): kind is "hmv" | "saw" | "remlab-vehicle" | "mex-vehicle" => kind === "hmv" || kind === "saw" || kind === "remlab-vehicle" || kind === "mex-vehicle";
/** Whether it holds an aerospace unit, which `fromAeroBuilderFile` reads. */
export const isAeroBuilder = (kind: BuilderKind | undefined): kind is "hma" | "remlab-aero" | "mex-aero" => kind === "hma" || kind === "remlab-aero" || kind === "mex-aero";
/** What a RemLab file holds, by its first element. */
const REMLAB_KINDS: Record<string, BuilderKind> = { mech: "remlab", vehicle: "remlab-vehicle", fighter: "remlab-aero", protomech: "remlab-proto", structure: "remlab-building" };

/** What a meX file holds. */
const MEX_KINDS = { mech: "mex", vehicle: "mex-vehicle", aero: "mex-aero" } as const;
const latin = (data: Uint8Array): string => new TextDecoder("windows-1252").decode(data);

/** Heavy Metal Lite's ProtoMechs start with the same words as Heavy Metal Vehicle's files, but then have the tons (a few) and the name's length where those have the kind of motion and zeros. */
function isLite(data: Uint8Array): boolean {
  if (data.length < 12) return false;
  const [tons, length] = [(data[7] ?? 0) + (data[8] ?? 0) * 256, (data[9] ?? 0) + (data[10] ?? 0) * 256];
  return tons >= 1 && tons <= 20 && length >= 1 && length <= 200 && data.length > 11 + length;
}

/** Which builder wrote a file, or undefined for any other file. */
export function builderKind(data: Uint8Array): BuilderKind | undefined {
  const head = new TextDecoder("windows-1252").decode(data.subarray(0, 400));
  if (head.startsWith("Drawing Board Mech")) return "dbm";
  if (isHst(head)) return "hst";
  if (head.startsWith("V5.00") || isOldHmp(data, head)) return "hmp";
  if (head.startsWith("V2.00")) return isLite(data) ? "hml" : "hmv";
  if (/^V(?:1\.00|0\.\d\d)/.test(head)) return "hma";
  if (head.startsWith("HMBA")) return "hmb";
  if (isMek(data)) return "mek";
  if (isBtech(data)) return "btech";
  if (isMechEditor(data)) return "mech-editor";
  if (isMechDesigner(data)) return "mech-designer";
  if (isMechEd(head)) return "meched";
  if (isMechFactory(data)) return "mechfactory";
  if (isMep(head)) return "mep";
  if (data[0] === 7 && data[1] === 9) return "bmi";
  if (/<mech\s[^>]*\bomnimech=/i.test(head)) return "ssw";
  if (/<combatvehicle\s/i.test(head)) return "saw";
  const remlab = remlabKind(head);
  if (remlab) return REMLAB_KINDS[remlab];
  if (isLance(head)) return "lance";
  if (isMechSheet(head)) return "mechsheet";
  // meX writes its lines in any order, so the whole text tells.
  const mex = /^[a-z][a-z_-]*=/m.test(head) ? mexKind(latin(data)) : undefined;
  if (mex) return MEX_KINDS[mex];
  // A sheet typed as text has no first bytes of its own; it is told by its statistics, which no unit file has.
  return sheetsIn(sheetText(data)) > 0 ? "sheet" : undefined;
}

const DAMAGED = "That file looks like an old unit builder's, but we could not read it to the end. It may be damaged.";
/** Said already, with what to do about it, by the reader's own note on an unknown number. */
const UNKNOWN_NOTE = /^(?:Unknown item \d+(?:, )?)+ (?:is|are) not in our equipment table/;
const MORDEL_NOTE = /^We read this from a (?:file downloaded from mordel\.net|unit file)/;

/** The design a file holds, before it becomes a record. Throws on a damaged file. */
export function readBuilder(kind: Exclude<BuilderKind, keyof typeof NO_MECH>, data: Uint8Array, catalog: Catalog, writeUp?: Uint8Array, fileName?: string): BuilderMech {
  switch (kind) {
    case "hmp":
      return readHmp(data);
    case "dbm":
      return readDbm(data, writeUp);
    case "bmi":
      return readBmi(data);
    case "mek":
      return readMek(data);
    case "mep":
      return readMep(new TextDecoder("windows-1252").decode(data));
    case "ssw":
      return readSsw(new TextDecoder("utf-8").decode(data), catalog);
    case "remlab":
      return readRemlab(new TextDecoder("windows-1252").decode(data), catalog);
    case "lance":
      return readLance(latin(data));
    case "btech":
      return readBtech(data, catalog);
    case "mech-editor":
      return readMechEditor(data, catalog);
    case "meched":
      return readMechEd(latin(data), catalog);
    case "mech-designer":
      return readMechDesigner(data);
    case "mechfactory":
      return readMechFactory(data, fileName);
    case "mechsheet":
      return readMechSheet(latin(data));
    case "mex":
      return readMex(latin(data), catalog, mexTechs(latin(data))[0] ?? "inner-sphere");
    case "sheet":
      return readSheet(sheetText(data), catalog);
  }
}

const NOT_OURS = /^(.+) (?:is|are) not in our equipment table\.$/;
/** The file's own slots leave the hand out already, so the importer took nothing out. */
const HAND_NOTE = /^The .+ in the (?:Left|Right) Arm replaces the .*hand actuators?, so (?:it was|they were) left out\.$/;
const ARMORED_NOTE = /^The unit's \.mtf file marks (.+) as armored, which Mordel's record does not say\.$/;
/** The importer's notes in the player's words here: without the items the record did find in the edition's own list, and without mordel.net or an .mtf file the player never saw. */
function reworded(notes: readonly string[], record: MechRecord): string[] {
  const found = new Set(record.mounts.filter((m) => m.equipmentId !== null).map((m) => m.name));
  return notes.flatMap((note) => {
    if (MORDEL_NOTE.test(note) || UNKNOWN_NOTE.test(note) || HAND_NOTE.test(note)) return [];
    const unmatched = NOT_OURS.exec(note)?.[1]?.split(", ");
    const left = unmatched?.filter((name) => !found.has(name.replace(/^(?:IS|CL) /, "")));
    if (unmatched && left && left.length < unmatched.length) return left.length === 0 ? [] : [`${left.join(", ")} ${left.length === 1 ? "is" : "are"} not in our equipment table.`];
    return [note.replace(ARMORED_NOTE, "The file has $1 as an armored component.").replace(/^Mordel did/, "The file did").replace(/^Mordel does/, "The file does").replace(/^Mordel's /, "The file's ")];
  });
}

/** The old builders rounded a ferro-fibrous armor's points up, so many a design has one point more than its armor's weight buys, and is half a ton over here. */
function pointTooMany(record: MechRecord, catalog: Catalog): boolean {
  const over = (of: MechRecord) => (weights(of, catalog.factsOf).total ?? 0) > of.tons;
  const center = record.armor.CT;
  return center !== undefined && over(record) && !over({ ...record, armor: { ...record.armor, CT: { ...center, front: center.front - 1 } } });
}

/** A vehicle builder's file as a record, unsaved, with notes for the player; `omni` marks an OmniVehicle's one configuration, and `set` is its base and every
 * configuration where the file holds them, for `importVehicleOmniSet` (rules/vehicle/mordel.ts). Undefined when the file is not one. */
export function fromVehicleBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): (SawImport & { omni?: boolean }) | undefined {
  const kind = builderKind(data);
  if (!isVehicleBuilder(kind)) return undefined;
  try {
    if (kind === "saw") {
      const made = fromSaw(new TextDecoder("utf-8").decode(data), catalog, editionId, now, newId);
      if (!made.ok) return { ok: false, message: DAMAGED };
      return { ...made, notes: ["We read this from a file of Solaris Armor Werks. The file does not name its designer.", ...made.notes] };
    }
    if (kind === "remlab-vehicle") {
      const made = fromRemlabVehicle(new TextDecoder("windows-1252").decode(data), catalog, editionId, now, newId);
      if (!made.ok || !(made.record.tons > 0) || made.record.cruise > 40) return { ok: false, message: DAMAGED };
      return { ...made, notes: ["We read this from a file of RemLab. The file does not name its designer.", ...made.notes] };
    }
    if (kind === "mex-vehicle") {
      const made = fromMexVehicle(latin(data), catalog, editionId, now, newId);
      return made.ok && made.record.tons > 0 && made.record.tons <= 1000 && made.record.cruise <= 40 ? made : { ok: false, message: DAMAGED };
    }
    const file = readHmv(data);
    if (!(file.tons > 0) || file.tons > 1000 || file.cruise > 40) return { ok: false, message: DAMAGED };
    const result = fromHmv(file, catalog, editionId, now, newId);
    if (!result.ok) return { ok: false, message: DAMAGED };
    return { ...result, notes: ["We read this from a file of Heavy Metal Vehicle. The file does not name its designer.", ...result.notes] };
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** A builder's file of an aerospace unit as a record, unsaved, under the rules that program built by. */
export function fromAeroBuilderFile(data: Uint8Array, catalog: Catalog, now: string, newId: () => string): AeroImport {
  const kind = builderKind(data);
  if (kind !== "remlab-aero" && kind !== "mex-aero") return fromHmaFile(data, catalog, now, newId);
  try {
    const made = (kind === "mex-aero" ? fromMexAero : fromRemlabAero)(latin(data), catalog, now, newId);
    return made.ok && made.record.tons > 0 && made.record.thrust.safe <= 40 ? made : { ok: false, message: DAMAGED };
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** A builder's file of a ProtoMech as a record, unsaved. */
export function fromProtoBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): ProtoImport {
  if (builderKind(data) !== "remlab-proto") return fromHmlFile(data, catalog, editionId, now, newId);
  try {
    const made = fromRemlabProto(new TextDecoder("windows-1252").decode(data), catalog, editionId, now, newId);
    return made.ok && made.record.tons > 0 && made.record.walk <= 40 ? made : { ok: false, message: DAMAGED };
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** RemLab's file of a building as a record, unsaved. */
export function fromBuildingBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, _now: string, newId: () => string): BuildingImport {
  try {
    return fromRemlabBuilding(new TextDecoder("windows-1252").decode(data), catalog, editionId, newId);
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** An old builder's file of battle armor as records, unsaved: the first configuration, and the rest in `others`. */
export function fromBaBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): BaImport {
  return fromHmbFile(data, catalog, editionId, now, newId);
}

/** What the player is told of the builders' files that hold no 'Mech. The vehicles, aerospace units and ProtoMechs have their own readers above, which the imports of those kinds call. */
const NO_MECH = {
  hst: "This is The Drawing Board's write-up of a 'Mech (.hst), without the 'Mech. Choose it together with the design's own file (.dbm). Nothing was imported.",
  saw: "This is a Solaris Armor Werks file (.saw). It holds a combat vehicle, not a 'Mech. Nothing was imported.",
  hmv: "This is a Heavy Metal Vehicle file (.hmv). It holds a combat vehicle, not a 'Mech. Nothing was imported.",
  hma: "This is a Heavy Metal Aero file (.hma). It holds an aerospace unit, not a 'Mech. Nothing was imported.",
  hmb: "This is a Heavy Metal Battle Armor file (.hmb). It holds a battle suit, not a 'Mech. Nothing was imported.",
  "remlab-vehicle": "This is a RemLab file (.xml) of a combat vehicle, not a 'Mech. Nothing was imported.",
  "remlab-aero": "This is a RemLab file (.xml) of a fighter or small craft, not a 'Mech. Nothing was imported.",
  "remlab-proto": "This is a RemLab file (.xml) of a ProtoMech, not a 'Mech. Nothing was imported.",
  "remlab-building": "This is a RemLab file (.xml) of a building, not a 'Mech. Nothing was imported.",
  "mex-vehicle": "This is a meX file (.vehicle). It holds a combat vehicle, not a 'Mech. Nothing was imported.",
  "mex-aero": "This is a meX file (.air). It holds a fighter, not a 'Mech. Nothing was imported.",
  hml: "This is a Heavy Metal Lite file (.hml). It holds a ProtoMech, not a 'Mech. Nothing was imported.",
};

const holdsNoMech = (kind: BuilderKind): kind is keyof typeof NO_MECH => Object.hasOwn(NO_MECH, kind);

/** `omni`: the base and every configuration of an OmniMech's file that holds them all, for `importOmniSet` (rules/mordel.ts); `record` is then the first configuration.
 * `library`: every design of a file that holds several, with `record` the first of them; `notes` then says which designs a note is about. */
export type BuilderImport = Exclude<MtfImport, { ok: true }> | (Extract<MtfImport, { ok: true }> & { omni?: { base: MechRecord; variants: MechRecord[] }; library?: MechRecord[] });

/** An OmniMech's file that holds them all: its base and each of its configurations as a record of its own. */
export function omniOf(design: (which: number | "base") => BuilderMech, count: number, catalog: Catalog, editionId: string, now: string, newId: () => string): BuilderImport {
  const read = ([...Array(count).keys(), "base"] as (number | "base")[]).map((which) => {
    const mech = design(which);
    return { mech, result: recordOf(mech, catalog, editionId, now, newId) };
  });
  const made = read.flatMap(({ mech, result }) => (result.ok ? [{ mech, result }] : []));
  const base = made.at(-1);
  const first = made[0];
  const failed = read.find((r) => !r.result.ok)?.result;
  if (!base || !first || (failed && !failed.ok)) return failed ?? { ok: false, message: DAMAGED };
  // A note that not every configuration has says whose it is. The base's own "no pods" note says nothing here.
  const said = new Map<string, string[]>();
  for (const { mech, result } of made.slice(0, -1)) for (const note of new Set(result.notes.slice(1))) said.set(note, [...(said.get(note) ?? []), mech.model]);
  const notes = [...said].map(([note, of]) => (of.length === count ? note : `${of.join(", ")}: ${note}`));
  return { ...first.result, notes: [first.result.notes[0] ?? "", ...notes], omni: { base: base.result.record, variants: made.slice(0, -1).map((m) => m.result.record) } };
}

/** Every design of a library, a file that holds several. */
function fromDesigns(tool: string, count: number, design: (which: number) => BuilderMech, catalog: Catalog, editionId: string, now: string, newId: () => string): BuilderImport {
  const made = Array.from({ length: count }, (_, which) => recordOf(design(which), catalog, editionId, now, newId));
  const read = made.flatMap((one) => (one.ok ? [one] : []));
  const first = read[0];
  if (!first) return made[0] ?? { ok: false, message: DAMAGED };
  if (made.length === 1) return first;
  // A note goes once, with the designs it is about when it is not about them all.
  const said = new Map<string, string[]>();
  for (const { record, notes } of read) for (const note of new Set(notes.slice(1))) said.set(note, [...(said.get(note) ?? []), [record.name.chassis, record.name.model].filter(Boolean).join(" ")]);
  const notes = [...said].map(([note, of]) => (of.length === read.length ? note : `${of.length > 6 ? `${of.slice(0, 5).join(", ")} and ${String(of.length - 5)} more` : of.join(", ")}: ${note}`));
  const lost = made.length - read.length;
  return { ...first, notes: [`We read these from a file of ${tool}, which does not name their designers.`, ...(lost > 0 ? [`${String(lost)} of the file's ${String(made.length)} designs could not be read.`] : []), ...notes], library: read.map((one) => one.record) };
}

/** A meX 'Mech. The file does not say whose technology it uses, so it is read as each side's and the one that comes nearest its weight stands. */
function fromMex(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): BuilderImport {
  const count = mexLoadouts(text).length;
  const best = nearest(
    text,
    (tech) => recordOf(readMex(text, catalog, tech, count > 0 ? 0 : undefined), catalog, editionId, now, newId),
    (result) => (result.ok ? (weights(result.record, catalog.factsOf).total ?? undefined) : undefined),
  );
  const made: BuilderImport = count > 0 ? omniOf((which) => readMex(text, catalog, best.tech, which), count, catalog, editionId, now, newId) : best.made;
  if (made.ok && !best.told) made.notes.splice(1, 0, mexSideNote(best.tech));
  return made;
}

/** An old builder's file as a record, unsaved, with notes for the player; undefined when the file is not one. `writeUp`: a Drawing Board design's history file.
 * `fileName`: where the design's name is in it alone (MechFactory). */
export function fromBuilderFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string, writeUp?: Uint8Array, fileName?: string): BuilderImport | undefined {
  const kind = builderKind(data);
  if (!kind) return undefined;
  if (holdsNoMech(kind)) return { ok: false, message: NO_MECH[kind] };
  let mech: BuilderMech;
  try {
    if (kind === "btech") return fromDesigns("Btech", btechCount(data), (which) => readBtech(data, catalog, which), catalog, editionId, now, newId);
    if (kind === "mech-editor") return fromDesigns("The Mech Editor", mechEditorCount(data), (which) => readMechEditor(data, catalog, which), catalog, editionId, now, newId);
    if (kind === "mex") return fromMex(latin(data), catalog, editionId, now, newId);
    if (kind === "ssw") {
      const text = new TextDecoder("utf-8").decode(data);
      const count = sswLoadouts(text).length;
      if (count > 0) return omniOf((which) => readSsw(text, catalog, which), count, catalog, editionId, now, newId);
    }
    if (kind === "mek") {
      const blocks = mekLoadouts(data);
      if (blocks.length > 0) return omniOf((which) => readMek(data, which === "base" ? undefined : blocks[which]), blocks.length, catalog, editionId, now, newId);
    }
    if (kind === "bmi") {
      const blocks = bmiLoadouts(data);
      if (blocks.length > 0) return omniOf((which) => readBmi(data, which === "base" ? which : blocks[which]), blocks.length, catalog, editionId, now, newId);
    }
    if (kind === "sheet") {
      const text = sheetText(data);
      const count = sheetLayouts(text).length;
      if (count > 0) return omniOf((which) => readSheet(text, catalog, which), count, catalog, editionId, now, newId);
    }
    mech = readBuilder(kind, data, catalog, writeUp, fileName);
  } catch {
    return { ok: false, message: DAMAGED };
  }
  const made = recordOf(mech, catalog, editionId, now, newId);
  // A sheet is a person's typing: say so when what we read does not add up to it.
  if (kind === "sheet" && made.ok) {
    const { tons } = made.record;
    const total = weights(made.record, catalog.factsOf).total;
    if (typeof total === "number" && total < tons - 0.5 && !mech.omni) made.notes.splice(1, 0, `What we read comes to ${String(total)} of the design's ${String(tons)} tons. Compare the items with the sheet; one may be missing.`);
  }
  return made;
}

/** A design read from a file, as a record. */
export function recordOf(mech: BuilderMech, catalog: Catalog, editionId: string, now: string, newId: () => string): MtfImport {
  if (!(mech.tons > 0) || mech.tons > 200 || mech.walk > 40) return { ok: false, message: DAMAGED };
  const result = fromMtf(builderMtf(mech), catalog, editionId, now, newId);
  if (!result.ok) return { ok: false, message: `We read the file but could not build the 'Mech from it. ${result.message}` };
  // The design did not come from mordel.net, so it carries no credit to it.
  delete result.record.source;
  if (pointTooMany(result.record, catalog)) mech.notes.push("The design has one armor point more than the armor's weight buys, as its builder rounded up. By our rules that is half a ton too heavy; take one point off.");
  return {
    ...result,
    notes: [mech.opening ?? `We read this from a file of ${mech.tool}. It is not saved until you save it. The file does not name its designer.`, ...mech.notes, ...reworded(result.notes, result.record)],
  };
}
