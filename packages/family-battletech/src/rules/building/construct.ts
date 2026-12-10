// What a building carries and how much room it has: weights, armor, capacity per hex, turrets and pintles, power amplifiers, generators, elevators, heat and crew. Pure
// functions over a `BuildingRecord`; every figure is in data/building.ts with its page (Tactical Operations: Advanced Rules pp. 126-139, Tactical Operations: Advanced Units &
// Equipment pp. 82-83). Nothing here throws: an item with no weight we know is left out of the sums and listed in `unknown`.
//
// A record is one building: every hex has the same CF and the same number of levels (TO:AR p. 127), so capacity is the same on each hex and the loads differ by what is put
// in them. A complex is several records (see complex.ts).
import {
  BUILDING_ARMOR_PER_TON,
  BUILDING_CAPACITY,
  BUILDING_CLASS_RULES,
  BUILDING_CREW,
  BUILDING_DECKS,
  BUILDING_ELEVATOR,
  BUILDING_FUEL,
  BUILDING_WEAPON_LIMITS,
  BUILDING_WEIGHT,
  POWER_GENERATORS,
  generatesOwnPower,
  powerGeneratorOf,
  structuralOptionOf,
} from "../../data/building";
import type { BuildingClassRules, PowerGeneratorRow } from "../../data/building";
import { ARTEMIS_IDS } from "../../data/bv";
import { MOBILE_CREW, MOBILE_MOTIVES, MOBILE_RULES, mobileOwnPower } from "../../data/mobile-structure";
import { groupOf } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import { SMALL_BIN } from "../vehicle-shared";
import { tidy } from "../walk";
import type { BuildingMount, BuildingRecord } from "./building";
import { coveredHexes, deckKindOf } from "./decks";
import { adjacentIn, sameHex } from "./layout";
import { mobileCapacity, mobileRules, mobileSystems } from "./mobile";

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
  /** A Light or Medium weapon: one conventional infantry weapon (TechManual pp. 349-352). */
  light: boolean;
  /** A capital weapon (capital-scale damage and range: the capital bay classes, sub-capital ones, and anything priced by the shot). */
  capital: boolean;
  /** A capital missile launcher (the one kind of capital weapon a building without fission or fusion power may carry, TO:AUE p. 83). */
  capitalMissile: boolean;
  heat: number;
  /** Heat a sink of this row dissipates; 0 for any other row. */
  sink: number;
  generator?: PowerGeneratorRow;
  /** Unspecified equipment: filler with no game effect (TO:AR p. 129). */
  special: boolean;
  /** A liquid cargo bay: the building's fuel or chemical storage (TO:AR p. 134). */
  liquid: boolean;
  needsGunner: boolean;
  /** Each hex a multi-hex item (a flight deck, a landing deck) covers and the tons that fall on it; absent for an item in one hex (TO:AUE p. 84). */
  covers?: { hex: string; tons: number }[];
}

const ceilTo = (x: number, step: number): number => Math.ceil(tidy(x / step)) * step;

/** The row a mount stands for, or undefined for an item we have no row of. */
export const rowOf = (m: BuildingMount, catalog: Catalog, editionId?: string): EquipmentRow | undefined => {
  if (m.equipmentId === null) return undefined;
  const base = catalog.byId(m.equipmentId);
  return base === undefined ? undefined : (editionId === undefined ? base : (catalog.rowFor(base.id, editionId) ?? base));
};

const blankFacts = (m: BuildingMount): ItemFacts => ({ mount: m, tons: null, weapon: false, ammo: false, energy: false, heavy: false, light: false, capital: false, capitalMissile: false, heat: 0, sink: 0, special: false, liquid: false, needsGunner: false });

