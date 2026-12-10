// Reading and writing MegaMek's gun emplacement and building files (.blk; the unit types GunEmplacement and BuildingEntity). `toBuildingBlk` writes
// what `fromBuildingBlk` reads; the corpus test (../megamek/corpus-building.test.ts) checks that a file read, written and read again is the same.
// The tags and codes are those of MegaMek's loaders and its own files, read on 2026-12-08. Nothing here throws whatever it is given; what it cannot
// read is kept, written back, and said in a note.
//
// MegaMek reads a tag the first time it appears and ignores its case. Its building files hold <height> twice (the fluff's and the building's), so
// the reader here also takes the first.
import { MEGAMEK_BUILDING_CLASSES, MEGAMEK_BUILDING_TYPES, MEGAMEK_WALL_TYPE, buildingClassOf, powerGeneratorByMegamek, powerGeneratorOf, structuralOptionOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import type { RulesLevel } from "../../data/chassis";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { decimal } from "../megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "../megamek/export-notes";
import { loadedAsOf, munitionName, standardAmmoOf } from "../megamek/munitions";
import { megamekName, megamekRow, spellings } from "../megamek/names";
import { quirkWarnings, unitQuirkOf, unitQuirkWords, weaponQuirkOf, weaponQuirkWords, written } from "../megamek/quirks";
import type { BuildingFacing, BuildingMount, BuildingRecord, BuildingStructure, KeptBlock } from "./building";
import { toOrigin } from "./layout";

export type BuildingImport = { ok: true; record: BuildingRecord; notes: string[] } | { ok: false; message: string };

const UNIT_TYPES = /^(gunemplacement|buildingentity)$/i;

/** Every block of a file in its order, with its tag as written; lines trimmed, empty ones and comments outside blocks dropped. */
function orderedBlocks(text: string): KeptBlock[] {
  const out: KeptBlock[] = [];
  let open: KeptBlock | undefined;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (open === undefined) {
      const start = /^<([^/>][^>]*)>$/.exec(line);
      if (start) open = { tag: start[1] ?? "", lines: [] };
      continue;
    }
    const close = /^<\/(.+)>$/.exec(line);
    if (close && close[1]?.toLowerCase() === open.tag.toLowerCase()) {
      out.push(open);
      open = undefined;
      continue;
    }
    if (line !== "") open.lines.push(line);
  }
  return out;
}

const unitTypeOf = (blocks: readonly KeptBlock[]): string => blocks.find((b) => b.tag.toLowerCase() === "unittype")?.lines[0] ?? "";

/** True for a .blk file that holds a gun emplacement or an advanced building. */
export const isBuildingBlk = (text: string): boolean => UNIT_TYPES.test(unitTypeOf(orderedBlocks(text)));

/** The fluff blocks MegaMek reads from any unit file. */
const FLUFF = new Set(["capabilities", "overview", "deployment", "history", "manufacturer", "primaryfactory", "systemmanufacturers", "systemmodels", "notes", "use", "length", "width", "fluffimage", "icon"]);
/** The blocks this reader reads, by kind (the equipment blocks are found by their tag's shape). */
const COMMON = ["uuid", "unittype", "name", "model", "year", "type", "quirks", "weaponquirks"];
const READ = { emplacement: new Set([...COMMON, "turret"]), building: new Set([...COMMON, "armor", "building_class", "building_type", "height", "cf", "crew", "coords"]) };
/** Blocks MegaMek writes for every unit, with the value a building always has; another value is kept as a block of its own. */
const DEFAULTS: Record<string, string> = { motion_type: "none", cruisemp: "0" };

const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };
const FACINGS: BuildingFacing[] = ["FR", "RR", "RL", "FL", "F", "R"];
const GUNS = /^guns equipment$/i;
const LEVEL_BLOCK = /^level\s+(\d+)\s+(.+?)\s+equipment$/i;

/** An equipment line taken apart: the item's name and its marks and flags. */
interface Line {
  name: string;
  turret: boolean;
  pintle: boolean;
  rear: boolean;
  pod: boolean;
  facing?: BuildingFacing;
  size?: number;
  flags: string[];
}

