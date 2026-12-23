// Turning the JSON that mordel.net returns for one combat vehicle (unit type cv) into our vehicle record, and an OmniVehicle's base and
// variants into one chassis. Pure functions, no network. The response is untyped input: every field is narrowed before it is used, a field that
// is present with the wrong type is skipped with a note, and nothing here throws whatever it is given. Nothing is guessed: what cannot be matched
// to a motive type, part, item or location of ours is reported in the notes and kept as Mordel wrote it, and the rules check reports it afterwards.
// The fields read were checked live on 2026-12-06 (cv 1, 40, 70, 148, 222, 317, 704, 1147): configuration, movement.cruise, engine, turret_config,
// armor, heat_sinks, locations (FR, RS, LS, RR, TU, RO), equipment (location FR, RS, LS, RR, TU, BD; `fixed`, `stacks`, `sponson_turret`),
// omni, omni_base_id, canon, sources, battle_value, cost, fluff.
import { bvLabel } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { LARGE_VEHICLE_ENGINE, VEHICLE_ARMOR, VEHICLE_ENGINES, VEHICLE_RULES } from "../../data/vehicle";
import type { MotiveId } from "../../data/vehicle";
import { setYear } from "../availability";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { findMordelRow, mordelPartId } from "../mordel";
import { BASE } from "../omni-core";
import { own, stemOf } from "../walk";
import { vehicleBattleValue } from "./battle-value";
import { markVehicleOfficial, vehicleDesignKey } from "./checks";
import { vehicleLowestLevel } from "./copy";
import { vehicleCost } from "./cost";
import { vehicleOmni } from "./omni";
import type { VehicleChassis, VehicleConfiguration } from "./omni";
import { NO_ENGINE, TURRET_ITEMS, armorLocations, armorTonsFor, baseRating, engineRating, levelThreeOf, newVehicleRecord, vehicleItemId, vehicleRulesOf } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

export type VehicleMordelImport = { ok: true; record: VehicleRecord; notes: string[]; fixedIds?: string[] } | { ok: false; message: string };

type Json = Record<string, unknown>;
const isObject = (x: unknown): x is Json => typeof x === "object" && x !== null && !Array.isArray(x);

/** Mordel's location codes for a combat vehicle and ours (`BD` is the body, which holds what has no arc). */
const LOCATIONS: Record<string, string> = { FR: "f", LS: "l", RS: "r", RR: "b", TU: "t", RO: "rot", BD: "body", FRRS: "fr", FRLS: "fl", RRRS: "br", RRLS: "bl" };

/** Mordel's configuration words for a combat vehicle, with case and punctuation removed, and our motive types. */
const MOTIVES: Record<string, MotiveId> = {
  tracked: "tracked",
  wheeled: "wheeled",
  hover: "hover",
  hovercraft: "hover",
  vtol: "vtol",
  wige: "wige",
  naval: "naval",
  navaldisplacement: "naval",
  displacement: "naval",
  navaldisplacementhull: "naval",
  navalhydrofoil: "hydrofoil",
  hydrofoil: "hydrofoil",
  navalsubmarine: "submarine",
  submarine: "submarine",
};

export function fromMordelVehicle(response: unknown, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  try {
    return convert(response, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: "This response could not be read as a Mordel vehicle." };
  }
}

