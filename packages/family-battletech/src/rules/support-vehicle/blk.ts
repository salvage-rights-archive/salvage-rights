// Reading and writing the Support Vehicle file (.blk) of MegaMek and MegaMekLab (the unit types SupportTank, LargeSupportTank, SupportVTOL and
// FixedWingSupport). `toSvBlk` writes what `fromSvBlk` reads; the corpus test checks that a file read, written and read again is the same. The tags
// and codes are those of MegaMek's loaders and its own files, read on 2026-12-08. Nothing here throws whatever it is given; what it cannot read is
// said in a note and left for the rules check.
import type { RulesLevel } from "../../data/chassis";
import { svModOf } from "../../data/support-vehicle";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { CARGO_BAYS, decimal, readBlocks } from "../megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "../megamek/export-notes";
import { loadedAsOf, munitionName, standardAmmoOf } from "../megamek/munitions";
import { machineGunArrayName, megamekName, megamekRow, spellings } from "../megamek/names";
import { noSuchWeaponNote, quirkWarnings, unitQuirkOf, unitQuirkWords, weaponQuirkOf, weaponQuirkWords, written } from "../megamek/quirks";
import type { WeaponQuirkLine } from "../megamek/quirks";
import { defaultMunitionId } from "../munitions";
import { own, tidy } from "../walk";
import { armorLocations, canHaveTurret, ceilLot, energyHeat, flatCarWord, fuelPointKg, fuelPoints, hasMaglevCoupler, isFlatCar, needsFuel, onLargeSheet } from "./sv";
import type { SupportVehicleRecord, SvMount } from "./sv";

export type SvImport = { ok: true; record: SupportVehicleRecord; notes: string[] } | { ok: false; message: string };

const UNIT_TYPES = /^(supporttank|largesupporttank|supportvtol|fixedwingsupport)$/i;

/** True for a .blk file that holds a Support Vehicle. */
export const isSvBlk = (text: string): boolean => UNIT_TYPES.test(readBlocks(text).get("unittype")?.[0] ?? "");

const RATINGS = "ABCDEF";
/** The fuel words that are an internal combustion engine's alternate fuel. */
const ALTERNATE_FUELS = /^(alcohol|natural_gas)$/i;
/** MegaMek's engine codes for the engines a Support Vehicle uses. */
const ENGINE_NUMBERS: Record<string, number> = { fusion: 0, ice: 1, "fuel-cell": 6, fission: 7, none: 8, maglev: 9, steam: 10, battery: 11, solar: 12, external: 13 };
/** Support Vehicle armor by barrier rating: MegaMek's armor codes 43 to 51 are BAR 2 to 10. */
const BAR_CODE_BASE = 41;
/** Our chassis modifications as MegaMek's equipment lines. */
const MOD_LINES: Record<string, string> = {
  amphibious: "AmphibiousChassis",
  armored: "Armored Chassis",
  bicycle: "BicycleChassisMod",
  convertible: "ConvertibleChassisMod",
  "dune-buggy": "ISSVDuneBuggyChassis",
  "environmental-sealing": "Environmental Sealing",
  "external-power-pickup": "ExternalPowerPickupChassisMod",
  hydrofoil: "HydroFoilChassisMod",
  monocycle: "MonocycleChassisMod",
  "off-road": "ISOffRoadChassis",
  omni: "OmniChassisMod",
  prop: "PropChassisMod",
  snowmobile: "SnowmobileChassis",
  stol: "STOLChassisMod",
  submersible: "SubmersibleChassisMod",
  tractor: "SV Chassis Mod [Tractor]",
  trailer: "SV Chassis Mod [Trailer]",
  "ultra-light": "UltraLightChassisMod",
  vstol: "VSTOLChassisMod",
};
const FIRE_CONTROL_LINES = { basic: "Basic Fire Control", advanced: "Advanced Fire Control" } as const;
const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };

/** Transporters counted by the piece: the catalog row's stem and the keyword MegaMek writes. */
const SEATS: [stem: string, keyword: string][] = [["seating-standard", "standardseats"], ["seating-pillion", "pillionseats"], ["ejection-seat", "ejectionseats"]];
/** Quarters: the line gives the tons of them all, then how many there are. */
const QUARTERS: [stem: string, keyword: string][] = [["quarters-first-class", "1stclassquarters"], ["quarters-second-class", "2ndclassquarters"], ["quarters-steerage", "steeragequarters"], ["quarters-second-class", "crewquarters"]];
const UNIT_BAYS: [stem: string, keyword: string][] = [
  ["bay-vehicle-light", "lightvehiclebay"], ["bay-vehicle-heavy", "heavyvehiclebay"], ["bay-vehicle-super-heavy", "superheavyvehiclebay"], ["bay-mech", "mekbay"], ["bay-mech", "mechbay"], ["bay-fighter", "asfbay"], ["bay-small-craft", "smallcraftbay"],
];
/** Battle armor bays by the line's last field: our row. The line's size is a number of squads, halves allowed (TechManual p. 239). */
const BA_BAYS = ["bay-battle-armor-4-is", "bay-battle-armor-6-is", "bay-battle-armor-5-clan"];
const INFANTRY_BAYS: Record<string, string> = { foot: "Foot", jump: "Jump", motorized: "Motorized", mechanized: "Mechanized" };

