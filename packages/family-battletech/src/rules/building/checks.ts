// The rules check for a gun emplacement or advanced building: findings with the printed page they rest on. Findings are advice, never refusals: nothing is removed
// from a record and nothing throws on one this version does not understand. Messages are our own words and state the numbers. Scope A builds gun emplacements; a
// building of another classification is checked for its CF band and size only (the rest of its rules are not built yet).
import { BUILDING_WEIGHT, TO_AR, buildingClassOf, powerGeneratorOf, structuralOptionOf } from "../../data/building";
import type { BuildingCite } from "../../data/building";
import type { Catalog } from "../catalog";
import { equipmentAvailable } from "../availability";
import { DEFAULT_LEVEL } from "../levels";
import type { MechRecord } from "../mech";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import { allFacts, amplifierTons, armorRate, armorTons, buildingTally, energyTons, generatorTonsFor, heatBalance, heavyWeaponTons, printedForBuildings, weaponLimit } from "./construct";

export interface BuildingFinding {
  check: string;
  level: "error" | "warning" | "note";
  message: string;
  where?: { field?: string; mountId?: string };
  cite?: string;
}

const page = (cite: BuildingCite): string => `${cite.book}, p. ${String(cite.page)}`;
const AR = (p: number | string): string => `${TO_AR}, p. ${String(p)}`;
const num = (n: number): string => String(tidy(n));

type Check = (record: BuildingRecord, catalog: Catalog) => BuildingFinding[];

const isEmplacement = (record: BuildingRecord): boolean => record.structure?.classification === "gun-emplacement";

const structureCheck: Check = (record) => {
  const s = record.structure;
  if (record.kind === "emplacement") return [{ check: "structure", level: "note", message: "This is a MegaMek gun emplacement of the older kind: it holds weapons only, and the map's building hex gives its CF and armor. Convert it to give it a type, CF and armor of its own.", cite: AR(115) }];
  if (!s) return [{ check: "structure", level: "error", message: "The building has no structure (classification, type, CF).", where: { field: "structure" } }];
  const out: BuildingFinding[] = [];
  const cls = s.classification === null ? undefined : buildingClassOf(s.classification);
  if (!cls) {
    out.push({ check: "structure", level: "warning", message: "The file's building class is not one we know, so its rules are not checked.", where: { field: "classification" } });
    return out;
  }
  if (cls.id !== "gun-emplacement") out.push({ check: "structure", level: "note", message: `Only gun emplacements are built here so far; this ${cls.label.toLowerCase()} is checked for its CF and size, not its equipment.`, cite: AR(113) });
  const row = s.type === null ? undefined : (cls.types[s.type] ?? cls.types["any"]);
  if (s.type !== null && row === undefined) out.push({ check: "structure", level: "error", message: `A ${cls.label.toLowerCase()} has no ${s.type} type.`, where: { field: "type" }, cite: AR(113) });
  if (row) {
    if (s.cf < row.cf[0] || s.cf > row.cf[1]) out.push({ check: "structure", level: "error", message: `A ${s.type ?? ""} ${cls.label.toLowerCase()} has a CF of ${String(row.cf[0])} to ${String(row.cf[1])}; this one has ${num(s.cf)}.`, where: { field: "cf" }, cite: AR(113) });
    if (row.maxHexes !== undefined && s.hexes.length > row.maxHexes) out.push({ check: "structure", level: "error", message: `It covers ${String(s.hexes.length)} hexes; the most for this type is ${String(row.maxHexes)}.`, where: { field: "hexes" }, cite: AR(113) });
    if (row.maxLevels !== undefined && s.levels > row.maxLevels) out.push({ check: "structure", level: "error", message: `It is ${String(s.levels)} levels tall; the most for this type is ${String(row.maxLevels)}.`, where: { field: "levels" }, cite: AR(113) });
  }
  if (cls.id === "gun-emplacement" && (s.hexes.length !== 1 || s.levels !== 1)) out.push({ check: "structure", level: "error", message: `A gun emplacement is one hex and one level; this one has ${String(s.hexes.length)} hexes and ${String(s.levels)} levels.`, where: { field: "hexes" }, cite: AR(115) });
  return out;
};

const armorCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const out: BuildingFinding[] = [];
  const cls = s.classification === null ? undefined : buildingClassOf(s.classification);
  if (cls && cls.armor === "none" && s.armor > 0) out.push({ check: "armor", level: "error", message: `A ${cls.label.toLowerCase()} cannot carry armor.`, where: { field: "armor" }, cite: AR(128) });
  if (cls && cls.armor === "cf" && s.armor > s.cf) out.push({ check: "armor", level: "error", message: `A hex carries at most its CF in armor points (${num(s.cf)}); this one has ${num(s.armor)}.`, where: { field: "armor" }, cite: AR(113) });
  const rate = armorRate(record);
  if (s.armor > 0 && s.armor % rate !== 0) {
    const kind = record.techBase === "clan" ? "Clan" : "Inner Sphere";
    out.push({ check: "armor", level: "warning", message: `Armor is bought in whole tons, ${String(rate)} points a ton for a ${record.techBase === "mixed" ? "mixed building, counted at the Inner Sphere's rate" : `${kind} one`}; ${num(s.armor)} points is ${num(tidy(s.armor / rate))} tons, which weighs as ${String(armorTons(record))}.`, where: { field: "armor" }, cite: AR(128) });
  }
  return out;
};

const weightCheck: Check = (record, catalog) => {
  if (!isEmplacement(record) || !record.structure) return [];
  const tally = buildingTally(record, catalog);
  const out: BuildingFinding[] = [];
  if (tally.left < 0) out.push({ check: "weight", level: "error", message: `Everything weighs ${num(tally.total)} tons; the hex holds ${num(tally.capacity)} (its CF times its one level).`, where: { field: "weight" }, cite: AR(127) });
  for (const name of tally.unknown) out.push({ check: "weight", level: "warning", message: `We do not know what ${name} weighs, so it is left out of the total.`, where: { field: "weight" } });
  return out;
};

const weaponsCheck: Check = (record, catalog) => {
  if (!isEmplacement(record) || !record.structure) return [];
  const out: BuildingFinding[] = [];
  const heavy = heavyWeaponTons(record, catalog);
  const limit = weaponLimit(record);
  if (heavy > limit) out.push({ check: "weapons", level: "error", message: `A gun emplacement may carry Heavy weapons up to a third of its CF, rounded down (${num(limit)} tons here); these weigh ${num(heavy)}. Ammunition, heat sinks, power amplifiers and turrets are not counted.`, where: { field: "weapons" }, cite: AR(129) });
  for (const f of allFacts(record, catalog)) {
    if (f.row?.infantry !== undefined) out.push({ check: "weapons", level: "error", message: `${f.row.name} is a Light or Medium weapon; only hangars, standard buildings and walls mount those.`, where: { mountId: f.mount.id }, cite: AR(129) });
    else if (f.capital) out.push({ check: "weapons", level: "error", message: `${f.row?.name ?? ""} is a capital weapon; only fortresses and Castles Brian may carry those.`, where: { mountId: f.mount.id }, cite: AR(129) });
    else if (f.weapon && !f.heavy && f.tons !== null) out.push({ check: "weapons", level: "warning", message: `${f.row?.name ?? ""} weighs under ${num(BUILDING_WEIGHT.heavyFromTons)} ton, so it is not a Heavy weapon.`, where: { mountId: f.mount.id }, cite: AR(129) });
  }
  return out;
};