function convert(response: unknown, catalog: Catalog, editionId: string, _now: string, newId: () => string): VehicleMordelImport {
  if (!isObject(response)) return { ok: false, message: "Mordel sent nothing this tool can read: the response is not an object." };
  if (response["status"] !== undefined && response["status"] !== "OK") {
    const why = typeof response["message"] === "string" ? response["message"] : typeof response["error"] === "string" ? response["error"] : "";
    return { ok: false, message: `Mordel answered with the status ${JSON.stringify(response["status"])}${why ? `: ${why}` : ""}.` };
  }
  const unit = response["unit"];
  if (!isObject(unit)) return { ok: false, message: "The response has no unit in it." };
  const mordelType = typeof unit["unit_type_short"] === "string" ? unit["unit_type_short"].toLowerCase() : "cv";
  if (mordelType !== "cv") return { ok: false, message: `This is a ${mordelType} unit, not a combat vehicle (cv).` };

  const notes: string[] = [];
  const note = (text: string) => notes.push(text);
  const wrong = (label: string) => note(`Mordel's ${label} is not the kind of value expected and was ignored.`);
  const str = (v: unknown, label: string): string | undefined => {
    if (v === undefined || v === null || v === "") return undefined;
    if (typeof v === "string" && v.trim() !== "") return v;
    wrong(label);
    return undefined;
  };
  const num = (v: unknown, label: string): number | undefined => {
    if (v === undefined || v === null) return undefined;
    if (typeof v === "number" && Number.isFinite(v)) return v;
    wrong(label);
    return undefined;
  };
  const sect = (v: unknown, label: string): Json | undefined => {
    if (v === undefined || v === null) return undefined;
    if (isObject(v)) return v;
    wrong(label);
    return undefined;
  };
  const techOf = (word: unknown, label: string): TechBase | undefined => {
    const t = str(word, label)?.toLowerCase();
    if (!t) return undefined;
    if (t.includes("clan")) return "clan";
    if (t.includes("inner") || t === "is") return "inner-sphere";
    return undefined;
  };

  // Identity
  const parts = sect(unit["name_parts"], "name_parts");
  const chassisName = str(parts?.["name"], "name") ?? str(unit["name"], "name") ?? "";
  if (!chassisName) note("Mordel gave no name for this unit.");
  const tons = num(unit["tons"], "tonnage");
  if (tons === undefined) note("Mordel gave no tonnage; it is set to 0.");
  const unitTech = techOf(unit["tech_base"], "tech base");
  const mixedFlag = unit["mixed_tech"];
  if (mixedFlag !== undefined && mixedFlag !== null && typeof mixedFlag !== "boolean") wrong("mixed_tech");
  const isMixed = mixedFlag === true || str(unit["tech_base"], "tech base")?.toLowerCase() === "mixed";
  if (!isMixed && !unitTech) note("Mordel did not say the tech base; Inner Sphere is assumed.");
  const techBase: VehicleRecord["techBase"] = isMixed ? "mixed" : (unitTech ?? "inner-sphere");
  const unitClan = !isMixed && unitTech === "clan";

  // Motive type
  const configWord = str(unit["configuration"], "configuration");
  const motive = configWord === undefined ? undefined : own(MOTIVES, configWord.toLowerCase().replace(/[^a-z0-9]/g, ""));
  if (!configWord) note("Mordel gave no motive type; a tracked vehicle is assumed.");
  else if (!motive) note(`The motive type "${configWord}" is not one this tool builds; it is stored as "${configWord.toLowerCase()}" and the rules check reports it.`);
  const movement = sect(unit["movement"], "movement");
  const cruise = num(movement?.["cruise"], "cruising MP");
  if (cruise === undefined) note("Mordel gave no cruising MP; the motive type's least is used.");
  const record = newVehicleRecord({ id: newId(), chassis: chassisName, model: str(parts?.["model"], "model") ?? "", editionId, motive: motive ?? "tracked", techBase, tons: tons ?? 0, ...(cruise === undefined ? {} : { cruise }) });
  if (configWord && !motive) record.motive = configWord.toLowerCase();
  record.year = num(unit["year"], "year") ?? null;

  // Engine, armor, heat sinks
  const partOf = (kind: "engine" | "armor", label: string, known: readonly { id: string }[]): string | undefined => {
    const part = sect(unit[kind], label);
    const raw = str(part?.["type"], `${label} type`);
    if (!raw) {
      note(`Mordel gave no ${label}; the standard one is used.`);
      return undefined;
    }
    // No engine: a trailer's (TechManual p. 99); the rules check reports it on anything else.
    if (kind === "engine" && raw.toLowerCase() === "none") return NO_ENGINE;
    const tech = techOf(part?.["technology"], `${label} technology`);
    const id = mordelPartId(kind, raw, tech === undefined ? unitClan : tech === "clan");
    if (id === undefined) {
      note(`Mordel's ${label} "${raw}" is not one this tool knows; it is stored as written.`);
      return raw;
    }
    if (!known.some((k) => k.id === id)) note(`Mordel's ${label} "${raw}" is not one a combat vehicle may have here; the rules check reports it.`);
    return id;
  };
  const engine = sect(unit["engine"], "engine");
  const engineType = partOf("engine", "engine", VEHICLE_ENGINES);
  if (engineType !== undefined) record.engine = { type: engineType };
  // MegaMek writes a large engine as its smaller kind with a rating over 400 (TO:AUE p. 120): the large twin, where the edition has one.
  const twin = own(LARGE_VEHICLE_ENGINE.twins, record.engine.type);
  const raw = baseRating(record);
  if (twin !== undefined && raw !== null && raw > VEHICLE_RULES.engine.max && (vehicleRulesOf(record) === undefined || Object.hasOwn(levelThreeOf(record)?.engines ?? {}, twin))) record.engine = { type: twin };
  const armorPart = sect(unit["armor"], "armor");
  const armorType = partOf("armor", "armor", VEHICLE_ARMOR);
  if (armorType !== undefined) record.armor.type = armorType;
  const heat = sect(unit["heat_sinks"], "heat_sinks");
  const heatCount = num(heat?.["count"], "heat sink count");
  record.heatSinks = { count: Math.max(0, heatCount ?? 0) };
  if (heatCount === undefined) note("Mordel gave no heat sink count; it is set to 0.");
  if (/double/i.test(str(heat?.["type"], "heat sink type") ?? "")) note("Mordel lists double heat sinks; a combat vehicle here carries single heat sinks, so they are read as single ones. Check the heat sinks.");

  // The turret
  const turretWord = (str(unit["turret_config"], "turret configuration") ?? "none").toLowerCase();
  record.turret = turretWord !== "none" && record.motive !== "vtol";
  // A dual turret's second turret ("TU2") and a VTOL's chin turret ("TU" on a VTOL) are locations of their own (TO:AUE pp. 159-160); the turret items that give
  // them are added after the equipment.
  const dual = turretWord === "dual" && record.turret;
  const chin = turretWord !== "none" && record.motive === "vtol";
  if (turretWord !== "none" && !["single", "dual", "chin"].includes(turretWord)) note(`Mordel gives the turret as "${turretWord}"; this tool builds one turret here, so everything Mordel puts in a turret is in the one turret. The rules check reports what does not fit.`);
  const turretPlace = (code: string): string => (code === "TU2" && dual ? "t2" : chin ? "ch" : "t");

  // Armor by location
  for (const loc of Object.keys(record.armor.points)) delete record.armor.points[loc];
  const locations = unit["locations"];
  if (Array.isArray(locations)) {
    for (const item of locations) {
      const entry = sect(item, "location entry");
      const code = str(entry?.["code"], "location code")?.toUpperCase();
      const loc = code === undefined ? undefined : code.startsWith("TU") ? turretPlace(code) : own(LOCATIONS, code);
      if (!entry || !loc) {
        if (entry) note(`A location${code ? ` called "${code}"` : ""} is not one a combat vehicle has here and was skipped.`);
        continue;
      }
      const points = num(entry["armor"], `${loc} armor`);
      if (points !== undefined) record.armor.points[loc] = (record.armor.points[loc] ?? 0) + points;
    }
  } else {
    if (locations !== undefined && locations !== null) wrong("locations list");
    note("Mordel gave no locations, so there is no armor.");
  }
  for (const loc of armorLocations(record)) record.armor.points[loc] ??= 0;
  const armorTons = num(armorPart?.["tons"], "armor tons");
  const total = Object.values(record.armor.points).reduce((sum, p) => sum + p, 0);
  record.armor.tons = armorTons ?? armorTonsFor(record.armor.type, total, editionId) ?? 0;

  // Equipment
  const list = unit["equipment"];
  if (list !== undefined && list !== null && !Array.isArray(list)) wrong("equipment list");
  const fixedFlags = new Map<string, boolean>();
  let entries = 0;
  let sponsons = false;
  /** Ammunition bins of one row in one place are one mount of so many tons. */
  const bins = new Map<string, VehicleMount>();
  (Array.isArray(list) ? list : []).forEach((item, index) => {
    const entry = sect(item, `equipment entry ${String(index + 1)}`);
    const name = entry ? str(entry["name"], `equipment entry ${String(index + 1)} name`) : undefined;
    if (!entry || !name) {
      note(`Equipment entry ${String(index + 1)} has no usable name and was skipped.`);
      return;
    }
    entries += 1;
    const code = str(entry["location"], `${name} location`)?.toUpperCase();
    const sponson = entry["sponson_turret"] === true;
    const placed = code === undefined ? "body" : code.startsWith("TU") ? turretPlace(code) : (own(LOCATIONS, code) ?? code.toLowerCase());
    // An item in a sponson turret is in the sponson on its side (TO:AUE p. 160).
    // A super-heavy vehicle's corner facings are on its left or right side.
    const loc = sponson && ["l", "fl", "bl"].includes(placed) ? "sl" : sponson && ["r", "fr", "br"].includes(placed) ? "sr" : placed;
    if (sponson) sponsons = true;
    if (sponson && loc === placed) note(`${name} is in a sponson turret, but not on a side; it is kept where Mordel puts it.`);
    if (code !== undefined && loc === code.toLowerCase()) note(`${name} is in "${code}", a location this tool does not know; it is left there for the rules check to report.`);
    if (loc === "t" && !record.turret) note(`${name} is in a turret, and the vehicle has none here; the rules check reports it.`);
    const tech: TechBase = techOf(entry["technology"], `${name} technology`) ?? (unitClan ? "clan" : "inner-sphere");
    // A file reader that has found the row already (rules/vehicle/blk.ts) gives its id, and an ammunition bin's tons.
    const givenId = typeof entry["row_id"] === "string" ? entry["row_id"] : undefined;
    const givenTons = num(entry["tons"], `${name} tons`);
    let looked: ReturnType<typeof findMordelRow> = givenId !== undefined ? { row: catalog.byId(givenId) } : findMordelRow(name, tech, catalog);
    if (givenId !== undefined && looked.row?.kind === "ammunition") {
      let row = looked.row;
      // A half-ton row (the machine gun's) holds its shots in half a ton; a vehicle keeps the full-ton row and says the tons (TM p. 107).
      const half = /-half(-|$)/.test(row.id) ? catalog.byId(row.id.replace(/-half(?=-|$)/, "")) : undefined;
      // A file's bin is a ton; a round that weighs more than a ton (a cruise missile, 25 tons, TO:AUE p. 601 table) is one round a line.
      const tonsOf = givenTons ?? (half !== undefined ? 0.5 : Math.max(1, row.tonsPerShot ?? 1));
      if (half !== undefined) row = half;
      const fixedFlag = entry["fixed"];
      const loadedAs = typeof entry["loaded_as"] === "string" ? entry["loaded_as"] : undefined;
      const key = `${row.id}|${loc}|${fixedFlag === true ? "fixed" : "pod"}|${loadedAs ?? ""}`;
      const held = bins.get(key);
      if (held) held.amount = Math.round(((held.amount ?? 0) + tonsOf) * 1000) / 1000;
      else {
        const mount: VehicleMount = { id: `mount-${String(index + 1)}`, equipmentId: row.id, name: row.name, location: loc, amount: tonsOf, ...(loadedAs ? { loadedAs } : {}) };
        bins.set(key, mount);
        record.mounts.push(mount);
        if (typeof fixedFlag === "boolean") fixedFlags.set(mount.id, fixedFlag);
      }
      return;
    }
    if (!looked.row && givenId === undefined && !/\(Ammo\s+\d+\)/i.test(name)) {
      const other: TechBase = tech === "clan" ? "inner-sphere" : "clan";
      const found = findMordelRow(name, other, catalog);
      if (found.row) {
        looked = found;
        note(`Mordel calls ${name} ${tech === "clan" ? "Clan" : "Inner Sphere"}, and the books print it for ${other === "clan" ? "Clan" : "Inner Sphere"} technology only; it was read as that.`);
      }
    }
    let row: EquipmentRow | undefined = looked.row && (catalog.byId(vehicleItemId(looked.row.id)) ?? looked.row);
    if (!row) note(looked.why ?? `${name} is not in our equipment table.`);
    const fixedFlag = entry["fixed"];
    // An ammunition bin: so many shots of the row's ton, added to the bin of that row in that place.
    if (row && looked.shots !== undefined && /\(Ammo\s+\d+\)/i.test(name)) {
      // A half-ton row (the machine gun's) holds its shots in half a ton; a vehicle keeps the full-ton row and says the tons (TM p. 107).
      const half = /-half(-|$)/.test(row.id) ? catalog.byId(row.id.replace(/-half(?=-|$)/, "")) : undefined;
      const binTons = half !== undefined ? 0.5 : 1;
      const perBin = typeof row.shots === "number" && row.shots > 0 ? row.shots : undefined;
      const tonsOf = perBin === undefined ? binTons : Math.round((looked.shots / perBin) * binTons * 1000) / 1000;
      if (half !== undefined) row = half;
      const key = `${row.id}|${loc}|${fixedFlag === true ? "fixed" : "pod"}`;
      const held = bins.get(key);
      if (held) held.amount = Math.round(((held.amount ?? 0) + tonsOf) * 1000) / 1000;
      else {
        const mount: VehicleMount = { id: `mount-${String(index + 1)}`, equipmentId: row.id, name: row.name, location: loc, amount: tonsOf };
        bins.set(key, mount);
        record.mounts.push(mount);
        if (typeof fixedFlag === "boolean") fixedFlags.set(mount.id, fixedFlag);
      }
      return;
    }
    const mount: VehicleMount = { id: `mount-${String(index + 1)}`, equipmentId: row?.id ?? null, name: row?.name ?? name, location: loc };
    // An item sold by size (cargo, an infantry compartment): Mordel gives its size as a count of the table's steps.
    const steps = num(sect(entry["stacks"], `${name} stacks`)?.["count"], `${name} stack count`);
    if (row?.amount && steps !== undefined && steps > 0) mount.amount = steps * row.amount.step;
    if (row && /-ammo|^ammo-/.test(stemOf(row.id)) && mount.amount === undefined) mount.amount = 1;
    record.mounts.push(mount);
    if (typeof fixedFlag === "boolean") fixedFlags.set(mount.id, fixedFlag);
    else if (fixedFlag !== undefined && fixedFlag !== null) wrong(`${name} fixed flag`);
  });
  // The extra turrets: under Level Three they are options of the vehicle; under the current rules the turret item, in the body and part of an OmniVehicle's base.
  const extra = { second: dual, sponsons, chin };
  if (levelThreeOf(record) !== undefined) {
    const turrets = { ...(dual ? { second: true as const } : {}), ...(sponsons ? { sponsons: true as const } : {}), ...(chin ? { chin: true as const } : {}) };
    if (Object.keys(turrets).length > 0) record.levelThree = { ...record.levelThree, turrets };
  } else {
    for (const [key, stem] of Object.entries(TURRET_ITEMS) as [keyof typeof TURRET_ITEMS, string][]) {
      // MegaMek's file may list the turret item itself (a sponson turret line): one is enough.
      if (!extra[key] || record.mounts.some((m) => stemOf(m.equipmentId ?? "") === stem)) continue;
      const row = catalog.byId(`${stem}-${unitClan ? "clan" : "is"}`) ?? catalog.byId(`${stem}-is`);
      if (!row) continue;
      const mount: VehicleMount = { id: `mount-${stem}`, equipmentId: row.id, name: row.name, location: "body" };
      record.mounts.push(mount);
      if (fixedFlags.size > 0) fixedFlags.set(mount.id, true);
    }
  }
  if (bins.size > 0) note("Mordel lists ammunition as bins of so many shots; each is read as that share of a ton of its row's ammunition, and the bins of one kind in one place are one bin here. Check the ammunition.");

  // The engine rating Mordel gives against ours
  const rating = num(engine?.["rating"], "engine rating");
  const ours = engineRating(record);
  if (rating !== undefined && ours !== null && ours !== rating) note(`Mordel's engine rating is ${String(rating)}; this tool works out ${String(ours)} from the tonnage and the cruising MP.`);

  // Notes, the level, values and the mark
  const fluff = sect(unit["fluff"], "fluff");
  const told = (["overview", "capabilities", "deployment", "variants", "notables"] as const).flatMap((key) => {
    const t = str(fluff?.[key], `fluff ${key}`);
    return t ? [t] : [];
  });
  if (told.length > 0) record.notes["notes"] = told.join("\n\n");
  if (record.year !== null) setYear(record, record.year);
  record.rulesLevel = vehicleLowestLevel(record, catalog);
  // Mordel's figures are the current rules' (BV2, TechManual costs); they are compared only under an edition that works by the same rules.
  const current = rulesetOf(editionId).rules === undefined;
  const bv = num(unit["battle_value"], "battle value");
  if (bv !== undefined && current && bvLabel(editionId, "vehicle") === "BV2") {
    const ourBv = vehicleBattleValue(record, catalog).total;
    if (ourBv !== bv) note(`Mordel's Battle Value is ${bv.toLocaleString("en-US")}; this tool works out ${ourBv.toLocaleString("en-US")}.`);
  }
  const cost = num(unit["cost"], "cost");
  // An OmniVehicle is priced as a chassis with its pods (TechManual p. 280), which this single record is not, so its cost is not compared.
  if (cost !== undefined && current && unit["omni"] !== true) {
    const ourCost = vehicleCost(record, catalog).total;
    if (Math.round(ourCost) !== Math.round(cost)) note(`Mordel's cost is ${cost.toLocaleString("en-US")} C-bills; this tool works out ${ourCost.toLocaleString("en-US")}.`);
  }
  const designer = str(unit["designer"], "designer");
  const mordelId = num(unit["id"], "unit id");
  record.notes["source"] = `Imported from mordel.net${mordelId === undefined ? "" : ` (cv ${String(mordelId)})`}${designer ? `, designed by ${designer}` : ""}.`;
  // Mordel's canon flag is the one thing that makes an import OFFICIAL, and the title of its first listed source is the book.
  if (unit["canon"] === true) {
    const sources = Array.isArray(unit["sources"]) ? unit["sources"] : [];
    const first: unknown = sources.find((s) => isObject(s) && typeof s["title"] === "string" && s["title"].trim() !== "");
    markVehicleOfficial(record, isObject(first) && typeof first["title"] === "string" ? first["title"].trim() : "a published book (Mordel marks it canon)");
  }
  // Mordel marks each item fixed or not on an OmniVehicle; the ids are the base's own only where every entry carries the flag.
  const flagged = fixedFlags.size > 0 && fixedFlags.size === record.mounts.length && entries > 0;
  const fixedIds = flagged ? [...fixedFlags].filter(([, fixed]) => fixed).map(([id]) => id) : undefined;
  return { ok: true, record, notes: [...new Set(notes)], ...(fixedIds === undefined ? {} : { fixedIds }) };
}

