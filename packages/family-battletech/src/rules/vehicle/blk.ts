// Reading and writing the vehicle file (.blk) of MegaMek, MegaMekLab and a mordel.net unit page: MegaMek's block format, one <Tag> ... </Tag>
// block per fact. `toBlk` writes what `fromBlk` reads (the corpus test checks that a file read, written and read again is the same). The blocks are turned into the shape of Mordel's own API answer for a combat vehicle and read by `fromMordelVehicle`, so a file and
// the API give the same record and the same notes. The tags and codes read were checked on 2026-12-06 against the files of cv 1, 40, 70, 148,
// 222, 317, 704 and 1147 and the API's answer for the same units. Nothing here throws whatever it is given; what it cannot read is said in a
// note and left for the rules check.
import { ARMOR, VEHICULAR_STEALTH } from "../../data/chassis";
import { LARGE_VEHICLE_ENGINE } from "../../data/vehicle";
import type { Catalog, EquipmentRow } from "../catalog";
import { CARGO_BAYS, decimal, readBlocks } from "../megamek/blocks";
import { machineGunArrayName, megamekName, megamekRow, spellings } from "../megamek/names";
import { loadedAsOf, munitionName, standardAmmoOf } from "../megamek/munitions";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "../megamek/export-notes";
import { noSuchWeaponNote, quirkWarnings, unitQuirkOf, unitQuirkWords, weaponQuirkOf, weaponQuirkWords, written } from "../megamek/quirks";
import type { WeaponQuirkLine } from "../megamek/quirks";
import type { TechBase } from "../mech";
import { fromMordelVehicle } from "./mordel";
import type { VehicleMordelImport } from "./mordel";
import { TURRET_ITEMS, armorLocations, energyHeat, freeHeatSinks, isFlatbed, turretOptions } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";
import { own, stemOf } from "../walk";

type Json = Record<string, unknown>;

/** MegaMek's engine codes in a .blk file (0, 1 and 2 checked against the API: fusion, internal combustion, XL), as Mordel's words. */
const ENGINE_CODES: Record<string, string> = { "0": "Fusion", "1": "Internal Combustion", "2": "XL", "3": "XXL", "4": "Light", "5": "Compact", "6": "Fuel Cell", "7": "Fission", "8": "None" };
/** MegaMek's armor codes (its EquipmentType T_ARMOR_ numbers; 1 and 6 checked against the API: Ferro-Fibrous, Heavy Ferro-Fibrous), as Mordel's
 * words. 22 is the vehicles' stealth armor (TO:AUE p. 92), not the 'Mech kind (8). 43 to 51 are a support vehicle's armor by its barrier rating,
 * which a combat vehicle does not wear: left unknown, so the note says so. */
const ARMOR_CODES: Record<string, string> = {
  "0": "Standard",
  "1": "Ferro-Fibrous",
  "2": "Reactive",
  "3": "Laser-Reflective",
  "4": "Hardened",
  "5": "Light Ferro-Fibrous",
  "6": "Heavy Ferro-Fibrous",
  "8": "Stealth",
  "9": "Ferro-Fibrous Prototype",
  "10": "Commercial",
  "14": "Industrial",
  "15": "Heavy Industrial",
  "16": "Ferro-Lamellor",
  "17": "Primitive",
  "22": "Vehicular Stealth",
  "23": "Anti-Penetrative Ablation",
  "24": "Heat-Dissipating",
  "25": "Impact-Resistant",
  "26": "Ballistic-Reinforced",
};
/** MegaMek tech levels that are Clan ones (TechConstants: the even codes from 2 up). */
const CLAN_TECH_CODES = new Set(["2", "4", "6", "8"]);
/** The armor tech levels of a vehicle file that are Clan ones: 2, 6, 8 and 10 (TW, Advanced, Experimental, Unofficial), the only ones Clan vehicle files carry. */
const CLAN_ARMOR_LEVELS = new Set(["2", "6", "8", "10"]);
/** The equipment blocks and Mordel's location codes for them. */
const SECTIONS: [string, string][] = [
  ["front equipment", "FR"],
  ["right equipment", "RS"],
  ["left equipment", "LS"],
  ["rear equipment", "RR"],
  // A super-heavy vehicle's facings (TO:AUE p. 190).
  ["front right equipment", "FRRS"],
  ["front left equipment", "FRLS"],
  ["rear right equipment", "RRRS"],
  ["rear left equipment", "RRLS"],
  ["turret equipment", "TU"],
  ["front turret equipment", "TU"],
  ["rear turret equipment", "TU2"],
  ["rotor equipment", "RO"],
  ["body equipment", "BD"],
];

