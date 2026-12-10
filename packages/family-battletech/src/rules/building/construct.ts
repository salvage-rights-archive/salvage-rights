// What a gun emplacement carries and how much room it has: weights, armor, capacity, turret, power amplifiers, generator, heat and crew. Pure functions over
// a `BuildingRecord`; every figure is in data/building.ts with its page (Tactical Operations: Advanced Rules pp. 127-132, Tactical Operations: Advanced Units &
// Equipment p. 83). Nothing here throws: an item with no weight we know is left out of the sums and listed in `unknown`.
import { BUILDING_ARMOR_PER_TON, BUILDING_CREW, BUILDING_WEIGHT, POWER_GENERATORS, generatesOwnPower, powerGeneratorOf, structuralOptionOf } from "../../data/building";
import type { PowerGeneratorRow } from "../../data/building";
import { ARTEMIS_IDS } from "../../data/bv";
import { groupOf } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import { SMALL_BIN } from "../vehicle-shared";
import { tidy } from "../walk";
import type { BuildingMount, BuildingRecord } from "./building";

/** Items that need no gunner: point defense and the like (the Minimum Crew Table counts only items that take a Gunnery Skill Roll, TO:AR p. 130). */
const NO_GUNNER = /^(ams-|laser-anti-missile|a-pods|b-pods|m-pod|chaff|sprayer|searchlight|vehicular-mine|vehicular-grenade|taser|remote-sensor)/;

export interface ItemFacts {
  mount: BuildingMount;
  row?: EquipmentRow;
  /** Null where no weight is known. */
  tons: number | null;
  weapon: boolean;
  ammo: boolean;
  /** A Heavy-class energy weapon: what power amplifiers and heat sinks are counted from. */
  energy: boolean;
  /** A weapon of 0.25 ton or more (TO:AR p. 129). */
  heavy: boolean;
  /** A capital weapon (an item printed only for ships). */
  capital: boolean;
  heat: number;
  /** Heat a sink of this row dissipates; 0 for any other row. */
  sink: number;
  generator?: PowerGeneratorRow;
  needsGunner: boolean;
}

const ceilTo = (x: number, step: number): number => Math.ceil(tidy(x / step)) * step;

/** The row a mount stands for, or undefined for an item we have no row of. */
export const rowOf = (m: BuildingMount, catalog: Catalog, editionId?: string): EquipmentRow | undefined => {
  if (m.equipmentId === null) return undefined;
  const base = catalog.byId(m.equipmentId);
  return base === undefined ? undefined : (editionId === undefined ? base : (catalog.rowFor(base.id, editionId) ?? base));
};

export function itemFacts(m: BuildingMount, record: Pick<BuildingRecord, "editionId">, catalog: Catalog): ItemFacts {
  const generator = powerGeneratorOf(m.generator);
  if (generator) return { mount: m, tons: m.size ?? null, weapon: false, ammo: false, energy: false, heavy: false, capital: false, heat: 0, sink: 0, generator, needsGunner: false };
  const row = rowOf(m, catalog, record.editionId);
  if (row === undefined) return { mount: m, tons: null, weapon: false, ammo: false, energy: false, heavy: false, capital: false, heat: 0, sink: 0, needsGunner: false };
  const ammo = row.kind === "ammunition";
  const weapon = row.kind === "weapon";
  const building = row.by?.building;
  const sinkRate = row.kind === "heat-sink" ? (/(^|-)double-heat-sink|laser-heat-sink/.test(row.id) ? 2 : /^heat-sink-/.test(row.id) ? 1 : 0) : 0;
  const baseTons: number | null = ammo ?(SMALL_BIN.test(row.id.replace(/^ammo-/, "")) ? 0.5 : 1) : typeof building?.tons === "number" ? building.tons : typeof row.tons === "number" ? row.tons : null;
  // A heat sink outside an engine weighs a ton; the catalog gives the engine-mounted kind none.
  const tons = sinkRate > 0 && !baseTons ? 1 : baseTons;
  const reach = row.range ?? row.modes?.[0]?.range;
  const gunnery = weapon && !NO_GUNNER.test(row.id) && (reach === undefined || reach[3] > 1 || reach[2] > 1);
  // A capital weapon is one the catalog gives a per-shot ammunition weight (data of the aerospace tables); only ships carry those.
  const capital = weapon && row.tonsPerShot !== undefined;
  return {
    mount: m,
    row,
    tons,
    weapon,
    ammo,
    energy: weapon && (row.heavyEnergy === true || groupOf(row).id === "energy") && row.infantry === undefined,
    heavy: (weapon || row.id in ARTEMIS_IDS) && tons !== null && tons >= BUILDING_WEIGHT.heavyFromTons && row.infantry === undefined,
    capital,
    heat: building?.heat ?? row.heat ?? 0,
    sink: sinkRate,
    needsGunner: gunnery,
  };
}