// ---------------------------------------------------------------------------------------------------------------
// OmniVehicles: a base and its variants, each converted by `fromMordelVehicle`, become one chassis
// ---------------------------------------------------------------------------------------------------------------

export interface VehicleOmniImport {
  chassis: VehicleChassis;
  notes: string[];
}

const withoutBaseMark = (text: string) => text.replace(/\s*\[BASE\]\s*/gi, " ").trim();
const mountKey = (m: VehicleMount) => `${m.equipmentId ?? m.name}|${m.location}|${String(m.amount ?? "")}`;
const nextFreeCode = (used: string[]): string => {
  for (let i = 0; i < 26; i += 1) if (!used.includes(String.fromCharCode(65 + i))) return String.fromCharCode(65 + i);
  return `V${String(used.length + 1)}`;
};
/** A unit's OFFICIAL mark, kept where the base or configuration made from it is still the design Mordel listed. */
const keptMark = (from: VehicleRecord, resolved: VehicleRecord | undefined): VehicleRecord["official"] =>
  from.official && resolved && from.official.design === vehicleDesignKey(resolved) ? { ...from.official } : undefined;

/**
 * One chassis from a base and its variants. The base's equipment is the fixed list (with its turret weight); a variant's pods are its equipment
 * minus the base's, matched one for one on item, place and size. A variant that lacks an item the base has, or whose motive type, engine, armor or
 * turret differs from the base's, is reported in the notes and still imported. The first variant named Prime (else the first) is the Primary.
 */
