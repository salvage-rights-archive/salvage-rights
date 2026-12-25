// Writing a 'Mech record as a MegaMek/MegaMekLab unit file (.mtf). The header keys and their words are the ones MegaMek writes (checked on
// 2026-12-06 against the 4,295 files of mm-data); each location's lines are the record's own slot layout, with the fixed parts, the
// structure and armor slots and the items named as MegaMek names them. A resolved OmniMech configuration marks its pods "(OMNIPOD)".
// What reads it back is `fromMtf` (rules/mordel-files.ts); the corpus test checks that a file read, written and read again is the same.
import { EXTENDABLE_TURRET_IDS } from "../../data/extendable-turret";
import { SPACE_LAM } from "../../data/space-lam";
import { quirkOf } from "../quirks";
import { quirkWarnings, unitQuirkWords, weaponQuirkWords, written } from "./quirks";
import type { Catalog } from "../catalog";
import { ARMOR as ARMOR_TYPES, STRUCTURE_TYPES } from "../../data/chassis";
import { clanStructure } from "../case";
import { LOCATION_NAMES, arcLocation, armorTypeAt, donorTons, engineRatingOf, industrialRulesOf, layout, maxArmor, patchworkActive, rearArmorOwnMaximum, splitOf, walkMP } from "../mech";
import { REAR_ARMOR_OWN_MAXIMUM, alternativeRulesUsed } from "../../data/alternative-rules";
import { rulesetOf } from "../../data/rulesets";
import { QUAD_LAM } from "../../data/quad-lam";
import type { LocationCode, MechRecord, Mount } from "../mech";
import { altNameFacing } from "../alt-names";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "./export-notes";
import { loadedAsOf, munitionName } from "./munitions";
import { machineGunArrayName, megamekName } from "./names";

const title = (id: string) =>
  id
    .replace(/-(clan|is)$/, "")
    .split("-")
    .map((w) => (w.length <= 3 && w !== "duty" ? w.toUpperCase() : w[0]?.toUpperCase() + w.slice(1)))
    .join(" ");

/** Our part ids to the words MegaMek writes; an id not listed is written as its title-cased words. */
const ENGINE: Record<string, string> = { standard: "Fusion", xl: "XL", "xl-clan": "XL", light: "Light", compact: "Compact", xxl: "XXL", "xxl-clan": "XXL", ice: "ICE", "fuel-cell": "Fuel Cell", fission: "Fission", large: "Large Fusion", "large-xl": "Large XL", "large-xl-clan": "Large XL", "large-xxl": "Large XXL", "large-xxl-clan": "Large XXL", "large-ice": "Large ICE", "large-light": "Large Light" };
const GYRO: Record<string, string> = { standard: "Standard Gyro", compact: "Compact Gyro", "heavy-duty": "Heavy Duty Gyro", xl: "XL Gyro", superheavy: "Superheavy Gyro", none: "None" };
const COCKPIT: Record<string, string> = {
  standard: "Standard Cockpit",
  small: "Small Cockpit",
  "torso-mounted": "Torso-Mounted Cockpit",
  vrpp: "Virtual Reality Piloting Pod",
  industrial: "Industrial Cockpit",
  // MegaMek has no name for an industrial cockpit with advanced fire control: on industrial structure a standard cockpit is one.
  "industrial-afc": "Standard Cockpit",
  primitive: "Primitive Cockpit",
  "primitive-industrial": "Primitive Industrial Cockpit",
  superheavy: "Superheavy Cockpit",
  "superheavy-tripod": "Superheavy Tripod Cockpit",
  "superheavy-industrial": "Superheavy Industrial Cockpit",
  tripod: "Tripod Cockpit",
  quadvee: "QuadVee Cockpit",
  interface: "Interface Cockpit",
  "interface-clan": "Interface Cockpit",
};
const STRUCTURE: Record<string, string> = { standard: "Standard", "endo-steel": "Endo Steel", "endo-steel-clan": "Endo Steel", composite: "Composite", "endo-composite": "Endo-Composite", "endo-composite-clan": "Endo-Composite", reinforced: "Reinforced", industrial: "Industrial", "prototype-endo-steel": "Endo Steel Prototype" };
const ARMOR: Record<string, string> = {
  standard: "Standard",
  "ferro-fibrous": "Ferro-Fibrous",
  "ferro-fibrous-clan": "Ferro-Fibrous",
  "light-ferro-fibrous": "Light Ferro-Fibrous",
  "heavy-ferro-fibrous": "Heavy Ferro-Fibrous",
  stealth: "Stealth",
  hardened: "Hardened",
  "ferro-lamellor": "Ferro-Lamellor",
  "laser-reflective": "Reflective",
  "laser-reflective-clan": "Reflective",
  reactive: "Reactive",
  "reactive-clan": "Reactive",
  "anti-penetrative-ablation": "Anti-Penetrative Ablation",
  "ballistic-reinforced": "Ballistic-Reinforced",
  "heat-dissipating": "Heat-Dissipating",
  "impact-resistant": "Impact-Resistant",
  commercial: "Commercial",
  primitive: "Primitive",
  industrial: "Industrial",
  "prototype-ferro-fibrous": "Ferro-Fibrous Prototype",
};
const MYOMER: Record<string, string> = { tsm: "Triple-Strength", "industrial-tsm": "Industrial Triple-Strength", "super-cooled": "Super-Cooled" };
const HEAT_SINKS: Record<string, string> = { single: "Single", double: "IS Double", "double-clan": "Clan Double", compact: "Compact", laser: "Laser" };
const CONFIG: Record<string, string> = { biped: "Biped", quad: "Quad", tripod: "Tripod", lam: "LAM", "bimodal-lam": "LAM", quadvee: "QuadVee" };