export function itemFacts(m: BuildingMount, record: Pick<BuildingRecord, "editionId" | "structure">, catalog: Catalog): ItemFacts {
  const generator = powerGeneratorOf(m.generator);
  if (generator) return { ...blankFacts(m), tons: m.size ?? null, generator };
  if (m.special === "unspecified") return { ...blankFacts(m), tons: m.size ?? null, special: true };
  const row = rowOf(m, catalog, record.editionId);
  if (row === undefined) return blankFacts(m);
  const ammo = row.kind === "ammunition";
  const weapon = row.kind === "weapon";
  const building = row.by?.building;
  const sinkRate = row.kind === "heat-sink" ? (/(^|-)double-heat-sink|laser-heat-sink/.test(row.id) ? 2 : /^heat-sink-/.test(row.id) ? 1 : 0) : 0;
  // A sized item (a cargo bay, communications gear) weighs what the player chose: the mount's size.
  const chosen = typeof row.tons === "string" && m.size !== undefined ? m.size : null;
  const baseTons: number | null = ammo ? (SMALL_BIN.test(row.id.replace(/^ammo-/, "")) ? 0.5 : 1) : typeof building?.tons === "number" ? building.tons : typeof row.tons === "number" ? row.tons : chosen;
  // A heat sink outside an engine weighs a ton; the catalog gives the engine-mounted kind none.
  const tons = sinkRate > 0 && !baseTons ? 1 : baseTons;
  // A mobile structure's Heavy weapons start at half a ton (TO:AUE p. 82); a building's at a quarter (TO:AR p. 129).
  const heavyFrom = record.structure?.mobile === undefined ? BUILDING_WEIGHT.heavyFromTons : MOBILE_RULES.heavyFromTons;
  const reach = row.range ?? row.modes?.[0]?.range;
  const light = weapon && row.infantry !== undefined;
  const gunnery = weapon && !NO_GUNNER.test(row.id) && (reach === undefined || reach[3] > 1 || reach[2] > 1);
  // A capital weapon is one of the capital bay classes (capital, sub-capital), or a row priced by the shot (the aerospace tables); only ships carry those.
  const capital = weapon && (row.tonsPerShot !== undefined || /capital/i.test(row.bayClass ?? ""));
  // A multi-hex item (TO:AUE p. 84): a landing deck weighs its table figure for each hex it covers; any other shares its weight evenly over them, a fraction of a ton rounded up to the half ton.
  const hexesCovered = coveredHexes(m);
  const share = tons === null ? undefined : row.perHex === true ? tons : ceilTo(tons / hexesCovered.length, BUILDING_DECKS.shareStep);
  const covers = hexesCovered.length > 1 && share !== undefined && !ammo ? hexesCovered.map((hex) => ({ hex, tons: share })) : undefined;
  const total = covers === undefined ? tons : tidy(covers.length * (share ?? 0));
  return {
    mount: m,
    row,
    tons: total,
    ...(covers === undefined ? {} : { covers }),
    weapon,
    ammo,
    energy: weapon && (row.heavyEnergy === true || groupOf(row).id === "energy") && row.infantry === undefined,
    heavy: (weapon || row.id in ARTEMIS_IDS) && !capital && tons !== null && tons >= heavyFrom && row.infantry === undefined,
    light,
    capital,
    capitalMissile: capital && /missile/i.test(row.bayClass ?? row.name),
    heat: building?.heat ?? row.heat ?? 0,
    sink: sinkRate,
    special: false,
    liquid: /^cargo-liquid-/.test(row.id),
    needsGunner: gunnery,
  };
}

const allFacts = (record: BuildingRecord, catalog: Catalog): ItemFacts[] => record.mounts.map((m) => itemFacts(m, record, catalog));

/** The rules of the building's classification (TO:AR pp. 126-139), or undefined where it has none we know. */
export const rulesOf = (record: Pick<BuildingRecord, "structure">): BuildingClassRules | undefined => {
  const c = record.structure?.classification;
  if (record.structure?.mobile !== undefined) return mobileRules(c);
  return c === null || c === undefined ? undefined : BUILDING_CLASS_RULES[c];
};

/** The hexes of the building (one, where a record names none). */
export const hexesOf = (record: Pick<BuildingRecord, "structure">): string[] => (record.structure?.hexes.length ? record.structure.hexes : ["0.0,0.0,0.0"]);
export const hexCount = (record: Pick<BuildingRecord, "structure">): number => hexesOf(record).length;

/** The armor rate the building's tech base gives (TO:AR p. 128); a mixed building is read at the Inner Sphere rate. */
export const armorRate = (record: Pick<BuildingRecord, "techBase">): number => BUILDING_ARMOR_PER_TON[record.techBase === "clan" ? "clan" : "inner-sphere"];

