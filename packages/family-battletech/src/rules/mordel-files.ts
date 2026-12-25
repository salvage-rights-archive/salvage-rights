// Reading the files a member downloads from a mordel.net unit page: the 'Mech file (.mtf), the Alpha Strike Conversion text, and the vehicle
// file (.blk), which only gets a plain message. We read the files' own shape (key lines, one list of slots per location, a block of "Final"
// lines); nothing here comes from any other tool. The 'Mech file is turned into the same shape Mordel's API sends and handed to `fromMordel`,
// so the equipment matching, the notes and the rules level are the API import's, then each item is put in the slot the file gives it.
// Nothing throws on text it does not understand: the answer is a plain message instead.
import { noSuchWeaponNote, readQuirkLines } from "./megamek/quirks";
import { SPACE_LAM } from "../data/space-lam";
import { STRUCTURE_TYPES } from "../data/chassis";
import { ERAS } from "../data/editions";
import type { Catalog } from "./catalog";
import { fromMordel, mordelPartId } from "./mordel";
import { altRear } from "./alt-names";
import { megamekRow, spellings } from "./megamek/names";
import { standardAmmoOf } from "./megamek/munitions";
import { armActuators, bareName, FIXED_LINES, hasShoulder, lineMarks, parseMtfActuators, plainLine, readMtf, SECTION_NAMES } from "./mtf";
import { syncArmorMounts } from "./part-mounts";
import { LOCATION_NAMES, layout, primitiveSpeedRating, slotsFor } from "./mech";
import type { LocationCode, MechRecord, MordelSource } from "./mech";
import { newAsUnit, parseDamage, parseMove, parseSpecials } from "./as-unit";
import type { AsCard, AsDamage, AsUnit } from "./as-unit";
import { AS_EDITION } from "../data/alpha-strike";

export type FileKind = "mtf" | "blk" | "as-conversion" | "pdf" | "unknown";

/** What a downloaded file is, from its text (and its name, for a PDF, whose text is not text). */
export function fileKind(text: string, name = ""): FileKind {
  if (/^%PDF-/.test(text) || /\.pdf$/i.test(name)) return "pdf";
  if (/<BlockVersion>|<UnitType>/i.test(text)) return "blk";
  if (/Alpha Strike Conversion/i.test(text) && /^Final Point Value\s*:/im.test(text)) return "as-conversion";
  if ((/^\s*chassis\s*:/im.test(text) || bareName(text) !== undefined) && /^\s*mass\s*:/im.test(text)) return "mtf";
  return "unknown";
}

/** The plain message for a file that is not the kind the importer wants: which kind it is and where it can go instead. */
export function wrongFileMessage(kind: FileKind, wanted: "mtf" | "as-conversion"): string {
  const here = wanted === "mtf" ? "the 'Mech import on the Classic BattleTech home" : "the Alpha Strike import on the Alpha Strike home";
  switch (kind) {
    case "blk":
      return wanted === "mtf"
        ? "This is a unit file (.blk). Import it with \"Import a MegaMekLab or Mordel file\" on the Classic BattleTech home, which opens it in its editor."
        : "This is a unit file (.blk), which holds no Alpha Strike values. Download the unit's Alpha Strike Conversion text from its mordel.net page and import that here.";
    case "mtf":
      return `This is a 'Mech file (.mtf). Use ${wanted === "mtf" ? here : "the import on the Classic BattleTech home"} for it.`;
    case "as-conversion":
      return `This is an Alpha Strike Conversion text. Use ${wanted === "as-conversion" ? here : "the import on the Alpha Strike home"} for it.`;
    case "pdf":
      return "This is a PDF record sheet. We cannot read PDFs; download the unit's .mtf file or its Alpha Strike Conversion text instead.";
    default:
      return wanted === "mtf" ? "We could not read that as a Mordel 'Mech (.mtf) file." : "We could not read that as a Mordel Alpha Strike Conversion text.";
  }
}

/** The member a file names, as one of its key lines. The 'Mech files we have seen name none; the credit then reads "a mordel.net member". */
const DESIGNER_KEYS = ["designer", "author", "member", "created by"];
export const UNNAMED_MEMBER = "a mordel.net member";

// ---------------------------------------------------------------------------------------------------------------------------
// The 'Mech file
// ---------------------------------------------------------------------------------------------------------------------------

/** `fixedIds`: on an OmniMech file that marks its pods, the ids of the mounts that are the base's. */
export type MtfImport = { ok: true; record: MechRecord; notes: string[]; fixedIds?: string[] } | { ok: false; message: string };
type Json = Record<string, unknown>;