const word = (table: Record<string, string>, id: string) => (Object.hasOwn(table, id) ? (table[id] ?? title(id)) : title(id));
const clanPart = (id: string, record: MechRecord) => id.endsWith("-clan") || (record.techBase === "clan" && !id.endsWith("-is"));
/** Armor MegaMek has under one tech base only, where the books give it both (MegaMek's heat-dissipating armor is the Inner Sphere's). */
const MEGAMEK_ARMOR_BASE: Record<string, "inner-sphere" | "clan"> = { "heat-dissipating": "inner-sphere" };
/** Whether an armor type is written as the Clans': its one tech base where it has one (Clan ferro-lamellor on an Inner Sphere 'Mech), else the unit's. */
const clanArmor = (type: string, record: MechRecord): boolean => {
  const base = MEGAMEK_ARMOR_BASE[type] ?? ARMOR_TYPES.types[type]?.techBase;
  return base === "clan" ? true : base === "inner-sphere" ? false : clanPart(type, record);
};

/** Why a 'Mech may not go to MegaMek at all, or undefined. MegaMek has no six-legged body, so a hexapod (data/hexapod.ts) is never exported
 * (owner, 2026-12-17): a quad file would drop its middle legs and change its structure. */
export function mtfBlocked(record: Pick<MechRecord, "configuration" | "mounts" | "heavierStructure">): string | undefined {
  if (record.heavierStructure !== undefined) return "MegaMek has no Heavier Internal Structure, so a 'Mech with it cannot be downloaded for MegaMekLab.";
  if (record.configuration === "hexapod") return "MegaMek has no six-legged body, so a hexapod cannot be downloaded for MegaMekLab.";
  if (record.configuration === "armless-tripod") return "MegaMek has no tripod without arms and side torsos, so this one cannot be downloaded for MegaMekLab.";
  if (record.configuration === QUAD_LAM) return "MegaMek has no four-legged Land-Air 'Mech, so this one cannot be downloaded for MegaMekLab.";
  if (record.configuration === SPACE_LAM) return "MegaMek has no Space Land-Air 'Mech, so this one cannot be downloaded for MegaMekLab.";
  if (/narrow-hull$/.test(record.configuration)) return "MegaMek has no narrow hull, so a 'Mech with one cannot be downloaded for MegaMekLab.";
  const turrets: readonly string[] = EXTENDABLE_TURRET_IDS;
  if (record.mounts.some((m) => turrets.includes(m.equipmentId ?? ""))) return "MegaMek has no extendable turret, so a 'Mech that mounts one cannot be downloaded for MegaMekLab.";
  return undefined;
}