export function importVehicleOmniSet(base: VehicleRecord, variants: VehicleRecord[], catalog: Catalog, newId: () => string): VehicleOmniImport {
  const notes: string[] = [];
  const chassis = vehicleOmni.split(base, base.mounts.map((m) => m.id), newId, catalog);
  chassis.name = { chassis: withoutBaseMark(base.name.chassis) || base.name.chassis };
  chassis.rulesLevel = base.rulesLevel ?? "standard";
  const configurations: VehicleConfiguration[] = [];
  const taken = new Set(base.mounts.map((m) => m.id));
  for (const variant of variants) {
    const remaining = new Map<string, VehicleMount[]>();
    for (const m of base.mounts) remaining.set(mountKey(m), [...(remaining.get(mountKey(m)) ?? []), m]);
    const pods: VehicleMount[] = [];
    for (const m of variant.mounts) {
      if (remaining.get(mountKey(m))?.shift()) continue;
      const pod = structuredClone(m);
      let id = pod.id;
      for (let n = 1; taken.has(id); n += 1) id = `pod-${String(n)}-${pod.id}`;
      pod.id = id;
      pods.push(pod);
    }
    const code = withoutBaseMark(variant.name.model) || nextFreeCode(configurations.map((c) => c.code));
    for (const left of remaining.values()) for (const m of left) notes.push(`${code} does not list ${m.name} (${m.location}), which the base has; it is kept as fixed equipment.`);
    const differs = (["motive", "engine", "armor", "turret"] as const).filter((key) => JSON.stringify(key === "armor" ? variant.armor.type : variant[key]) !== JSON.stringify(key === "armor" ? base.armor.type : base[key]));
    for (const key of differs) notes.push(`${code} has a different ${key === "armor" ? "armor type" : key === "motive" ? "motive type" : key} from the base; a configuration cannot change it, so the base's is used.`);
    const configuration: VehicleConfiguration = { id: newId(), code, mounts: pods, year: variant.year, rulesLevel: variant.rulesLevel ?? "standard" };
    const extraSinks = variant.heatSinks.count - base.heatSinks.count;
    if (extraSinks > 0) configuration.heatSinks = extraSinks;
    if (Object.keys(variant.notes).length > 0) configuration.notes = structuredClone(variant.notes);
    configurations.push(configuration);
  }
  if (configurations.length === 0) {
    notes.push("The base lists no variants this key can see, so the chassis has an empty Prime configuration.");
    configurations.push({ id: newId(), code: "Prime", mounts: [] });
  }
  chassis.configurations = configurations;
  const primary = configurations.find((c) => /prime/i.test(c.code)) ?? configurations[0];
  if (primary) chassis.primaryId = primary.id;
  delete chassis.official;
  const baseMark = keptMark(base, vehicleOmni.resolve(chassis, BASE));
  if (baseMark) chassis.official = baseMark;
  for (const [at, variant] of variants.entries()) {
    const config = configurations[at];
    const mark = config && keptMark(variant, vehicleOmni.resolve(chassis, config.id));
    if (config && mark) config.official = mark;
  }
  return { chassis, notes };
}

