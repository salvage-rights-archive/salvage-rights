// Reading MegaMek's aerospace unit files (.blk) into an AeroRecord. What the record has no field for is kept in `megamek` so the writer can say it
// again; what we cannot read is said in a note. Nothing is guessed.
import { DEFAULT_AERO_EDITION, SMALL_AEROSPACE_COCKPIT, aeroTypesFor } from "../data/aero";
import type { AeroType } from "../data/aero";
import type { RulesLevel } from "../data/chassis";
import { locationsOf } from "./aero";
import type { AeroBay, AeroMegaMek, AeroMount, AeroRecord } from "./aero";
import {
  CARGO, CLAN_TECH_LEVELS, COUNT_TAGS, ENGINES, INFANTRY, OTHER_BAYS, QUARTERS, REPAIR, UNIT_BAYS, UNIT_TYPES, armorOrder, armorTonsFor, armorTypeOfCode,
  equipmentBlocks, freeSinks, fuelPerTon, gravDeckKind, isCapital, isCraft, isFighter, quartersTons, shotsPerTon,
} from "./aero-blk-shared";
import type { Catalog, EquipmentRow } from "./catalog";
import type { TechBase } from "./mech";
import { readBlocks } from "./megamek/blocks";
import { standardAmmoOf } from "./megamek/munitions";
import { megamekRow, spellings } from "./megamek/names";
import { noSuchWeaponNote, unitQuirkOf, weaponQuirkOf, weaponQuirkWords } from "./megamek/quirks";
import { tidy } from "./walk";

/** `fixedIds` (OmniFighters only) names the mounts that are not pods, for `aeroOmniChassis`. */
export type AeroImport = { ok: true; record: AeroRecord; notes: string[]; fixedIds?: string[] } | { ok: false; message: string };

/** The type a file names. An older MegaMek wrote "Aero" for an aerospace fighter. */
const unitTypeOf = (word: string): AeroType | undefined => (word.toLowerCase() === "aero" ? "aerospace-fighter" : UNIT_TYPES.find(([w]) => w.toLowerCase() === word.toLowerCase())?.[1]);

/** True for a .blk file that holds an aerospace unit this reader takes (FixedWingSupport is the Support Vehicle reader's). */
export const isAeroBlk = (text: string): boolean => unitTypeOf(readBlocks(text).get("unittype")?.[0] ?? "") !== undefined;

const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };

/** Turns the text of an aerospace .blk file into a record, unsaved, with notes for the player. */
export function fromAeroBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): AeroImport {
  void now;
  try {
    return convert(text, catalog, editionId, newId);
  } catch {
    return { ok: false, message: "We could not read that file as an aerospace (.blk) file." };
  }
}