/** The equipment blocks of a ground unit or VTOL, in the order they are read, with our locations. */
const GROUND_BLOCKS: [tag: string, location: string, quirkAbbr: string][] = [
  ["Body Equipment", "body", "BD"],
  ["Front Equipment", "f", "FR"],
  ["Front Right Equipment", "fr", "FRRS"],
  ["Front Left Equipment", "fl", "FRLS"],
  ["Right Equipment", "r", "RS"],
  ["Left Equipment", "l", "LS"],
  ["Rear Right Equipment", "br", "RRRS"],
  ["Rear Left Equipment", "bl", "RRLS"],
  ["Rear Equipment", "b", "RR"],
  ["Turret Equipment", "t", "TU"],
  ["Rotor Equipment", "rot", "RO"],
];
const AIR_BLOCKS: [tag: string, location: string, quirkAbbr: string][] = [
  ["Body Equipment", "body", "FSLG"],
  ["Nose Equipment", "f", "NOS"],
  ["Right Wing Equipment", "r", "RWG"],
  ["Left Wing Equipment", "l", "LWG"],
  ["Aft Equipment", "b", "AFT"],
  ["Wings Equipment", "wings", "WNG"],
];

const techWord = (t: TechBase) => (t === "clan" ? "clan" : "is");

/** An equipment line's item name, its marks, size and pod flags taken off. */
const lineName = (line: string): string => (line.split(":")[0] ?? "").replace(/\s*\((ST|PT)\)/gi, "").trim();