/** Tons of armor on each hex for the points held: points over the rate, up to a whole ton (p. 128). */
export function armorTons(record: BuildingRecord): number {
  const points = record.structure?.armor ?? 0;
  return points <= 0 ? 0 : Math.ceil(tidy(points / armorRate(record)));
}
/** Armor points a number of whole tons gives (p. 128). */
export const armorPointsFor = (record: Pick<BuildingRecord, "techBase">, tons: number): number => tons * armorRate(record);

/** A Castles Brian counts capital scale: its CF is a capital CF and its armor converts by tens, rounded down (pp. 127-128). */
export const isCapitalScale = (record: Pick<BuildingRecord, "structure">): boolean => record.structure?.classification === "castle-brian";
/** The armor in capital-scale points a Castles Brian has: the standard points over ten, rounded down, once all armor is installed (p. 128). */
export const capitalArmor = (record: Pick<BuildingRecord, "structure">): number => Math.floor(tidy((record.structure?.armor ?? 0) / BUILDING_CAPACITY.capitalScale));
/** The CF as standard-scale points: a Castles Brian's capital CF times ten (p. 208 footnote). */
export const standardCf = (record: Pick<BuildingRecord, "structure">): number => (record.structure?.cf ?? 0) * (isCapitalScale(record) ? BUILDING_CAPACITY.capitalScale : 1);

/** The hexes times levels a generator feeds when it feeds only this building (the sum of p. 132's "Construction Rules"). Tents, fences, walls and bridges are left out of the sum. */
export function hexLevels(record: BuildingRecord): number {
  const c = record.structure?.classification;
  if (c === "tent" || c === "fence" || c === "wall" || c === "bridge") return 0;
  return hexCount(record) * (record.structure?.levels ?? 1);
}

/** Internal weight capacity of one hex: CF times levels (p. 127), a hangar's tripled up to its limit, a Castles Brian's ten tons a capital point; a heavy-metal superstructure takes a
 * quarter off, rounded down (p. 135); open-space construction caps it at 600 (p. 137). Zero for tents, fences and bridges. */
export function capacity(record: BuildingRecord): number {
  const s = record.structure;
  if (!s) return 0;
  // A mobile structure: CF times levels, a hangar's tripled up to 300 tons for each four levels (TO:AUE p. 77); no heavy-metal frame or open-space rule applies to it.
  if (s.mobile !== undefined) return mobileCapacity(s.classification, s.cf, s.levels);
  const kind = rulesOf(record)?.capacity ?? "cf";
  if (kind === "none") return 0;
  let base = s.cf * s.levels;
  if (kind === "hangar") base = Math.min(base * BUILDING_CAPACITY.hangarFactor, BUILDING_CAPACITY.hangarMaxPerFourLevels * Math.ceil(s.levels / 4));
  else if (kind === "capital") base = s.cf * BUILDING_CAPACITY.capitalScale * s.levels;
  const factor = (s.options ?? []).reduce((f, id) => f * (structuralOptionOf(id)?.capacityFactor ?? 1), 1);
  const cap = (s.options ?? []).reduce((c, id) => Math.min(c, structuralOptionOf(id)?.capacityCap ?? Infinity), Infinity);
  return Math.min(Math.floor(tidy(base * factor)), cap);
}

/** Tons of every Heavy weapon together, ammunition left out. */
export const heavyWeaponTons = (record: BuildingRecord, catalog: Catalog): number => tidy(allFacts(record, catalog).reduce((sum, f) => (f.heavy ? sum + (f.tons ?? 0) : sum), 0));
/** Most tons of Heavy weapons one hex may carry: a gun emplacement's CF over 3, rounded down (p. 129); a fortress's CF over 10 for each level (TO:AUE p. 82); a Castles Brian's own (capital) CF
 * for each level, since they do not divide it (p. 129). Infinity for a class that has no limit printed; 0 where Heavy weapons are not allowed. */
