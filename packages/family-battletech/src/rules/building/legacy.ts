// Buildings and gun emplacements under the older editions: the record, the construction tally, the rules check and the cost, each from the book of the record's edition
// (data/building-legacy.ts holds the figures and their pages). A legacy building is an ordinary `BuildingRecord` whose `editionId` is one of the three older editions; its
// design choices that the TO:AR record has no field for (power source, heat sinks, turret armor, basement, fixed arcs) sit in a `legacy` block kept beside the structure, which
// the lenient reader keeps as an unknown key. Pure; nothing here throws on a record it does not understand, and findings are advice.
import { LEGACY_BUILDING_BOOKS, LEGACY_BUILDING_COST, isLegacyBuildingEdition, legacyBookOf } from "../../data/building-legacy";
import type { LegacyBuildingBook, LegacyBuildingEditionId, LegacyCite, LegacyConstruction, LegacyTypeRow } from "../../data/building-legacy";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { ENGINE_WEIGHTS } from "../../data/chassis";
import { rulesetOf } from "../../data/rulesets";
import { equipmentAvailable } from "../availability";
import type { Catalog } from "../catalog";
import { ammoShortfalls } from "../checks";
import type { AmmoBin, AmmoWeapon } from "../checks";
import { ammoBinPrice, priceOf, roundUpCents } from "../cost";
import { DEFAULT_LEVEL } from "../levels";
import type { MechRecord } from "../mech";
import { tidy } from "../walk";
import type { BuildingFinding } from "./checks";
import type { BuildingRecord } from "./building";
import { compactShape } from "./layout";
import { itemFacts } from "./construct";
import type { ItemFacts } from "./construct";

export { isLegacyBuildingEdition, legacyBookOf };
export type { LegacyBuildingEditionId };

/** A fixed weapon's arc on a gun emplacement (the Manual p. 40, the Compendium p. 57). */
export type LegacyArc = "north" | "east" | "west";

/** What a legacy building holds that the TO:AR record has no field for. */
export interface LegacyDesign {
  /** The power plant: a fusion reactor or an internal combustion engine (the Manual p. 84, the Compendium p. 126). */
  engine?: "fusion" | "ice";
  /** Whole tons of armor on the turret, in half-ton lots (the Manual p. 84, the Compendium p. 126). */
  turretArmorTons?: number;
  /** Ferro-fibrous armor on the turret (the Compendium). */
  ferro?: boolean;
  /** Levels that are basement. */
  basement?: number;
  /** Heat sinks the building carries, a fusion plant's ten included. */
  sinks?: number;
  /** Where each fixed weapon fires, by mount id. */
  arcs?: Record<string, LegacyArc>;
}

/** The legacy block of a record, as it is (never undefined). */
export const designOf = (record: BuildingRecord): LegacyDesign => ((record as unknown as { legacy?: LegacyDesign }).legacy ?? {});
/** Writes the legacy block of a record. */
export const setDesign = (record: BuildingRecord, design: LegacyDesign): void => {
  (record as unknown as { legacy?: LegacyDesign }).legacy = design;
};

/** The book a record is built under, if its edition is one of the three. */
export const bookOfRecord = (record: Pick<BuildingRecord, "editionId">): LegacyBuildingBook | undefined => legacyBookOf(record.editionId);

const typeRowOf = (book: LegacyBuildingBook, type: string | null | undefined): LegacyTypeRow | undefined => book.types.find((t) => t.id === type);

/** The type a CF has under a book that gives bands; a CF below the lowest band is the lowest type, one above the highest the highest. */
export function classifyCf(book: LegacyBuildingBook, cf: number): BuildingTypeId {
  const banded = book.types.filter((t) => t.band !== undefined);
  const found = banded.find((t) => t.band !== undefined && cf >= t.band[0] && cf <= t.band[1]);
  if (found) return found.id;
  const first = book.types[0];
  const last = book.types[book.types.length - 1];
  return (cf < (first?.band?.[0] ?? 1) ? first?.id : last?.id) ?? "light";
}

export interface NewLegacyBuilding {
  id: string;
  editionId: LegacyBuildingEditionId;
  chassis: string;
  model: string;
  /** A gun emplacement is a building that houses weapons; the books build both the same way. */
  emplacement?: boolean;
  type?: BuildingTypeId;
  cf?: number;
  levels?: number;
  hexes?: number;
  techBase?: "inner-sphere" | "clan";
}