/** The order MegaMek writes the locations in, for each body. */
const ORDER: Record<string, LocationCode[]> = {
  biped: ["LA", "RA", "LT", "RT", "CT", "HD", "LL", "RL"],
  quad: ["FLL", "FRL", "LT", "RT", "CT", "HD", "RLL", "RRL"],
  tripod: ["LA", "RA", "LT", "RT", "CT", "HD", "LL", "RL", "CL"],
};
/** The armor keys MegaMek writes, front then the rear facings. */
const REAR_KEYS: Partial<Record<LocationCode, string>> = { LT: "RTL", RT: "RTR", CT: "RTC" };

/** A fixed part's slot as MegaMek writes it: every engine slot is "Fusion Engine", every gyro slot "Gyro", every cockpit slot "Cockpit". */
function fixedLine(label: string): string {
  if (/engine/i.test(label)) return "Fusion Engine";
  if (/gyro/i.test(label)) return "Gyro";
  if (/cockpit/i.test(label)) return "Cockpit";
  return label;
}

export function toMtf(record: MechRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const blocked = mtfBlocked(record);
  if (blocked !== undefined) throw new Error(blocked);
  const body = ORDER[record.configuration] ? record.configuration : /quad/.test(record.configuration) ? "quad" : "biped";
  const locations = ORDER[body] ?? [];
  const omni = record.omni !== undefined;
  const pods = new Set(omni ? record.mounts.filter((m) => !(record.omni?.baseMountIds ?? []).includes(m.id)).map((m) => m.id) : []);
  const mounts = new Map(record.mounts.map((m) => [m.id, m]));
  const clan = record.techBase === "clan";
  const ch = record.chassis;
  const engineClan = ch.engine.type.endsWith("-clan");
  const lines: string[] = [];
  const put = (k: string, v: string | number) => lines.push(`${k}:${String(v)}`);

  put("generator", "Salvage Rights");
  put("chassis", record.name.chassis);
  put("model", record.name.model);
  lines.push("");
  put("Config", `${word(CONFIG, record.configuration)}${omni ? " OmniMek" : record.frankenmech ? " FrankenMek" : ""}`);
  // A mixed unit with no chassis base on record (built here) has its internal structure's: MegaMek gives automatic Clan CASE by it.
  const base = ch.base ?? (clanStructure(record) ? "clan" : "inner-sphere");
  put("techbase", record.techBase === "mixed" ? `Mixed (${base === "clan" ? "Clan" : "IS"} Chassis)` : clan ? "Clan" : "Inner Sphere");
  put("era", record.year ?? NO_YEAR);
  put("rules level", MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2);
  lines.push("");
  for (const q of record.quirks ?? []) if (written(q.id, "unit")) put("quirk", unitQuirkWords(q));
  // A weapon quirk names the weapon's slot, so a weapon with none cannot carry its quirks into the file.
  const unplaced: string[] = [];
  for (const m of record.mounts) {
    if (m.location === null || m.slot === null) {
      for (const id of m.quirks ?? []) if (written(id, "weapon")) unplaced.push(`${quirkOf(id, "weapon", record.customQuirks)?.name ?? id} on ${m.name} is not in the file: the weapon is not placed.`);
      continue;
    }
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    // A split weapon is named by one of its parts, as MegaMek does: the torso of an arm and torso, the side torso of the two torsos.
    const split = splitOf(m);
    const part = split && (arcLocation(m) === split.location || m.location === "CT") ? split : { location: m.location, slot: m.slot };
    for (const id of m.quirks ?? []) if (written(id, "weapon")) put("weaponquirk", weaponQuirkWords({ id, location: part.location, slot: part.slot, weapon: row ? megamekName(row) : m.name }));
  }
  lines.push("");
  put("mass", record.tons);
  // MegaMek keeps the engine as built: a Primitive 'Mech's is a fifth above the rating of its speed (IO:AE p.117).
  put("engine", `${String(engineRatingOf(record))} ${word(ENGINE, ch.engine.type)}${engineClan ? " (Clan) Engine" : " Engine(IS)"}`);
  const structureWords = (type: string, clanType: boolean) => `${clanType ? "Clan" : "IS"} ${word(STRUCTURE, type)}`;
  const chassisClan = (type: string) => (clanPart(type, record) && type !== "standard") || clan;
  // A FrankenMech's hybrid structure: "structure:Hybrid", then each location's type and its donor's tons (Campaign Operations p.213).
  const hybrid = Object.keys(record.frankenmech?.structures ?? {}).length > 0;
  if (hybrid) {
    put("structure", "Hybrid");
    for (const loc of locations) {
      const type = record.frankenmech?.structures?.[loc] ?? ch.structure;
      put(`${loc} structure`, `${type === "standard" ? "Standard" : structureWords(type, chassisClan(type))}:${String(donorTons(record, loc))}`);
    }
  } else {
    // Standard structure is the same on either tech base: written bare unless the record names its base.
    put("structure", ch.structure === "standard" && ch.structureTech === undefined ? "Standard" : structureWords(ch.structure, chassisClan(ch.structure)));
    // A FrankenMech of one structure type still gives each location its donor's tons.
    if (record.frankenmech) for (const loc of locations) put(`${loc} structure`, donorTons(record, loc));
  }
  put("myomer", MYOMER[ch.myomer] ?? "Standard");
  put("gyro", word(GYRO, ch.gyro));
  // A standard cockpit with a Cockpit Command Console in the head is MegaMek's "Command Console" cockpit.
  const console_ = ch.cockpit === "standard" || ch.cockpit === "industrial-afc" ? record.mounts.find((m) => m.location === "HD" && m.equipmentId?.startsWith("cockpit-command-console")) : undefined;
  put("cockpit", console_ ? "Command Console" : word(COCKPIT, ch.cockpit));
  const holds = (stem: RegExp) => record.mounts.some((m) => stem.test(m.equipmentId ?? ""));
  if (holds(/^full-head-ejection-system-/)) put("ejection", "Full Head Ejection System");
  if (holds(/^risc-heat-sink-override-kit-/)) put("heat sink kit", "RISC Heat Sink Override Kit");
  if (record.configuration === "lam" || record.configuration === "bimodal-lam") put("lam", record.configuration === "lam" ? "Standard" : "Bimodal");
  if (record.configuration === "quadvee") put("motive", holds(/^wheels-/) ? "Wheel" : "Track");
  lines.push("");
  put("heat sinks", `${String(ch.heatSinks.count)} ${word(HEAT_SINKS, ch.heatSinks.type)}`);
  if (omni && record.omni) put("base chassis heat sinks", record.omni.baseHeatSinks);
  const jump = record.mounts.filter((m) => m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "jump-jet").length;
  put("walk mp", walkMP(record) ?? 0);
  put("jump mp", jump);
  lines.push("");
  // An IndustrialMech's book calls the standard armor "Heavy Industrial" (TechManual p.72), and MegaMek lists it by that name.
  const armorWords = (type: string) => `${industrialRulesOf(record)?.armorNames[type] ?? word(ARMOR, type)}(${clanArmor(type, record) ? "Clan" : "Inner Sphere"})`;
  // Patchwork armor: "armor:Patchwork", then each location's type before its points (Tactical Operations: AUE p.189).
  const patchwork = patchworkActive(record);
  put("armor", patchwork ? "Patchwork" : armorWords(ch.armorType));
  for (const loc of locations) {
    const type = armorTypeAt(record, loc);
    const points = record.armor[loc]?.front ?? 0;
    put(`${loc} armor`, patchwork ? `${clanArmor(type, record) ? "Clan" : "IS"} ${armorWords(type)}:${String(points)}` : points);
  }
  for (const loc of ["LT", "RT", "CT"] as const) put(`${REAR_KEYS[loc] ?? loc} armor`, record.armor[loc]?.rear ?? 0);
  lines.push("");

  // The weapons list: one line a weapon, "Name, Location".
  const weapons = record.mounts.filter((m) => m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "weapon");
  put("Weapons", weapons.length);
  for (const m of weapons) if (m.location !== null) lines.push(`${m.name}${m.rear ? " (R)" : ""}, ${LOCATION_NAMES[m.location]}`);
  lines.push("");

  const placed = layout(record, catalog.factsOf);
  // An armored component linked to an item is written as that item's "(ARMORED)" mark, as MegaMek does; it takes no line of its own.
  const armoredIds = new Set(record.mounts.flatMap((m) => (m.equipmentId?.startsWith("armored-component") && m.linkedTo !== undefined ? [m.linkedTo] : [])));
  const itemLine = (m: Mount): string => {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (m.part === "structure" && hybrid) {
      // A hybrid structure's slot keeps its donor's type, which the mount's name gives.
      const type = Object.keys(STRUCTURE_TYPES.types).find((id) => STRUCTURE_TYPES.types[id]?.name === m.name) ?? ch.structure;
      return structureWords(type, m.techBase === "clan");
    }
    if (m.part) {
      const type = m.part === "structure" ? ch.structure : ((m.armorFor ?? m.location) === null ? ch.armorType : (record.patchwork?.[m.armorFor ?? m.location ?? "CT"] ?? ch.armorType));
      const words = m.part === "structure" ? word(STRUCTURE, type) : word(ARMOR, type);
      if (m.part === "armor" && type !== "standard") return `${clanArmor(type, record) ? "Clan" : "IS"} ${words}`;
      return `${clanPart(type, record) && type !== "standard" ? "Clan" : clan ? "Clan" : "IS"} ${words}`;
    }
    // The Command Console is the second "Cockpit" line of MegaMek's "Command Console" cockpit.
    if (m === console_) return "Cockpit";
    const turret = m.linkedTo !== undefined && (mounts.get(m.linkedTo)?.equipmentId?.startsWith("battlemech-turret-") ?? false) && !m.equipmentId?.startsWith("armored-component");
    const size = m.amount !== undefined && row?.amount !== undefined ? `:SIZE:${Number.isInteger(m.amount) ? m.amount.toFixed(1) : String(m.amount)}` : "";
    // An item MegaMek names by the way its parts face (the chain drape's cape, apron or poncho) takes that name, which says the facing for it.
    const facing = row ? altNameFacing("megamek", row.id, record.mounts.flatMap((x) => (x.equipmentId === row.id && x.rear && x.location !== null ? [x.location] : []))) : undefined;
    // A special munition's bin is named by the launcher it is loaded for ("IS Ammo LRM-15 Artemis-capable"): MegaMek has an item for each.
    const standard = row?.kind === "ammunition" ? loadedAsOf(m, row, record, catalog) : undefined;
    const munition = row && standard ? munitionName(row, standard) : undefined;
    return `${facing ?? munition ?? machineGunArrayName(m, record.mounts) ?? (row ? megamekName(row) : m.name)}${m.rear && facing === undefined ? " (R)" : ""}${turret ? " (T)" : ""}${pods.has(m.id) ? " (OMNIPOD)" : ""}${size}${armoredIds.has(m.id) ? " (ARMORED)" : ""}`;
  };
  // Armored slots of the fixed parts (engine, gyro, cockpit, actuators): an armored component linked to no item stands for that many slots of the part
  // its `armors` names, in its location. MegaMek marks each such slot's line "(ARMORED)"; the first slots of the part get the marks.
  const armoredFixed = new Map<string, number>();
  for (const m of record.mounts) {
    if (!m.equipmentId?.startsWith("armored-component") || m.linkedTo !== undefined || m.armors === undefined || m.location === null) continue;
    const key = `${m.location}|${m.armors.toLowerCase()}`;
    armoredFixed.set(key, (armoredFixed.get(key) ?? 0) + Math.max(1, m.amount ?? 1));
  }
  for (const loc of locations) {
    lines.push(`${LOCATION_NAMES[loc]}:`);
    for (const cell of placed.slots[loc] ?? []) {
      if (cell.kind === "fixed") {
        const line = fixedLine(cell.label);
        const key = `${loc}|${line.toLowerCase()}`;
        const left = armoredFixed.get(key) ?? 0;
        if (left > 0) armoredFixed.set(key, left - 1);
        lines.push(left > 0 ? `${line} (ARMORED)` : line);
      } else if (cell.kind === "mount" && cell.mountId !== undefined) {
        const m = mounts.get(cell.mountId);
        // The Command Console's line is a "Cockpit" line too: an armored cockpit slot the fixed cockpit had no room for is its.
        const consoleKey = `${loc}|cockpit`;
        const consoleArmored = m !== undefined && m === console_ && (armoredFixed.get(consoleKey) ?? 0) > 0;
        if (consoleArmored) armoredFixed.set(consoleKey, (armoredFixed.get(consoleKey) ?? 0) - 1);
        // A superheavy's cell holding two items is one line, "A|B".
        const held = (cell.packed?.mountIds ?? []).flatMap((id) => (id === m?.id ? [] : [mounts.get(id) ?? []].flat()));
        lines.push(m ? [`${itemLine(m)}${consoleArmored ? " (ARMORED)" : ""}`, ...held.map(itemLine)].join("|") : "-Empty-");
      } else lines.push("-Empty-");
    }
    lines.push("");
  }
  // The unit's history, one line a key as MegaMek writes it.
  for (const key of ["overview", "capabilities", "deployment", "variants", "notables"] as const) {
    const text = record.notes[key];
    if (text?.trim()) put(key, text.replace(/\s*\n\s*/g, " "));
  }
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.mtf`;
  const text = `${lines.join("\n").replace(/\n{3,}/g, "\n\n")}\n`;
  return { fileName, text, warnings: [...commonWarnings(record.year, record.mounts, catalog, text), ...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? []), record.customQuirks), ...new Set(unplaced), ...rearArmorWarnings(record), ...powerPackWarnings(record)] };
}

/** A .mtf holds one engine: the packs on the shelf of a reverse OmniMech (rules/power-packs.ts) stay behind. */
const powerPackWarnings = (record: MechRecord): string[] =>
  (record.powerPacks ?? []).filter((pack) => pack.stored !== undefined).map((pack) => `Power pack not written: ${pack.name}. The file holds the 'Mech with the installed pack; install another to export it.`);

/** What the file cannot carry of the rear torso armor rule (data/alternative-rules.ts): a .mtf has no key for an alternative rule, and MegaMek holds a torso's front and rear to one maximum between
 * them. A design that uses the alternative rule is told the file drops it; a design whose torso passes the shared maximum, by that rule or by its edition's book, is told which. */
function rearArmorWarnings(record: MechRecord): string[] {
  const ruleset = rulesetOf(record.editionId);
  const used = alternativeRulesUsed(ruleset, record).filter((rule) => rule.id === REAR_ARMOR_OWN_MAXIMUM);
  const max = maxArmor(record);
  const over = rearArmorOwnMaximum(record) ? (["CT", "LT", "RT"] as const).filter((loc) => (record.armor[loc]?.front ?? 0) + (record.armor[loc]?.rear ?? 0) > (max[loc] ?? Infinity)) : [];
  const out = used.map((rule) => `Alternative rule not written: ${rule.label} (${rule.book}, p. ${String(rule.page)}). The file has no place for it.`);
  if (over.length > 0) out.push(`MegaMek gives a torso's front and rear armor one maximum between them and will report this unit's armor as over it: ${over.map((loc) => LOCATION_NAMES[loc]).join(", ")}.`);
  return out;
}