export function weaponLimit(record: Pick<BuildingRecord, "structure">): number {
  const s = record.structure;
  const c = s?.classification;
  if (!s || c === null || c === undefined) return Math.floor((s?.cf ?? 0) / BUILDING_WEIGHT.emplacementWeaponDivisor);
  if (!BUILDING_CLASS_RULES[c].heavy) return 0;
  if (c === "gun-emplacement") return Math.floor((s.cf) / BUILDING_WEIGHT.emplacementWeaponDivisor);
  if (c === "fortress") return tidy((s.cf / BUILDING_WEAPON_LIMITS.fortressDivisor) * s.levels);
  return s.cf * s.levels;
}

/** Heavy weapon tons in each hex. */
export function heavyTonsByHex(record: BuildingRecord, catalog: Catalog): Map<string, number> {
  const out = new Map<string, number>();
  for (const hex of hexesOf(record)) out.set(hex, 0);
  for (const f of allFacts(record, catalog)) {
    if (!f.heavy) continue;
    const key = [...out.keys()].find((h) => sameHex(h, f.mount.location)) ?? f.mount.location;
    out.set(key, tidy((out.get(key) ?? 0) + (f.tons ?? 0)));
  }
  return out;
}

/** Tons of the Heavy energy weapons. */
export const energyTons = (record: BuildingRecord, catalog: Catalog): number => tidy(allFacts(record, catalog).reduce((sum, f) => (f.energy ? sum + (f.tons ?? 0) : sum), 0));
/** The heat of every Heavy energy weapon fired together. */
export const energyHeat = (record: BuildingRecord, catalog: Catalog): number => allFacts(record, catalog).reduce((sum, f) => (f.energy ? sum + f.heat : sum), 0);

/** The generator the building has, if its mounts hold one (the first). */
export const generatorOf = (record: BuildingRecord): BuildingMount | undefined => record.mounts.find((m) => m.generator !== undefined);
/** Whether the building has a fusion or fission generator of its own: the case that needs no power amplifiers (p. 129). */
export const hasOwnPower = (record: BuildingRecord): boolean => (record.structure?.mobile === undefined ? record.mounts.some((m) => generatesOwnPower(m.generator)) : mobileOwnPower(record.structure.mobile.power));

const hexKey = (record: BuildingRecord, location: string): string => hexesOf(record).find((h) => sameHex(h, location)) ?? location;

/** Power amplifiers: a tenth of the Heavy energy weapons' tons in each hex, up to a tenth of a ton, where the building draws power indirectly or from another kind of generator than fusion or
 * fission (p. 129: "the weight of all such weapons mounted in the hex"); the sum over the hexes. */
export function amplifierByHex(record: BuildingRecord, catalog: Catalog): Map<string, number> {
  const out = new Map<string, number>();
  if (hasOwnPower(record)) return out;
  const held = new Map<string, number>();
  for (const f of allFacts(record, catalog)) if (f.energy) held.set(hexKey(record, f.mount.location), (held.get(hexKey(record, f.mount.location)) ?? 0) + (f.tons ?? 0));
  // A mobile structure's amplifiers are rounded up to the half ton (TO:AUE p. 83); a building's to the tenth of a ton (TO:AR p. 129).
  const step = record.structure?.mobile === undefined ? 0.1 : MOBILE_RULES.amplifierStep;
  for (const [hex, tons] of held) if (tons > 0) out.set(hex, ceilTo(tons * BUILDING_WEIGHT.amplifierShare, step));
  return out;
}
export const amplifierTons = (record: BuildingRecord, catalog: Catalog): number => tidy([...amplifierByHex(record, catalog).values()].reduce((a, b) => a + b, 0));

/** Turret mechanism: a tenth of what the hex's turret holds, ammunition, heat sinks and amplifiers left out, up to the half ton (TO:AUE p. 83; TO:AR p. 130's example). One turret to a hex. */
export function turretByHex(record: BuildingRecord, catalog: Catalog): Map<string, number> {
  const held = new Map<string, number>();
  for (const f of allFacts(record, catalog)) {
    if (f.mount.turret !== true || f.ammo || f.sink > 0 || f.generator !== undefined) continue;
    held.set(hexKey(record, f.mount.location), (held.get(hexKey(record, f.mount.location)) ?? 0) + (f.tons ?? 0));
  }
  const out = new Map<string, number>();
  for (const [hex, tons] of held) if (tons > 0) out.set(hex, ceilTo(tons * BUILDING_WEIGHT.turretShare, 0.5));
  return out;
}
export const turretTons = (record: BuildingRecord, catalog: Catalog): number => tidy([...turretByHex(record, catalog).values()].reduce((a, b) => a + b, 0));