/** MegaMek's location abbreviations as its <weaponQuirks> lines use them (a vehicle with two turrets names them front and rear; a
 * VTOL's turret is its chin turret), each with its equipment block and our location. */
function quirkPlaces(vtol: boolean, dual: boolean): [abbr: string, block: string, location: string][] {
  const turrets: [string, string, string][] = vtol
    ? [["TU", "turret equipment", "ch"], ["RO", "rotor equipment", "rot"]]
    : dual
      ? [["FT", "front turret equipment", "t"], ["RT", "rear turret equipment", "t2"]]
      : [["TU", "turret equipment", "t"]];
  return [
    ["BD", "body equipment", "body"],
    ["FR", "front equipment", "f"],
    ["RS", "right equipment", "r"],
    ["LS", "left equipment", "l"],
    ["RR", "rear equipment", "b"],
    ["FRRS", "front right equipment", "fr"],
    ["FRLS", "front left equipment", "fl"],
    ["RRRS", "rear right equipment", "br"],
    ["RRLS", "rear left equipment", "bl"],
    ...turrets,
  ];
}

/** A sponson's items are listed on its side, marked "(ST)"; a super-heavy vehicle's sides are its front corners. */
const sponsonSides = (superHeavy: boolean): Record<string, string> => ({ sl: superHeavy ? "fl" : "l", sr: superHeavy ? "fr" : "r" });

/** An equipment line's item name, its sponson mark, size and pod flags taken off. */
const lineName = (line: string): string => (line.split(":")[0] ?? "").trim().replace(/\s*\(ST\)$/i, "").toLowerCase();

/** Splits "Behemoth BHM-10" into the chassis and a model code at its end, as the Alpha Strike text reader does. */
function splitName(full: string): { name: string; model: string } {
  const words = full.trim().split(/\s+/);
  const last = words.at(-1) ?? "";
  if (words.length > 1 && /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+[A-Za-z]?$/.test(last) && /\d/.test(last)) return { name: words.slice(0, -1).join(" "), model: last };
  return { name: full.trim(), model: "" };
}

const techWord = (t: TechBase) => (t === "clan" ? "Clan" : "Inner Sphere");

/**
 * Turns the text of a .blk vehicle file into a vehicle record, unsaved, with notes for the player. Only a combat vehicle (MegaMek's Tank and
 * VTOL) is read; anything else gets a plain message.
 */
export function fromBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  try {
    return convertBlk(text, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a Mordel vehicle (.blk) file." };
  }
}

function convertBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag)?.[0];
  const unitType = one("unittype") ?? "";
  if (!/^(tank|vtol|largesupporttank|supporttank|supportvtol)$/i.test(unitType)) {
    return { ok: false, message: unitType ? `This file holds a ${unitType} unit. We cannot open that kind of file.` : "That file names no unit type, so it is not a Mordel vehicle file we can read." };
  }
  if (/support/i.test(unitType)) return { ok: false, message: "This file holds a support vehicle. Support vehicles are built on their own page and cannot be read from a file yet." };
  const notes: string[] = [];

  const typeWord = one("type") ?? "";
  const mixed = /mixed/i.test(typeWord);
  const unitTech: TechBase = /^clan/i.test(typeWord) ? "clan" : "inner-sphere";
  const fullName = [one("name") ?? "", one("model") ?? ""].join(" ").trim();
  const nameParts = one("model") ? { name: one("name") ?? "", model: one("model") ?? "" } : splitName(fullName);
  const number = (tag: string) => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };

  // The engine and armor come as MegaMek's codes; a code we do not know goes through as written and is noted.
  const engineCode = one("engine_type") ?? "0";
  // Without a clan_engine block the engine is the unit's own base's, as MegaMek's loader has it.
  const clanEngine = one("clan_engine") !== undefined ? /^true$/i.test(one("clan_engine") ?? "") : /^clan|clan chassis/i.test(typeWord);
  const armorCode = one("armor_type") ?? "0";
  const armorTech = one("armor_tech");
  // A vehicle file gives the armor's tech level instead (armor_tech_level): the Clan levels are 2, 6, 8 and 10, as every Clan vehicle file in mm-data has (our reading of the data); -1 or none is the unit's own.
  const armorLevel = one("armor_tech_level");
  const armorClan = armorTech !== undefined ? CLAN_TECH_CODES.has(armorTech) : armorLevel !== undefined && armorLevel !== "-1" ? CLAN_ARMOR_LEVELS.has(armorLevel) : unitTech === "clan" && !mixed;

  // Armor: front, right, left, rear, then the turret (a VTOL's rotor) where there is one.
  const motion = one("motion_type") ?? "";
  const vtol = /vtol/i.test(motion) || /vtol/i.test(unitType);
  const armor = (blocks.get("armor") ?? []).map(Number);
  // A super-heavy vehicle (not a VTOL) has six facings before its turrets (TO:AUE p. 190); MegaMek writes the four corner blocks for one.
  const superHeavy = !vtol && ["front right equipment", "front left equipment", "rear right equipment", "rear left equipment"].some((b) => blocks.has(b));
  const sides = superHeavy ? 6 : 4;
  const turretFile = !vtol && (blocks.has("turret equipment") || blocks.has("front turret equipment") || armor.length > sides);
  const dual = !vtol && (blocks.has("rear turret equipment") || armor.length > sides + 1);
  // A VTOL's sixth armor value and its turret block are its chin turret (TO:AUE p. 160).
  const chin = vtol && (blocks.has("turret equipment") || armor.length > 5);
  // MegaMek's own order: a dual turret's rear turret comes before its front one, in the armor list and in the blocks. Our first turret ("TU") is the front one, the
  // second ("TU2") the rear (TO:AUE p. 159).
  // A super-heavy vehicle's facings in MegaMek's order: front, front-right, front-left, rear-right, rear-left, rear.
  const facings = superHeavy ? ["FR", "FRRS", "FRLS", "RRRS", "RRLS", "RR"] : ["FR", "RS", "LS", "RR"];
  const armorCodes = vtol ? ["FR", "RS", "LS", "RR", "RO", "TU"] : dual ? [...facings, "TU2", "TU"] : [...facings, "TU"];
  const locations = armor.flatMap((points, i) => (Number.isFinite(points) && armorCodes[i] ? [{ code: armorCodes[i], armor: points }] : []));
  // More armor values than the vehicle has locations: say so rather than drop them unseen.
  if (armor.length > armorCodes.length) notes.push(`The file gives ${String(armor.length)} armor values, more than the vehicle's ${String(armorCodes.length)} locations; the rest are left out. Check the armor.`);

  // Equipment, each line resolved to a row the API's names reach: an ammunition line becomes a bin of so many shots, as Mordel lists it.
  const omni = /^(1|true)$/i.test(one("omni") ?? "");
  const equipment: Json[] = [];
  // MegaMek's names for the item (the hand-kept table, our spellings, its own equipment list), as the 'Mech reader reads them: the line's own tech
  // base where it names one, else the unit's first and then the other.
  const look = (line: string): EquipmentRow | undefined => {
    const { tech } = spellings(line);
    const order: TechBase[] = tech ? [tech] : mixed ? ["inner-sphere", "clan"] : [unitTech, unitTech === "clan" ? "inner-sphere" : "clan"];
    const year = number("year");
    for (const t of order) {
      const row = megamekRow(line, t, catalog, year ?? null);
      if (row) return row;
    }
    return undefined;
  };
  const add = (line: string, location: string, extra: Json = {}) => {
    const [rawName = "", ...flags] = line.split(":");
    // "(ST)" after the name: the item is in a sponson turret on that side (TO:AUE p. 160).
    const sponson = /\(ST\)\s*$/i.test(rawName.trim());
    const itemName = rawName.trim().replace(/\s*\(ST\)$/i, "");
    const pod = flags.some((f) => /^omni$/i.test(f));
    const sizeAt = flags.findIndex((f) => /^size$/i.test(f));
    const size = sizeAt >= 0 ? Number(flags[sizeAt + 1]) : undefined;
    const fixed = omni ? { fixed: !pod } : {};
    const marks = sponson ? { sponson_turret: true } : {};
    // MegaMek lists a vehicle's stealth armor as an item as well ("IS Vehicular Stealth"); here it is the armor, read from its code.
    if (/^(IS|CL|Clan)?\s*Vehicular\s*Stealth$/i.test(itemName) && armorCode === "22") return;
    const row = look(itemName);
    if (!row) {
      equipment.push({ name: itemName, location, technology: techWord(unitTech), ...fixed, ...marks, ...extra });
      return;
    }
    const technology = row.techBase === "clan" ? "Clan" : "Inner Sphere";
    // A special munition's bin is loaded as the standard ammunition of the launcher its line names (rules/megamek/munitions.ts).
    const standard = row.kind === "ammunition" ? standardAmmoOf(itemName, row, catalog) : undefined;
    const steps = size !== undefined && Number.isFinite(size) && size > 0 && row.amount ? { stacks: { count: size / row.amount.step } } : {};
    equipment.push({ name: row.name, row_id: row.id, location, technology, ...fixed, ...marks, ...steps, ...(standard ? { loaded_as: standard.id } : {}), ...extra });
    // MegaMek's one MASH line gives the theaters; ours are the core unit, which has one, and the added theaters (TechManual p. 228).
    if (row.id.startsWith("mash-core-unit-") && size !== undefined && Number.isInteger(size) && size > 1) {
      const theater = catalog.byId(row.id.replace("mash-core-unit-", "mash-added-theater-"));
      if (theater) for (let i = 1; i < size; i += 1) equipment.push({ name: theater.name, row_id: theater.id, location, technology, ...fixed, ...marks, ...extra });
    }
  };
  for (const [tag, code] of SECTIONS) for (const line of blocks.get(tag) ?? []) add(line, code);
  // MegaMek writes a line for each vehicular jump jet; the book makes them one item of so many jets, in one slot (TO:AUE p. 160). Pods and fixed jets stay apart.
  const jets = new Map<string, { entry: Record<string, unknown>; count: number }>();
  for (let i = equipment.length - 1; i >= 0; i -= 1) {
    const entry = equipment[i] as Record<string, unknown>;
    const id = typeof entry["row_id"] === "string" ? entry["row_id"] : "";
    if (!id.startsWith("vehicular-jump-jets-")) continue;
    const key = `${id}|${String(entry["fixed"])}`;
    const held = jets.get(key);
    if (held) held.count += 1;
    else jets.set(key, { entry, count: 1 });
    equipment.splice(i, 1);
  }
  for (const { entry, count } of jets.values()) equipment.push({ ...entry, location: "BD", stacks: { count } });
  // Transporters. Troop space is an infantry compartment of so many tons; a cargo bay line gives the cargo it holds, which is its weight times the bay's
  // capacity factor (TechManual p. 239: standard 1, liquid 0.91, insulated 0.87), so the bay weighs the capacity over the factor. A line ending ":omni" is a
  // pod on an OmniVehicle; any other is the chassis's own. Battle armor handles are how MegaMek lets an OmniVehicle carry battle armor, which every
  // OmniVehicle may (no item of its own); on any other vehicle the file's handles are noted.
  for (const line of blocks.get("transporters") ?? []) {
    const fields = line.split(":").map((f) => f.trim());
    const kind = (fields[0] ?? "").toLowerCase();
    const pod = /^omni$/i.test(fields[fields.length - 1] ?? "");
    const fixedMark = omni ? { fixed: !pod } : {};
    const size = Number(fields[1]);
    const stacked = (rowName: string, tons: number) => {
      const row = catalog.match(rowName, unitTech);
      if (!row?.amount || !Number.isFinite(tons) || tons <= 0) return false;
      equipment.push({ name: row.name, row_id: row.id, location: "BD", technology: techWord(unitTech), stacks: { count: tons / row.amount.step }, ...fixedMark });
      return true;
    };
    if (kind === "troopspace" && stacked("Infantry Compartment", size)) continue;
    const bay = own(CARGO_BAYS, kind) ? CARGO_BAYS[kind] : undefined;
    if (bay && stacked(bay.row, Math.round((size / bay.factor) * 2) / 2)) continue;
    if (/^battlearmorhandles\b/i.test(kind) && omni) continue;
    const what = line.split(/\s+-\s+|:/)[0]?.trim() ?? line;
    notes.push(`The file lists ${what} as a transporter, which this tool does not read from a file; it is left out.`);
  }

  const response = {
    status: "OK",
    unit: {
      unit_type_short: "cv",
      name: fullName,
      name_parts: nameParts,
      tech_base: mixed ? "Mixed" : techWord(unitTech),
      year: number("year"),
      tons: number("tonnage"),
      configuration: motion,
      turret_config: chin ? "Chin" : dual ? "Dual" : turretFile ? "Single" : "None",
      omni,
      movement: { cruise: number("cruisemp") },
      engine: { type: ENGINE_CODES[engineCode] ?? `engine code ${engineCode}`, technology: clanEngine ? "Clan" : "Inner Sphere" },
      armor: { type: ARMOR_CODES[armorCode] ?? `armor code ${armorCode}`, technology: armorClan ? "Clan" : "Inner Sphere" },
      heat_sinks: { count: 0 },
      locations,
      equipment,
    },
  };
  const made = fromMordelVehicle(response, catalog, editionId, now, newId);
  if (!made.ok) return made;
  // A .blk file gives no heat sink count: a vehicle has what its energy weapons (and stealth armor) need, and a fusion engine's free ones at
  // the least, as Mordel's API counts them for the same units.
  const record = made.record;
  const stealthHeat = record.armor.type === VEHICULAR_STEALTH.id ? VEHICULAR_STEALTH.heat : 0;
  record.heatSinks = { count: Math.max(freeHeatSinks(record), energyHeat(record, catalog) + stealthHeat) };
  // An OmniVehicle's turrets have the fixed weights of its base (TechManual p. 108): MegaMek writes the rear turret's (its first) as baseChassisTurretWeight and the front one's as
  // baseChassisTurret2Weight; a single turret is the first. Our first turret is the front one of a dual pair (t), the rear one the second (t2).
  const fixedTurret = Number(one("basechassisturretweight") ?? "NaN");
  const fixedTurret2 = Number(one("basechassisturret2weight") ?? "NaN");
  // A file that is not an OmniVehicle's may carry the figures too (MegaMek keeps them from an edit); there the turret weighs what it holds, so they are left out.
  if (omni && dual) {
    if (Number.isFinite(fixedTurret2)) record.turretTons = fixedTurret2;
    if (Number.isFinite(fixedTurret)) record.turret2Tons = fixedTurret;
  } else if (omni && Number.isFinite(fixedTurret) && record.turret) record.turretTons = fixedTurret;
  // Design quirks. A weapon's goes to the mount of that weapon in the location the line names; where there are several, the place
  // among the location's lines says which.
  const unitQuirks = (blocks.get("quirks") ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  if (unitQuirks.length > 0) record.quirks = unitQuirks;
  const places = quirkPlaces(vtol, dual);
  const sides_ = sponsonSides(superHeavy);
  for (const q of (blocks.get("weaponquirks") ?? []).flatMap((line) => weaponQuirkOf(line) ?? [])) {
    const place = places.find(([abbr]) => abbr === q.location.toUpperCase());
    const lines = place ? (blocks.get(place[1]) ?? []) : [];
    const wanted = q.weapon.toLowerCase();
    const row = look(q.weapon);
    const there = record.mounts.filter((m) => place !== undefined && (own(sides_, m.location) ?? m.location) === place[2] && ((row !== undefined && m.equipmentId === row.id) || m.name.toLowerCase() === wanted));
    const before = lineName(lines[q.slot] ?? "") === wanted ? lines.slice(0, q.slot).filter((line) => lineName(line) === wanted).length : 0;
    const mount = lines.some((line) => lineName(line) === wanted) ? (there[before] ?? there[0]) : undefined;
    if (!mount) notes.push(noSuchWeaponNote(q));
    else {
      mount.quirks = [...(mount.quirks ?? []), q.id];
      if (lineName(lines[q.slot] ?? "") !== wanted) notes.push(`A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, but that slot does not hold it; it went to the first ${q.weapon} in ${q.location}. Check it.`);
    }
  }
  record.notes["source"] = "Imported from a mordel.net vehicle file (.blk).";
  // The API's own wording about its answer does not fit a file: the heat sinks were set just above, and the file's bins are tons, not shots.
  const kept = made.notes.filter((n) => !/^Mordel gave no heat sink count|^Mordel lists ammunition as bins/.test(n));
  return { ...made, record, notes: [...new Set([...notes, ...kept])] };
}

