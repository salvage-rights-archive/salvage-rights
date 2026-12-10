// Writing an AeroRecord as MegaMek's aerospace unit file (.blk): the inverse of rules/aero-blk-read.ts. What of the unit the file cannot hold is said
// in the warnings. A record that came from a file (`megamek` set) says again only what its file said; one made here is given MegaMek's usual tags.
import { SMALL_AEROSPACE_COCKPIT } from "../data/aero";
import { CREW_QUARTERS, locationsOf, vessel } from "./aero";
import type { AeroBay, AeroMegaMek, AeroMount, AeroRecord } from "./aero";
import {
  CARGO, CLAN_TECH_LEVELS, COUNT_TAGS, ENGINES, GRAV_DECKS, INFANTRY, OTHER_BAYS, QUARTERS, REPAIR, UNIT_BAYS, UNIT_TYPES, armorCodeOf, armorOrder,
  armorTypeOfCode, clanArmor, equipmentBlocks, freeSinks, fuelPerTon, gravDeckKind, isCapital, isCraft, isEscapePod, isFighter, isLifeboat, quartersTons, shotsPerTon,
} from "./aero-blk-shared";
import type { EquipmentBlock } from "./aero-blk-shared";
import { fighterLinkOf } from "./aero-omni";
import type { Catalog, EquipmentRow } from "./catalog";
import { decimal } from "./megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "./megamek/export-notes";
import { loadedAsOf, munitionName } from "./megamek/munitions";
import { machineGunArrayName, megamekName } from "./megamek/names";
import { quirkWarnings, unitQuirkWords, weaponQuirkWords, written } from "./megamek/quirks";
import type { WeaponQuirkLine } from "./megamek/quirks";
import { tidy } from "./walk";

type Put = (tag: string, ...lines: (string | number)[]) => void;

const isShuttle = (m: AeroMount) => /^dropshuttle-bay-/.test(m.equipmentId ?? "");