/**
 * For an Omni variant whose base cannot be had: the one unit becomes a one-configuration chassis. With `fixedIds` (the items Mordel marks fixed)
 * the base is rebuilt from them; without, the items the books bar from pods are fixed (our guess, said in the notes) and the player corrects it.
 */
export function importVehicleOmniSingle(record: VehicleRecord, catalog: Catalog, newId: () => string, why: string, fixedIds?: string[]): VehicleOmniImport {
  const fixed = fixedIds ?? vehicleOmni.defaultFixed(record, catalog);
  const chassis = vehicleOmni.split({ ...structuredClone(record), id: newId() }, fixed, newId, catalog);
  chassis.name = { chassis: withoutBaseMark(record.name.chassis) || record.name.chassis };
  chassis.rulesLevel = record.rulesLevel ?? "standard";
  delete chassis.official;
  const config = chassis.configurations[0];
  if (config) {
    config.code = withoutBaseMark(record.name.model) || "Prime";
    delete config.name;
    config.rulesLevel = record.rulesLevel ?? "standard";
    const mark = keptMark(record, vehicleOmni.resolve(chassis, config.id));
    if (mark) config.official = mark;
  }
  return {
    chassis,
    notes: [
      fixedIds
        ? `${why} We rebuilt the base from this variant because the base is not visible to us: the items Mordel marks as fixed are the base's, and the rest are this configuration's pods.`
        : `${why} Imported as a one-configuration OmniVehicle: which items are fixed in the base is a guess (the items the books bar from pods); change it in the editor.`,
    ],
  };
}