const shape = (count: number): string[] => compactShape(count);

/** A new building of the edition: its type (Light unless given), its CF the type's starting CF unless a CF is given and the book builds to one, its size held to the book's. */
export function newLegacyBuilding(init: NewLegacyBuilding): BuildingRecord {
  const book = LEGACY_BUILDING_BOOKS[init.editionId];
  const c = book.construction;
  const chosen = typeRowOf(book, init.type) ?? book.types[0];
  const cf = c === undefined ? (chosen?.start ?? 15) : Math.min(c.cf[1], Math.max(c.cf[0], Math.round(init.cf ?? chosen?.start ?? 15)));
  const type = c === undefined ? (chosen?.id ?? "light") : classifyCf(book, cf);
  const levels = c === undefined ? Math.max(1, Math.round(init.levels ?? 1)) : Math.min(c.levels[1], Math.max(c.levels[0], Math.round(init.levels ?? 1)));
  const count = c === undefined ? 1 : Math.min(c.hexes[1], Math.max(c.hexes[0], Math.round(init.hexes ?? 1)));
  const record: BuildingRecord = {
    schema: 1,
    id: init.id,
    editionId: init.editionId,
    kind: "building",
    name: { chassis: init.chassis, model: init.model },
    techBase: c?.techBases.includes(init.techBase ?? "inner-sphere") === false ? "inner-sphere" : (init.techBase ?? "inner-sphere"),
    year: null,
    rulesLevel: "standard",
    structure: { classification: (init.emplacement === true ? "gun-emplacement" : "standard") satisfies BuildingClassId, type, levels, cf, armor: 0, hexes: shape(count) },
    mounts: [],
    notes: {},
  };
  setDesign(record, { ...(c === undefined ? {} : { engine: "fusion" as const, sinks: 0, turretArmorTons: 0 }) });
  return record;
}

/** Holds the record to its book: the type and CF (the type's starting CF where the book gives no band), levels, basement and hexes within the book's limits, the technology base the book builds in. */
export function fitLegacy(record: BuildingRecord): void {
  const book = bookOfRecord(record);
  const s = record.structure;
  if (book === undefined || s === undefined) return;
  const c = book.construction;
  if (c === undefined) {
    const row = typeRowOf(book, s.type) ?? book.types[0];
    s.type = row?.id ?? "light";
    s.cf = row?.start ?? s.cf;
    s.levels = Math.max(1, Math.round(s.levels));
    s.hexes = shape(1);
    const design = designOf(record);
    delete design.turretArmorTons;
    delete design.ferro;
    delete design.basement;
    delete design.sinks;
    setDesign(record, design);
    return;
  }
  s.cf = Math.min(c.cf[1], Math.max(c.cf[0], Math.round(s.cf)));
  s.type = classifyCf(book, s.cf);
  s.levels = Math.min(c.levels[1], Math.max(c.levels[0], Math.round(s.levels)));
  const count = Math.min(c.hexes[1], Math.max(c.hexes[0], s.hexes.length));
  s.hexes = shape(count);
  if (!c.techBases.includes(record.techBase === "clan" ? "clan" : "inner-sphere")) record.techBase = "inner-sphere";
  const design = designOf(record);
  design.engine ??= "fusion";
  design.sinks ??= 0;
  design.turretArmorTons ??= 0;
  design.basement = Math.min(c.basement, Math.max(0, Math.min(s.levels, Math.round(design.basement ?? 0))));
  if (c.ferro === undefined) delete design.ferro;
  if (!book.arcs) delete design.arcs;
  setDesign(record, design);
}

/** Moves a record to another of the three editions: refit to the book's limits, the weapons kept (the rules check says what the book's table does not hold). */
export function setLegacyEdition(record: BuildingRecord, editionId: LegacyBuildingEditionId): void {
  record.editionId = editionId;
  fitLegacy(record);
}

// ---- The construction tally ------------------------------------------------------------------------------------------------------------------------------------