/** Pintle mounts: a twentieth of what each holds, ammunition left out, up to the kilogram (TO:AUE p. 83). We read one pintle for each hex and level that has pintle-mounted items. */
export function pintleByHex(record: BuildingRecord, catalog: Catalog): Map<string, number> {
  const held = new Map<string, { hex: string; tons: number }>();
  for (const f of allFacts(record, catalog)) {
    if (f.mount.pintle !== true || f.ammo || f.sink > 0 || f.generator !== undefined) continue;
    const hex = hexKey(record, f.mount.location);
    const key = `${hex}|${String(f.mount.level ?? 0)}`;
    const kept = held.get(key) ?? { hex, tons: 0 };
    kept.tons += f.tons ?? 0;
    held.set(key, kept);
  }
  const out = new Map<string, number>();
  for (const { hex, tons } of held.values()) if (tons > 0) out.set(hex, tidy((out.get(hex) ?? 0) + Math.ceil(tidy(tons * BUILDING_WEAPON_LIMITS.pintleShare * 1000)) / 1000));
  return out;
}
export const pintleTons = (record: BuildingRecord, catalog: Catalog): number => tidy([...pintleByHex(record, catalog).values()].reduce((a, b) => a + b, 0));

/** The weight the generator should have under the book: hexes times levels plus a tenth of the Heavy energy weapons' tons, times the type's multiplier, rounded up (p. 132). `others` is
 * the hexes times levels of the other buildings the generator feeds, and their Heavy energy weapons' tons (a complex, see complex.ts). */
export function generatorTonsFor(record: BuildingRecord, catalog: Catalog, id: string, others: { hexLevels: number; energyTons: number } = { hexLevels: 0, energyTons: 0 }): number {
  const row = POWER_GENERATORS.find((g) => g.id === id);
  if (!row) return 0;
  return Math.ceil(tidy((hexLevels(record) + others.hexLevels + (energyTons(record, catalog) + others.energyTons) * BUILDING_WEIGHT.amplifierShare) * row.weightMultiplier));
}

/** Where a generator's weight falls: spread evenly over the building's hexes in whole tons, the first hexes taking the remainder (p. 132, "as evenly as possible"). */
export function generatorShares(record: BuildingRecord, tons: number): number[] {
  const n = hexCount(record);
  const whole = Math.ceil(tons);
  return Array.from({ length: n }, (_, i) => Math.floor(whole / n) + (i < whole % n ? 1 : 0));
}

/** An elevator's weight: a ton for every 20 tons of capacity (up to a whole ton) for each level it serves, the ground level not counted (p. 136). */
export function elevatorTons(e: { capacity: number; from: number; to: number }): number {
  const lo = Math.max(1, Math.min(e.from, e.to));
  const hi = Math.max(e.from, e.to);
  const served = Math.max(0, hi - lo + 1);
  return Math.ceil(tidy(e.capacity / BUILDING_ELEVATOR.capacityPerTon)) * served;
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
  /** Per hex, times the hexes. */
  capacity: number;
  left: number;
  unknown: string[];
}

export interface HexLoad {
  hex: string;
  armor: number;
  equipment: number;
  ammunition: number;
  turret: number;
  pintle: number;
  amplifiers: number;
  generator: number;
  elevator: number;
  fireControl: number;
  /** A mobile structure's share of its power and motive systems, its fuel, sealing and linkage in this hex (TO:AUE pp. 78-81); 0 for a building. */
  systems: number;
  total: number;
  capacity: number;
  left: number;
  /** A hex the mounts name that the building does not have. */
  stray?: true;
}