function parseLine(line: string): Line {
  const [head = "", ...rest] = line.split(":");
  const flags: string[] = [];
  let size: number | undefined;
  let pod = false;
  for (let i = 0; i < rest.length; i += 1) {
    const flag = rest[i] ?? "";
    if (/^size$/i.test(flag) && i + 1 < rest.length && Number.isFinite(Number(rest[i + 1]))) {
      size = Number(rest[i + 1]);
      i += 1;
    } else if (/^omni$/i.test(flag)) pod = true;
    else flags.push(flag);
  }
  let name = head.trim();
  const rear = /^\(R\)\s+/i.test(name);
  if (rear) name = name.replace(/^\(R\)\s+/i, "");
  const cut = (mark: string): boolean => {
    if (!name.toUpperCase().endsWith(mark)) return false;
    name = name.slice(0, name.length - mark.length).trim();
    return true;
  };
  const pintle = cut("(PT)");
  const turret = cut("(ST)");
  const facing = FACINGS.find((f) => cut(`(${f})`));
  return { name, turret, pintle, rear, pod, ...(facing ? { facing } : {}), ...(size === undefined ? {} : { size }), flags };
}

/** Turns the text of a .blk gun emplacement or building file into a record, unsaved, with notes for the player. */
export function fromBuildingBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): BuildingImport {
  try {
    return convert(text, catalog, editionId, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a gun emplacement or building (.blk) file." };
  } finally {
    void now;
  }
}

function convert(text: string, catalog: Catalog, editionId: string, newId: () => string): BuildingImport {
  const blocks = orderedBlocks(text);
  const first = (tag: string) => blocks.find((b) => b.tag.toLowerCase() === tag);
  const one = (tag: string) => first(tag)?.lines[0];
  const number = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };
  const unitType = unitTypeOf(blocks);
  if (!UNIT_TYPES.test(unitType)) return { ok: false, message: unitType ? `This file holds a ${unitType} unit, not a gun emplacement or building.` : "That file names no unit type, so it is not a unit file we can read." };
  const notes: string[] = [];
  const kind = /^gun/i.test(unitType) ? "emplacement" : "building";

  const typeWord = one("type") ?? "";
  const mixed = /mixed/i.test(typeWord);
  const unitTech: TechBase = /^clan/i.test(typeWord) ? "clan" : "inner-sphere";
  const year = number("year") ?? null;
  const levelWord = /level\s*(\d)/i.exec(typeWord)?.[1];
  const rulesLevel: RulesLevel = levelWord ? (LEVELS[Number(levelWord)] ?? "standard") : /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";

  const look = (name: string): EquipmentRow | undefined => {
    const { tech } = spellings(name);
    const order: TechBase[] = tech ? [tech] : mixed ? ["inner-sphere", "clan"] : [unitTech, unitTech === "clan" ? "inner-sphere" : "clan"];
    for (const t of order) {
      const row = megamekRow(name, t, catalog, year);
      if (row) return row;
    }
    return undefined;
  };

  const mounts: BuildingMount[] = [];
  /** Each mount's item name as the file spelled it. */
  const spelledAs: string[] = [];
  const fluff: KeptBlock[] = [];
  const otherBlocks: KeptBlock[] = [];
  const seen = new Set<string>();
  for (const b of blocks) {
    const tag = b.tag.toLowerCase();
    const levelBlock = kind === "building" ? LEVEL_BLOCK.exec(b.tag) : null;
    const guns = kind === "emplacement" && GUNS.test(b.tag);
    if (guns || levelBlock) {
      for (const raw of b.lines) {
        const line = parseLine(raw);
        const where = levelBlock ? { location: levelBlock[2] ?? "", level: Number(levelBlock[1]) } : { location: "guns" };
        const marks = { ...(line.turret ? { turret: true } : {}), ...(line.pintle ? { pintle: true } : {}), ...(line.facing ? { facing: line.facing } : {}), ...(line.rear ? { rear: true } : {}), ...(line.pod ? { pod: true } : {}), ...(line.size === undefined ? {} : { size: line.size }), ...(line.flags.length > 0 ? { flags: line.flags } : {}) };
        const generator = powerGeneratorByMegamek(line.name);
        if (generator) {
          mounts.push({ id: "", equipmentId: null, name: line.name, ...where, ...marks, generator: generator.id });
          spelledAs.push(line.name);
          continue;
        }
        const row = look(line.name);
        const loadedAs = row?.kind === "ammunition" ? standardAmmoOf(line.name, row, catalog)?.id : undefined;
        mounts.push({ id: "", equipmentId: row?.id ?? null, name: row?.name ?? line.name, ...where, ...marks, ...(loadedAs === undefined || loadedAs === row?.id ? {} : { loadedAs }) });
        spelledAs.push(line.name);
      }
      continue;
    }
    const read = READ[kind];
    if (seen.has(tag) && (read.has(tag) || FLUFF.has(tag))) {
      // MegaMek reads only the first; a building's second <height> is the building's own, and the same as the first in every file we have seen.
      if (tag === "height" && kind === "building" && b.lines[0] !== one("height")) notes.push(`The file gives two different heights (${one("height") ?? ""} and ${b.lines[0] ?? ""}); MegaMek reads the first, and so do we.`);
      continue;
    }
    seen.add(tag);
    if (FLUFF.has(tag) || (tag === "height" && kind === "emplacement")) fluff.push({ tag: b.tag, lines: [...b.lines] });
    else if (read.has(tag)) continue;
    else if (kind === "building" && tag in DEFAULTS && b.lines.length === 1 && (b.lines[0] ?? "").toLowerCase() === DEFAULTS[tag]) continue;
    else otherBlocks.push({ tag: b.tag, lines: [...b.lines] });
  }
  if (otherBlocks.length > 0) notes.push(`The file has blocks we do not read (${otherBlocks.map((b) => b.tag).join(", ")}); they are kept and written back as they came.`);

  let structure: BuildingStructure | undefined;
  if (kind === "building") {
    const classCode = number("building_class");
    const typeCode = number("building_type");
    const wall = typeCode === MEGAMEK_WALL_TYPE;
    const classification: BuildingClassId | null = wall ? (classCode === 0 ? "wall" : null) : classCode === undefined ? null : (MEGAMEK_BUILDING_CLASSES[classCode] ?? null);
    const type: BuildingTypeId | null = typeCode === undefined || wall ? null : (MEGAMEK_BUILDING_TYPES[typeCode] ?? null);
    const known = classification !== null && (type !== null || wall);
    if (classification === null) notes.push(classCode === undefined ? "The file gives no building class; none is set." : `The file's building class (${String(classCode)}) is not one we know; it is kept as it came.`);
    if (type === null && !wall) notes.push(typeCode === undefined ? "The file gives no building type; none is set." : `The file's building type (${String(typeCode)}) is not one we know; it is kept as it came.`);
    const missing = (tag: string, word: string): number => {
      const n = number(tag);
      if (n === undefined) notes.push(`The file gives no ${word}; it is set to 0.`);
      return n ?? 0;
    };
    const crew = number("crew");
    structure = {
      classification,
      type,
      levels: missing("height", "height in levels"),
      cf: missing("cf", "CF"),
      armor: missing("armor", "armor"),
      hexes: [...(first("coords")?.lines ?? [])],
      ...(crew === undefined ? {} : { crew }),
      ...(known ? {} : { megamekCodes: { classCode: classCode ?? -1, typeCode: typeCode ?? -1 } }),
    };
    if (structure.hexes.length === 0) notes.push("The file gives no hexes for the building.");
  }

  const turretWord = one("turret");
  const unitQuirks = (first("quirks")?.lines ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  const weaponQuirks = (first("weaponquirks")?.lines ?? []).flatMap((line) => weaponQuirkOf(line) ?? []);
  const record: BuildingRecord = {
    schema: 1,
    id: newId(),
    editionId,
    kind,
    name: { chassis: one("name") ?? "", model: one("model") ?? "" },
    techBase: mixed ? "mixed" : unitTech,
    year,
    rulesLevel,
    ...(one("uuid") === undefined ? {} : { uuid: one("uuid") }),
    ...(kind === "emplacement" ? { turret: turretWord === undefined || Number(turretWord) === 1 } : {}),
    ...(structure ? { structure } : {}),
    mounts,
    ...(unitQuirks.length > 0 ? { quirks: unitQuirks } : {}),
    ...(weaponQuirks.length > 0 ? { weaponQuirks } : {}),
    ...(fluff.length > 0 ? { fluff } : {}),
    ...(otherBlocks.length > 0 ? { otherBlocks } : {}),
    notes: { source: `Imported from a MegaMek ${kind === "emplacement" ? "gun emplacement" : "building"} file (.blk).` },
  };
  for (const m of record.mounts) m.id = newId();
  // Where the name we would write reads back as another row or munition, the file's own name is kept and written instead.
  record.mounts.forEach((m, i) => {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (!row) return;
    const ours = writtenName(m, row, record, catalog);
    const again = look(ours);
    const againAs = again?.kind === "ammunition" ? standardAmmoOf(ours, again, catalog)?.id : undefined;
    const filesOwn = spelledAs[i];
    if (filesOwn !== undefined && filesOwn.trim().toLowerCase() !== ours.trim().toLowerCase()) m.spelling = filesOwn;
    else if (again?.id !== m.equipmentId || (againAs === again?.id ? undefined : againAs) !== m.loadedAs) m.spelling = spelledAs[i] ?? m.name;
  });
  const unknown = [...new Set(record.mounts.filter((m) => m.equipmentId === null && m.generator === undefined).map((m) => m.name))];
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${unknown.join(", ")}.`);
  return { ok: true, record, notes };
}

// ---------------------------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------------------------

const classCodeOf = (id: BuildingClassId): number | undefined => {
  const found = Object.entries(MEGAMEK_BUILDING_CLASSES).find(([, c]) => c === id)?.[0];
  return found === undefined ? undefined : Number(found);
};
const typeCodeOf = (id: BuildingTypeId): number | undefined => {
  const found = Object.entries(MEGAMEK_BUILDING_TYPES).find(([, t]) => t === id)?.[0];
  return found === undefined ? undefined : Number(found);
};

/** The name MegaMek is given for a mount's row: a special munition by its launcher's ammunition, else the row's MegaMek name. */
function writtenName(m: BuildingMount, row: EquipmentRow, record: BuildingRecord, catalog: Catalog): string {
  const standard = row.kind === "ammunition" ? loadedAsOf(m, row, record, catalog) : undefined;
  return (standard ? munitionName(row, standard) : undefined) ?? megamekName(row);
}

/** A mount as MegaMek's equipment line. */
function lineOf(m: BuildingMount, record: BuildingRecord, catalog: Catalog): string {
  const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
  const generator = powerGeneratorOf(m.generator);
  const name = m.spelling ?? (generator ? (generator.megamek === undefined ? m.name : `${generator.megamek} PowerGenerator`) : row ? writtenName(m, row, record, catalog) : m.name);
  const facing = m.facing ? ` (${m.facing})` : "";
  const marks = `${m.rear ? "(R) " : ""}${name}${facing}${m.turret ? "(ST)" : ""}${m.pintle ? "(PT)" : ""}`;
  const flags = [...(m.pod ? ["OMNI"] : []), ...(m.flags ?? []), ...(m.size === undefined ? [] : ["SIZE", decimal(m.size)])];
  return [marks, ...flags].join(":");
}

/** A gun emplacement or building record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toBuildingBlk(record: BuildingRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[]; refused?: string } {
  const warnings: string[] = [];
  // MegaMek's building files hold four classes (standard, hangar, fortress, gun emplacement). A tent, fence, wall, bridge or Castles Brian written under one of those codes would be read as
  // another kind of building, so no file is written for them (the owner's ruling of 2026-12-08, question 6: our own sheets only, warned on export).
  const own = record.structure;
  // MegaMek has no mobile structure unit type (checked 2026-12-10: its building files hold buildings, hangars, fortresses and gun emplacements, none of which can move), so none is written.
  if (own?.mobile !== undefined) {
    const refused = "MegaMek has no mobile structures: its building files are for buildings that stand still, and it would read this one as a fortress, hangar or building without its motive system, MP or power system. No file is written. Use Export to keep this mobile structure in our own file, and its record sheet to print it.";
    return { fileName: "", text: "", warnings: [refused], refused };
  }
  if (record.kind === "building" && own?.classification && own.megamekCodes === undefined && classCodeOf(own.classification) === undefined) {
    const found = buildingClassOf(own.classification)?.label ?? own.classification;
    const label = own.classification === "castle-brian" ? found : found.toLowerCase();
    const refused = `MegaMek has no ${label} building: its files hold standard buildings, hangars, fortresses and gun emplacements. No file is written, because MegaMek would read it as another kind of building. Use Export to keep this ${label} in our own file, and its record sheet to print it.`;
    return { fileName: "", text: "", warnings: [refused], refused };
  }
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const building = record.kind === "building";

  if (record.uuid !== undefined) put("UUID", record.uuid);
  put("UnitType", building ? "BuildingEntity" : "GunEmplacement");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  const mixedWord = level >= 5 ? " Unofficial" : level === 4 ? " Experimental" : level === 3 ? " Advanced" : "";
  put("type", record.techBase === "mixed" ? `Mixed (IS Chassis)${mixedWord}` : record.techBase === "clan" ? `Clan Level ${String(Math.max(2, level))}` : `IS Level ${String(level)}`);

  const s = record.structure;
  if (building) {
    put("motion_type", "None");
    put("cruiseMP", 0);
    put("armor", s?.armor ?? 0);
    // Every level of every hex, empty ones too, then any place the mounts name that the hexes do not.
    const places: [number, string][] = [];
    // MegaMek's own files have the first hex at the origin; a building drawn elsewhere on our picker is moved there, its items with it.
    const shift = toOrigin(s?.hexes ?? []);
    const add = (lvl: number, hex: string) => {
      if (!places.some(([l, h]) => l === lvl && h === hex)) places.push([lvl, hex]);
    };
    const written = record.mounts.filter((m) => m.special !== "unspecified");
    for (const hex of s?.hexes ?? []) for (let lvl = 0; lvl < (s?.levels ?? 0); lvl += 1) add(lvl, shift(hex));
    for (const m of written) {
      if (m.level === undefined) warnings.push(`${m.name} has no building level, so it is written on the ground floor.`);
      add(m.level ?? 0, shift(m.location));
    }
    for (const [lvl, hex] of places) put(`Level ${String(lvl)} ${hex} Equipment`, ...written.filter((m) => (m.level ?? 0) === lvl && shift(m.location) === hex).map((m) => lineOf(m, record, catalog)));
    if (written.length !== record.mounts.length) warnings.push("MegaMek has no unspecified equipment, so the file leaves it out.");
    if (record.mounts.some((m) => m.automated === true)) warnings.push("MegaMek's files cannot mark a weapon as automated, so the file leaves that out.");
    if (record.mounts.some((m) => (m.span ?? []).length > 0)) warnings.push("MegaMek's files cannot say that an item covers several hexes (a flight deck or landing deck), so the file puts it in its first hex only.");
    if ((s?.doors ?? []).length > 0) warnings.push("MegaMek's files cannot hold large doors, so the file leaves them out.");
    if ((s?.elevators ?? []).length > 0) warnings.push("MegaMek's files cannot hold industrial elevators, so the file leaves them out.");
    if (s?.subsurface !== undefined) warnings.push("MegaMek's files cannot say a building is subsurface, so the file leaves it out.");
  } else {
    put("GUNS Equipment", ...record.mounts.map((m) => lineOf(m, record, catalog)));
  }

  for (const b of record.fluff ?? []) put(b.tag, ...b.lines);

  if (building) {
    const codes = s?.megamekCodes;
    const classCode = s?.classification ? classCodeOf(s.classification) : undefined;
    const wall = s?.classification === "wall";
    const typeCode = wall ? MEGAMEK_WALL_TYPE : s?.type ? typeCodeOf(s.type) : undefined;
    if (s?.classification && classCode === undefined && !wall) warnings.push(`MegaMek has no ${buildingClassOf(s.classification)?.label ?? s.classification} building, so it is written as a standard building.`);
    if (wall && s.type !== null) warnings.push("MegaMek's walls have no type, so the wall's type is not in the file.");
    put("building_class", codes?.classCode ?? (wall ? 0 : (classCode ?? 0)));
    put("building_type", codes?.typeCode ?? typeCode ?? 0);
    put("height", s?.levels ?? 0);
    put("cf", s?.cf ?? 0);
    if (s?.crew !== undefined) put("crew", s.crew);
    put("coords", ...(s?.hexes ?? []).map(toOrigin(s?.hexes ?? [])));
  } else {
    put("turret", record.turret === false ? 0 : 1);
  }

  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  if ((record.weaponQuirks ?? []).length > 0) put("weaponQuirks", ...(record.weaponQuirks ?? []).map(weaponQuirkWords));
  for (const b of record.otherBlocks ?? []) put(b.tag, ...b.lines);

  const text = `${blocks.join("\n\n")}\n`;
  // An item with no row came from a MegaMek file under MegaMek's own name, so only the rows are checked.
  warnings.push(...commonWarnings(record.year, record.mounts.filter((m) => m.equipmentId !== null), catalog, text));
  warnings.push(...quirkWarnings(record.quirks ?? [], [], undefined));
  for (const m of record.mounts) {
    const generator = powerGeneratorOf(m.generator);
    if (generator && generator.megamek === undefined) warnings.push(`MegaMek has no ${generator.label.toLowerCase()} power generator, so it is written under our name and MegaMek will not know it.`);
  }
  for (const id of s?.options ?? []) warnings.push(`MegaMek's files cannot hold ${structuralOptionOf(id)?.label.toLowerCase() ?? id}, so the file leaves it out.`);
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "building"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}