export interface LegacyLine {
  label: string;
  tons: number;
  cite: LegacyCite;
  /** Our reading, said on the sheet and the panel. */
  ourReading?: string;
}
export interface LegacyTally {
  /** The tons the building may hold in all. */
  capacity: number;
  lines: LegacyLine[];
  total: number;
  left: number;
  /** The power plant, where the building needs one. */
  plant?: { rating: number; engine: "fusion" | "ice"; tons: number };
  structureTons: number;
  wallTons: number;
  turretArmorTons: number;
  weaponTons: number;
  ammoTons: number;
  energyTons: number;
  /** Heat points the energy weapons make if all are fired. */
  heat: number;
  sinks: number;
  turretTons: number;
  amplifierTons: number;
  needsPlant: boolean;
  /** Items with no weight we know, left out of the sums. */
  unknown: string[];
}

const ceilUp = (x: number, whole: boolean): number => (whole ? Math.ceil(tidy(x)) : tidy(x));

/** The engine ratings the Engine Table prints, from the least a power plant may be. */
const RATINGS = Object.keys(ENGINE_WEIGHTS.rows).map(Number).filter((r) => r >= 10).sort((a, b) => a - b);
/** The nearest rating factor at or above the figure; undefined above the table's last. */
export const ratingFor = (energyTons: number): number | undefined => RATINGS.find((r) => r >= Math.max(10, energyTons));

const factsOf = (record: BuildingRecord, catalog: Catalog): ItemFacts[] => record.mounts.map((m) => itemFacts(m, record, catalog));

/** What goes into the building under its book: the weights of every step and the tons left. Undefined for an edition whose book prints no construction. */
export function legacyTally(record: BuildingRecord, catalog: Catalog): LegacyTally | undefined {
  const book = bookOfRecord(record);
  const c = book?.construction;
  const s = record.structure;
  if (book === undefined || c === undefined || s === undefined) return undefined;
  const design = designOf(record);
  const hexes = Math.max(1, s.hexes.length);
  const facts = factsOf(record, catalog);
  const unknown: string[] = [];
  let weaponTons = 0;
  let ammoTons = 0;
  let energyTons = 0;
  let heat = 0;
  let inTurret = 0;
  for (const f of facts) {
    if (f.tons === null) {
      unknown.push(f.mount.name || "an unnamed item");
      continue;
    }
    if (f.ammo) ammoTons += f.tons;
    else if (f.weapon) {
      weaponTons += f.tons;
      if (f.mount.turret === true) inTurret += f.tons;
      if (f.energy) {
        energyTons += f.tons;
        heat += f.heat;
      }
    } else weaponTons += f.tons;
  }
  const turretTons = inTurret > 0 ? ceilUp(inTurret / 10, c.roundUp) : 0;
  const hasTurret = inTurret > 0;
  const needsPlant = hasTurret || energyTons > 0;
  const rating = needsPlant ? ratingFor(energyTons) : undefined;
  const engine = design.engine ?? "fusion";
  const fusionTons = rating === undefined ? 0 : (ENGINE_WEIGHTS.rows[rating] ?? 0);
  const plantTons = engine === "ice" ? fusionTons * 2 : fusionTons;
  const shielding = engine === "fusion" ? fusionTons / 2 : 0;
  const amplifiers = engine === "ice" && energyTons > 0 ? ceilUp(energyTons / 10, c.roundUp) : 0;
  const structureTons = tidy((s.levels * hexes * s.cf) / 10);
  const wallTons = Math.ceil(tidy((s.cf * (c.wallsPerHex ? hexes : 1)) / 3));
  const turretArmor = hasTurret ? (design.turretArmorTons ?? 0) : 0;
  const sinks = design.sinks ?? 0;
  const free = engine === "fusion" && needsPlant ? LEGACY_BUILDING_COST.fusionFreeSinks : 0;
  const extraSinks = Math.max(0, sinks - free);
  const lines: LegacyLine[] = [
    { label: "Internal structure", tons: structureTons, cite: c.pages.structure },
    { label: "Walls (armor)", tons: wallTons, cite: c.pages.armor },
    { label: "Turret armor", tons: turretArmor, cite: c.pages.armor },
    { label: "Weapons and equipment", tons: tidy(weaponTons), cite: c.pages.weapons },
    { label: "Ammunition", tons: tidy(ammoTons), cite: c.pages.ammo },
    { label: "Turret", tons: turretTons, cite: c.pages.turret },
    { label: `Power plant (${engine === "ice" ? "internal combustion" : "fusion"})`, tons: tidy(plantTons), cite: c.pages.power },
    { label: "Fusion shielding", tons: tidy(shielding), cite: c.pages.power },
    { label: "Power amplifiers", tons: amplifiers, cite: c.pages.power },
    {
      label: "Heat sinks",
      tons: extraSinks,
      cite: c.pages.heat,
      ourReading: "The building pages give the number of sinks and not their weight; each sink beyond a fusion plant's ten is counted at a ton, as the book's other units weigh it.",
    },
  ].filter((l) => l.tons !== 0 || l.label === "Internal structure" || l.label === "Walls (armor)");
  const total = tidy(lines.reduce((sum, l) => sum + l.tons, 0));
  const capacity = c.capacity === "cf" ? s.cf : s.cf * hexes;
  return {
    capacity,
    lines,
    total,
    left: tidy(capacity - total),
    ...(rating === undefined ? {} : { plant: { rating, engine, tons: tidy(plantTons) } }),
    structureTons,
    wallTons,
    turretArmorTons: turretArmor,
    weaponTons: tidy(weaponTons),
    ammoTons: tidy(ammoTons),
    energyTons: tidy(energyTons),
    heat,
    sinks,
    turretTons,
    amplifierTons: amplifiers,
    needsPlant,
    unknown,
  };
}