/** The weight of non-missile capital weapons with the fire control added where the building has fission or fusion power (TO:AUE p. 83), by hex. */
function capitalByHex(record: BuildingRecord, catalog: Catalog): { weapon: Map<string, number>; fireControl: Map<string, number> } {
  const weapon = new Map<string, number>();
  const fireControl = new Map<string, number>();
  for (const f of allFacts(record, catalog)) {
    if (!f.capital || f.ammo) continue;
    const hex = hexKey(record, f.mount.location);
    weapon.set(hex, (weapon.get(hex) ?? 0) + (f.tons ?? 0));
    if (!f.capitalMissile && hasOwnPower(record)) fireControl.set(hex, (fireControl.get(hex) ?? 0) + tidy((f.tons ?? 0) * BUILDING_WEAPON_LIMITS.capitalFireControlShare));
  }
  return { weapon, fireControl };
}

/** What each hex carries against its capacity: armor on every hex (p. 128), the items placed in it, the hex's turret, pintles and amplifiers, its share of any generator (p. 132), and
 * an elevator in it (p. 136). A capital weapon too heavy for its hex shares its weight with the hexes around it (TO:AUE p. 83). */
export function hexLoads(record: BuildingRecord, catalog: Catalog): HexLoad[] {
  const hexes = hexesOf(record);
  const room = capacity(record);
  const turrets = turretByHex(record, catalog);
  const pintles = pintleByHex(record, catalog);
  const amps = amplifierByHex(record, catalog);
  const capital = capitalByHex(record, catalog);
  const rows = new Map<string, HexLoad>();
  const row = (hex: string, stray = false): HexLoad => {
    const key = hexKey(record, hex);
    let r = rows.get(key);
    if (!r) {
      r = { hex: key, armor: stray ? 0 : armorTons(record), equipment: 0, ammunition: 0, turret: 0, pintle: 0, amplifiers: 0, generator: 0, elevator: 0, fireControl: 0, systems: 0, total: 0, capacity: stray ? 0 : room, left: 0, ...(stray ? { stray: true as const } : {}) };
      rows.set(key, r);
    }
    return r;
  };
  for (const h of hexes) row(h);
  for (const f of allFacts(record, catalog)) {
    if (f.generator || f.tons === null) continue;
    if (f.covers !== undefined) {
      for (const c of f.covers) row(c.hex, !hexes.some((h) => sameHex(h, c.hex))).equipment += c.tons;
      continue;
    }
    const r = row(f.mount.location, !hexes.some((h) => sameHex(h, f.mount.location)));
    if (f.ammo) r.ammunition += f.tons;
    else r.equipment += f.tons;
  }
  for (const [hex, tons] of turrets) row(hex).turret += tons;
  for (const [hex, tons] of pintles) row(hex).pintle += tons;
  for (const [hex, tons] of amps) row(hex).amplifiers += tons;
  for (const [hex, tons] of capital.fireControl) row(hex).fireControl += tons;
  for (const m of record.mounts) {
    if (m.generator === undefined || m.size === undefined) continue;
    generatorShares(record, m.size).forEach((tons, i) => {
      const h = hexes[i];
      if (h !== undefined) row(h).generator += tons;
    });
  }
  for (const e of record.structure?.elevators ?? []) row(e.hex).elevator += elevatorTons(e);
  const sys = mobileSystems(record);
  if (sys) {
    hexes.forEach((h, i) => {
      row(h).systems += sys.powerPerHex + sys.motivePerHex + sys.sealingPerHex + (sys.fuelByHex[i] ?? 0) + (sys.linkageHexes.some((l) => sameHex(l, h)) ? sys.linkageTons : 0);
    });
  }
  const total = (r: HexLoad): number => tidy(r.armor + r.equipment + r.ammunition + r.turret + r.pintle + r.amplifiers + r.generator + r.elevator + r.fireControl + r.systems);
  // A non-missile capital weapon that does not fit its hex is divided as evenly as possible over the hex and the hexes next to it.
  for (const [hex, tons] of capital.weapon) {
    const here = row(hex);
    if (total(here) <= here.capacity || tons <= 0) continue;
    const group = [hex, ...adjacentIn(hex, hexes)];
    const share = tidy(tons / group.length);
    here.equipment = tidy(here.equipment - tons);
    for (const h of group) row(h).equipment = tidy(row(h).equipment + share);
  }
  const out = [...rows.values()];
  for (const r of out) {
    r.total = total(r);
    r.left = tidy(r.capacity - r.total);
  }
  return out;
}