/** An aerospace record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toAeroBlk(record: AeroRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put: Put = (tag, ...lines) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const fresh = record.megamek === undefined;
  const mm: AeroMegaMek = record.megamek ?? {};
  const type = record.unitType;
  const fighter = isFighter(type);
  const word = UNIT_TYPES.find(([, t]) => t === type)?.[0];
  if (!word) warnings.push(`MegaMek has no unit type for "${type}", so it is written as an aerospace fighter.`);
  const chassisClan = record.techBase === "clan" || (record.techBase === "mixed" && mm.chassisClan === true);
  const sixArcs = locationsOf(record).arcs.includes("FL");

  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  const mixedWord = level >= 5 ? " Unofficial" : level === 4 ? " Experimental" : level === 3 ? " Advanced" : "";

  // Equipment first: the weapon quirks name its lines, and they come before it in the file.
  const layout = equipmentBlocks(type, sixArcs);
  const weaponQuirks: WeaponQuirkLine[] = [];
  const equipment = equipmentLines(record, layout, catalog, fresh, weaponQuirks, warnings);

  put("BlockVersion", 1);
  put("UnitType", word ?? "AeroSpaceFighter");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  if (mm.originalBuildYear !== undefined) put("originalBuildYear", mm.originalBuildYear);
  put("type", record.techBase === "mixed" ? `Mixed (${chassisClan ? "Clan" : "IS"} Chassis)${mixedWord}` : record.techBase === "clan" ? `Clan Level ${String(Math.max(2, level))}` : `IS Level ${String(level)}`);
  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  const quirkLines = [...(mm.bayQuirks ?? []), ...weaponQuirks.map(weaponQuirkWords)];
  if (quirkLines.length > 0) put("weaponQuirks", ...quirkLines);
  put("motion_type", record.shape === "spheroid" ? "Spheroid" : "Aerodyne");
  const transporters = transporterLines(record, catalog, mm, fresh, chassisClan, warnings);
  if (transporters.length > 0) put("transporters", ...transporters);

  put("SafeThrust", record.thrust.safe);
  if (fighter) {
    // Type 1 is the small cockpit: the record says whether the fighter has it now, and any other code of the file is kept.
    const held = mm.cockpitType === 1 && record.unitType === "aerospace-fighter" ? 0 : mm.cockpitType;
    const cockpit = record.cockpit === SMALL_AEROSPACE_COCKPIT.id ? 1 : held;
    if (cockpit !== undefined || fresh) put("cockpit_type", cockpit ?? 0);
    if (mm.vstol) put("vstol", 1);
  } else if (mm.collarType !== undefined) put("collartype", mm.collarType);

  const free = freeSinks(record);
  const sinks = record.heatSinks.count === 0 && mm.heatSinks !== undefined && mm.heatSinks < free ? mm.heatSinks : free + record.heatSinks.count;
  put("heatsinks", sinks);
  put("sink_type", record.heatSinks.type === "double" ? 1 : 0);
  const link = fighterLinkOf(record.omni);
  const podSinks = link ? record.heatSinks.count - link.baseHeatSinks : mm.podHeatSinks;
  if (podSinks !== undefined && podSinks > 0) put("omnipodheatsinks", podSinks);
  const perTon = fuelPerTon(record);
  if (perTon === undefined && record.fuelTons > 0) warnings.push("We have no fuel points figure for this unit, so the file says it has no fuel.");
  put("fuel", perTon === undefined ? 0 : Math.round(record.fuelTons * perTon));

  if (fighter) {
    const engine = ENGINES.find(([, id, clan]) => id === record.engine.type || clan === record.engine.type);
    const other = /^megamek-engine-(\d+)$/.exec(record.engine.type)?.[1];
    if (!engine && other === undefined) warnings.push(`The file has no code for the engine "${record.engine.type}", so it is written as a fusion engine.`);
    put("engine_type", engine?.[0] ?? Number(other ?? 0));
    const clanEngine = engine?.[2] !== undefined ? record.engine.type === engine[2] : (mm.clanEngine ?? chassisClan);
    if (mm.clanEngine !== undefined || clanEngine !== chassisClan) put("clan_engine", String(clanEngine));
  } else {
    if (record.engine.type !== "standard" && record.engine.type !== "station-keeping") warnings.push(`The file holds no engine choice for this unit, so "${record.engine.type}" is not in it.`);
    if (mm.engineCode !== undefined || fresh) put("engine_type", mm.engineCode ?? 1);
    if (mm.clanEngine !== undefined) put("clan_engine", String(mm.clanEngine));
  }

  writeArmorType(record, mm, fresh, chassisClan, put, warnings);
  if (mm.structureType !== undefined) put("internal_type", mm.structureType);
  if (mm.omni || link !== undefined || record.mounts.some((m) => m.pod)) put("omni", 1);

  const order = armorOrder(type, sixArcs);
  put("armor", ...order.map((location) => record.armor.points[location] ?? 0));
  for (const [location, points] of Object.entries(record.armor.points)) if (points > 0 && !order.includes(location)) warnings.push(`The armor in "${location}" is a location the file does not have, so it is not in it.`);

  for (const block of layout) put(block.tag, ...(equipment.get(block.tag) ?? []));

  if (!fighter) writeVessel(record, catalog, mm, fresh, put, warnings);
  put("tonnage", decimal(record.tons));
  if (mm.manualBv !== undefined) put("bv", mm.manualBv);

  const text = `${blocks.join("\n\n")}\n`;
  if (record.towing) warnings.push("The file does not say the vessel is built to tow.");
  if (record.fighterUnit) warnings.push("The file does not hold the fighter unit this one belongs to.");
  const named = record.mounts.filter((m) => !isLifeboat(m.equipmentId) && !isEscapePod(m.equipmentId) && !isShuttle(m) && m.ammunition !== true);
  warnings.push(...commonWarnings(record.year, named, catalog, text));
  warnings.push(...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? [])));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}

function writeArmorType(record: AeroRecord, mm: AeroMegaMek, fresh: boolean, chassisClan: boolean, put: Put, warnings: string[]): void {
  const { type, patchwork } = record.armor;
  if (patchwork && isFighter(record.unitType)) {
    put("armor_type", 7);
    if (mm.armorTechRating !== undefined) put("armor_tech_rating", mm.armorTechRating);
    if (mm.armorTechLevel !== undefined) put("armor_tech_level", mm.armorTechLevel);
    const raw = mm.patchwork ?? {};
    const places: [name: string, arc: string][] = [["Nose", "NO"], ["Left Wing", "LW"], ["Right Wing", "RW"], ["Aft", "AF"], ["Wings", ""], ["Fuselage", ""]];
    for (const [name, arc] of places) {
      const key = name.toLowerCase();
      const wanted = arc === "" ? undefined : (patchwork[arc] ?? type);
      const kept = raw[`${key}_armor_type`];
      const keptStill = kept !== undefined && (wanted === undefined || armorTypeOfCode(Number(kept), /clan/i.test(raw[`${key}_armor_tech`] ?? "")) === wanted);
      if (keptStill) {
        for (const part of ["type", "tech", "tech_rating"]) {
          const value = raw[`${key}_armor_${part}`];
          if (value !== undefined) put(`${name}_armor_${part}`, value);
        }
      } else if (wanted !== undefined) {
        put(`${name}_armor_type`, armorCodeOf(wanted, record.unitType) ?? 0);
        put(`${name}_armor_tech`, clanArmor(wanted) || (wanted === "standard" && chassisClan) ? "Clan" : "Inner Sphere");
      }
    }
    return;
  }
  const code = armorCodeOf(type, record.unitType, mm.armorCode);
  if (code === undefined) warnings.push(`The file has no code for the armor "${type}", so it is written as standard armor.`);
  const written = code ?? (isFighter(record.unitType) ? 0 : 41);
  put("armor_type", written);
  if (mm.armorTechRating !== undefined || fresh) put("armor_tech_rating", mm.armorTechRating ?? 0);
  const stored = mm.armorTechLevel;
  const keptClan = stored === undefined || stored < 0 ? chassisClan : CLAN_TECH_LEVELS.includes(stored);
  const still = code === undefined || armorTypeOfCode(written, keptClan) === type;
  if (stored !== undefined && still) put("armor_tech_level", stored);
  else if (fresh || !still) put("armor_tech_level", clanArmor(type) || (type === "standard" && chassisClan) ? 2 : 1);
}

/** The equipment blocks' lines, by tag. */
function equipmentLines(record: AeroRecord, layout: EquipmentBlock[], catalog: Catalog, fresh: boolean, weaponQuirks: WeaponQuirkLine[], warnings: string[]): Map<string, string[]> {
  const large = !isFighter(record.unitType);
  const rowOf = (m: AeroMount) => (m.equipmentId === null ? undefined : catalog.byId(m.equipmentId));
  const isAmmo = (m: AeroMount) => m.ammunition === true || rowOf(m)?.kind === "ammunition";
  const listed = record.mounts.filter((m) => !isShuttle(m) && !(large && (isLifeboat(m.equipmentId) || isEscapePod(m.equipmentId))));
  const spare = layout.find((b) => b.arc === "FU") ?? layout[layout.length - 1];
  const inBlock = new Map<string, AeroMount[]>(layout.map((b) => [b.tag, []]));
  for (const m of listed) {
    const block = layout.find((b) => b.arc === m.arc || b.rearArc === m.arc) ?? spare;
    if (!block) continue;
    if (block.arc !== m.arc && block.rearArc !== m.arc) warnings.push(`${m.name} is in "${m.arc}", an arc the file does not have, so it is written under ${block.tag.replace(" Equipment", "")}.`);
    inBlock.get(block.tag)?.push(m);
  }

  const out = new Map<string, string[]>();
  for (const block of layout) {
    const lines: string[] = [];
    out.set(block.tag, lines);
    const rearOf = (m: AeroMount) => m.aft === true || (block.rearArc !== undefined && m.arc === block.rearArc);

    // On a craft with weapon bays, a bay's items are written together: its first weapon marked "(B)", its ammunition after its weapons.
    const groups: { bay: string | undefined; mounts: AeroMount[] }[] = [];
    const byBay = new Map<string, AeroMount[]>();
    for (const m of inBlock.get(block.tag) ?? []) {
      const row = rowOf(m);
      const bay = !large ? undefined : (m.bay ?? (row?.kind === "weapon" ? `auto ${String(rearOf(m))} ${row.bayClass ?? ""}` : undefined));
      if (bay === undefined) {
        const last = groups[groups.length - 1];
        if (last) last.mounts.push(m);
        else groups.push({ bay: undefined, mounts: [m] });
        continue;
      }
      const held = byBay.get(bay);
      if (held) held.push(m);
      else {
        const mounts = [m];
        byBay.set(bay, mounts);
        groups.push({ bay, mounts });
      }
    }

    for (const group of groups) {
      const ammoLast = group.bay === undefined ? group.mounts : [...group.mounts.filter((m) => !isAmmo(m)), ...group.mounts.filter(isAmmo)];
      const first = group.bay === undefined ? undefined : ammoLast.find((m) => m.bay === group.bay || rowOf(m)?.kind === "weapon");
      for (const m of ammoLast) {
        // On a craft with weapon bays MegaMek counts each bay as a slot of its own, after the bay's first weapon.
        const slot = lines.length + (large ? lines.filter((l) => /^(\(R\)\s*)?\(B\)/.test(l)).length : 0);
        const at = lines.length;
        const starts = m === first && !isAmmo(m);
        for (const line of mountLines(m, record, catalog, large, fresh, warnings)) lines.push(`${rearOf(m) ? "(R) " : ""}${starts && lines.length === at ? "(B) " : ""}${line}`);
        const name = lines[at]?.replace(/^(\((R|B)\)\s*)+/, "").split(":")[0];
        if (name !== undefined) for (const id of m.quirks ?? []) if (written(id, "weapon")) weaponQuirks.push({ id, location: block.abbr, slot, weapon: name });
      }
    }
    for (const kept of record.megamek?.armorLines ?? []) if (kept.arc === block.arc) lines.push(kept.line);
  }
  const hull = spare ? out.get(spare.tag) : undefined;
  for (let i = 0; i < (record.systems?.["naval-c3"] ?? 0); i += 1) hull?.push("ISNC3");
  return out;
}