/** Turns the text of a .blk Support Vehicle file into a record, unsaved, with notes for the player. */
export function fromSvBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): SvImport {
  try {
    return convert(text, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a Support Vehicle (.blk) file." };
  }
}

function convert(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): SvImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag)?.[0];
  const number = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };
  const unitType = one("unittype") ?? "";
  if (!UNIT_TYPES.test(unitType)) return { ok: false, message: unitType ? `This file holds a ${unitType} unit, not a Support Vehicle.` : "That file names no unit type, so it is not a unit file we can read." };
  const notes: string[] = [];
  const air = /^fixedwing/i.test(unitType);
  const motion = (one("motion_type") ?? "").toLowerCase();
  // MegaMek's Rail and MagLev motion types are one rail unit here; MagLev is its engine (TO:AUE p. 62), written back as MagLev motion.
  const motive = air ? "fixed-wing" : motion === "hydrofoil" || motion === "submarine" ? "naval" : motion === "maglev" ? "rail" : motion;
  const typeWord = one("type") ?? "";
  const mixed = /mixed/i.test(typeWord);
  const unitTech: TechBase = /^clan|clan chassis/i.test(typeWord) ? "clan" : "inner-sphere";
  const year = number("year") ?? null;
  const levelWord = /level\s*(\d)/i.exec(typeWord)?.[1];
  const rulesLevel: RulesLevel = levelWord ? (LEVELS[Number(levelWord)] ?? "standard") : /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";

  // Tech ratings are 0 to 5 for A to F; the armor's and engine's are the structure's where the file gives none.
  const letter = (tag: string, fallback: string): string => {
    const n = number(tag);
    return n === undefined ? fallback : (RATINGS[n] ?? fallback);
  };
  const structureRating = letter("structural_tech_rating", "D");

  const engineCode = number("engine_type") ?? 0;
  const engineType = Object.entries(ENGINE_NUMBERS).find(([, code]) => code === engineCode)?.[0] ?? `engine code ${String(engineCode)}`;
  const fuelType = one("fueltype") ?? "";
  if (motion === "maglev" && engineType === "none") notes.push("The file has a MagLev trailer with no engine. If it is a flat car, mark it as one.");
  else if (motion === "maglev" && engineType !== "maglev") notes.push("The file says the unit runs on MagLev rails, but its engine is not a MagLev engine; it is read as a rail unit with that engine.");

  const armorCode = number("armor_type") ?? 0;
  const bar = number("barrating") ?? (armorCode > BAR_CODE_BASE ? armorCode - BAR_CODE_BASE : 0);
  const fileArmor = bar === 0 && number("armor_type") !== undefined ? armorCode : undefined;
  if (bar === 0) {
    if (fileArmor === undefined) notes.push("The file gives no barrier rating for its armor, so none is set. Choose the armor's BAR.");
    else notes.push(`The file uses ${fileArmor === 0 ? "standard military armor" : `armor code ${String(fileArmor)}`}, which Support Vehicles have no rule for, so no barrier rating is set. The file's armor is kept and written back; choose a BAR to use Support Vehicle armor instead.`);
  }

  const mods: string[] = [];
  const addMod = (id: string) => {
    if (!mods.includes(id)) mods.push(id);
  };
  let fireControl: SupportVehicleRecord["fireControl"] = "none";
  const mounts: SvMount[] = [];

  const look = (name: string): EquipmentRow | undefined => {
    const { tech } = spellings(name);
    const order: TechBase[] = tech ? [tech] : mixed ? ["inner-sphere", "clan"] : [unitTech, unitTech === "clan" ? "inner-sphere" : "clan"];
    for (const t of order) {
      const row = name === "SponsonTurret" ? catalog.byId(`sponson-turret-${techWord(t)}`) : megamekRow(name, t, catalog, year);
      if (row) return row;
    }
    return undefined;
  };

  const layout = air ? AIR_BLOCKS : GROUND_BLOCKS;
  const placed = new Map<string, (SvMount | undefined)[]>();
  for (const [tag, location] of layout) {
    const lines = blocks.get(tag.toLowerCase()) ?? [];
    const pintles = lines.some((l) => /\(PT\)/i.test(l));
    const here: (SvMount | undefined)[] = [];
    placed.set(location, here);
    for (const line of lines) {
      const [raw = "", ...flags] = line.split(":");
      const name = lineName(line);
      const mod = Object.entries(MOD_LINES).find(([, words]) => words.toLowerCase() === name.toLowerCase())?.[0];
      const control = Object.entries(FIRE_CONTROL_LINES).find(([, words]) => words.toLowerCase() === name.toLowerCase())?.[0] as "basic" | "advanced" | undefined;
      // A chassis modification and the fire control are fields of the record; a pintle's own line is said by the (PT) marks of what it holds.
      if (mod || control || (pintles && name.toLowerCase() === "pintleturret")) {
        if (mod) addMod(mod);
        if (control) fireControl = control;
        here.push(undefined);
        continue;
      }
      const pod = flags.some((f) => /^omni$/i.test(f));
      const sizeAt = flags.findIndex((f) => /^size$/i.test(f));
      const size = sizeAt >= 0 ? Number(flags[sizeAt + 1]) : undefined;
      const marks = { ...(/\(PT\)/i.test(raw) ? { pintle: true } : {}), ...(/\(ST\)/i.test(raw) ? { sponson: true } : {}), ...(pod ? { pod: true } : {}) };
      const sized = size !== undefined && Number.isFinite(size) && size > 0 ? { amount: size } : {};
      let row = look(name);
      if (!row) {
        const mount: SvMount = { id: "", equipmentId: null, name, location, ...sized, ...marks };
        mounts.push(mount);
        here.push(mount);
        continue;
      }
      if (row.kind === "ammunition") {
        // A line is a ton of ammunition (a heavier round, a round; a half-ton row, half a ton). Lines of one kind in one place are one bin.
        const whole = row.id.includes("-half-") ? catalog.byId(row.id.replace("-half-", "-")) : undefined;
        const tons = whole ? 0.5 : Math.max(1, row.tonsPerShot ?? 1);
        row = whole ?? row;
        const loadedAs = standardAmmoOf(name, row, catalog)?.id;
        const id = row.id;
        const held = mounts.find((m) => m.equipmentId === id && m.location === location && (m.pod ?? false) === pod && m.loadedAs === loadedAs);
        if (held) {
          held.amount = tidy((held.amount ?? 0) + tons);
          here.push(held);
          continue;
        }
        const mount: SvMount = { id: "", equipmentId: row.id, name: row.name, location, amount: tons, ...(loadedAs === undefined ? {} : { loadedAs }), ...marks };
        mounts.push(mount);
        here.push(mount);
        continue;
      }
      const munition = defaultMunitionId(row, catalog, editionId);
      const mount: SvMount = { id: "", equipmentId: row.id, name: row.name, location, ...sized, ...marks, ...(munition === undefined ? {} : { munition }) };
      mounts.push(mount);
      here.push(mount);
      if (/^cargo-(liquid|insulated|refrigerated|livestock)-/.test(row.id)) mount.equipmentLine = true;
      // MegaMek's one MASH line gives the theaters; ours are the core unit, which has one, and the added theaters (TechManual p. 228).
      if (row.id.startsWith("mash-core-unit-") && size !== undefined && Number.isInteger(size) && size >= 1) {
        delete mount.amount;
        const theater = catalog.byId(row.id.replace("mash-core-unit-", "mash-added-theater-"));
        if (size > 1 && theater) mounts.push({ id: "", equipmentId: theater.id, name: theater.name, location, qty: size - 1, ...marks });
      }
    }
  }
  if (motion === "hydrofoil") addMod("hydrofoil");
  if (motion === "submarine") addMod("submersible");
  if (number("omni")) addMod("omni");
  if (number("vstol")) addMod("vstol");

  const large = /^largesupport/i.test(unitType);
  const armor = (blocks.get("armor") ?? []).map(Number);
  const order = air ? ["f", "r", "l", "b"] : motive === "vtol" ? ["f", "r", "l", "b", "rot", "t"] : large ? ["f", "fr", "fl", "br", "bl", "b", "t"] : ["f", "r", "l", "b", "t"];
  const points: Record<string, number> = {};
  armor.forEach((n, i) => {
    const location = order[i];
    if (location !== undefined && Number.isFinite(n)) points[location] = n;
  });
  if (armor.length > order.length) notes.push(`The file gives ${String(armor.length)} armor values, more than the unit's ${String(order.length)} locations; the rest are left out. Check the armor.`);
  const turret = !air && motive !== "vtol" && (points["t"] !== undefined || blocks.has("turret equipment"));
  if (motive === "vtol" && (points["t"] !== undefined || mounts.some((m) => m.location === "t"))) notes.push("The file has a turret on a VTOL, which this tool does not build; its armor and items are kept under Turret.");

  const record: SupportVehicleRecord = {
    schema: 1,
    id: "",
    editionId,
    name: { chassis: one("name") ?? "", model: one("model") ?? "" },
    motive,
    techBase: mixed ? "mixed" : unitTech,
    year,
    rulesLevel,
    tons: number("tonnage") ?? 0,
    structure: { rating: structureRating, mods },
    cruise: number(air ? "safethrust" : "cruisemp") ?? 0,
    engine: {
      type: engineType,
      rating: letter("engine_tech_rating", structureRating),
      ...(engineType === "ice" && ALTERNATE_FUELS.test(fuelType) ? { alternateFuel: true } : {}),
      // A fuel word we would not write ourselves is kept.
      ...(engineType === "ice" && fuelType && !/^(alcohol|petrochemicals)$/i.test(fuelType) ? { fuelWord: fuelType } : {}),
    },
    fuelTons: air ? 0 : (number("fuel") ?? 0),
    turret,
    ...(motion === "maglev" && engineType === "none" ? { maglevCoupler: true } : {}),
    armor: { bar, rating: letter("armor_tech_rating", structureRating), points, ...(fileArmor === undefined ? {} : { fileType: fileArmor }) },
    ...(mixed && unitTech === "clan" ? { mixedChassis: "clan" as const } : {}),
    fireControl,
    extraCrew: 0,
    heatSinks: { count: 0 },
    mounts,
    notes: { source: "Imported from a MegaMek Support Vehicle file (.blk)." },
  };
  if (air) {
    // A fixed-wing unit's file counts Fuel Points; the weight is theirs, in whole lots.
    const listed = number("fuel") ?? 0;
    const kg = fuelPointKg(record);
    record.listedFuelPoints = listed;
    if (kg !== null && needsFuel(record)) record.fuelTons = ceilLot(record, (listed * kg) / 1000);
  }

  readTransporters(blocks.get("transporters") ?? [], record, catalog, unitTech, notes);

  record.id = newId();
  for (const m of record.mounts) m.id = newId();
  record.heatSinks.count = Math.max(number("heatsinks") ?? 0, energyHeat(record, catalog));

  const fireConTons = number("basechassisfireconweight");
  const pintleTons = number("basechassissponsonpintleweight");
  if (fireConTons !== undefined || pintleTons !== undefined) record.omniBase = { ...(fireConTons === undefined ? {} : { fireControlTons: fireConTons }), ...(pintleTons === undefined ? {} : { pintleTons }) };

  const unitQuirks = (blocks.get("quirks") ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  if (unitQuirks.length > 0) record.quirks = unitQuirks;
  // A weapon's goes to the line the quirk names only where that line is the weapon; else to the first line of that name there, and the player is told.
  for (const q of (blocks.get("weaponquirks") ?? []).flatMap((line) => weaponQuirkOf(line) ?? [])) {
    const [tag, location] = layout.find(([, , abbr]) => abbr === q.location.toUpperCase()) ?? [];
    const here = placed.get(location ?? "") ?? [];
    const names = (blocks.get(tag?.toLowerCase() ?? "") ?? []).map((line) => lineName(line).toLowerCase());
    const wanted = lineName(q.weapon).toLowerCase();
    const named = names[q.slot] === wanted;
    const mount = here[named ? q.slot : names.indexOf(wanted)];
    if (!mount) notes.push(noSuchWeaponNote(q));
    else {
      mount.quirks = [...(mount.quirks ?? []), q.id];
      if (!named) notes.push(`A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, but that slot does not hold it; it went to the first ${q.weapon} in ${q.location}. Check it.`);
    }
  }
  // A pintle line with no (PT) weapon beside it is an empty pintle mount: 5 percent of nothing (TechManual p. 137), kept so it goes back into the file.
  for (const m of record.mounts.filter(isEmptyPintle)) notes.push(`The file has an empty pintle mount in the ${PLACE_WORDS[m.location] ?? m.location}; it weighs nothing and is kept and written back.`);
  const unknown = [...new Set(record.mounts.filter((m) => m.equipmentId === null && m.transporter === undefined && !isEmptyPintle(m)).map((m) => m.name))];
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${unknown.join(", ")}.`);
  void now;
  return { ok: true, record, notes };
}

/** A pintle mount the file lists with no weapon on it: MegaMek's own name, which we keep as a line. */
const isEmptyPintle = (m: SvMount): boolean => m.equipmentId === null && m.transporter === undefined && /^pintleturret$/i.test(m.name);
const PLACE_WORDS: Record<string, string> = { f: "front", r: "right side", l: "left side", b: "rear", t: "turret", body: "body" };

/** The <transporters> lines as mounts in the body: seats and quarters by their count, bays by their tons or cubicles. A line we have no item for is
 * kept whole, so that it goes back into the file. */
function readTransporters(lines: string[], record: SupportVehicleRecord, catalog: Catalog, tech: TechBase, notes: string[]): void {
  const omni = record.structure.mods.includes("omni");
  for (const line of lines) {
    const pod = /:omni$/i.test(line);
    const bare = line.replace(/:omni$/i, "");
    // Battle armor handles are how MegaMek lets an OmniVehicle carry battle armor: no item of its own.
    if (/^battlearmorhandles\b/i.test(bare)) {
      if (!omni) notes.push("The file lists battle armor handles, which this tool does not read from a file; they are left out.");
      continue;
    }
    const fields = bare.split(":").map((f) => f.trim());
    const keyword = (fields[0] ?? "").toLowerCase();
    const size = Number(fields[1]);
    const doors = Number(fields[2]);
    const add = (stem: string, more: Partial<SvMount>): boolean => {
      const row = catalog.byId(`${stem}-${techWord(tech)}`);
      if (!row || !Number.isFinite(size) || size <= 0) return false;
      record.mounts.push({ id: "", equipmentId: row.id, name: row.name, location: "body", ...more, ...(pod ? { pod: true } : {}) });
      return true;
    };
    const withDoors = Number.isFinite(doors) && fields.length > 2 ? { doors } : {};
    const seat = SEATS.find(([, k]) => k === keyword);
    // A seat line gives how many seats. Some files give a fraction there (their weight): that is not a count, so the line is kept as it is.
    if (seat && Number.isInteger(size) && add(seat[0], { qty: size })) continue;
    const quarters = QUARTERS.find(([, k]) => k === keyword);
    // Quarters: the line gives their tons, then how many. Some files give 0 for how many; MegaMek counts those by the tons, and so do we where the
    // tons are whole quarters.
    const quartersTons = quarters ? catalog.byId(`${quarters[0]}-${techWord(tech)}`)?.tons : undefined;
    const byTons = typeof quartersTons === "number" && quartersTons > 0 ? size / quartersTons : NaN;
    const quartersCount = Number.isInteger(doors) && doors > 0 ? doors : doors === 0 && Math.abs(byTons - Math.round(byTons)) < 1e-6 ? Math.round(byTons) : 0;
    if (quarters && quartersCount > 0 && add(quarters[0], { qty: quartersCount, ...(keyword === "crewquarters" ? { fileKeyword: keyword } : {}) })) continue;
    if (keyword === "troopspace" && add("compartment-infantry", { amount: size })) continue;
    const cargo = own(CARGO_BAYS, keyword) ? CARGO_BAYS[keyword] : undefined;
    if (cargo) {
      const row = catalog.match(cargo.row, tech);
      if (row && Number.isFinite(size) && size > 0) {
        // The bay's weight is the cargo over the factor: a half ton where the file's figure is that to within its rounding, else the figure itself.
        const half = Math.round((size / cargo.factor) * 2) / 2;
        const amount = half > 0 && Math.abs(half * cargo.factor - size) < 0.01 ? half : Math.round((size / cargo.factor) * 1000) / 1000;
        record.mounts.push({ id: "", equipmentId: row.id, name: row.name, location: "body", amount, doors: Number.isFinite(doors) && fields.length > 2 ? doors : 1, ...(pod ? { pod: true } : {}) });
        continue;
      }
    }
    if (keyword === "battlearmorbay") {
      const bits = fields[6] ?? "";
      const row = /^[0-2]$/.test(bits) ? catalog.byId(BA_BAYS[Number(bits)] ?? "") : undefined;
      if (row && size > 0 && Number.isInteger(size * 2)) {
        record.mounts.push({ id: "", equipmentId: row.id, name: row.name, location: "body", qty: size, ...withDoors, ...(pod ? { pod: true } : {}) });
        continue;
      }
    }
    const bay = UNIT_BAYS.find(([, k]) => k === keyword);
    if (bay && add(bay[0], { qty: size, ...withDoors })) continue;
    const platoon = (fields[4] ?? "").toLowerCase();
    if (keyword === "infantrybay" && own(INFANTRY_BAYS, platoon) && add(`bay-infantry-${platoon}`, { qty: size, ...withDoors })) continue;
    const name = fields[0] ?? bare;
    record.mounts.push({ id: "", equipmentId: null, name, location: "body", ...(Number.isFinite(size) ? { amount: size } : {}), transporter: bare, ...(pod ? { pod: true } : {}) });
    notes.push(`We have no item for the transporter ${name}; it is kept and written back, but its weight and slots are not counted.`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------------------------

const MOTION_WORDS: Record<string, string> = { tracked: "Tracked", wheeled: "Wheeled", hover: "Hover", vtol: "VTOL", wige: "WiGE", naval: "Naval", airship: "Airship", "fixed-wing": "Aerodyne", rail: "Rail" };

/** The transporter line for a mount, or undefined for one that is an equipment line. `bay` numbers the bays. */
function transporterLine(m: SvMount, row: EquipmentRow | undefined, bay: () => number): string | undefined {
  if (m.transporter !== undefined) return m.transporter;
  if (!row) return undefined;
  const stem = row.id.replace(/-(is|clan)$/, "");
  const qty = Math.max(1, Math.floor(m.qty ?? 1));
  const doors = String(m.doors ?? 1);
  const seat = SEATS.find(([s]) => s === stem);
  if (seat) return `${seat[1]}:${decimal(qty)}:0:-1::-1:0`;
  const quarters = QUARTERS.find(([s, k]) => s === stem && k === m.fileKeyword) ?? QUARTERS.find(([s]) => s === stem);
  if (quarters) return `${quarters[1]}:${decimal(qty * (typeof row.tons === "number" ? row.tons : 0))}:${String(qty)}`;
  if (stem === "compartment-infantry") return `troopspace:${decimal(m.amount ?? 0)}`;
  const cargo = Object.entries(CARGO_BAYS).find(([, b]) => b.row === row.name);
  // A standard hold with no doors is MegaMek's "Cargo" item, which it loads. Any other hold made here is a bay: it has no item for most of them.
  if (cargo && (m.doors !== undefined || (stem !== "cargo-standard" && !m.equipmentLine))) return `${cargo[0]}:${decimal((m.amount ?? 0) * qty * cargo[1].factor)}:${doors}:${String(bay())}::-1:0`;
  const squadBits = BA_BAYS.indexOf(row.id);
  if (squadBits >= 0) return `battlearmorbay:${decimal(m.qty ?? 1)}:${doors}:${String(bay())}::-1:${String(squadBits)}`;
  const unit = UNIT_BAYS.find(([s]) => s === stem);
  if (unit) return `${unit[1]}:${decimal(qty)}:${doors}:${String(bay())}::-1:0`;
  const platoon = /^bay-infantry-(\w+)$/.exec(stem)?.[1];
  if (platoon && own(INFANTRY_BAYS, platoon)) return `infantrybay:${decimal(qty)}:${doors}:${String(bay())}:${INFANTRY_BAYS[platoon] ?? ""}:-1:0`;
  return undefined;
}

/** A Support Vehicle record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toSvBlk(record: SupportVehicleRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const air = record.motive === "fixed-wing";
  const vtol = record.motive === "vtol";
  const large = onLargeSheet(record);
  const mods = record.structure.mods;
  const omni = mods.includes("omni");

  put("BlockVersion", 1);
  put("UnitType", air ? "FixedWingSupport" : vtol ? "SupportVTOL" : large ? "LargeSupportTank" : "SupportTank");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  const mixedWord = level >= 5 ? " Unofficial" : level === 4 ? " Experimental" : level === 3 ? " Advanced" : "";
  const clanChassis = record.techBase === "clan" || (record.techBase === "mixed" && record.mixedChassis === "clan");
  put("type", record.techBase === "mixed" ? `Mixed (${clanChassis ? "Clan" : "IS"} Chassis)${mixedWord}` : record.techBase === "clan" ? `Clan Level ${String(Math.max(2, level))}` : `IS Level ${String(level)}`);
  const motion =
    record.motive === "naval" && mods.includes("submersible") ? "Submarine"
    : record.motive === "naval" && mods.includes("hydrofoil") ? "Hydrofoil"
    : (record.motive === "rail" && record.engine.type === "maglev") || hasMaglevCoupler(record) ? "MagLev"
    : (own(MOTION_WORDS, record.motive) ?? record.motive);
  put("motion_type", motion);
  if ((record.turrets ?? 1) > 1) warnings.push("MegaMek's file has one turret for this unit, so what is in the others, and their armor, is not in the file.");
  if (record.motive === "airship") warnings.push("We have no airship file of MegaMek's to compare with, so check that MegaMek opens this one.");

  // Transporters first: what is not one goes into the equipment blocks.
  let bays = 0;
  const transporters: string[] = [];
  const carried = new Set<SvMount>();
  for (const m of record.mounts) {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    const line = transporterLine(m, row, () => (bays += 1));
    if (line === undefined) continue;
    transporters.push(`${line}${m.pod ? ":omni" : ""}`);
    carried.add(m);
    if (m.location !== "body" && row?.id.startsWith("cargo-")) warnings.push(`${row.name} is written as a cargo bay, which has no location in the file.`);
  }
  if (omni && !air) transporters.push("BattleArmorHandles - troopers:-1");
  if (transporters.length > 0) put("transporters", ...transporters);

  if (air) {
    put("SafeThrust", record.cruise);
    put("cockpit_type", 0);
    put("heatsinks", record.heatSinks.count);
    put("sink_type", 0);
    const kg = fuelPointKg(record);
    const listed = record.listedFuelPoints;
    const stillListed = listed !== undefined && (kg === null || !needsFuel(record) || ceilLot(record, (listed * kg) / 1000) === record.fuelTons);
    put("fuel", stillListed ? listed : (fuelPoints(record) ?? 0));
  } else {
    put("cruiseMP", record.cruise);
    put("fuel", decimal(record.fuelTons));
  }
  const engine = own(ENGINE_NUMBERS, record.engine.type);
  if (engine === undefined) warnings.push(`A vehicle file has no code for the engine "${record.engine.type}", so it is written as a fusion engine.`);
  put("engine_type", engine ?? 0);
  if (record.engine.type === "ice") {
    const word = record.engine.fuelWord;
    const alternate = record.engine.alternateFuel === true;
    put("fuelType", typeof word === "string" && ALTERNATE_FUELS.test(word) === alternate ? word : alternate ? "ALCOHOL" : "PETROCHEMICALS");
  }
  const rating = (letter: string, of: string) => {
    const at = letter.length === 1 ? RATINGS.indexOf(letter) : -1;
    if (at < 0) warnings.push(`A file has no code for the Tech Rating "${letter}" of the ${of}, so it is written as A.`);
    return Math.max(0, at);
  };
  const hasBar = record.armor.bar >= 2 && record.armor.bar <= 10;
  const fileArmor = record.armor.bar === 0 && Number.isInteger(record.armor.fileType) ? record.armor.fileType : undefined;
  if (!hasBar && fileArmor === undefined) warnings.push(`A file cannot hold a barrier rating of ${String(record.armor.bar)}, so none is written, and MegaMek reads the armor as standard military armor.`);
  put("armor_type", hasBar ? record.armor.bar + BAR_CODE_BASE : (fileArmor ?? 0));
  put("armor_tech_rating", rating(record.armor.rating, "armor"));
  put("armor_tech_level", clanChassis ? 2 : 1);
  if (hasBar) put("barrating", record.armor.bar);
  put("structural_tech_rating", rating(record.structure.rating, "structure"));
  put("engine_tech_rating", rating(record.engine.rating, "engine"));
  if (omni) put("omni", 1);
  if (mods.includes("vstol")) put("vstol", 1);

  const hasTurret = !air && ((record.turret && canHaveTurret(record)) || (vtol && (record.armor.points["t"] !== undefined || record.mounts.some((m) => m.location === "t"))));
  const sides = air ? ["f", "r", "l", "b"] : vtol ? ["f", "r", "l", "b", "rot"] : large ? ["f", "fr", "fl", "br", "bl", "b"] : ["f", "r", "l", "b"];
  put("armor", ...[...sides, ...(hasTurret ? ["t"] : [])].map((loc) => record.armor.points[loc] ?? 0));
  for (const loc of Object.keys(record.armor.points)) if ((record.armor.points[loc] ?? 0) > 0 && !armorLocations(record).includes(loc) && !(loc === "t" && hasTurret)) warnings.push(`The armor in "${loc}" is a location the unit does not have, so it is not in the file.`);

  const layout = (air ? AIR_BLOCKS : GROUND_BLOCKS).filter(([, loc]) => loc === "body" || sides.includes(loc) || (loc === "t" && hasTurret) || (loc === "rot" && vtol) || loc === "wings");
  const lines = new Map(layout.map(([, loc]) => [loc, [] as string[]]));
  const body = lines.get("body") ?? [];
  for (const id of mods) {
    const words = own(MOD_LINES, id);
    if (words) body.push(words);
    else warnings.push(`We do not know how MegaMek writes the chassis modification "${svModOf(id)?.label ?? id}", so it is not in the file.`);
  }
  if (record.fireControl !== "none") body.push(FIRE_CONTROL_LINES[record.fireControl]);

  const weaponQuirks: WeaponQuirkLine[] = [];
  const pintled = new Set<string>();
  // Added MASH theaters go into the line of their core unit: the one before them in their place, else any.
  const theaters = new Map<SvMount, number>();
  const joined = new Set<SvMount>();
  record.mounts.forEach((m, i) => {
    if (!m.equipmentId?.startsWith("mash-added-theater-")) return;
    const core = (c: SvMount) => c.equipmentId?.startsWith("mash-core-unit-") === true;
    const here = (c: SvMount) => core(c) && c.location === m.location && c.pod === m.pod;
    const found = record.mounts.slice(0, i).reverse().find(here) ?? record.mounts.find(here) ?? record.mounts.find(core);
    if (!found) {
      warnings.push("MegaMek has no added MASH theater without a core unit, so it will not read these theaters.");
      return;
    }
    theaters.set(found, (theaters.get(found) ?? 0) + Math.max(1, Math.floor(m.qty ?? 1)));
    joined.add(m);
  });
  for (const m of record.mounts) {
    if (carried.has(m) || joined.has(m)) continue;
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    const place = lines.has(m.location) ? m.location : "body";
    if (place !== m.location) warnings.push(`${m.name} is in "${m.location}", a place the file does not have, so it is written in the body.`);
    const list = lines.get(place) ?? body;
    if (m.pintle && !pintled.has(place) && !record.mounts.some((x) => x.location === place && /^pintleturret$/i.test(x.name))) {
      list.push("PintleTurret");
      pintled.add(place);
    }
    const marks = `${m.sponson ? " (ST)" : ""}${m.pintle ? " (PT)" : ""}${m.pod ? ":OMNI" : ""}`;
    const at = list.length;
    const count = Math.max(1, Math.floor(m.qty ?? 1));
    if (!row) for (let i = 0; i < count; i += 1) list.push(`${m.name}${marks}${m.amount === undefined ? "" : `:SIZE:${decimal(m.amount)}`}`);
    else if (row.kind === "ammunition") {
      const each = Math.max(1, row.tonsPerShot ?? 1);
      const tons = (m.amount ?? each) * count;
      const half = catalog.byId(row.id.replace(/-(is|clan)$/, "-half-$1"));
      const standard = loadedAsOf(m, row, record, catalog);
      const name = (standard ? munitionName(row, standard) : undefined) ?? megamekName(row);
      const whole = Math.floor(tons / each);
      const left = tidy(tons - whole * each);
      for (let i = 0; i < whole; i += 1) list.push(`${name}${marks}`);
      if (half && left === 0.5) list.push(`${megamekName(half)}${marks}`);
      else if (left > 0) warnings.push(`${String(tons)} tons of ${row.name} cannot be written exactly: a vehicle file counts whole bins.`);
    } else {
      const name = row.id.startsWith("sponson-turret-") ? "SponsonTurret" : row.id.startsWith("cargo-standard-") ? "Cargo" : (machineGunArrayName(m, record.mounts) ?? megamekName(row));
      const mash = row.id.startsWith("mash-core-unit-");
      for (let i = 0; i < count; i += 1) {
        // A MASH line's size is its theaters.
        const size = mash ? (i === 0 && theaters.has(m) ? 1 + (theaters.get(m) ?? 0) : (m.amount ?? 1)) : m.amount;
        list.push(`${name}${marks}${size === undefined ? "" : `:SIZE:${decimal(size)}`}`);
      }
      if (m.munition !== undefined && m.munition !== defaultMunitionId(row, catalog, record.editionId)) warnings.push(`The munition chosen for ${row.name} is not written to the file.`);
    }
    const abbr = (air ? AIR_BLOCKS : GROUND_BLOCKS).find(([, loc]) => loc === place)?.[2];
    const first = list[at];
    // A row of identical weapons is a line each, and each line takes the row's quirks.
    const lined = row?.kind === "ammunition" ? 1 : count;
    if (first !== undefined && abbr !== undefined) for (let i = 0; i < lined; i += 1) for (const id of m.quirks ?? []) if (written(id, "weapon")) weaponQuirks.push({ id, location: abbr, slot: at + i, weapon: lineName(first) });
  }
  for (const [tag, loc] of layout) put(tag, ...(lines.get(loc) ?? []));

  put("tonnage", decimal(record.tons));
  if (record.omniBase?.fireControlTons !== undefined) put("baseChassisFireConWeight", decimal(record.omniBase.fireControlTons));
  if (record.omniBase?.pintleTons !== undefined) put("baseChassisSponsonPintleWeight", decimal(record.omniBase.pintleTons));
  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  if (weaponQuirks.length > 0) put("weaponQuirks", ...weaponQuirks.map(weaponQuirkWords));

  const text = `${blocks.join("\n\n")}\n`;
  if (isFlatCar(record)) warnings.push(`A MegaMek file has no way to say a unit is a ${flatCarWord(record)}, so it is written as an ordinary ${record.motive === "rail" ? "rail " : ""}trailer.`);
  if (record.extraCrew > 0) warnings.push("The file holds no extra crew, so they are not in it.");
  const heat = energyHeat(record, catalog);
  if (!air && record.heatSinks.count !== heat) warnings.push(`The file holds no count of heat sinks: MegaMek gives the unit the ${String(heat)} its energy weapons need.`);
  warnings.push(...commonWarnings(record.year, record.mounts.filter((m) => !carried.has(m) && !joined.has(m) && !isEmptyPintle(m)), catalog, text));
  warnings.push(...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? []), record.customQuirks));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}