/** Everything that counts against the hexes' capacity, over the whole building: armor, turrets, pintles, power amplifiers, generator, elevators, and the weapons, equipment and ammunition (pp. 127-136). */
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
  const hexes = hexCount(record);
  const elevators = (record.structure?.elevators ?? []).reduce((sum, e) => sum + elevatorTons(e), 0);
  const fireControl = [...capitalByHex(record, catalog).fireControl.values()].reduce((a, b) => a + b, 0);
  const sys = mobileSystems(record);
  const lines: TallyLine[] = [
    ...(sys
      ? [
          { label: "Power system", tons: tidy(sys.powerPerHex * sys.hexes) },
          { label: "Motive system", tons: tidy(sys.motivePerHex * sys.hexes) },
          { label: "Fuel", tons: sys.fuelTons },
          { label: "Environmental sealing", tons: sys.sealingPerHex * sys.hexes },
          { label: "Modular Structure Linkage", tons: sys.linkageTons * sys.linkageHexes.length },
        ]
      : []),
    { label: "Armor", tons: armorTons(record) * hexes },
    { label: "Weapons and equipment", tons: tidy(equipment) },
    { label: "Ammunition", tons: tidy(ammunition) },
    { label: "Turret", tons: turretTons(record, catalog) },
    { label: "Pintles", tons: pintleTons(record, catalog) },
    { label: "Power amplifiers", tons: amplifierTons(record, catalog) },
    { label: "Capital fire control", tons: tidy(fireControl) },
    { label: "Power generator", tons: tidy(generators) },
    { label: "Industrial elevators", tons: elevators },
  ].filter((l) => l.tons !== 0 || l.label === "Armor");
  const total = tidy(lines.reduce((sum, l) => sum + l.tons, 0));
  const room = capacity(record) * hexes;
  return { lines, total, capacity: room, left: tidy(room - total), unknown };
}

/** The liquid a building's storage bays hold: tons of the bay times 0.91 (p. 134). */
export const liquidCapacity = (record: BuildingRecord, catalog: Catalog): number => tidy(allFacts(record, catalog).reduce((sum, f) => (f.liquid ? sum + (f.tons ?? 0) * BUILDING_FUEL.liquidPerTon : sum), 0));

export interface GeneratorFuel {
  daily: number;
  month: number;
  /** Heavy and capital weapon fuel: tons an hour of use. */
  perHour: number;
  hours: number;
}
/** What the building's generator burns (p. 133): a ton a day for every 5 hexes powered, rounded up whatever their height, and a ton an hour for each Heavy weapon used (ten for a capital weapon),
 * for the hours the designer chose, times the type's daily fuel weight; a month is 30 days. Undefined where the generator burns nothing (fusion, fission, solar, external). `hexes` are the hexes
 * of every building the generator feeds, `heavy` and `capital` the weapons they carry. */
export function generatorFuel(id: string, feed: { hexes: number; heavy: number; capital: number }, hours: number): GeneratorFuel | undefined {
  const g = powerGeneratorOf(id);
  if (!g || g.dailyFuel === undefined) return undefined;
  const h = Math.min(BUILDING_FUEL.maxHoursPerDay, Math.max(0, hours));
  const perHour = feed.heavy * BUILDING_FUEL.perHeavyWeaponHour + feed.capital * BUILDING_FUEL.perCapitalWeaponHour;
  const daily = tidy((Math.ceil(feed.hexes / BUILDING_FUEL.hexesPerDailyTon) + perHour * h) * g.dailyFuel);
  return { daily, month: tidy(daily * BUILDING_FUEL.daysPerMonth), perHour, hours: h };
}
/** The fuel a record's own generator burns, counting only this building. */
export function ownFuel(record: BuildingRecord, catalog: Catalog): GeneratorFuel | undefined {
  const g = generatorOf(record);
  if (!g?.generator) return undefined;
  const facts = allFacts(record, catalog);
  return generatorFuel(g.generator, { hexes: record.structure ? (hexLevels(record) === 0 ? 0 : hexCount(record)) : 0, heavy: facts.filter((f) => f.heavy && !f.ammo).length, capital: facts.filter((f) => f.capital && !f.ammo).length }, record.structure?.fuelHours ?? 0);
}