/** One mount as its line or lines, without the rear and bay marks. */
function mountLines(m: AeroMount, record: AeroRecord, catalog: Catalog, large: boolean, fresh: boolean, warnings: string[]): string[] {
  const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
  const pod = m.pod ? ":OMNI" : "";
  const sized = m.amount === undefined ? "" : `:SIZE:${decimal(m.amount)}`;
  if (!row) return [`${m.name}${pod}${m.ammunition ? "" : sized}${m.shots === undefined ? "" : `:${String(m.shots)}`}`];
  if (row.kind !== "ammunition") {
    const mounts = record.mounts.map((x) => ({ id: x.id, equipmentId: x.equipmentId, location: x.arc }));
    const name = machineGunArrayName({ id: m.id, equipmentId: m.equipmentId, location: m.arc }, mounts) ?? megamekName(row);
    return [`${name}${pod}${sized}${m.shots === undefined ? "" : `:${String(m.shots)}`}`];
  }
  const standard = loadedAsOf(m, row, record, catalog);
  const name = (standard ? munitionName(row, standard) : undefined) ?? megamekName(row);
  if (m.shots !== undefined || (large && fresh)) {
    const perTon = shotsPerTon(row, m.loadedAs ?? standard?.id, catalog);
    // The file's own count stands while it still weighs what the bin does.
    const unchanged = m.shots !== undefined && (perTon === undefined || m.amount === undefined || tidy(m.shots / perTon) === m.amount);
    const shots = unchanged ? m.shots : perTon === undefined ? undefined : Math.round((m.amount ?? 1) * perTon);
    if (shots !== undefined) return [`${name}${pod}:${String(shots)}`];
    warnings.push(`We do not know how many shots a ton of ${row.name} holds, so its count is not written.`);
    return [`${name}${pod}`];
  }
  const each = Math.max(1, row.tonsPerShot ?? 1);
  const tons = m.amount ?? each;
  const half = catalog.byId(row.id.replace(/-(is|clan)$/, "-half-$1"));
  const whole = Math.floor(tons / each);
  const left = tidy(tons - whole * each);
  const lines = Array.from({ length: whole }, () => `${name}${pod}`);
  if (half && left === 0.5) lines.push(`${halfName(half, name)}${pod}`);
  else if (left > 0) warnings.push(`${String(tons)} tons of ${row.name} cannot be written exactly: the file counts whole bins.`);
  return lines;
}