const equipmentCheck: Check = (record, catalog) => {
  if (!isEmplacement(record)) return [];
  const out: BuildingFinding[] = [];
  const subject: MechRecord = { techBase: record.techBase, year: record.year, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  for (const f of allFacts(record, catalog)) {
    if (f.generator) continue;
    if (!f.row) {
      out.push({ check: "equipment", level: "note", message: `${f.mount.name} is not in our equipment table, so it is kept but not checked.`, where: { mountId: f.mount.id } });
      continue;
    }
    if (record.techBase !== "mixed" && f.row.techBase !== record.techBase && !f.ammo) out.push({ check: "equipment", level: "error", message: `${f.row.name} is ${f.row.techBase === "clan" ? "Clan" : "Inner Sphere"} equipment on a ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} building; the two may not mix unless the mixed technology rules are used.`, where: { mountId: f.mount.id }, cite: AR(126) });
    const printed = printedForBuildings(f.row);
    if (!printed) out.push({ check: "equipment", level: "warning", message: `${f.row.name} is not printed for DropShips or mobile structures, the equipment a building may use.`, where: { mountId: f.mount.id }, cite: AR(131) });
    else if (record.year !== null && !equipmentAvailable({ ...f.row, units: ["mech"] }, { ...subject, editionId: record.editionId }, catalog)) out.push({ check: "equipment", level: "warning", message: `${f.row.name} is not available at the building's year, tech base and rules level.`, where: { mountId: f.mount.id } });
  }
  return out;
};

const powerCheck: Check = (record, catalog) => {
  if (!isEmplacement(record) || !record.structure) return [];
  const out: BuildingFinding[] = [];
  for (const m of record.mounts) {
    const generator = powerGeneratorOf(m.generator);
    if (!generator) continue;
    const book = generatorTonsFor(record, catalog, generator.id);
    if (m.size === undefined) out.push({ check: "power", level: "warning", message: `The ${generator.label.toLowerCase()} generator has no weight; the book gives ${num(book)} tons.`, where: { mountId: m.id }, cite: AR(132) });
    else if (m.size !== book) out.push({ check: "power", level: "warning", message: `The ${generator.label.toLowerCase()} generator weighs ${num(m.size)} tons; the book's formula gives ${num(book)} (hexes times levels plus a tenth of the Heavy energy weapons' tons, times ${num(generator.weightMultiplier)}, rounded up).`, where: { mountId: m.id }, cite: AR(132) });
    if (generator.noRooftop === true && record.mounts.some((x) => x.turret === true)) out.push({ check: "power", level: "error", message: `A ${generator.label.toLowerCase()} generator keeps other rooftop equipment off the building; this one has a turret.`, where: { mountId: m.id }, cite: AR(132) });
  }
  const amps = amplifierTons(record, catalog);
  if (amps > 0) out.push({ check: "power", level: "note", message: `Without a fusion or fission generator the Heavy energy weapons (${num(energyTons(record, catalog))} tons) need ${num(amps)} ton of power amplifiers; they are counted in the weight.`, where: { field: "power" }, cite: AR(129) });
  const heat = heatBalance(record, catalog);
  if (heat.needed > heat.dissipated) out.push({ check: "heat", level: "warning", message: `Without a fusion or fission generator the energy weapons fired together make ${num(heat.needed)} heat and the heat sinks dissipate ${num(heat.dissipated)}. (A mobile structure with other power must carry enough sinks, Tactical Operations: Advanced Units & Equipment p. 83; we read the same for a building.)`, where: { field: "heat" }, cite: AR(130) });
  if (record.mounts.every((m) => m.generator === undefined) && record.structure) out.push({ check: "power", level: "note", message: "No power generator: the building draws power from the local grid (the book's default), so it is built as drawing power indirectly.", cite: AR(131) });
  return out;
};

const optionsCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const out: BuildingFinding[] = [];
  for (const id of s.options ?? []) {
    const option = structuralOptionOf(id);
    if (!option) {
      out.push({ check: "options", level: "warning", message: `"${id}" is not a structural option we know.`, where: { field: "options" } });
      continue;
    }
    if (s.classification !== null && !option.classes.includes(s.classification)) out.push({ check: "options", level: "error", message: `${option.label} is not open to this classification.`, where: { field: "options" }, cite: page(option.cite) });
    else if (option.types !== undefined && s.type !== null && !option.types.includes(s.type)) out.push({ check: "options", level: "error", message: `${option.label} is open only to Heavy and Hardened types.`, where: { field: "options" }, cite: page(option.cite) });
  }
  return out;
};

/** Every finding for a gun emplacement or building. */
export function checkBuilding(record: BuildingRecord, catalog: Catalog): BuildingFinding[] {
  return [structureCheck, armorCheck, weightCheck, weaponsCheck, equipmentCheck, powerCheck, optionsCheck].flatMap((check) => check(record, catalog));
}