export interface CrewTally {
  nonGunners: number;
  gunners: number;
  officers: number;
  minimum: number;
}

/** The minimum crew (TO:AR p. 130): non-gunners, gunners (a Light or Medium weapon one, a Heavy one its tons over 5 up, a capital one 7) and officers, as a military building has them. A weapon on an
 * automated fire control needs no gunner (p. 131). */
export function crewTally(record: BuildingRecord, catalog: Catalog): CrewTally {
  let nonGunners = 0;
  let gunners = 0;
  const mobile = record.structure?.mobile;
  // A mobile structure: its base crew per hex by class and motive type, four for each modular linkage, a mobile field base 5, and officers always (TO:AUE p. 80).
  if (mobile !== undefined) {
    const motive = MOBILE_MOTIVES.find((x) => x.id === mobile.motive);
    const per = motive === undefined ? 0 : (motive.crewPerHex[(record.structure?.classification ?? "standard") as "hangar" | "standard" | "fortress"] ?? 0);
    nonGunners += per * hexCount(record) + (mobileSystems(record)?.linkageHexes.length ?? 0) * MOBILE_RULES.linkageCrew;
  }
  for (const f of allFacts(record, catalog)) {
    const id = f.row?.id ?? "";
    if (mobile !== undefined && /^mobile-field-base-/.test(id)) nonGunners += MOBILE_CREW.perMobileFieldBase;
    // The table's deck rows (TO:AR p. 130): a flight deck 20 an item, a helipad 5 an item, a landing deck 3 for each hex it covers.
    const deck = deckKindOf(id);
    if (deck === "flight-deck") nonGunners += BUILDING_CREW.perFlightDeck;
    else if (deck === "helipad") nonGunners += BUILDING_CREW.perHelipad;
    else if (deck === "landing-deck") nonGunners += BUILDING_CREW.perLandingDeckHex * (f.covers?.length ?? 1);
    if (/^communications-equipment-/.test(id)) nonGunners += BUILDING_CREW.perTonCommunications * Math.ceil(f.tons ?? 0);
    else if (/^field-kitchen-/.test(id)) nonGunners += BUILDING_CREW.perFieldKitchen;
    else if (/^mash-/.test(id)) nonGunners += BUILDING_CREW.perMash;
    if (f.needsGunner && f.weapon && !f.ammo && f.mount.automated !== true) gunners += f.capital ? BUILDING_CREW.perCapitalWeapon : f.heavy ? Math.ceil(tidy((f.tons ?? 0) / BUILDING_CREW.heavyTonsPerGunner)) : BUILDING_CREW.perMediumWeapon;
  }
  const others = nonGunners + gunners;
  const military = mobile !== undefined ? true : (record.structure?.military ?? rulesOf(record)?.military ?? true);
  const officers = !military || others === 0 ? 0 : others < BUILDING_CREW.officerFrom ? 1 : Math.ceil(tidy(others / BUILDING_CREW.officerEvery));
  return { nonGunners, gunners, officers, minimum: others + officers };
}

/** An item a building may be offered: TechManual's DropShip equipment and what TO:AUE prints for mobile structures (TO:AR p. 131), Heavy weapons of any BattleMech or vehicle (p. 129),
 * conventional infantry weapons where the classification may mount Light and Medium weapons, capital weapons where it may mount those (p. 129). */
export function printedForBuildings(row: EquipmentRow, rules?: Pick<BuildingClassRules, "lightMedium" | "capital">): boolean {
  if (row.choiceFor !== undefined) return false;
  if (row.infantry !== undefined) return rules?.lightMedium === true;
  if (row.tonsPerShot !== undefined || /capital/i.test(row.bayClass ?? "")) return rules?.capital === true;
  const units = row.units ?? ["mech", "industrialmech"];
  return units.some((u) => u === "building" || u === "dropship" || u === "vehicle" || u === "mech" || u === "industrialmech" || u === "aero" || u === "smallcraft");
}

export { allFacts };