const halfName = (half: EquipmentRow, whole: string): string => (/\s*-\s*Full$/i.test(whole) ? whole.replace(/Full$/i, "Half") : megamekName(half));

function transporterLines(record: AeroRecord, catalog: Catalog, mm: AeroMegaMek, fresh: boolean, chassisClan: boolean, warnings: string[]): string[] {
  const lines: string[] = [];
  const used = new Set((record.bays ?? []).flatMap((b) => (b.number === undefined ? [] : [b.number])));
  let next = 1;
  const taken = new Set<number>();
  const numberOf = (b: AeroBay): number => {
    if (b.number !== undefined && !taken.has(b.number)) {
      taken.add(b.number);
      return b.number;
    }
    if (!fresh && b.number === undefined) return -1;
    while (used.has(next) || taken.has(next)) next += 1;
    taken.add(next);
    return next;
  };
  for (const bay of record.bays ?? []) {
    const pod = bay.pod ? ":omni" : "";
    const arts = bay.arts ? "arts" : "";
    const line = (keyword: string, size: number, platoon = "", bits = 0) => `${arts}${keyword}:${decimal(size)}:${String(bay.doors)}:${String(numberOf(bay))}:${platoon}:-1:${String(bits)}${pod}`;
    const unit = UNIT_BAYS.find(([, kind]) => kind === bay.kind);
    const other = OTHER_BAYS.find(([, kind]) => kind === bay.kind);
    const platoon = /^infantry-(\w+)$/.exec(bay.kind)?.[1];
    const armored = /^battle-armor(-is|-clan|-6)?$/.exec(bay.kind);
    if (unit) lines.push(line(unit[0], bay.capacity));
    else if (bay.kind === "cargo") {
      const cargo = CARGO.find(([, word]) => word === bay.cargo) ?? ["cargobay", undefined, 1];
      lines.push(line(cargo[0], bay.capacity * cargo[2]));
    } else if (other?.[0] === "troopspace") lines.push(`troopspace:${decimal(bay.capacity)}${pod}`);
    else if (other) lines.push(line(other[0], bay.capacity));
    else if (platoon && Object.hasOwn(INFANTRY, platoon)) lines.push(line("infantrybay", bay.capacity, INFANTRY[platoon]));
    else if (armored) lines.push(line("battlearmorbay", bay.capacity, "", armored[1] === "-clan" || (armored[1] === undefined && chassisClan) ? 2 : armored[1] === "-6" ? 1 : 0));
    else warnings.push(`MegaMek has no transporter for the bay "${bay.kind}", so it is not in the file.`);
  }
  for (const m of record.mounts) if (isShuttle(m)) lines.push(m.transporter ?? "dropshuttlebay:0.0:1:-1::-1:0");
  const systems = record.systems ?? {};
  for (let i = 0; i < (systems["docking-hardpoint"] ?? 0); i += 1) lines.push("dockingcollar");

  // Repair facilities are written as their file had them: their size and facing are not in the record.
  const kept = mm.transporters ?? [];
  const repairOf = (line: string) => REPAIR.find(([k]) => line.toLowerCase().replace(/^arts/, "").startsWith(`${k}:`))?.[1];
  const seen: Record<string, number> = {};
  for (const line of kept) {
    const system = repairOf(line);
    if (system !== undefined) {
      seen[system] = (seen[system] ?? 0) + 1;
      if ((seen[system] ?? 0) > (systems[system] ?? 0)) continue;
    }
    lines.push(line);
  }
  for (const [, system] of REPAIR) if ((systems[system] ?? 0) > (seen[system] ?? 0)) warnings.push("A naval repair facility added here is not in the file: we do not hold its size and facing. Add it in MegaMekLab.");

  lines.push(...quarterLines(record, catalog, mm, warnings));
  return lines;
}