function convert(text: string, catalog: Catalog, editionId: string, newId: () => string): AeroImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag.toLowerCase())?.[0];
  const number = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };
  const word = one("unittype") ?? "";
  const unitType = unitTypeOf(word);
  if (unitType === undefined) return { ok: false, message: word ? `This file holds a ${word} unit, not an aerospace unit.` : "That file names no unit type, so it is not a unit file we can read." };
  const notes: string[] = [];
  const megamek: AeroMegaMek = {};
  const keep = <K extends keyof AeroMegaMek>(key: K, value: AeroMegaMek[K] | undefined) => {
    if (value !== undefined) megamek[key] = value;
  };

  const typeWord = one("type") ?? "";
  const mixed = /mixed/i.test(typeWord);
  const chassisTech: TechBase = /^clan|clan chassis/i.test(typeWord) ? "clan" : "inner-sphere";
  if (mixed && chassisTech === "clan") megamek.chassisClan = true;
  const year = number("year") ?? null;
  const levelWord = /level\s*(\d)/i.exec(typeWord)?.[1];
  const rulesLevel: RulesLevel = levelWord ? (LEVELS[Number(levelWord)] ?? "standard") : /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";
  const edition = aeroTypesFor(editionId).length > 0 ? editionId : DEFAULT_AERO_EDITION;
  if (!aeroTypesFor(edition).some((r) => r.type === unitType)) notes.push("The edition chosen does not build this kind of unit.");

  const record: AeroRecord = {
    schema: 1,
    id: "",
    editionId: edition,
    name: { chassis: one("name") ?? "", model: one("model") ?? "" },
    unitType,
    techBase: mixed ? "mixed" : chassisTech,
    year,
    tons: number("tonnage") ?? 0,
    thrust: { safe: number("safethrust") ?? 0 },
    engine: { type: "standard" },
    fuelTons: 0,
    armor: { type: "standard", tons: 0, points: {} },
    heatSinks: { type: number("sink_type") === 1 ? "double" : "single", count: 0 },
    mounts: [],
    notes: { source: "Imported from a MegaMek aerospace file (.blk)." },
  };
  if (edition === DEFAULT_AERO_EDITION) record.rulesLevel = rulesLevel;
  if (isCraft(unitType)) record.shape = (one("motion_type") ?? "").toLowerCase() === "spheroid" ? "spheroid" : "aerodyne";
  const sixArcs = locationsOf(record).arcs.includes("FL");

  // The engine: a fighter chooses one; the larger craft have the one drive, whatever code the file carries.
  const engineCode = number("engine_type");
  const clanEngineWord = one("clan_engine");
  if (clanEngineWord !== undefined) megamek.clanEngine = clanEngineWord.toLowerCase() === "true";
  if (isFighter(unitType)) {
    const found = ENGINES.find(([c]) => c === (engineCode ?? 0));
    const clan = megamek.clanEngine ?? chassisTech === "clan";
    record.engine.type = found ? ((clan ? found[2] : undefined) ?? found[1]) : `megamek-engine-${String(engineCode)}`;
  } else keep("engineCode", engineCode);

  const si = number("structural_integrity");
  if (!isFighter(unitType) && si !== undefined) record.si = si;

  // Armor.
  const armorCode = number("armor_type") ?? 0;
  const armorLevel = number("armor_tech_level");
  keep("armorTechLevel", armorLevel);
  keep("armorTechRating", number("armor_tech_rating"));
  const armorIsClan = armorLevel === undefined || armorLevel < 0 ? chassisTech === "clan" : CLAN_TECH_LEVELS.includes(armorLevel);
  const order = armorOrder(unitType, sixArcs);
  if (armorCode === 7) {
    const raw: Record<string, string> = {};
    for (const [tag, lines] of blocks) if (/_armor_(type|tech|tech_rating)$/.test(tag)) raw[tag] = lines[0] ?? "";
    megamek.patchwork = raw;
    const names: [string, string][] = [["nose", "NO"], ["left wing", "LW"], ["right wing", "RW"], ["aft", "AF"]];
    record.armor.patchwork = Object.fromEntries(names.map(([name, arc]) => [arc, armorTypeOfCode(Number(raw[`${name}_armor_type`] ?? 0), /clan/i.test(raw[`${name}_armor_tech`] ?? ""))]));
  } else {
    record.armor.type = armorTypeOfCode(armorCode, armorIsClan);
    megamek.armorCode = armorCode;
    if (/^(primitive-|megamek-armor-|ferro-aluminum-prototype)/.test(record.armor.type)) notes.push(`We do not build the file's armor (${record.armor.type}), so its weight is not counted.`);
  }
  const armor = (blocks.get("armor") ?? []).map(Number);
  order.forEach((location, i) => {
    const n = armor[i];
    record.armor.points[location] = n !== undefined && Number.isFinite(n) ? n : 0;
  });
  if (armor.length > order.length) notes.push(`The file gives ${String(armor.length)} armor values, more than the unit's ${String(order.length)} locations; the rest are left out.`);

  keep("structureType", number("internal_type"));
  if (number("cockpit_type") !== undefined) megamek.cockpitType = number("cockpit_type");
  // MegaMek's cockpit type 1 is the small cockpit.
  const small = megamek.cockpitType === 1 && record.unitType === "aerospace-fighter";
  if (small) record.cockpit = SMALL_AEROSPACE_COCKPIT.id;
  if (megamek.cockpitType && !small) notes.push("The file's cockpit is not one we build. It is kept and written back, but its weight is not counted.");
  if (number("vstol")) {
    megamek.vstol = true;
    notes.push("The file marks the unit VSTOL. It is kept and written back, but not counted.");
  }
  const omni = Boolean(number("omni"));
  if (omni) megamek.omni = true;
  keep("podHeatSinks", number("omnipodheatsinks"));
  keep("originalBuildYear", number("originalbuildyear"));
  keep("collarType", number("collartype"));
  keep("manualBv", number("bv"));

  const placed = readEquipment(blocks, record, megamek, catalog, chassisTech, mixed, sixArcs, newId, notes);
  readTransporters(blocks.get("transporters") ?? [], record, megamek, catalog, chassisTech, newId, notes);
  if (!isFighter(unitType)) readVessel(blocks, number, record, megamek, catalog, chassisTech, newId);

  // The figures that follow from the rest.
  const sinks = number("heatsinks") ?? 0;
  const free = freeSinks(record);
  if (sinks >= free) record.heatSinks.count = sinks - free;
  else megamek.heatSinks = sinks;
  const fuel = number("fuel") ?? 0;
  const perTon = fuelPerTon(record);
  if (perTon !== undefined) record.fuelTons = Math.round((fuel / perTon) * 1e6) / 1e6;
  else if (fuel > 0) notes.push("We have no fuel figure for this unit, so its fuel is not read.");
  record.armor.tons = record.armor.patchwork ? 0 : armorTonsFor(record);

  if (Object.keys(megamek).length > 0) record.megamek = megamek;
  readQuirks(blocks, record, placed, notes);
  record.id = newId();
  const unknown = [...new Set(record.mounts.filter((m) => m.equipmentId === null).map((m) => m.name))];
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${unknown.join(", ")}.`);
  return { ok: true, record, notes, ...(omni ? { fixedIds: record.mounts.filter((m) => !m.pod).map((m) => m.id) } : {}) };
}

function readEquipment(blocks: Map<string, string[]>, record: AeroRecord, megamek: AeroMegaMek, catalog: Catalog, chassisTech: TechBase, mixed: boolean, sixArcs: boolean, newId: () => string, notes: string[]): Map<string, (AeroMount | undefined)[]> {
  const large = !isFighter(record.unitType);
  const look = (name: string): EquipmentRow | undefined => {
    const { tech } = spellings(name);
    const order: TechBase[] = tech ? [tech] : mixed ? ["inner-sphere", "clan"] : [chassisTech, chassisTech === "clan" ? "inner-sphere" : "clan"];
    for (const t of order) {
      const row = megamekRow(name, t, catalog, record.year);
      if (row) return row;
    }
    return undefined;
  };
  let bays = 0;
  /** The mount each line of each block became, by the block's abbreviation: weapon quirks name a line. */
  const placed = new Map<string, (AeroMount | undefined)[]>();
  const add = (here: (AeroMount | undefined)[], mount: AeroMount) => {
    record.mounts.push(mount);
    here.push(mount);
  };
  for (const block of equipmentBlocks(record.unitType, sixArcs)) {
    const here: (AeroMount | undefined)[] = [];
    placed.set(block.abbr, here);
    let bay: { id: string; rear: boolean } | undefined;
    for (const line of blocks.get(block.tag.toLowerCase()) ?? []) {
      let rest = line;
      let rear = false;
      let starts = false;
      for (let mark = /^\((R|B)\)\s*/.exec(rest); mark; mark = /^\((R|B)\)\s*/.exec(rest)) {
        if (mark[1] === "R") rear = true;
        else starts = true;
        rest = rest.slice(mark[0].length);
      }
      const pod = /:OMNI\b/i.test(rest);
      rest = rest.replace(/:OMNI\b/i, "");
      const size = /:SIZE:([\d.]+)/i.exec(rest)?.[1];
      rest = rest.replace(/:SIZE:[\d.]+/i, "");
      let shots: number | undefined;
      const counted = /^(.*?):(\d+)\s*$/.exec(rest);
      if (counted && /ammo|pod/i.test(counted[1] ?? "")) {
        rest = counted[1] ?? rest;
        shots = Number(counted[2]);
      }
      const name = rest.trim();
      if (name === "") {
        here.push(undefined);
        continue;
      }
      // The armor's own slot lines are said by the armor type; Naval C3 is a ship system.
      if (isFighter(record.unitType) && /^(IS|CL|Clan)\s*(Vehicular Stealth|Reflective|Ferro-Lamellor|Reactive|(?:Light |Heavy )?Ferro-Aluminum)$/i.test(name)) {
        (megamek.armorLines ??= []).push({ arc: block.arc, line });
        here.push(undefined);
        continue;
      }
      if (name === "ISNC3") {
        record.systems = { ...record.systems, "naval-c3": (record.systems?.["naval-c3"] ?? 0) + 1 };
        here.push(undefined);
        continue;
      }
      // An older MegaMek lists the battery among a ship's equipment, spelled so.
      if (large && name === "LithumFusion") {
        record.systems = { ...record.systems, "lithium-fusion-battery": 1 };
        here.push(undefined);
        continue;
      }
      const arc = rear && block.rearArc !== undefined ? block.rearArc : block.arc;
      const aft = rear && block.rearArc === undefined;
      const extra = { ...(aft ? { aft: true as const } : {}), ...(pod ? { pod: true as const } : {}), ...(size !== undefined ? { amount: Number(size) } : {}) };
      let row = look(name);
      const ammunition = row ? row.kind === "ammunition" : /\bammo\b|ammo$/i.test(name);

      // A bay starts at "(B)" (and, as MegaMek reads it, at the first weapon of an arc); its weapons and ammunition follow.
      let inBay: string | undefined;
      if (large) {
        const weapon = row?.kind === "weapon";
        if (starts || (weapon && (bay === undefined || bay.rear !== rear))) bay = { id: `bay-${String((bays += 1))}`, rear };
        if (starts || weapon || ammunition) inBay = bay?.id;
      }
      const bayed = inBay === undefined ? {} : { bay: inBay };

      if (!row) {
        add(here, { id: newId(), equipmentId: null, name, arc, ...bayed, ...extra, ...(ammunition ? { ammunition: true as const } : {}), ...(shots === undefined ? {} : { shots }) });
        continue;
      }
      if (row.kind !== "ammunition") {
        add(here, { id: newId(), equipmentId: row.id, name: row.name, arc, ...bayed, ...extra, ...(shots === undefined ? {} : { shots }) });
        continue;
      }
      const whole = row.id.includes("-half-") ? catalog.byId(row.id.replace("-half-", "-")) : undefined;
      row = whole ?? row;
      const loadedAs = standardAmmoOf(name, row, catalog)?.id;
      const loaded = loadedAs === undefined ? {} : { loadedAs };
      if (shots !== undefined) {
        const perTon = shotsPerTon(row, loadedAs, catalog);
        if (perTon === undefined) notes.push(`We do not know how many shots a ton of ${row.name} holds, so its weight is not read.`);
        add(here, { id: newId(), equipmentId: row.id, name: row.name, arc, ...bayed, ...extra, ...(perTon === undefined ? {} : { amount: tidy(shots / perTon) }), shots, ...loaded });
        continue;
      }
      // A line with no count is a ton of ammunition (a heavier round, a round; a half-ton row, half a ton). Lines of one kind in one place are one bin.
      const tons = whole ? 0.5 : Math.max(1, row.tonsPerShot ?? 1);
      const id = row.id;
      const held = record.mounts.find((m) => m.equipmentId === id && m.arc === arc && m.bay === inBay && m.aft === extra.aft && m.pod === extra.pod && m.loadedAs === loadedAs && m.shots === undefined);
      if (held) {
        held.amount = tidy((held.amount ?? 0) + tons);
        here.push(held);
      } else add(here, { id: newId(), equipmentId: row.id, name: row.name, arc, ...bayed, ...extra, amount: tons, ...loaded });
    }
  }
  return placed;
}

/** The <transporters> lines: bays, quarters, docking collars and repair facilities. A line we have no place for is kept whole. */
function readTransporters(lines: string[], record: AeroRecord, megamek: AeroMegaMek, catalog: Catalog, tech: TechBase, newId: () => string, notes: string[]): void {
  const bays: AeroBay[] = [];
  const systems: Record<string, number> = { ...record.systems };
  const count = (kind: string) => (systems[kind] = (systems[kind] ?? 0) + 1);
  for (const line of lines) {
    const pod = /:omni$/i.test(line);
    const fields = line.replace(/:omni$/i, "").split(":").map((f) => f.trim());
    let keyword = (fields[0] ?? "").toLowerCase();
    const arts = keyword.startsWith("arts");
    if (arts) keyword = keyword.slice(4);
    const size = Number(fields[1]);
    const doors = Number(fields[2] ?? 0);
    const numbered = Number(fields[3] ?? -1);
    const keepLine = (why?: string) => {
      (megamek.transporters ??= []).push(line);
      if (why) notes.push(why);
    };
    if (keyword === "dockingcollar") {
      count("docking-hardpoint");
      continue;
    }
    // Battle armor handles are how MegaMek lets an OmniUnit carry battle armor: no item of its own.
    if (keyword.startsWith("battlearmorhandles")) continue;
    const repair = REPAIR.find(([k]) => k === keyword);
    if (repair) {
      count(repair[1]);
      keepLine();
      continue;
    }
    const sized = Number.isFinite(size) && size >= 0;
    const quarters = QUARTERS.find(([k]) => k === keyword);
    if (quarters && sized) {
      const people = tidy(size / quartersTons(quarters[1], catalog));
      (megamek.quarterLines ??= []).push({ keyword, people, rest: fields.slice(2) });
      if (people > 0) record.quarters = { ...record.quarters, [quarters[1]]: tidy((record.quarters?.[quarters[1]] ?? 0) + people) };
      continue;
    }
    const more = {
      doors: Number.isFinite(doors) ? doors : 0,
      ...(Number.isInteger(numbered) && numbered >= 0 ? { number: numbered } : {}),
      ...(arts ? { arts: true as const } : {}),
      ...(pod ? { pod: true as const } : {}),
    };
    if (keyword === "dropshuttlebay") {
      const row = catalog.byId(`dropshuttle-bay-${tech === "clan" ? "clan" : "is"}`) ?? catalog.byId("dropshuttle-bay-is");
      if (row) record.mounts.push({ id: newId(), equipmentId: row.id, name: row.name, arc: "FU", transporter: line });
      else keepLine("We have no item for a DropShuttle bay; its line is kept and written back.");
      continue;
    }
    const unit = UNIT_BAYS.find(([k]) => k === keyword);
    const cargo = CARGO.find(([k]) => k === keyword);
    const other = OTHER_BAYS.find(([k]) => k === keyword);
    const platoon = (fields[4] ?? "").toLowerCase();
    if (unit && sized) bays.push({ kind: unit[1], capacity: size, ...more });
    else if (cargo && sized) bays.push({ kind: "cargo", capacity: size / cargo[2], ...more, ...(cargo[1] === undefined ? {} : { cargo: cargo[1] }) });
    else if (other && sized) bays.push({ kind: other[1], capacity: size, ...more });
    else if (keyword === "infantrybay" && sized && Object.hasOwn(INFANTRY, platoon)) bays.push({ kind: `infantry-${platoon}`, capacity: size, ...more });
    else if (keyword === "battlearmorbay" && sized) {
      // The last field says whose squads it holds: 1 is ComStar's six, 2 the Clans' five, else the Inner Sphere's four.
      const bits = fields.length > 6 ? Number(fields[6]) : tech === "clan" ? 2 : 0;
      bays.push({ kind: bits & 2 ? "battle-armor-clan" : bits & 1 ? "battle-armor-6" : "battle-armor-is", capacity: size, ...more });
    } else keepLine(`We have no item for the transporter ${fields[0] ?? line}; it is kept and written back, but not counted.`);
  }
  if (bays.length > 0) record.bays = bays;
  if (Object.keys(systems).length > 0) record.systems = systems;
  if (isFighter(record.unitType) && (bays.length > 0 || record.quarters)) notes.push("The file's cargo space, seats and quarters are kept and written back, but a fighter's weight does not count them.");
}

/** What only the files of small craft and larger hold: the crew, the boats, the drive, sail and grav decks. */
function readVessel(blocks: Map<string, string[]>, number: (tag: string) => number | undefined, record: AeroRecord, megamek: AeroMegaMek, catalog: Catalog, tech: TechBase, newId: () => string): void {
  const crew = number("crew");
  if (crew !== undefined) record.crew = crew;
  const design = number("designtype");
  if (design === 0) record.use = "civilian";
  else if (design === 1) record.use = "military";
  const counts: Record<string, number> = {};
  for (const tag of COUNT_TAGS) {
    const n = number(tag);
    if (n !== undefined) counts[tag] = n;
  }
  if (Object.keys(counts).length > 0) megamek.counts = counts;

  for (const [tag, stem] of [["life_boat", "lifeboat-aerospace"], ["escape_pod", "escape-pod-aerospace"]] as const) {
    const row = catalog.byId(`${stem}-${tech === "clan" ? "clan" : "is"}`);
    const many = Math.min(10000, Math.max(0, Math.floor(number(tag) ?? 0)));
    if (row) for (let i = 0; i < many; i += 1) record.mounts.push({ id: newId(), equipmentId: row.id, name: row.name, arc: "FU" });
  }

  if (!isCapital(record.unitType)) return;
  const systems: Record<string, number> = { ...record.systems };
  const core = number("kf_core");
  if (core !== undefined) megamek.kfCore = core;
  if (core === 2) systems["sub-compact-kf-drive"] = 1;
  const range = number("jump_range");
  if (range !== undefined) megamek.jumpRange = range;
  if (blocks.has("lithium-fusion")) systems["lithium-fusion-battery"] = 1;
  if (blocks.has("hpg")) systems["hpg"] = 1;
  const sail = number("sail");
  if (sail !== undefined) megamek.sail = sail;
  if (sail && record.unitType === "space-station") systems["jump-sail"] = 1;
  const decks = (blocks.get("grav_decks") ?? []).flatMap((l) => l.split(/\s+/)).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (decks.length > 0) {
    megamek.gravDecks = decks;
    for (const metres of decks) systems[gravDeckKind(metres)] = (systems[gravDeckKind(metres)] ?? 0) + 1;
  }
  if (Object.keys(systems).length > 0) record.systems = systems;
}

/** An equipment line's item name in lower case, its marks, count and size taken off, as a weapon quirk names it. */
const quirkName = (line: string): string => (line.replace(/^(\((R|B)\)\s*)+/, "").split(":")[0] ?? "").trim().toLowerCase();

/** A weapon's quirk goes to the item at its slot only where that line names the same weapon; else to the first line of the location that does, with a note. */
function readQuirks(blocks: Map<string, string[]>, record: AeroRecord, placed: Map<string, (AeroMount | undefined)[]>, notes: string[]): void {
  const unit = (blocks.get("quirks") ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  if (unit.length > 0) record.quirks = unit;
  const layout = equipmentBlocks(record.unitType, locationsOf(record).arcs.includes("FL"));
  const large = !isFighter(record.unitType);
  for (const q of (blocks.get("weaponquirks") ?? []).flatMap((line) => weaponQuirkOf(line) ?? [])) {
    const abbr = q.location.toUpperCase();
    const tag = layout.find((b) => b.abbr === abbr)?.tag.toLowerCase();
    const raw = tag === undefined ? [] : (blocks.get(tag) ?? []);
    const lines = raw.map(quirkName);
    // On a craft with weapon bays MegaMek counts each bay as a slot of its own, after the bay's first weapon.
    const slots = raw.flatMap((line, i): (number | undefined)[] => (large && /^(\(R\)\s*)?\(B\)/.test(line) ? [i, undefined] : [i]));
    const wanted = q.weapon.trim().toLowerCase();
    const at = slots[q.slot];
    const there = at !== undefined && lines[at] === wanted;
    const mount = placed.get(abbr)?.[there ? at : lines.indexOf(wanted)];
    if (!mount && large && / bay$/i.test(q.weapon)) {
      ((record.megamek ??= {}).bayQuirks ??= []).push(weaponQuirkWords(q));
      notes.push(`A weapon quirk (${q.id}) is on a whole weapon bay (${q.weapon} in ${q.location}); it is kept and written back, but not shown.`);
      continue;
    }
    if (!mount) {
      notes.push(noSuchWeaponNote(q));
      continue;
    }
    mount.quirks = [...(mount.quirks ?? []), q.id];
    if (!there) notes.push(`A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, but that slot does not hold it; it went to the first ${q.weapon} in ${q.location}. Check it.`);
  }
  if (unit.length > 0 || record.mounts.some((m) => m.quirks)) notes.push("The file's design quirks are kept and written back, but the aerospace pages do not show them yet.");
}