// ---------------------------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------------------------

/** MegaMek's motion_type words. */
const MOTION_WORDS: Record<string, string> = { tracked: "Tracked", wheeled: "Wheeled", hover: "Hover", vtol: "VTOL", wige: "WiGE", naval: "Naval", hydrofoil: "Hydrofoil", submarine: "Submarine" };
/** Our engine ids (a large engine as its smaller kind, whose rating says it is large) to MegaMek's codes: `ENGINE_CODES` turned round. */
const ENGINE_NUMBERS: Record<string, number> = { standard: 0, ice: 1, xl: 2, "xl-clan": 2, xxl: 3, "xxl-clan": 3, light: 4, compact: 5, "fuel-cell": 6, fission: 7, none: 8 };
/** Our armor ids to MegaMek's codes: `ARMOR_CODES` turned round. */
const ARMOR_NUMBERS: Record<string, number> = {
  standard: 0,
  "ferro-fibrous": 1,
  "ferro-fibrous-clan": 1,
  reactive: 2,
  "reactive-clan": 2,
  "laser-reflective": 3,
  "laser-reflective-clan": 3,
  hardened: 4,
  "light-ferro-fibrous": 5,
  "heavy-ferro-fibrous": 6,
  stealth: 8,
  "prototype-ferro-fibrous": 9,
  commercial: 10,
  industrial: 14,
  "ferro-lamellor": 16,
  primitive: 17,
  "vehicular-stealth": 22,
  "anti-penetrative-ablation": 23,
  "heat-dissipating": 24,
  "impact-resistant": 25,
  "ballistic-reinforced": 26,
};
/** The side blocks in MegaMek's order, and the location of ours each holds. */
const SIDE_BLOCKS: [string, string][] = [
  ["Front Equipment", "f"],
  ["Right Equipment", "r"],
  ["Left Equipment", "l"],
  ["Rear Equipment", "b"],
];
const SUPER_HEAVY_BLOCKS: [string, string][] = [
  ["Front Equipment", "f"],
  ["Front Right Equipment", "fr"],
  ["Front Left Equipment", "fl"],
  ["Rear Right Equipment", "br"],
  ["Rear Left Equipment", "bl"],
  ["Rear Equipment", "b"],
];