/** The armor points a turret has: its tons at the book's points a ton, ferro-fibrous at the book's factor rounded to the nearest and .5 down. */
export function turretArmorPoints(record: BuildingRecord): number {
  const c = bookOfRecord(record)?.construction;
  const tons = designOf(record).turretArmorTons ?? 0;
  if (c === undefined) return 0;
  const base = tons * c.turretArmorPerTon;
  const factor = designOf(record).ferro === true && c.ferro !== undefined ? (record.techBase === "clan" ? c.ferro.clan : c.ferro.inner) : 1;
  const x = base * factor;
  // Nearest whole number, a half rounding down.
  return Math.ceil(tidy(x) - 0.5);
}

// ---- The rules check -------------------------------------------------------------------------------------------------------------------------------------------

const cited = (c: LegacyCite): string => `${c.book} ${typeof c.page === "number" ? `p. ${String(c.page)}` : c.page}`;
const finding = (check: string, level: BuildingFinding["level"], message: string, at?: LegacyCite, where?: BuildingFinding["where"]): BuildingFinding => ({ check, level, message, ...(where === undefined ? {} : { where }), ...(at === undefined ? {} : { cite: cited(at) }) });

/** Whether the edition's table holds an item, for a building of the record's technology base and no year. */
const offered = (f: ItemFacts, record: BuildingRecord, catalog: Catalog): boolean => {
  if (f.row === undefined) return false;
  const subject = { techBase: record.techBase, year: null, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  return equipmentAvailable({ ...f.row, units: ["mech"] }, subject, catalog);
};

/** The rules check of a legacy building under its book. Empty of errors for a building that follows the book; never throws. */
export function checkLegacyBuilding(record: BuildingRecord, catalog: Catalog): BuildingFinding[] {
  const book = bookOfRecord(record);
  const s = record.structure;
  if (book === undefined || s === undefined) return [];
  const out: BuildingFinding[] = [];
  const c = book.construction;
  const facts = factsOf(record, catalog);
  const row = typeRowOf(book, s.type);
  if (row === undefined) out.push(finding("type", "error", "The type is not one of the book's four (light, medium, heavy, hardened).", book.typesCite, { field: "type" }));
  if (c === undefined) {
    // CityTech prints the starting CF of each type and nothing more about a building's strength.
    if (row !== undefined && s.cf !== row.start) out.push(finding("cf", "warning", `The book gives a ${row.label.toLowerCase()} building a CF of ${String(row.start)}; this one has ${String(s.cf)}. A building's CF only falls in play, and its type never changes.`, book.typesCite, { field: "cf" }));
    if (s.levels < 1) out.push(finding("levels", "error", "A building has at least one level.", book.typesCite, { field: "levels" }));
    out.push(finding("scope", "note", `${book.label} prints ${book.prints}. It does not print ${book.doesNotPrint}, so none of that is checked.`, book.emplacementCite));
  } else {
    const hexes = s.hexes.length;
    if (s.cf < c.cf[0] || s.cf > c.cf[1]) out.push(finding("cf", "error", `A building's CF is ${String(c.cf[0])} to ${String(c.cf[1])}; this one has ${String(s.cf)}.`, c.pages.classify, { field: "cf" }));
    if (s.levels < c.levels[0] || s.levels > c.levels[1]) out.push(finding("levels", "error", `A building has ${String(c.levels[0])} to ${String(c.levels[1])} levels; this one has ${String(s.levels)}.`, c.pages.levels, { field: "levels" }));
    if (hexes < c.hexes[0] || hexes > c.hexes[1]) out.push(finding("hexes", "error", `A building covers ${String(c.hexes[0])} to ${String(c.hexes[1])} hexes; this one covers ${String(hexes)}.`, c.pages.hexes, { field: "hexes" }));
    const basement = designOf(record).basement ?? 0;
    if (basement > c.basement) out.push(finding("basement", "error", `At most ${String(c.basement)} of a building's levels may be basement; this one has ${String(basement)}.`, c.pages.levels, { field: "basement" }));
    else if (basement >= s.levels) out.push(finding("basement", "error", "A building keeps at least one level above ground.", c.pages.levels, { field: "basement" }));
    if (!c.techBases.includes(record.techBase === "clan" ? "clan" : "inner-sphere")) out.push(finding("tech", "error", "This book builds in the Inner Sphere technology base only.", c.pages.classify, { field: "techBase" }));
    if (row !== undefined && row.band !== undefined && (s.cf < row.band[0] || s.cf > row.band[1])) out.push(finding("type", "warning", `A CF of ${String(s.cf)} makes a ${typeRowOf(book, classifyCf(book, s.cf))?.label.toLowerCase() ?? "building"} building, not a ${row.label.toLowerCase()} one.`, book.typesCite, { field: "type" }));
    const tally = legacyTally(record, catalog);
    if (tally !== undefined) {
      if (tally.total > tally.capacity + 1e-9) out.push(finding("weight", "error", `The building holds ${String(tally.total)} tons against the ${String(tally.capacity)} its CF supports.`, c.pages.capacity, { field: "weight" }));
      if (tally.needsPlant && tally.plant === undefined) out.push(finding("engine", "error", `The energy weapons need a power plant above the Engine Table's last rating (${String(RATINGS[RATINGS.length - 1] ?? 0)}).`, c.pages.power, { field: "engine" }));
      if (tally.heat > tally.sinks) out.push(finding("heat", "error", `The energy weapons make ${String(tally.heat)} heat points if all fire in a turn; the building has ${String(tally.sinks)} heat sinks.`, c.pages.heat, { field: "sinks" }));
      if (tally.unknown.length > 0) out.push(finding("weight", "note", `No weight is known for ${tally.unknown.join(", ")}; it is left out of the tally.`, c.pages.weapons));
      const design = designOf(record);
      if (tally.turretTons === 0 && (design.turretArmorTons ?? 0) > 0) out.push(finding("turret", "warning", "Turret armor is set but no weapon is in a turret.", c.pages.armor, { field: "turret" }));
      if ((design.turretArmorTons ?? 0) % 0.5 !== 0) out.push(finding("turret", "error", "Turret armor comes in half-ton or whole-ton lots.", c.pages.armor, { field: "turret" }));
      if (design.ferro === true && c.ferro === undefined) out.push(finding("armor", "error", "This book has no ferro-fibrous armor.", c.pages.armor, { field: "ferro" }));
    }
  }
  // Weapons: any the edition's table holds; ammunition as the book asks; arcs where the book gives them.
  const weapons: AmmoWeapon[] = [];
  const bins: AmmoBin[] = [];
  for (const f of facts) {
    if (f.row === undefined) {
      out.push(finding("equipment", "warning", `${f.mount.name || "An item"} is not in the equipment table.`, book.emplacementCite, { mountId: f.mount.id }));
      continue;
    }
    if (f.row.kind === "heat-sink") out.push(finding("equipment", "error", "Heat sinks are counted in the heat sink box, not mounted.", book.emplacementCite, { mountId: f.mount.id }));
    else if (!offered(f, record, catalog)) out.push(finding("equipment", "error", `${f.row.name} is not in ${book.label}'s weapons table.`, book.emplacementCite, { mountId: f.mount.id }));
    if (f.ammo) bins.push({ row: f.row, tons: f.tons ?? 1 });
    else if (f.weapon) weapons.push({ mountId: f.mount.id, row: f.row, place: "" });
  }
  if (c !== undefined) {
    const rules = rulesetOf(record.editionId).rules;
    if (rules !== undefined) {
      const page = typeof c.pages.ammo.page === "number" ? c.pages.ammo.page : 0;
      for (const short of ammoShortfalls({ ...rules, minimumAmmo: { tons: 1, machineGunTons: 0.5, perWeapon: true, page } }, weapons, bins, catalog)) {
        out.push(finding("ammo", "error", short.message.replace(/ asks at least/, " asks at least"), c.pages.ammo, { mountId: short.mountId }));
      }
    }
  } else {
    // CityTech asks the player to decide the rounds and prints no least: a weapon that fires ammunition and has none is advised.
    const rules = rulesetOf(record.editionId).rules;
    if (rules !== undefined) {
      for (const short of ammoShortfalls({ ...rules, minimumAmmo: { tons: 0.001, machineGunTons: 0.001, perWeapon: false, page: 39 } }, weapons, bins, catalog)) {
        out.push(finding("ammo", "warning", `${weapons.find((w) => w.mountId === short.mountId)?.row.name ?? "A weapon"} fires ammunition and the building has none: decide how many rounds.`, book.emplacementCite, { mountId: short.mountId }));
      }
    }
    if (facts.some((f) => f.weapon && f.energy) && designOf(record).engine === undefined) out.push(finding("power", "warning", "An energy weapon needs an energy source: a fusion reactor or a gas engine with power amplifiers.", book.emplacementCite, { field: "engine" }));
  }
  if (book.arcs) {
    const arcs = designOf(record).arcs ?? {};
    for (const f of facts) {
      if (f.weapon && f.mount.turret !== true && arcs[f.mount.id] === undefined) out.push(finding("arc", "note", `${f.mount.name} is fixed and has no arc chosen; a fixed weapon fires into the north, east or west arc.`, book.emplacementCite, { mountId: f.mount.id }));
    }
  }
  return out;
}

// ---- The cost --------------------------------------------------------------------------------------------------------------------------------------------------

export interface LegacyCostLine {
  label: string;
  cost: number;
  how: string;
  cite: LegacyCite;
}
export interface LegacyCost {
  total: number;
  lines: LegacyCostLine[];
  /** 1 plus the CF over 150. */
  multiplier: number;
  unpriced: { name: string; why: string }[];
  /** Said on the panel where the book's line reads two ways. */
  notes: string[];
}

const money = (x: number): string => String(Math.round(x * 1000) / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** The cost under the book's own Installation Cost chart; undefined where the book prints none. */
export function legacyCost(record: BuildingRecord, catalog: Catalog): LegacyCost | undefined {
  const book = bookOfRecord(record);
  const c = book?.construction;
  const s = record.structure;
  const tally = legacyTally(record, catalog);
  if (book === undefined || c === undefined || s === undefined || tally === undefined) return undefined;
  const design = designOf(record);
  const K = LEGACY_BUILDING_COST;
  const lines: LegacyCostLine[] = [];
  const unpriced: LegacyCost["unpriced"] = [];
  const notes: string[] = [];
  const at = c.pages.cost;
  const add = (label: string, cost: number, how: string) => lines.push({ label, cost, how, cite: at });
  add("Internal structure", K.structurePerTon * tally.structureTons, `${money(K.structurePerTon)} x ${String(tally.structureTons)} t`);
  if (tally.plant !== undefined) {
    // The chart's tonnages are the component's own, except the power plant, which is priced at the building's CF (the page's opening line).
    const each = tally.plant.engine === "ice" ? K.engine.ice : K.engine.fusion;
    add("Power plant", (each * tally.plant.rating * s.cf) / K.engine.divisor, `(${money(each)} x ${String(tally.plant.rating)} x CF ${String(s.cf)}) / ${String(K.engine.divisor)}`);
  }
  const paidSinks = Math.max(0, tally.sinks - (tally.plant?.engine === "fusion" ? K.fusionFreeSinks : 0));
  if (paidSinks > 0) add("Heat sinks", K.heatSinkEach * paidSinks, `${money(K.heatSinkEach)} x ${String(paidSinks)}${tally.plant?.engine === "fusion" ? " over 10" : ""}`);
  const ferro = design.ferro === true && c.ferro !== undefined;
  const armorEach = ferro ? K.armorPerTon.ferro : K.armorPerTon.standard;
  if (c.armorCostByCf) {
    // The Manual's line reads "(CF + Turret armor)": taken as printed.
    add("Armor", armorEach * (s.cf + tally.turretArmorTons), `${money(armorEach)} x (CF ${String(s.cf)} + ${String(tally.turretArmorTons)} t turret armor)`);
    notes.push("The Manual's armor line reads \"Total Armor Tonnage (CF + Turret armor)\", so it is priced on the CF plus the turret armor. The armor tonnage its p. 84 works out is the walls' CF over three plus the turret armor, which would price lower.");
  } else {
    const tons = tally.wallTons + tally.turretArmorTons;
    add("Armor", armorEach * tons, `${money(armorEach)} x ${String(tons)} t`);
  }
  if (tally.turretTons > 0) add("Turret", K.turretPerTon * tally.turretTons, `${money(K.turretPerTon)} x ${String(tally.turretTons)} t`);
  if (tally.amplifierTons > 0) add("Power amplifiers", K.amplifierPerTon * tally.amplifierTons, `${money(K.amplifierPerTon)} x ${String(tally.amplifierTons)} t`);
  const items = record.mounts.flatMap((m) => {
    const f = itemFacts(m, record, catalog);
    return f.row === undefined ? [] : [{ row: f.row }];
  });
  for (const m of record.mounts) {
    const f = itemFacts(m, record, catalog);
    if (f.row === undefined) {
      unpriced.push({ name: m.name || "an unnamed item", why: "not in our equipment table" });
      continue;
    }
    if (f.row.kind === "ammunition") {
      const bin = ammoBinPrice(f.row, f.tons ?? 0, record.editionId, items, catalog, { unit: "building", book: book.label });
      if (typeof bin === "string") unpriced.push({ name: f.row.name, why: bin });
      else lines.push({ label: f.row.name, cost: bin.cost, how: bin.how, cite: { book: bin.cite.book, page: bin.cite.page } });
      continue;
    }
    const found = priceOf(f.row, record.editionId);
    if (found === undefined) {
      unpriced.push({ name: f.row.name, why: `${book.label} prints no price for it` });
      continue;
    }
    const price = found.price;
    if (typeof price === "number") lines.push({ label: f.row.name, cost: price, how: money(price), cite: { book: found.cite.book, page: found.cite.page } });
    else if ("perTon" in price) lines.push({ label: f.row.name, cost: price.perTon * Math.ceil(f.tons ?? 0), how: `${money(price.perTon)} x ${String(Math.ceil(f.tons ?? 0))} t`, cite: { book: found.cite.book, page: found.cite.page } });
    else unpriced.push({ name: f.row.name, why: "its price depends on the unit it is on" });
  }
  const multiplier = 1 + s.cf / K.multiplierDivisor;
  const sum = lines.reduce((acc, l) => acc + l.cost, 0);
  lines.push({ label: "Final cost multiplier", cost: 0, how: `1 + CF ${String(s.cf)} / ${String(K.multiplierDivisor)}`, cite: at });
  return { total: roundUpCents(sum * multiplier), lines, multiplier, unpriced, notes };
}

// ---- Sheet and shelf ------------------------------------------------------------------------------------------------------------------------------------------

/** The row of the type table for the record, and the book it is read from. */
export function typeFacts(record: BuildingRecord): { book: LegacyBuildingBook; row: LegacyTypeRow } | undefined {
  const book = bookOfRecord(record);
  const row = book === undefined ? undefined : typeRowOf(book, record.structure?.type);
  return book === undefined || row === undefined ? undefined : { book, row };
}

/** What the shelf says of a legacy record, in one line. */
export function describeLegacy(record: BuildingRecord): string {
  const facts = typeFacts(record);
  const s = record.structure;
  const what = s?.classification === "gun-emplacement" ? "Gun emplacement" : "Building";
  const size = s !== undefined && (s.hexes.length > 1 || s.levels > 1) ? `, ${String(s.hexes.length)} hex${s.hexes.length === 1 ? "" : "es"}, ${String(s.levels)} level${s.levels === 1 ? "" : "s"}` : "";
  return `${what}, ${facts?.row.label.toLowerCase() ?? "unknown type"}, CF ${String(s?.cf ?? 0)}${size}, ${facts?.book.label ?? record.editionId}`;
}

export type { LegacyConstruction };