function quarterLines(record: AeroRecord, catalog: Catalog, mm: AeroMegaMek, warnings: string[]): string[] {
  const quarters: Record<string, number> = {};
  for (const [key, people] of Object.entries(record.quarters ?? {})) quarters[CREW_QUARTERS[key] ?? key] = tidy((quarters[CREW_QUARTERS[key] ?? key] ?? 0) + people);
  const stored = mm.quarterLines ?? [];
  const keys = [...new Set(QUARTERS.map(([, key]) => key))];
  for (const key of Object.keys(quarters)) if (!keys.includes(key)) warnings.push(`MegaMek has no quarters for "${key}", so they are not in the file.`);
  const keyOf = (keyword: string) => QUARTERS.find(([k]) => k === keyword)?.[1];
  const line = (keyword: string, people: number, rest: string[]) => [keyword, decimal(people * quartersTons(keyOf(keyword) ?? "", catalog)), ...rest].join(":");
  const asStored = keys.every((key) => tidy(stored.filter((q) => keyOf(q.keyword) === key).reduce((sum, q) => sum + q.people, 0)) === tidy(quarters[key] ?? 0));
  if (asStored) return stored.map((q) => line(q.keyword, q.people, q.rest));
  const out: string[] = [];
  const plain = ["0", "-1", "", "-1", "0"];
  for (const key of keys) {
    let people = quarters[key] ?? 0;
    // Second class quarters the file called crew quarters stay crew quarters.
    if (key === "second-class") {
      const crew = Math.min(people, stored.filter((q) => q.keyword === "crewquarters").reduce((sum, q) => sum + q.people, 0));
      if (crew > 0) out.push(line("crewquarters", crew, plain));
      people = tidy(people - crew);
    }
    const keyword = QUARTERS.find(([, k]) => k === key)?.[0];
    if (keyword && people > 0) out.push(line(keyword, people, plain));
  }
  return out;
}

