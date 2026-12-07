// Writing a 'Mech record as a MegaMek/MegaMekLab unit file (.mtf). The header keys and their words are the ones MegaMek writes (checked on
// 2026-12-06 against the 4,295 files of mm-data); each location's lines are the record's own slot layout, with the fixed parts, the
// structure and armor slots and the items named as MegaMek names them. A resolved OmniMech configuration marks its pods "(OMNIPOD)".
// What reads it back is `fromMtf` (rules/mordel-files.ts); the corpus test checks that a file read, written and read again is the same.
import type { Catalog } from "../catalog";
import { LOCATION_NAMES, layout, walkMP } from "../mech";
import type { LocationCode, MechRecord, Mount } from "../mech";
import { megamekName } from "./names";

const title = (id: string) =>
  id
    .replace(/-(clan|is)$/, "")
    .split("-")
    .map((w) => (w.length <= 3 && w !== "duty" ? w.toUpperCase() : w[0]?.toUpperCase() + w.slice(1)))
    .join(" ");

/** Our part ids to the words MegaMek writes; an id not listed is written as its title-cased words. */
const ENGINE: Record<string, string> = { standard: "Fusion", xl: "XL", "xl-clan": "XL", light: "Light", compact: "Compact", xxl: "XXL", "xxl-clan": "XXL", ice: "ICE", "fuel-cell": "Fuel Cell", fission: "Fission" };
const GYRO: Record<string, string> = { standard: "Standard Gyro", compact: "Compact Gyro", "heavy-duty": "Heavy Duty Gyro", xl: "XL Gyro", superheavy: "Superheavy Gyro", none: "None" };
const COCKPIT: Record<string, string> = {
  standard: "Standard Cockpit",
  small: "Small Cockpit",
  "torso-mounted": "Torso-Mounted Cockpit",
  vrpp: "Virtual Reality Piloting Pod",
  industrial: "Industrial Cockpit",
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
const STRUCTURE: Record<string, string> = { standard: "Standard", "endo-steel": "Endo Steel", "endo-steel-clan": "Endo Steel", composite: "Composite", "endo-composite": "Endo-Composite", "endo-composite-clan": "Endo-Composite", reinforced: "Reinforced", industrial: "Industrial" };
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
};
const MYOMER: Record<string, string> = { tsm: "Triple-Strength", "industrial-tsm": "Industrial Triple-Strength", "super-cooled": "Super-Cooled" };
const HEAT_SINKS: Record<string, string> = { single: "Single", double: "IS Double", "double-clan": "Clan Double", compact: "Compact", laser: "Laser" };
const CONFIG: Record<string, string> = { biped: "Biped", quad: "Quad", tripod: "Tripod", lam: "LAM", "bimodal-lam": "LAM", quadvee: "QuadVee" };
const LEVEL: Record<string, number> = { introductory: 1, standard: 2, advanced: 3, experimental: 4, unofficial: 5 };

const word = (table: Record<string, string>, id: string) => (Object.hasOwn(table, id) ? (table[id] ?? title(id)) : title(id));
const clanPart = (id: string, record: MechRecord) => id.endsWith("-clan") || (record.techBase === "clan" && !id.endsWith("-is"));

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

export function toMtf(record: MechRecord, catalog: Catalog): { fileName: string; text: string } {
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
  put("Config", `${word(CONFIG, record.configuration)}${omni ? " OmniMek" : ""}`);
  put("techbase", record.techBase === "mixed" ? "Mixed (IS Chassis)" : clan ? "Clan" : "Inner Sphere");
  if (record.year !== null) put("era", record.year);
  put("rules level", LEVEL[record.rulesLevel ?? "standard"] ?? 2);
  lines.push("");
  put("mass", record.tons);
  put("engine", `${String(ch.engine.rating)} ${word(ENGINE, ch.engine.type)}${engineClan ? " (Clan) Engine" : " Engine(IS)"}`);
  put("structure", `${clanPart(ch.structure, record) && ch.structure !== "standard" ? "Clan" : clan ? "Clan" : "IS"} ${word(STRUCTURE, ch.structure)}`);
  put("myomer", MYOMER[ch.myomer] ?? "Standard");
  put("gyro", word(GYRO, ch.gyro));
  put("cockpit", word(COCKPIT, ch.cockpit));
  lines.push("");
  put("heat sinks", `${String(ch.heatSinks.count)} ${word(HEAT_SINKS, ch.heatSinks.type)}`);
  if (omni && record.omni) put("base chassis heat sinks", record.omni.baseHeatSinks);
  const jump = record.mounts.filter((m) => m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "jump-jet").length;
  put("walk mp", walkMP(record) ?? 0);
  put("jump mp", jump);
  lines.push("");
  put("armor", `${word(ARMOR, ch.armorType)}(${clanPart(ch.armorType, record) ? "Clan" : "Inner Sphere"})`);
  for (const loc of locations) put(`${loc} armor`, record.armor[loc]?.front ?? 0);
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
    if (m.part) {
      const type = m.part === "structure" ? ch.structure : ((m.armorFor ?? m.location) === null ? ch.armorType : (record.patchwork?.[m.armorFor ?? m.location ?? "CT"] ?? ch.armorType));
      const words = m.part === "structure" ? word(STRUCTURE, type) : word(ARMOR, type);
      return `${clanPart(type, record) && type !== "standard" ? "Clan" : clan ? "Clan" : "IS"} ${words}`;
    }
    return `${row ? megamekName(row) : m.name}${m.rear ? " (R)" : ""}${pods.has(m.id) ? " (OMNIPOD)" : ""}${armoredIds.has(m.id) ? " (ARMORED)" : ""}`;
  };
  for (const loc of locations) {
    lines.push(`${LOCATION_NAMES[loc]}:`);
    for (const cell of placed.slots[loc] ?? []) {
      if (cell.kind === "fixed") lines.push(fixedLine(cell.label));
      else if (cell.kind === "mount" && cell.mountId !== undefined) {
        const m = mounts.get(cell.mountId);
        lines.push(m ? itemLine(m) : "-Empty-");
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
  return { fileName, text: `${lines.join("\n").replace(/\n{3,}/g, "\n\n")}\n` };
}