const allFacts = (record: BuildingRecord, catalog: Catalog): ItemFacts[] => record.mounts.map((m) => itemFacts(m, record, catalog));

/** The armor rate the building's tech base gives (TO:AR p. 128); a mixed building is read at the Inner Sphere rate. */
export const armorRate = (record: Pick<BuildingRecord, "techBase">): number => BUILDING_ARMOR_PER_TON[record.techBase === "clan" ? "clan" : "inner-sphere"];

/** Tons of armor for the points held: points over the rate, up to a whole ton (p. 128). */
export function armorTons(record: BuildingRecord): number {
  const points = record.structure?.armor ?? 0;
  return points <= 0 ? 0 : Math.ceil(tidy(points / armorRate(record)));
}
/** Armor points a number of whole tons gives (p. 128). */
export const armorPointsFor = (record: Pick<BuildingRecord, "techBase">, tons: number): number => tons * armorRate(record);

/** The hexes times levels a generator feeds when it feeds only this building (the sum of p. 132's "Construction Rules"). */
export const hexLevels = (record: BuildingRecord): number => (record.structure?.hexes.length || 1) * (record.structure?.levels || 1);

/** Internal weight capacity of the hex: CF times levels (p. 127); a heavy-metal superstructure takes a quarter off, rounded down (p. 134). */
export function capacity(record: BuildingRecord): number {
  const s = record.structure;
  if (!s) return 0;
  const factor = (s.options ?? []).reduce((f, id) => f * (structuralOptionOf(id)?.capacityFactor ?? 1), 1);
  return Math.floor(tidy(s.cf * s.levels * factor));
}

/** Tons of every Heavy weapon together, ammunition left out: what the CF / 3 limit counts (p. 129). */
export const heavyWeaponTons = (record: BuildingRecord, catalog: Catalog): number => tidy(allFacts(record, catalog).reduce((sum, f) => (f.heavy ? sum + (f.tons ?? 0) : sum), 0));
/** Most tons of Heavy weapons a gun emplacement may carry: its CF over 3, rounded down (p. 129). */
export const weaponLimit = (record: BuildingRecord): number => Math.floor((record.structure?.cf ?? 0) / BUILDING_WEIGHT.emplacementWeaponDivisor);

/** Tons of the Heavy energy weapons. */
export const energyTons = (record: BuildingRecord, catalog: Catalog): number => tidy(allFacts(record, catalog).reduce((sum, f) => (f.energy ? sum + (f.tons ?? 0) : sum), 0));
/** The heat of every Heavy energy weapon fired together. */
export const energyHeat = (record: BuildingRecord, catalog: Catalog): number => allFacts(record, catalog).reduce((sum, f) => (f.energy ? sum + f.heat : sum), 0);

/** The generator the building has, if its mounts hold one (the first). */
export const generatorOf = (record: BuildingRecord): BuildingMount | undefined => record.mounts.find((m) => m.generator !== undefined);
/** Whether the building has a fusion or fission generator of its own: the case that needs no power amplifiers (p. 129). */
export const hasOwnPower = (record: BuildingRecord): boolean => record.mounts.some((m) => generatesOwnPower(m.generator));

/** Power amplifiers: a tenth of the Heavy energy weapons' tons, up to a tenth of a ton, where the building draws power indirectly or from another kind of generator than fusion or fission (p. 129). */
export function amplifierTons(record: BuildingRecord, catalog: Catalog): number {
  if (hasOwnPower(record)) return 0;
  const tons = energyTons(record, catalog);
  return tons === 0 ? 0 : ceilTo(tons * BUILDING_WEIGHT.amplifierShare, 0.1);
}

/** Turret mechanism: a tenth of what the turret holds, ammunition, heat sinks and amplifiers left out, up to the half ton (TO:AUE p. 83; TO:AR p. 130's example). */
export function turretTons(record: BuildingRecord, catalog: Catalog): number {
  const held = allFacts(record, catalog).reduce((sum, f) => (f.mount.turret === true && !f.ammo && f.sink === 0 && f.generator === undefined ? sum + (f.tons ?? 0) : sum), 0);
  return held === 0 ? 0 : ceilTo(held * BUILDING_WEIGHT.turretShare, 0.5);
}