/** The tags only small craft and larger have. */
function writeVessel(record: AeroRecord, catalog: Catalog, mm: AeroMegaMek, fresh: boolean, put: Put, warnings: string[]): void {
  const systems = record.systems ?? {};
  const type = record.unitType;
  const derived = vessel(record, catalog);
  put("structural_integrity", record.si ?? derived?.si ?? 1);
  if (isCapital(type)) {
    const compact = (systems["sub-compact-kf-drive"] ?? 0) > 0;
    const core = compact ? 2 : mm.kfCore === 2 ? 1 : (mm.kfCore ?? (fresh && type === "warship" ? 1 : undefined));
    if (core !== undefined) put("kf_core", core);
    if (mm.jumpRange !== undefined) put("jump_range", mm.jumpRange);
    if ((systems["lithium-fusion-battery"] ?? 0) > 0) put("lithium-fusion", 1);
    if ((systems["hpg"] ?? 0) > 0) put("hpg", 1);
    const station = type === "space-station";
    const sail = station ? ((systems["jump-sail"] ?? 0) > 0 ? 1 : mm.sail !== undefined || fresh ? 0 : undefined) : (mm.sail ?? (fresh ? 1 : undefined));
    if (sail !== undefined) put("sail", sail);
    const decks = gravDecks(systems, mm.gravDecks ?? [], warnings);
    if (decks.length > 0) put("grav_decks", ...decks);
  }
  if (record.use !== undefined) put("designtype", record.use === "military" ? 1 : 0);
  else if (fresh) put("designtype", 0);
  if (record.crew === undefined) warnings.push("The unit has no crew set, so the file gives the minimum.");
  put("crew", record.crew ?? derived?.crew?.minimum ?? 0);
  const required = ["officers", "gunners", "passengers", "marines", "battlearmor", "otherpassenger"];
  for (const tag of COUNT_TAGS) {
    const n = mm.counts?.[tag] ?? (fresh && required.includes(tag) ? 0 : undefined);
    if (n !== undefined) put(tag, n);
  }
  put("life_boat", record.mounts.filter((m) => isLifeboat(m.equipmentId)).length);
  put("escape_pod", record.mounts.filter((m) => isEscapePod(m.equipmentId)).length);

  const said = ["docking-hardpoint", "lithium-fusion-battery", "hpg", "naval-c3", ...REPAIR.map(([, s]) => s), ...GRAV_DECKS.map(([k]) => k), "sub-compact-kf-drive", "jump-sail"];
  for (const [system, count] of Object.entries(systems)) if (count > 0 && !said.includes(system)) warnings.push(`The file does not hold the ship system "${system}".`);
  if (isCraft(type) && Object.keys(systems).some((s) => s !== "naval-c3" && s !== "docking-hardpoint")) warnings.push("Some of the ship systems are not written for this kind of unit.");
}

/** The grav decks' sizes: the file's while they still match the counts, else a size in each class. */
function gravDecks(systems: Record<string, number>, stored: number[], warnings: string[]): number[] {
  const matches = GRAV_DECKS.every(([kind]) => stored.filter((m) => gravDeckKind(m) === kind).length === (systems[kind] ?? 0));
  if (matches) return stored;
  const out = GRAV_DECKS.flatMap(([kind, metres]) => Array.from({ length: systems[kind] ?? 0 }, () => metres));
  if (out.length > 0) warnings.push("We hold no grav deck diameters, so the file gives 50, 150 or 300 meters by their size class.");
  return out;
}