/** The turret blocks: a VTOL's turret block is its chin turret; a dual turret's rear turret (our second) comes before its front one. */
function turretBlocks(vtol: boolean, turret: boolean, dual: boolean, chin: boolean): [string, string][] {
  if (vtol) return chin ? [["Turret Equipment", "ch"]] : [];
  if (!turret) return [];
  return dual
    ? [
        ["Rear Turret Equipment", "t2"],
        ["Front Turret Equipment", "t"],
      ]
    : [["Turret Equipment", "t"]];
}

/** A vehicle record (a resolved OmniVehicle configuration too) as the text of a MegaMek .blk file, and the name for it. */
export function toBlk(record: VehicleRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const vtol = record.motive === "vtol";
  const omni = record.omni !== undefined;
  const options = turretOptions(record);
  const turret = record.turret && !vtol;
  const dual = turret && options.second === true;
  const chin = vtol && options.chin === true;
  const superHeavy = armorLocations(record).includes("fl");
  const clan = record.techBase === "clan";

  put("BlockVersion", 1);
  put("UnitType", vtol ? "VTOL" : "Tank");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  // A mixed unit's chassis base is not on the record: a Clan engine is taken to mean a Clan chassis.
  const mixedLevel = level >= 4 ? " Experimental" : level === 3 ? " Advanced" : "";
  put("type", record.techBase === "mixed" ? `Mixed (${record.engine.type.endsWith("-clan") ? "Clan" : "IS"} Chassis)${mixedLevel}` : clan ? `Clan Level ${String(Math.max(2, level))}` : `IS Level ${String(level)}`);
  put("motion_type", own(MOTION_WORDS, record.motive) ?? record.motive);

  // Transporters: an infantry compartment is troop space of so many tons, a cargo bay the cargo it holds (its tons times the bay's factor, TM p. 239).
  const transporters: string[] = [];
  const carried = new Set<VehicleMount>();
  let bays = 0;
  for (const m of record.mounts) {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (!row || m.amount === undefined) continue;
    const pod = omni && m.pod ? ":omni" : "";
    const bay = Object.entries(CARGO_BAYS).find(([, b]) => b.row === row.name);
    if (row.name === "Infantry Compartment") transporters.push(`troopspace:${decimal(m.amount)}${pod}`);
    else if (bay) transporters.push(`${bay[0]}:${decimal(Math.round(m.amount * bay[1].factor * 100) / 100)}:1:${String((bays += 1))}::-1:0${pod}`);
    else continue;
    carried.add(m);
  }
  if (omni) transporters.push("BattleArmorHandles - troopers:-1");
  if (transporters.length > 0) put("transporters", ...transporters);

  put("cruiseMP", record.cruise);
  // MegaMek writes a large engine as its smaller kind (TO:AUE p. 120); an engine we have no code for is a fusion one.
  const engine = Object.entries(LARGE_VEHICLE_ENGINE.twins).find(([, large]) => large === record.engine.type)?.[0] ?? record.engine.type;
  if (own(ENGINE_NUMBERS, engine) === undefined) warnings.push(`A vehicle file has no code for the engine "${engine}", so it is written as a fusion engine.`);
  put("engine_type", own(ENGINE_NUMBERS, engine) ?? 0);
  const sized = /^(xl|xxl)/.test(engine);
  put("clan_engine", String(engine.endsWith("-clan") || (!sized && clan)));

  const armorType = record.armor.type;
  const armorBase = ARMOR.types[armorType]?.techBase;
  const clanArmor = armorType.endsWith("-clan") || armorBase === "clan" || (armorBase !== "inner-sphere" && clan);
  if (own(ARMOR_NUMBERS, armorType) === undefined) warnings.push(`A vehicle file has no code for the armor "${armorType}", so it is written as standard armor.`);
  if (record.levelThree?.patchwork || record.levelThree?.rotors || record.levelThree?.reinforced || record.levelThree?.fractional) warnings.push("The Level Three construction options (patchwork armor, reinforced structure, extra rotors, fractional accounting) are not written to the file.");
  put("armor_type", own(ARMOR_NUMBERS, armorType) ?? 0);
  put("armor_tech_level", clanArmor ? 2 : 1);
  if (omni) put("omni", 1);

  const sides = superHeavy ? SUPER_HEAVY_BLOCKS : SIDE_BLOCKS;
  const turrets = turretBlocks(vtol, turret, dual, chin);
  const armorOrder = [...sides.map(([, loc]) => loc), ...(vtol ? ["rot"] : []), ...turrets.map(([, loc]) => loc)];
  put("armor", ...armorOrder.map((loc) => record.armor.points[loc] ?? 0));

  const places: [string, string][] = [["Body Equipment", "body"], ...sides, ...turrets, ...((vtol ? [["Rotor Equipment", "rot"]] : []) as [string, string][])];
  const lines = new Map(places.map(([, loc]) => [loc, [] as string[]]));
  const sponsons = sponsonSides(superHeavy);
  const abbrs = quirkPlaces(vtol, dual);
  const weaponQuirks: WeaponQuirkLine[] = [];
  let theaters = record.mounts.filter((m) => m.equipmentId?.startsWith("mash-added-theater-")).length;
  if (theaters > 0 && !record.mounts.some((m) => m.equipmentId?.startsWith("mash-core-unit-"))) warnings.push("MegaMek has no added MASH theater without a core unit, so these theaters are not written.");
  for (const m of record.mounts) {
    if (carried.has(m) || m.equipmentId?.startsWith("mash-added-theater-")) continue;
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    const stem = stemOf(m.equipmentId ?? "");
    // The dual and chin turrets are said by the blocks themselves; MegaMek has no item for them.
    if (stem === TURRET_ITEMS.second || stem === TURRET_ITEMS.chin) continue;
    const sponson = own(sponsons, m.location);
    const list = lines.get(sponson ?? m.location) ?? lines.get("body");
    const at = list?.length ?? 0;
    const listed = lines.has(sponson ?? m.location) ? (sponson ?? m.location) : "body";
    const abbr = abbrs.find(([, , loc]) => loc === listed)?.[0];
    const marks = `${sponson === undefined ? "" : "(ST)"}${omni && m.pod ? ":OMNI" : ""}`;
    if (!row) list?.push(`${m.name}${marks}`);
    else if (row.kind === "ammunition") {
      // A line a ton (a round heavier than a ton, a line a round), and a half-ton line where the row has a half-ton twin.
      const each = Math.max(1, row.tonsPerShot ?? 1);
      const tons = m.amount ?? each;
      const half = catalog.byId(row.id.replace(/-(is|clan)$/, "-half-$1"));
      const standard = loadedAsOf(m, row, record, catalog);
      const name = (standard ? munitionName(row, standard) : undefined) ?? megamekName(row);
      const whole = half ? Math.floor(tons / each) : Math.max(1, Math.round(tons / each));
      const left = tons - whole * each;
      if (left !== 0 && !(half && left === 0.5)) warnings.push(`${String(tons)} tons of ${row.name} cannot be written exactly: a vehicle file counts whole bins.`);
      for (let i = 0; i < whole; i += 1) list?.push(`${name}${marks}`);
      if (half && left >= 0.5) list?.push(`${megamekName(half)}${marks}`);
    } else if (stem === "vehicular-jump-jets") {
      for (let i = 0; i < (m.amount ?? 1); i += 1) list?.push(`${megamekName(row)}${marks}`);
    } else if (stem === "mash-core-unit") {
      list?.push(`${megamekName(row)}${marks}:SIZE:${decimal(1 + theaters)}`);
      theaters = 0;
    } else if (stem === "environmental-sealing" || stem === "vacuum-sealing") {
      // MegaMek's vehicle item is the chassis modification; its "Environmental Sealing" is another item.
      list?.push(`Environmental Sealed Chassis${marks}`);
    } else list?.push(`${machineGunArrayName(m, record.mounts) ?? megamekName(row)}${marks}${row.amount && m.amount !== undefined ? `:SIZE:${decimal(m.amount)}` : ""}`);
    // A weapon's quirks name its place among the location's lines and the name written there.
    const first = list?.[at];
    if (first !== undefined && abbr !== undefined) {
      const weapon = (first.split(":")[0] ?? "").replace(/\(ST\)$/i, "");
      for (const id of m.quirks ?? []) if (written(id, "weapon")) weaponQuirks.push({ id, location: abbr, slot: at, weapon });
    }
  }
  // MegaMek lists a vehicle's stealth armor as an item as well.
  if (armorType === "vehicular-stealth") lines.get("body")?.push("IS Vehicular Stealth");
  for (const [tag, loc] of places) put(tag, ...(lines.get(loc) ?? []));

  put("tonnage", decimal(record.tons));
  if (omni) {
    // The fixed turret weights (TechManual p. 108): the rear turret's first where there are two.
    const [first, second] = dual ? [record.turret2Tons, record.turretTons] : [record.turretTons, undefined];
    if (first !== undefined) put("baseChassisTurretWeight", first);
    if (second !== undefined) put("baseChassisTurret2Weight", second);
  }
  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  if (weaponQuirks.length > 0) put("weaponQuirks", ...weaponQuirks.map(weaponQuirkWords));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  const text = `${blocks.join("\n\n")}\n`;
  // Items said by the blocks themselves (the dual and chin turrets, and what went to the transporters) are not lines to name.
  const named = record.mounts.filter((m) => !carried.has(m) && stemOf(m.equipmentId ?? "") !== TURRET_ITEMS.second && stemOf(m.equipmentId ?? "") !== TURRET_ITEMS.chin);
  if (isFlatbed(record)) warnings.push("A MegaMek file has no way to say a unit is a flatbed, so it is written as an ordinary trailer.");
  warnings.push(...commonWarnings(record.year, named, catalog, text));
  warnings.push(...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? []), record.customQuirks));
  return { fileName, text, warnings };
}