/** The weight the generator should have under the book: hexes times levels plus a tenth of the Heavy energy weapons' tons, times the type's multiplier, rounded up (p. 132). */
export function generatorTonsFor(record: BuildingRecord, catalog: Catalog, id: string): number {
  const row = POWER_GENERATORS.find((g) => g.id === id);
  if (!row) return 0;
  return Math.ceil(tidy((hexLevels(record) + energyTons(record, catalog) * BUILDING_WEIGHT.amplifierShare) * row.weightMultiplier));
}

/** Heat sinks the building must carry: the energy weapons' heat, when it has no fusion or fission generator (TO:AUE p. 83, our reading for a building), and what its sinks dissipate. */
export function heatBalance(record: BuildingRecord, catalog: Catalog): { needed: number; dissipated: number } {
  const needed = hasOwnPower(record) ? 0 : energyHeat(record, catalog);
  const dissipated = allFacts(record, catalog).reduce((sum, f) => sum + f.sink, 0);
  return { needed, dissipated };
}

export interface TallyLine {
  label: string;
  tons: number;
}
export interface BuildingTally {
  lines: TallyLine[];
  total: number;
  capacity: number;
  left: number;
  unknown: string[];
}

/** Everything that counts against the hex's capacity: armor, turret, power amplifiers, generator, and the weapons, equipment and ammunition (pp. 127-130). */
export function buildingTally(record: BuildingRecord, catalog: Catalog): BuildingTally {
  const unknown: string[] = [];
  let equipment = 0;
  let ammunition = 0;
  let generators = 0;
  for (const f of allFacts(record, catalog)) {
    if (f.tons === null) {
      unknown.push(f.mount.name || "an unnamed item");
      continue;
    }
    if (f.generator) generators += f.tons;
    else if (f.ammo) ammunition += f.tons;
    else equipment += f.tons;
  }
  const lines: TallyLine[] = [
    { label: "Armor", tons: armorTons(record) },
    { label: "Weapons and equipment", tons: tidy(equipment) },
    { label: "Ammunition", tons: tidy(ammunition) },
    { label: "Turret", tons: turretTons(record, catalog) },
    { label: "Power amplifiers", tons: amplifierTons(record, catalog) },
    { label: "Power generator", tons: tidy(generators) },
  ].filter((l) => l.tons !== 0 || l.label === "Armor");
  const total = tidy(lines.reduce((sum, l) => sum + l.tons, 0));
  const room = capacity(record);
  return { lines, total, capacity: room, left: tidy(room - total), unknown };
}

export interface CrewTally {
  nonGunners: number;
  gunners: number;
  officers: number;
  minimum: number;
}

/** The minimum crew (TO:AR p. 130): non-gunners, gunners (a Heavy weapon's tons over 5 up, a Medium one each) and officers, as a military building has them. */
export function crewTally(record: BuildingRecord, catalog: Catalog): CrewTally {
  let nonGunners = 0;
  let gunners = 0;
  for (const f of allFacts(record, catalog)) {
    const id = f.row?.id ?? "";
    if (/^communications-equipment-/.test(id)) nonGunners += BUILDING_CREW.perTonCommunications * Math.ceil(f.tons ?? 0);
    else if (/^field-kitchen-/.test(id)) nonGunners += BUILDING_CREW.perFieldKitchen;
    else if (/^mash-/.test(id)) nonGunners += BUILDING_CREW.perMash;
    if (f.needsGunner && f.weapon && !f.ammo) gunners += f.capital ? BUILDING_CREW.perCapitalWeapon : f.heavy ? Math.ceil(tidy((f.tons ?? 0) / BUILDING_CREW.heavyTonsPerGunner)) : BUILDING_CREW.perMediumWeapon;
  }
  const others = nonGunners + gunners;
  const officers = others === 0 ? 0 : others < BUILDING_CREW.officerFrom ? 1 : Math.ceil(tidy(others / BUILDING_CREW.officerEvery));
  return { nonGunners, gunners, officers, minimum: others + officers };
}

/** An item a gun emplacement may be offered: TechManual's DropShip equipment and what TO:AUE prints for mobile structures (TO:AR p. 131), and Heavy weapons of any BattleMech or vehicle (p. 129). Not infantry weapons, not capital weapons. */
export function printedForBuildings(row: EquipmentRow): boolean {
  if (row.choiceFor !== undefined || row.infantry !== undefined || row.tonsPerShot !== undefined) return false;
  const units = row.units ?? ["mech", "industrialmech"];
  return units.some((u) => u === "building" || u === "dropship" || u === "vehicle" || u === "mech" || u === "industrialmech" || u === "aero" || u === "smallcraft");
}

export { allFacts };