/** Armor lines name the three rear torso facings. */
const ARMOR_CODES: Record<string, { code: LocationCode; rear: boolean }> = {
  RTL: { code: "LT", rear: true },
  RTR: { code: "RT", rear: true },
  RTC: { code: "CT", rear: true },
};
const ARMOR_FRONT: LocationCode[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL", "CL", "FLL", "FRL", "RLL", "RRL"];

const tidy = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const techWord = (s: string): "Clan" | "Inner Sphere" | undefined => (/\bclan\b|\bcl\b/i.test(s) ? "Clan" : /\binner sphere\b|\bis\b/i.test(s) ? "Inner Sphere" : undefined);

interface Item {
  name: string;
  location: LocationCode;
  slot: number;
  slots: number;
  tech: "inner-sphere" | "clan";
  rear?: true;
  /** The line is marked armored: the item comes with an armored component. */
  armored?: true;
  /** The line is marked (OMNIPOD): on an OmniMech, the item is a pod, not the base's. */
  pod?: true;
  /** The line is marked (T): the item is mounted in the location's turret. */
  turret?: true;
  /** The size the line gives an item sold by size (":SIZE:n"). */
  size?: number;
  /** A special munition's bin: the standard ammunition the line's launcher gives it (rules/megamek/munitions.ts). */
  loadedAs?: string;
  /** The file's line and the slots the equipment table gives the item, when the run in this location is shorter than that. */
  short?: { line: string; size: number };
  /** Shared by the two runs of one split weapon. */
  pair?: number;
}

/**
 * Turns the text of a .mtf file into a 'Mech record, unsaved, with notes for the player. `designer` on the record is the member the file
 * names, else "a mordel.net member".
 */
export function fromMtf(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): MtfImport {
  try {
    return convertMtf(text, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a Mordel 'Mech (.mtf) file." };
  }
}

function convertMtf(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): MtfImport {
  const file = readMtf(text);
  const key = (k: string) => file.keys.get(k)?.trim() || undefined;
  const chassisName = key("chassis");
  const tons = Number(key("mass"));
  if (!chassisName) return { ok: false, message: "That file has no chassis name, so it is not a Mordel 'Mech file we can read." };
  if (!Number.isFinite(tons) || tons <= 0) return { ok: false, message: "That file has no usable mass, so it is not a Mordel 'Mech file we can read." };
  const engine = /^(\d+)\s+(.+?)\s*(?:\(\s*([A-Za-z ]+?)\s*\))?$/.exec(key("engine") ?? "");
  if (!engine) return { ok: false, message: "That file has no engine we can read (it should look like \"180 Fusion Engine(IS)\")." };
  if (file.slots.size === 0 && file.weapons.length === 0) return { ok: false, message: "That file lists no locations, so it is not a Mordel 'Mech file we can read." };

  const notes: string[] = [];
  const techText = key("techbase") ?? "";
  const mixed = /mixed/i.test(techText);
  const unitTech = mixed ? undefined : techWord(techText);
  const defaultTech: "inner-sphere" | "clan" = unitTech === "Clan" ? "clan" : "inner-sphere";
  const pick = (value: string | undefined, drop?: RegExp) => {
    if (!value) return undefined;
    const tech = techWord(value.replace(/\bdouble\b/i, ""));
    const type = value.replace(/\(\s*(IS|Inner Sphere|Clan)\s*\)/i, "").replace(/^\s*(IS|Inner Sphere|Clan)\b/i, "").replace(drop ?? /$^/, "").trim();
    return { type, technology: tech };
  };

  // Patchwork armor ("armor:Patchwork") and a FrankenMech's hybrid structure ("structure:Hybrid") name each location's type on that
  // location's line: "LA armor:IS Reactive(Inner Sphere):26" (type, then points), "LA structure:IS Endo Steel:65" (type, then the donor's tons).
  const perLocation = (suffix: "armor" | "structure") => {
    const out = new Map<LocationCode, { type: string; technology?: string; value: number }>();
    for (const [k, v] of file.keys) {
      const m = new RegExp(`^([a-z]{2,3}) ${suffix}$`).exec(k);
      const typed = /^(.+):\s*(\d+(?:\.\d+)?)\s*$/.exec(v.trim());
      const code = (m?.[1] ?? "").toUpperCase();
      if (!m || !typed || !(ARMOR_FRONT as string[]).includes(code)) continue;
      const part = pick(typed[1]);
      if (part) out.set(code as LocationCode, { ...part, value: Number(typed[2]) });
    }
    return out;
  };
  /** The type most locations use, the center torso's on a tie: the chassis' own type when the file gives one a location. */
  const mainOf = (types: Map<LocationCode, { type: string; technology?: string }>) => {
    const count = new Map<string, number>();
    for (const t of types.values()) count.set(tidy(t.type), (count.get(tidy(t.type)) ?? 0) + 1);
    const ct = types.get("CT");
    const best = Math.max(...count.values());
    return ct && count.get(tidy(ct.type)) === best ? ct : [...types.values()].find((t) => count.get(tidy(t.type)) === best);
  };
  const patchworkTypes = /^patchwork$/i.test(key("armor") ?? "") ? perLocation("armor") : new Map<LocationCode, { type: string; technology?: string; value: number }>();
  const hybridTypes = /^hybrid$/i.test(key("structure") ?? "") ? perLocation("structure") : new Map<LocationCode, { type: string; technology?: string; value: number }>();
  if (patchworkTypes.size === 0 && /^patchwork$/i.test(key("armor") ?? "")) notes.push("The file says its armor is patchwork but names no location's type, so it is read as standard armor.");
  if (hybridTypes.size === 0 && /^hybrid$/i.test(key("structure") ?? "")) notes.push("The file says its structure is hybrid but names no location's type, so it is read as standard structure.");

  // Where the lines are: every location's lines in order, the items among them, and which lines are the structure's and the armor's slots.
  const structure = hybridTypes.size > 0 ? mainOf(hybridTypes) : /^hybrid$/i.test(key("structure") ?? "") ? { type: "Standard" } : pick(key("structure"));
  const armorHeader = patchworkTypes.size > 0 ? mainOf(patchworkTypes) : /^patchwork$/i.test(key("armor") ?? "") ? { type: "Standard" } : pick(key("armor"));
  const partWords = (types: Iterable<{ type: string }>) => new Set([...types].map((t) => tidy(t.type)).filter((w) => w !== "standard"));
  const structureLines = hybridTypes.size > 0 ? partWords(hybridTypes.values()) : partWords(structure ? [structure] : []);
  const armorLines = patchworkTypes.size > 0 ? partWords(patchworkTypes.values()) : partWords(armorHeader ? [armorHeader] : []);
  const items: Item[] = [];
  const partCells: { part: "structure" | "armor"; location: LocationCode; slot: number; word: string; line: string }[] = [];
  const unmatched = new Set<string>();
  /** A special munition's bin is loaded as the standard ammunition of the launcher its line names. */
  const loadedAs = (row: ReturnType<Catalog["byId"]>, line: string): { loadedAs?: string } => {
    const standard = row ? standardAmmoOf(line, row, catalog) : undefined;
    return standard ? { loadedAs: standard.id } : {};
  };
  const find = (line: string): { row: ReturnType<Catalog["byId"]>; tech: "inner-sphere" | "clan"; name?: string } => {
    // MegaMek joins two names of one ammunition with "|" ("Gauss Ammo|IS Gauss Ammo"): the first that matches is the item.
    if (line.includes("|")) {
      const tries = line.split("|").map((part) => findOne(part.trim()));
      return tries.find((t) => t.row) ?? tries[0] ?? findOne(line);
    }
    return findOne(line);
  };
  const findOne = (line: string): { row: ReturnType<Catalog["byId"]>; tech: "inner-sphere" | "clan"; name?: string } => {
    const { tech } = spellings(line);
    const order: ("inner-sphere" | "clan")[] = tech ? [tech] : mixed ? ["inner-sphere", "clan"] : [defaultTech];
    const unitYear = Number(key("era"));
    // MegaMek's names for the item (the hand-kept table, our spellings, its own equipment list), in the unit's tech base first, then in the
    // other where the line names none.
    for (const t of tech ? [tech] : [...order, ...(["inner-sphere", "clan"] as const).filter((x) => !order.includes(x))]) {
      const row = megamekRow(line, t, catalog, Number.isFinite(unitYear) ? unitYear : null);
      if (row) return { row, tech: row.techBase === "clan" || row.techBase === "inner-sphere" ? row.techBase : t };
    }
    // An item we do not know keeps the file's own words, less a tech prefix, so it is written back as it came (not a respelling of it).
    return { row: undefined, tech: order[0] ?? defaultTech, name: line.replace(/^(IS|CL|Clan)\s*(?=[A-Z0-9(])/, "") };
  };
  for (const [location, lines] of file.slots) {
    let i = 0;
    /** Lines an item already took past a fixed part's line (below). */
    const taken = new Set<number>();
    while (i < lines.length) {
      const line = lines[i] ?? "";
      const lower = plainLine(line).toLowerCase();
      if (lower === "-empty-" || FIXED_LINES.has(lower) || taken.has(i)) {
        i += 1;
        continue;
      }
      // MegaMek writes the structure's and armor's slots with their tech base first ("IS Endo Steel", "Clan Ferro-Fibrous").
      const partWord = tidy(plainLine(line).replace(/^(IS|Clan|CL)\s+/i, ""));
      if (structureLines.has(partWord)) {
        partCells.push({ part: "structure", location, slot: i, word: partWord, line: plainLine(line) });
        i += 1;
        continue;
      }
      if (armorLines.has(partWord)) {
        partCells.push({ part: "armor", location, slot: i, word: partWord, line: plainLine(line) });
        i += 1;
        continue;
      }
      // A superheavy's slot that holds two items (two tons of one ammunition, two heat sinks) is one line, "A|B": each is its own item there.
      if (line.includes("|")) {
        for (const piece of line.split("|")) {
          const marks = lineMarks(piece.trim());
          const found = find(marks.name);
          if (!found.row) unmatched.add(marks.name);
          items.push({
            name: found.row?.name ?? found.name ?? marks.name,
            location,
            slot: i,
            slots: 1,
            tech: found.tech,
            ...(marks.rear || altRear("megamek", marks.name)?.includes(location) ? { rear: true as const } : {}),
            ...(marks.turret ? { turret: true as const } : {}),
            ...(marks.armored ? { armored: true as const } : {}),
            ...(marks.pod ? { pod: true as const } : {}),
            ...(marks.size !== undefined ? { size: marks.size } : {}),
            ...loadedAs(found.row, marks.name),
          });
        }
        i += 1;
        continue;
      }
      let run = 1;
      while (lines[i + run] === line) run += 1;
      // What the line says beside the name: rear "(R)", turret "(T)", pod "(OMNIPOD)", armored "(ARMORED)", a size ":SIZE:n".
      const marks = lineMarks(line);
      const found = find(marks.name);
      // An item sold by size takes a slot a ton: eight lines of one-ton cargo are eight bays, not one. A line with no size is a one-ton item.
      const bySize = found.row?.slots === "ceil-amount" && found.row.amount ? (marks.size ?? 1) : undefined;
      const slotsEach = bySize !== undefined ? Math.max(1, Math.ceil(bySize)) : typeof found.row?.slots === "number" ? found.row.slots : 0;
      const each = slotsEach > 0 ? slotsFor({ tons }, slotsEach) : undefined;
      const name = found.row?.name ?? found.name ?? marks.name;
      if (!found.row) unmatched.add(marks.name);
      // An item's slots need not touch: one cut short by a fixed part's line (a torso cockpit's head sensors) goes on past it.
      // An item whose slots vary (a targeting computer) takes every line of its name that follows past a fixed line.
      let more = run;
      let end = i + run;
      while (each === undefined || more % each !== 0) {
        let j = end;
        while (j < lines.length && FIXED_LINES.has(plainLine(lines[j] ?? "").toLowerCase())) j += 1;
        if (j === end || lines[j] !== line) break;
        while (lines[j] === line && (each === undefined || more % each !== 0)) {
          taken.add(j);
          j += 1;
          more += 1;
        }
        end = j;
      }
      const total = more;
      const size = each ?? total;
      for (let at = 0; at < total; at += size) {
        const length = Math.min(size, total - at);
        items.push({
          name,
          location,
          slot: i + at,
          slots: length,
          tech: found.tech,
          ...(marks.rear || altRear("megamek", marks.name)?.includes(location) ? { rear: true as const } : {}),
          ...(marks.turret ? { turret: true as const } : {}),
          ...(marks.armored ? { armored: true as const } : {}),
          ...(marks.pod ? { pod: true as const } : {}),
          ...((marks.size ?? bySize) !== undefined ? { size: marks.size ?? bySize } : {}),
          ...loadedAs(found.row, marks.name),
          ...(length < size ? { short: { line, size } } : {}),
        });
      }
      i += run;
    }
  }
  // A split weapon (TechManual p.57) is two short runs of one item in two locations whose slots add up to the item's: they become one
  // mount, weighed once. A short run with no partner is kept at the length the file gives, with a note.
  // MegaMek lays its largest items over three (a Thumper artillery piece: 7, 1 and 7 slots in the side torsos and the center torso); three
  // runs that add up are one mount too, which the split check names as outside the book's rule.
  // Two such weapons can meet in one location, a Heavy Gauss Rifle from each side torso in the center: the run there is each one's last slots, so it is cut in two. It lies beside both of
  // the others: from a side torso the slots can add up as well (two of 10 and the 2 in the center), and that run is one weapon's.
  const nextTo = (a: LocationCode, b: LocationCode): boolean => (a !== "CT" && b !== "CT" ? a.slice(0, -1) === b.slice(0, -1) : [a, b].some((x) => x === "LT" || x === "RT"));
  for (const run of [...items]) {
    const size = run.short?.size;
    if (!run.short || size === undefined) continue;
    const mates = items.filter((x) => x !== run && x.short?.size === size && x.name === run.name && x.tech === run.tech && x.location !== run.location);
    if (mates.length < 2 || !mates.every((x) => nextTo(run.location, x.location)) || mates.reduce((sum, x) => sum + size - x.slots, 0) !== run.slots) continue;
    let slot = run.slot;
    const pieces = mates.map((x) => {
      const piece: Item = { ...run, slot, slots: size - x.slots };
      slot += piece.slots;
      return piece;
    });
    items.splice(items.indexOf(run), 1, ...pieces);
  }
  let pairs = 0;
  for (const a of items) {
    if (!a.short || a.pair !== undefined) continue;
    const size = a.short.size;
    const mates = items.filter((x) => x !== a && x.pair === undefined && x.short?.size === size && x.name === a.name && x.tech === a.tech && x.location !== a.location);
    const whole = mates.filter((x) => x.slots + a.slots === size);
    const b = whole.find((x) => nextTo(a.location, x.location)) ?? whole[0]; // two such weapons, one on each side: each run goes with the one beside it
    if (b) {
      a.pair = b.pair = ++pairs;
      continue;
    }
    const three = mates.flatMap((x) => mates.filter((y) => y !== x && y.location !== x.location && x.slots + y.slots + a.slots === size).map((y) => [x, y] as const))[0];
    if (three) a.pair = three[0].pair = three[1].pair = ++pairs;
  }
  for (const item of items) {
    if (item.short && item.pair === undefined) notes.push(`${item.short.line} fills ${item.slots} slots in the ${LOCATION_NAMES[item.location]} where the equipment table says it takes ${item.short.size}; it is kept as ${item.slots}.`);
  }
  if (items.length === 0 && file.weapons.length > 0) {
    // A file with no slot lists still names its weapons and where they are.
    for (const w of file.weapons) {
      const code = SECTION_NAMES.get(w.where.toLowerCase());
      if (!code) {
        notes.push(`${w.name} is in "${w.where}", a location we do not know; it was left out.`);
        continue;
      }
      const found = find(w.name);
      items.push({ name: found.row?.name ?? found.name ?? w.name, location: code, slot: -1, slots: 1, tech: found.tech });
    }
    notes.push("The file has no slot lists, so the weapons it names are placed for you to move.");
  }

  // The fields Mordel's API would have sent.
  const armorEntries = new Map<LocationCode, { front?: number; rear?: number }>();
  for (const [k, v] of file.keys) {
    const m = /^([a-z]{2,3}) armor$/.exec(k);
    // A patchwork location's line gives its type before its points ("IS Reactive(Inner Sphere):26").
    const n = Number(/^(?:.*:)?\s*(\d+)\s*$/.exec(v.trim())?.[1] ?? Number.NaN);
    if (!m || !Number.isFinite(n)) continue;
    const code = (m[1] ?? "").toUpperCase();
    const rear = Object.hasOwn(ARMOR_CODES, code) ? ARMOR_CODES[code] : undefined;
    const front = (ARMOR_FRONT as string[]).includes(code) ? (code as LocationCode) : undefined;
    if (rear) armorEntries.set(rear.code, { ...armorEntries.get(rear.code), rear: n });
    else if (front) armorEntries.set(front, { ...armorEntries.get(front), front: n });
  }
  const center = file.slots.get("CT") ?? [];
  const gyroLines = center.map(plainLine).filter((l) => /gyro/i.test(l));
  const gyroNamed = key("gyro")?.replace(/\s*gyro$/i, "") ?? gyroLines.map((l) => l.replace(/gyro/i, "").trim()).find((s) => s !== "");
  const gyroByCount: Record<number, string> = { 2: "Compact", 4: "Standard", 6: "XL" };
  const gyro = gyroNamed ?? gyroByCount[gyroLines.length];
  const cockpitLine = key("cockpit") ?? [...(file.slots.get("HD") ?? []), ...center].map(plainLine).find((l) => /cockpit/i.test(l));
  // MegaMek's "Command Console" cockpit is a standard cockpit with a Cockpit Command Console in the head's free slot (TO:AUE p.219), which it
  // writes as a second "Cockpit" line: the cockpit is read as standard and the console added as an item where that line is.
  const commandConsole = /^command console$/i.test(cockpitLine ?? "");
  const cockpit = commandConsole ? "Standard" : cockpitLine ? cockpitLine.replace(/cockpit/i, "").trim() || "Standard" : undefined;
  const sinks = /^(\d+)\s*(.*)$/.exec(key("heat sinks") ?? "");
  const sinkKind = pick(sinks?.[2]);
  const part = (p: { type: string; technology?: string } | undefined) => (p ? { type: p.type, ...(p.technology ? { technology: p.technology } : {}) } : undefined);
  const engineTech = techWord(engine[3] ?? "");
  const rulesNumber = Number(key("rules level"));
  const LEVEL_NAMES = ["Introductory", "Standard", "Advanced", "Experimental"];
  const year = Number(key("era"));
  const era = Number.isFinite(year) ? ERAS.find((e) => year >= e.startYear && (e.endYear === undefined || year <= e.endYear))?.name : undefined;
  const hasActuators = (loc: LocationCode) => hasShoulder(file.slots.get(loc));
  const fluff: Json = {};
  for (const k of ["overview", "capabilities", "deployment", "variants", "notables"]) if (key(k)) fluff[k] = key(k);
  const designer = DESIGNER_KEYS.map(key).find((v) => v !== undefined) ?? UNNAMED_MEMBER;
  // MegaMek makes an IndustrialMech of industrial structure whatever the cockpit: a standard cockpit there (or none named) is one with advanced
  // fire control (TechManual p.69).
  const industrialStructure = /^industrial$/i.test(structure?.type ?? "") && tons <= 100;
  const industrial = industrialStructure || /industrial/i.test(cockpit ?? "");
  const cockpitRead = industrialStructure && /^standard$/i.test(cockpit ?? "Standard") ? "Industrial AFC" : cockpit;
  // A Primitive 'Mech is known by its cockpit, which no other kind may have (IO:AE p.117). Its engine line holds the engine as built, a fifth above the rating of its speed.
  const primitive = unitTech !== "Clan" && /^primitive/i.test(cockpit ?? "");
  const walkSaid = Number(/^\s*(\d+)/.exec(key("walk mp") ?? "")?.[1] ?? Number.NaN);
  const speed = primitive ? primitiveSpeedRating(Number(engine[1]), tons, Number.isFinite(walkSaid) ? walkSaid : undefined, industrial ? "primitive-industrialmech" : "primitive-mech") : undefined;
  if (speed && !speed.agrees) notes.push(`The file gives this Primitive 'Mech an engine rated ${engine[1] ?? ""}, but its walking speed of ${String(walkSaid)} needs one built as a ${String(speed.raised)}; the speed is kept.`);
  // A Land-Air 'Mech's kind is on its own line; Mordel spells the two kinds in the configuration (IO:AE p.108).
  const lamKind = key("lam");
  const response: Json = {
    status: "OK",
    unit: {
      unit_type_short: industrial ? "im" : "bm",
      name: `${chassisName} ${key("model") ?? ""}`.trim(),
      name_parts: { name: chassisName, model: key("model") ?? "" },
      designer,
      tons,
      year: Number.isFinite(year) ? year : null,
      tech_base: primitive ? "Primitive" : mixed ? "Mixed" : (unitTech ?? null),
      mixed_tech: mixed,
      // MegaMek writes "Biped OmniMek" now, "Biped Omnimech" before, and "Biped FrankenMek" for a FrankenMech (read below).
      configuration: lamKind && /^lam\b/i.test(key("config") ?? "") ? `Land-Air (${lamKind})` : (key("config") ?? "").replace(/\s*(?:omni|franken)\s*me(?:c?h|k)\s*$/i, "").trim(),
      rules_level: Number.isInteger(rulesNumber) && rulesNumber >= 1 && rulesNumber <= 4 ? LEVEL_NAMES[rulesNumber - 1] : (key("rules level") ?? null),
      era: era ?? null,
      // A Clan engine is written "XL (Clan) Engine": the tag inside the name is its tech base.
      engine: { type: engine[2]?.replace(/\s*engine$/i, "").replace(/\s*\(clan\)/i, "").trim(), rating: speed?.rating ?? Number(engine[1]), technology: /\(clan\)/i.test(engine[2] ?? "") ? "Clan" : (engineTech ?? null) },
      gyro: gyro ? { type: gyro } : null,
      cockpit: cockpitRead ? { type: cockpitRead } : null,
      structure: part(structure) ?? null,
      armor: part(armorHeader) ?? null,
      myomer: key("myomer") ? { type: key("myomer") } : null,
      heat_sinks: sinks ? { type: sinkKind?.type || "Single", technology: sinkKind?.technology ?? null, count: Number(sinks[1]) } : null,
      locations: [...armorEntries].map(([code, a]) => ({ code, armor: a.front ?? 0, rear_armor: a.rear ?? 0 })),
      equipment: items.map((item) => ({ name: item.name, location: item.location, technology: item.tech === "clan" ? "Clan" : "Inner Sphere", slots: item.slots, id: item.pair ?? null, facing: item.rear ? "Rear" : item.turret ? "Turret" : "Front", armored: item.armored === true })),
      fluff,
    },
  };
  const result = fromMordel(response, catalog, editionId, now, newId, industrial ? "im" : "bm", { arms: {}, legsMissing: {}, armored: parseMtfActuators(text)?.armored ?? [] });
  if (!result.ok) return { ok: false, message: result.message };
  const record = result.record;
  const chassisBase = mixed ? /\(\s*(clan|is|inner sphere)\s+chassis\s*\)/i.exec(techText)?.[1]?.toLowerCase() : undefined;
  if (chassisBase) record.chassis.base = chassisBase === "clan" ? "clan" : "inner-sphere";
  let kept = [...result.notes];
  // The file's own arm actuators, before the layout below is read: a missing hand frees its cell.
  if ((record.configuration === "biped" || record.configuration === "tripod" || record.configuration === SPACE_LAM) && hasActuators("LA") && hasActuators("RA")) {
    const arms: NonNullable<MechRecord["arms"]> = {};
    for (const arm of ["LA", "RA"] as const) {
      const { lowerArm, hand } = armActuators(file.slots.get(arm) ?? []);
      if (!lowerArm || !hand) arms[arm] = { lowerArm, hand };
    }
    if (Object.keys(arms).length > 0) record.arms = arms;
    else delete record.arms;
    kept = kept.filter((n) => !/^Mordel does not say which actuators/.test(n));
  }

  // Where a file puts a location's fixed parts in other slots than our layout does, its items keep their order and move into our free cells. MegaMek
  // keeps a torso-mounted cockpit's head sensors in slots 1 and 2, where the book leaves them in their default slots, 2 and 5 (TO:AUE p.112).
  const head = (file.slots.get("HD") ?? []).map((l) => plainLine(l).toLowerCase());
  const consoleLine = commandConsole ? head.findIndex((l, at) => l === "cockpit" && head.indexOf("cockpit") !== at) : -1;
  const ours = layout({ ...record, mounts: [] }, catalog.factsOf);
  const slotMap = new Map<LocationCode, Map<number, number>>();
  for (const [loc, lines] of file.slots) {
    const cells = ours.slots[loc];
    if (!cells) continue;
    const fixedHere = new Set([...FIXED_LINES, ...cells.filter((c) => c.kind === "fixed").map((c) => c.label.toLowerCase())]);
    const fileFree = lines.flatMap((l, at) => (!fixedHere.has(plainLine(l).toLowerCase()) || (loc === "HD" && at === consoleLine) ? [at] : []));
    const ourFree = cells.flatMap((c, at) => (c.kind === "fixed" ? [] : [at]));
    if (fileFree.length === ourFree.length && fileFree.every((at, k) => at === ourFree[k])) continue;
    slotMap.set(loc, new Map(fileFree.flatMap((at, k) => (ourFree[k] === undefined ? [] : [[at, ourFree[k]] as [number, number]]))));
  }
  const ourSlot = (loc: LocationCode, slot: number) => slotMap.get(loc)?.get(slot) ?? slot;
  for (const item of items) if (item.slot >= 0) item.slot = ourSlot(item.location, item.slot);
  for (const cell of partCells) cell.slot = ourSlot(cell.location, cell.slot);

  // The file's own slot for each item, structure slot and armor slot.
  const fromFile = new Map<string, { location: LocationCode; slot: number }>();
  /** A split weapon's two runs, by the id of the one mount the API import made of them (its first entry's). */
  const splitFromFile = new Map<string, Item[]>();
  items.forEach((item, at) => {
    if (item.pair !== undefined) {
      const first = items.findIndex((x) => x.pair === item.pair);
      splitFromFile.set(`mount-${first + 1}`, [...(splitFromFile.get(`mount-${first + 1}`) ?? []), item]);
    } else if (item.slot >= 0) fromFile.set(`mount-${at + 1}`, { location: item.location, slot: item.slot });
  });
  // An item sold by size takes the size the line gives (":SIZE:n", tons for cargo and communications equipment, as our rows count it).
  items.forEach((item, at) => {
    const mount = item.size === undefined || item.pair !== undefined ? undefined : record.mounts.find((m) => m.id === `mount-${at + 1}`);
    const row = mount?.equipmentId ? catalog.byId(mount.equipmentId) : undefined;
    if (mount && row?.amount) mount.amount = item.size;
  });
  items.forEach((item, at) => {
    const mount = item.loadedAs === undefined || item.pair !== undefined ? undefined : record.mounts.find((m) => m.id === `mount-${at + 1}`);
    if (mount) mount.loadedAs = item.loadedAs;
  });
  // The Command Console the cockpit line named, in the head slot of the second "Cockpit" line.
  if (commandConsole) {
    const row = megamekRow("Command Console", record.techBase === "clan" ? "clan" : "inner-sphere", catalog);
    if (row) record.mounts.push({ id: "command-console-1", equipmentId: row.id, name: row.name, techBase: row.techBase === "clan" ? "clan" : "inner-sphere", location: "HD", slot: consoleLine >= 0 ? ourSlot("HD", consoleLine) : null });
  }
  // What a header line names and no slot line does: the ejection system and the heat sink override kit take no slot (TO:AUE p.219; IO p.87).
  for (const [line, location] of [[key("ejection"), "HD"], [key("heat sink kit"), null]] as const) {
    const row = line ? megamekRow(line, record.techBase === "clan" ? "clan" : "inner-sphere", catalog) : undefined;
    if (!row || record.mounts.some((m) => m.equipmentId === row.id)) continue;
    record.mounts.push({ id: `header-${row.id}`, equipmentId: row.id, name: row.name, techBase: row.techBase === "clan" ? "clan" : "inner-sphere", location, slot: null });
  }
  // Patchwork armor: each location wears the type its line names; the slots of each type sit in their own location (TO:AUE p.189).
  const placedParts = new Set<"structure" | "armor">();
  if (patchworkTypes.size > 0) {
    const main = record.chassis.armorType;
    const patch: Partial<Record<LocationCode, string>> = {};
    for (const [loc, t] of patchworkTypes) {
      const id = mordelPartId("armor", t.type, t.technology === "Clan");
      if (id === undefined) notes.push(`The ${LOCATION_NAMES[loc]}'s armor "${t.type}" is not one this tool knows; it is read as the chassis' armor.`);
      else if (id !== main) patch[loc] = id;
    }
    if (Object.keys(patch).length > 0) record.patchwork = patch;
    record.mounts = record.mounts.filter((m) => m.part !== "armor");
    syncArmorMounts(record);
    const cells = partCells.filter((c) => c.part === "armor");
    for (const m of record.mounts) {
      if (m.part !== "armor") continue;
      const at = cells.findIndex((c) => c.location === (m.armorFor ?? m.location));
      const cell = at >= 0 ? cells.splice(at, 1)[0] : undefined;
      if (cell) {
        m.location = cell.location;
        m.slot = cell.slot;
      }
    }
    placedParts.add("armor");
  }
  // A FrankenMech's hybrid structure: each location keeps its donor's structure type and tonnage, and the file's structure slots are its own
  // (Campaign Operations p.213). The chassis' type is the one most locations have, the center torso's on a tie.
  if (hybridTypes.size > 0) {
    const main = record.chassis.structure;
    const structures: Partial<Record<LocationCode, string>> = {};
    const donors: Partial<Record<LocationCode, number>> = {};
    for (const [loc, t] of hybridTypes) {
      const id = mordelPartId("structure", t.type, t.technology === "Clan");
      if (id === undefined) notes.push(`The ${LOCATION_NAMES[loc]}'s structure "${t.type}" is not one this tool knows; it is read as the chassis' structure.`);
      else if (id !== main) structures[loc] = id;
      if (loc !== "CT" && t.value > 0 && t.value !== record.tons) donors[loc] = t.value;
    }
    record.frankenmech = { ...(Object.keys(donors).length > 0 ? { donors } : {}), ...(Object.keys(structures).length > 0 ? { structures } : {}) };
    record.mounts = record.mounts.filter((m) => m.part !== "structure");
    partCells
      .filter((c) => c.part === "structure")
      .forEach((c, at) => {
        const clanLine = /^(clan|cl)\b/i.test(c.line);
        const id = mordelPartId("structure", c.line.replace(/^(IS|Clan|CL)\s+/i, ""), clanLine);
        const row = id !== undefined && Object.hasOwn(STRUCTURE_TYPES.types, id) ? STRUCTURE_TYPES.types[id] : undefined;
        record.mounts.push({ id: `structure-${at + 1}`, equipmentId: null, part: "structure", name: row?.name ?? c.line, techBase: clanLine ? "clan" : "inner-sphere", location: c.location, slot: c.slot });
      });
    placedParts.add("structure");
  } else if (/franken\s*me(?:c?h|k)/i.test(key("config") ?? "")) {
    // A FrankenMech with one structure type: each location's line gives only its donor's tons ("LA structure:70").
    const donors: Partial<Record<LocationCode, number>> = {};
    for (const [k, v] of file.keys) {
      const m = /^([a-z]{2,3}) structure$/.exec(k);
      const code = (m?.[1] ?? "").toUpperCase() as LocationCode;
      const value = Number(v.trim());
      if (m && code !== "CT" && (ARMOR_FRONT as string[]).includes(code) && Number.isFinite(value) && value > 0 && value !== record.tons) donors[code] = value;
    }
    record.frankenmech = Object.keys(donors).length > 0 ? { donors } : {};
  }
  // The items always take the file's slots; the structure's and the armor's each do where the file has as many as the chassis needs (a
  // superheavy's endo-composite takes 4 slots by the book, where MegaMek writes 7), else they go to the first free slots, with a note.
  const partFits = (p: "structure" | "armor") => placedParts.has(p) || partCells.filter((c) => c.part === p).length === record.mounts.filter((m) => m.part === p).length;
  const fileFits = partFits("structure") && partFits("armor");
  {
    for (const p of ["structure", "armor"] as const) {
      if (placedParts.has(p) || !partFits(p)) continue;
      partCells.filter((c) => c.part === p).forEach((c, at) => fromFile.set(`${p}-${at + 1}`, { location: c.location, slot: c.slot }));
    }
    for (const m of record.mounts) {
      const spot = fromFile.get(m.id);
      if (spot) {
        m.location = spot.location;
        m.slot = spot.slot;
      }
      const runs = splitFromFile.get(m.id);
      const own = runs?.find((r) => r.location === m.location);
      const other = runs?.find((r) => r !== own && r.location === m.split?.location);
      if (m.split && own && other) {
        m.slot = own.slot;
        m.split = { ...m.split, slot: other.slot };
        if (m.spread) m.spread = m.spread.map((p) => ({ ...p, slot: runs?.find((r) => r !== own && r !== other && r.location === p.location)?.slot ?? p.slot }));
      }
    }
    if (fileFits) kept = kept.filter((n) => !/^Mordel does not say where the .* slots are\./.test(n));
  }
  // No .mtf says which cargo a dumper empties (TechManual p.243): the cargo in its own location, else the first on the unit.
  for (const dumper of record.mounts) {
    if (dumper.linkedTo !== undefined || !dumper.equipmentId?.startsWith("dumper-")) continue;
    const cargo = record.mounts.filter((m) => m.equipmentId?.startsWith("cargo-"));
    const near = cargo.find((m) => m.location === dumper.location) ?? cargo[0];
    if (near) dumper.linkedTo = near.id;
  }
  // A part whose count is not the file's was placed before the items took the file's slots: each of its slots that an item now holds
  // moves to the first free one of the file's slots for that part, else the first free slot in its location, else any free slot.
  for (const p of ["structure", "armor"] as const) {
    if (placedParts.has(p) || partFits(p)) continue;
    const own = record.mounts.filter((m) => m.part === p);
    const others = layout({ ...record, mounts: record.mounts.filter((m) => m.part !== p) }, catalog.factsOf);
    const taken = new Set<string>();
    for (const [loc, cells] of Object.entries(others.slots) as [LocationCode, { kind: string }[]][]) cells.forEach((c, at) => c.kind !== "empty" && taken.add(`${loc}:${String(at)}`));
    const freeAt = (loc: LocationCode | null, slot: number | null) => loc !== null && slot !== null && others.slots[loc]?.[slot] !== undefined && !taken.has(`${loc}:${String(slot)}`);
    const anyFree = (loc?: LocationCode) =>
      (Object.entries(others.slots) as [LocationCode, unknown[]][]).filter(([l]) => loc === undefined || l === loc).flatMap(([l, cells]) => cells.flatMap((_, at) => (freeAt(l, at) ? [{ location: l, slot: at }] : [])))[0];
    for (const m of own) {
      if (freeAt(m.location, m.slot)) {
        taken.add(`${String(m.location)}:${String(m.slot)}`);
        continue;
      }
      const spot = partCells.find((c) => c.part === p && freeAt(c.location, c.slot)) ?? anyFree(m.location ?? undefined) ?? anyFree();
      if (!spot) continue;
      m.location = spot.location;
      m.slot = spot.slot;
      taken.add(`${spot.location}:${String(spot.slot)}`);
    }
  }
  if (!fileFits && partCells.length > 0) {
    notes.push("The structure and armor slots in the file do not add up to what the chassis needs, so we placed them in the first free slots.");
  }
  // An OmniMech file marks its pods (OMNIPOD); everything else, the structure and armor slots included, is the base's.
  const omni = /omni/i.test(key("config") ?? "");
  const pods = new Set(items.flatMap((item, at) => (item.pod ? [`mount-${(item.pair === undefined ? at : items.findIndex((x) => x.pair === item.pair)) + 1}`] : [])));
  // A file that marks no pod at all gives its whole equipment to the base, as MegaMek reads it: an OmniMech with empty pod space.
  const fixedIds = omni ? record.mounts.filter((m) => !pods.has(m.id)).map((m) => m.id) : undefined;
  if (omni && pods.size === 0) notes.push("This OmniMech's file marks none of its items as pods, so all of them are the base's, as MegaMek reads it. Use the editor to move items into pods.");
  // A Land-Air 'Mech's landing gear and avionics are in its layout already (rules/mordel.ts leaves the file's out), so they are no unknown items.
  if (/lam|land-air/i.test(key("config") ?? "")) for (const name of unmatched) if (/^(?:landing gear|avionics)$/i.test(name)) unmatched.delete(name);
  if (unmatched.size > 0 && !kept.some((n) => /not in our equipment table/.test(n))) kept.push(`${[...unmatched].join(", ")} ${unmatched.size === 1 ? "is" : "are"} not in our equipment table.`);

  // Design quirks: read from the lines themselves, since `readMtf` keeps one value a key. A weapon's go to the mount whose slots cover
  // the one the line names, when the file has that weapon there.
  const quirkLines = readQuirkLines(text);
  if (quirkLines.unit.length > 0) record.quirks = quirkLines.unit;
  if (quirkLines.weapon.length > 0) {
    const placedNow = layout(record, catalog.factsOf);
    for (const q of quirkLines.weapon) {
      const loc = q.location.toUpperCase() as LocationCode;
      const line = plainLine(file.slots.get(loc)?.[q.slot] ?? "").toLowerCase();
      const cell = placedNow.slots[loc]?.[ourSlot(loc, q.slot)];
      const mount = cell?.kind === "mount" ? record.mounts.find((m) => m.id === cell.mountId) : undefined;
      const named = megamekRow(q.weapon, mount?.techBase ?? "inner-sphere", catalog);
      if (mount && (line === q.weapon.toLowerCase() || (named !== undefined && named.id === mount.equipmentId))) mount.quirks = [...(mount.quirks ?? []), q.id];
      else notes.push(noSuchWeaponNote(q));
    }
  }

  // Mordel writes its name in its files ("generator:Mordel.Net Code Release ..."). MegaMekLab's and any other tool's file did not come from there, so it carries no credit to a member of that site.
  const mordelFile = /^\s*mordel/i.test(key("generator") ?? "");
  const designerNamed = designer !== UNNAMED_MEMBER;
  if (!mordelFile) delete record.source;
  if (record.source?.kind === "mordel") {
    const source: MordelSource = { ...record.source, unitType: industrial ? "im" : "bm", id: 0, designer, original: { file: "mtf", text } };
    record.source = source;
    const { name, notes: fluffNotes, tons: t, year: y, techBase, configuration, chassis, armor, arms, mounts, quirks } = structuredClone(record);
    source.baseline = { name, notes: fluffNotes, tons: t, year: y, techBase, configuration, chassis, armor, arms, mounts, ...(quirks ? { quirks } : {}) };
  }
  return {
    ok: true,
    record,
    notes: [...new Set([`We read this from ${mordelFile ? "a file downloaded from mordel.net" : "a unit file (.mtf)"}${designerNamed ? "" : ", which does not name its designer"}. It is not saved until you save it.`, ...kept, ...notes])],
    ...(fixedIds === undefined ? {} : { fixedIds }),
  };
}

// ---------------------------------------------------------------------------------------------------------------------------
// The Alpha Strike Conversion text
// ---------------------------------------------------------------------------------------------------------------------------

export type AsTextImport = { ok: true; unit: AsUnit } | { ok: false; message: string };

/** Splits "Name Model" where the last word is a model code (letters and digits joined by dashes); a name without one has no model. */
function splitName(full: string): { chassis: string; model: string } {
  const words = full.trim().split(/\s+/);
  const last = words.at(-1) ?? "";
  if (words.length > 1 && /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+[A-Za-z]?$/.test(last) && /\d/.test(last)) return { chassis: words.slice(0, -1).join(" "), model: last };
  return { chassis: full.trim(), model: "" };
}

/** An Alpha Strike unit from the "Alpha Strike Conversion" text a Mordel unit page lets a member download: the Final lines give the card. */
export function fromAsConversion(text: string, now: string, newId: () => string): AsTextImport {
  try {
    return convertAs(text, now, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a Mordel Alpha Strike Conversion text." };
  }
}

function convertAs(text: string, now: string, newId: () => string): AsTextImport {
  const lines = text.split(/\r?\n/);
  const finals = new Map<string, string>();
  for (const line of lines) {
    const m = /^\s*Final ([^:]+?)\s*:\s*(.*?)\s*$/.exec(line);
    if (m && !finals.has((m[1] ?? "").toLowerCase())) finals.set((m[1] ?? "").toLowerCase(), m[2] ?? "");
  }
  const head = (label: string) => new RegExp(`^\\s*${label}\\s*:\\s*(.+?)\\s*$`, "im").exec(text)?.[1];
  const unreadable = (what: string): AsTextImport => ({ ok: false, message: `That conversion text is missing ${what}, so nothing was imported.` });
  const whole = (label: string) => {
    const v = finals.get(label);
    return v !== undefined && /^\d+$/.test(v) ? Number(v) : undefined;
  };
  const type = finals.get("unit type");
  const size = whole("weight/size class");
  const armor = whole("armor value");
  const structure = whole("structure value");
  const pv = whole("point value");
  if (!type || !/^[A-Z]{2}$/.test(type)) return unreadable("its unit type");
  if (size === undefined || armor === undefined || structure === undefined || pv === undefined) return unreadable("its size, armor, structure or Point Value");
  const move = parseMove(finals.get("movement and movement modes") ?? "");
  if (!move.ok || move.value.length === 0) return unreadable("its movement");
  const reach = (label: string): AsDamage | undefined => {
    const parsed = parseDamage(finals.get(label) ?? "");
    return parsed.ok ? parsed.value : undefined;
  };
  const [s, m, l] = [reach("short range damage value"), reach("medium range damage value"), reach("long range damage value")];
  if (s === undefined || m === undefined || l === undefined) return unreadable("its damage values");
  const extra = finals.has("extreme range damage value") ? reach("extreme range damage value") : undefined;
  const overheat = finals.get("overheat value") ?? /(\d+)\s*\(Overheat\)/.exec(text)?.[1] ?? "0";
  const tmm = /Target Movement Modifier at .+? is (-?\d+)/i.exec(text)?.[1];

  // The special abilities: what follows "=" on each line of that block.
  const start = lines.findIndex((x) => /^\s*Determine Special Abilities/i.test(x));
  const specials: string[] = [];
  if (start >= 0) {
    for (const line of lines.slice(start + 1)) {
      if (/^={5,}/.test(line)) break;
      const at = line.lastIndexOf("=");
      const code = at >= 0 ? line.slice(at + 1).trim() : "";
      if (code !== "" && !specials.includes(code)) specials.push(code);
    }
  }

  const card: AsCard = {
    type,
    size,
    tmm: tmm === undefined ? null : Number(tmm),
    move: move.value,
    role: null,
    pv,
    damage: extra === undefined ? { s, m, l } : { s, m, l, e: extra },
    ov: Number(overheat) || 0,
    armor,
    structure,
    specials: parseSpecials(specials.join(", ")),
  };
  const unit = newAsUnit(newId());
  unit.name = splitName((head("Name/Model") ?? "").replace(/^\s+|\s+$/g, ""));
  unit.card = card;
  const tech = tidy(head("Technology") ?? "");
  if (tech === "clan") unit.techBase = "clan";
  else if (tech === "innersphere") unit.techBase = "inner-sphere";
  else if (tech === "mixed") unit.techBase = "mixed";
  const designer = DESIGNER_KEYS.map((k) => head(k)).find((v) => v !== undefined);
  unit.source = {
    kind: "mordel",
    credit: `${designer ? `Designed by ${designer}` : `Designed by ${UNNAMED_MEMBER}`} on mordel.net; Alpha Strike Conversion text you downloaded`,
    at: now,
    values: structuredClone(card),
  };
  unit.editionId = AS_EDITION.id;
  return { ok: true, unit };
}
