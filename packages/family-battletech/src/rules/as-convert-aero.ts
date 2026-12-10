// Converting an aerospace unit (aerospace and conventional fighters, Small Craft, DropShips, JumpShips, WarShips and space stations) to an
// Alpha Strike card: type, size, Thrust, armor, structure, Threshold, damage by range (and by firing arc for the large craft), heat, the
// Overheat Value, special abilities, a suggested role and the Point Value (rules/as-pv-aero.ts). Pure functions over the record and the catalog;
// nothing throws on a record it does not understand. The figures and their pages are in data/as-convert-aero.ts; the ground conversion this
// follows (and borrows its heat functions and tables from) is rules/as-convert.ts. Only a record of the current edition is converted: the Companion
// converts from the current construction figures, so an older edition's record is first copied to the current edition (a finding says so).
import {
  AERO_ARMOR,
  AERO_ARMOR_RULES,
  AERO_PAGES,
  AERO_ROLES,
  AERO_SIZE_TABLE,
  AERO_SPECIALS,
  AERO_STRUCTURE,
  AERO_TYPE_CODE,
  ARC_RECIPES,
  CAPITAL_WEAPON_TABLE,
  DROPSHIP_CODES,
  TRANSPORT_CODES,
  TRANSPORT_MIN_CARGO_TONS,
} from "../data/as-convert-aero";
import type { AeroSizeBand, CapitalClass, CapitalWeaponRow } from "../data/as-convert-aero";
import {
  AS_WEAPON_TABLE,
  HEAT_PAGES,
  HEAT_RULES,
  WEAPONS_IGNORED,
  WEAPONS_NOT_ADDED,
  WEAPON_PAGES,
  WEAPON_ROW_OF,
  WEAPON_RULES,
} from "../data/as-convert";
import type { AsWeaponRow, AscCite, DamageValue } from "../data/as-convert";
import { ALSO_EARNS, DAMAGE_SPECIALS, ENGINE_SPECIALS, EQUIPMENT_SPECIALS, EXPLOSIVE } from "../data/as-convert-specials";
import { CURRENT_EDITIONS } from "../data/editions";
import { DEFAULT_AERO_EDITION, craftBayFigure, figureOf, CAPITAL_FIGURES } from "../data/aero";
import { TARGETING_COMPUTER_IDS } from "../data/bv";
import { finalAbilityDamage, finalDamage, heatModifiedDamage } from "./as-convert";
import type { Finding, HeatRange, HeatState, PartialAsUnit, RangeSet, Working } from "./as-convert";
import { aeroPointValue } from "./as-pv-aero";
import type { PointValue } from "./as-pv";
import { formatDamage, formatSpecial, newAsUnit } from "./as-unit";
import type { AsArc, AsArcClass, AsCard, AsDamage, AsSpecial, AsUnit } from "./as-unit";
import {
  artemisLinked,
  capitalCrew,
  capitalHeat,
  capitalKind,
  capitalSI,
  collarTotal,
  craftCrew,
  craftHeat,
  craftKind,
  craftSI,
  fighterHeat,
  fighterKind,
  fighterSI,
  fuelPoints,
  kfDrive,
  locationsOf,
} from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import type { Catalog } from "./catalog";
import { own, roundHalfUp, stemOf, tidy } from "./walk";

// ---- Small helpers -------------------------------------------------------------------------------------------------------------------

const fmt = (x: number) => String(tidy(x));
const RANGES = ["short", "medium", "long", "extreme"] as const;
type Range = (typeof RANGES)[number];
const zero = (): RangeSet => ({ short: 0, medium: 0, long: 0, extreme: 0 });
const rangesText = (v: RangeSet) => `${fmt(v.short)}/${fmt(v.medium)}/${fmt(v.long)}/${fmt(v.extreme)}`;
const upWhole = (x: number) => Math.ceil(tidy(x));
const dmg = (d: AsDamage) => formatDamage(d);
const make = (code: string, values: string[] = []): AsSpecial => {
  const special: AsSpecial = { code, values, raw: "" };
  return { ...special, raw: formatSpecial(special) };
};

/** The damage value of a table cell for a fire-control level; null where the row has no such value. */
function cell(value: DamageValue, level: number): number | null {
  if (value === null) return 0;
  if (typeof value === "number") return level === 0 ? value : null;
  return value[level] ?? null;
}

const TABLE = new Map<string, AsWeaponRow>(AS_WEAPON_TABLE.map((r) => [`${r.tech}/${r.name}`, r]));
const ROW_OF = new Map(WEAPON_ROW_OF.map((r) => [r.id, r]));
const NOT_ADDED = new Map(WEAPONS_NOT_ADDED.flatMap((g) => g.ids.map((id) => [id, g] as const)));
const CAPITAL_OF = new Map<string, CapitalWeaponRow>(CAPITAL_WEAPON_TABLE.flatMap((r) => r.ids.map((id) => [id, r] as const)));
const MML_ID = /^mml-(\d+)-(is|clan)$/;

/** The ammunition rows that feed a weapon (our catalog's ids): the standard bins, the half-ton bins and the LB-X cluster rounds. */
function ammoIdsFor(weaponId: string): string[] {
  const tech = /-(is|clan)$/.exec(weaponId)?.[1] ?? "is";
  const stem = stemOf(weaponId).replace(/-lsw$/, "");
  const lb = /^lb-(\d+)-x-ac$/.exec(stem);
  if (lb) return [`ammo-lb-${lb[1]}-x-${tech}`, `ammo-lb-${lb[1]}-x-cluster-${tech}`];
  return [`ammo-${stem}-${tech}`, `ammo-${stem}-half-${tech}`];
}

// ---- Result types --------------------------------------------------------------------------------------------------------------------

/** One weapon of the unit as it counts toward the attack values. */
export interface AeroWeaponLine {
  mountId: string;
  name: string;
  arc: string;
  /** A wing weapon that fires aft. */
  aft: boolean;
  class: AsArcClass;
  /** The table row used. */
  tableRow: string;
  /** Damage at each range for this weapon, after the multipliers, not rounded. */
  damage: RangeSet;
  /** The weapon's table damage with no Artemis (the left-most value). */
  plain: RangeSet;
  heat: number;
  notes: string[];
  cite: AscCite;
}

export interface AeroHeat {
  output: number;
  longOutput: number;
  dissipation: number;
  reduces: boolean;
  ov: number;
  ovl: boolean;
}

export interface AeroRoleResult {
  role: string | null;
  because: string;
  cite: AscCite;
}

export interface AeroConversion {
  unit: PartialAsUnit;
  working: Working[];
  findings: Finding[];
  lines: AeroWeaponLine[];
  heat: AeroHeat | null;
  specials: AsSpecial[] | null;
  role: AeroRoleResult | null;
  point: PointValue | null;
  /** The card has every figure the book gives (no blocking finding): the Point Value is worked out only then. */
  complete: boolean;
}

// ---- Type, size, Thrust --------------------------------------------------------------------------------------------------------------

export type AeroCode = "AF" | "CF" | "SC" | "DS" | "DA" | "JS" | "WS" | "SS";

/** The Alpha Strike type of an aero record, or null for a unit type the Companion does not convert. */
export function aeroTypeCode(record: Pick<AeroRecord, "unitType" | "shape">): AeroCode | null {
  if (record.unitType === "dropship") return record.shape === "spheroid" ? DROPSHIP_CODES.spheroid : DROPSHIP_CODES.aerodyne;
  if (record.unitType === "small-craft") return "SC";
  const code = own(AERO_TYPE_CODE as Record<string, AeroCode>, record.unitType);
  return code ?? null;
}

function sizeOf(record: AeroRecord, code: AeroCode): { size: number; band: AeroSizeBand; cite: AscCite } {
  const table = code === "AF" || code === "CF" ? AERO_SIZE_TABLE.fighter : code === "SC" || code === "DS" || code === "DA" ? AERO_SIZE_TABLE.craft : code === "WS" ? AERO_SIZE_TABLE.warship : AERO_SIZE_TABLE.jumpship;
  const band = table.bands.find((b) => b.under === null || record.tons < b.under) ?? table.bands[table.bands.length - 1]!;
  return { size: band.size, band, cite: table.cite };
}

/** The Thrust and the movement code that goes with it (p. 93). A WarShip has Thrust and no code; a JumpShip or station has a station-keeping drive. */
function thrustOf(record: AeroRecord, code: AeroCode): { thrust: number; mode: string; text: string; cite: AscCite } {
  if (code === "JS" || code === "SS") {
    const drive = figureOf(CAPITAL_FIGURES.stationKeepingThrust, record.editionId) ?? 0.2;
    const thrust = record.thrust.safe > 0 ? record.thrust.safe : drive;
    return { thrust, mode: "k", text: `station-keeping drive: ${fmt(thrust)} Thrust, no multiplication or rounding`, cite: AERO_PAGES.stationKeeping };
  }
  if (code === "WS") return { thrust: record.thrust.safe, mode: "", text: `Safe Thrust ${fmt(record.thrust.safe)}`, cite: AERO_PAGES.thrust };
  const mode = code === "DS" || (code === "SC" && record.shape === "spheroid") ? "p" : "a";
  return { thrust: record.thrust.safe, mode, text: `Safe Thrust ${fmt(record.thrust.safe)}, movement code ${mode}`, cite: AERO_PAGES.modes };
}

// ---- Weapons -------------------------------------------------------------------------------------------------------------------------

interface Collected {
  lines: AeroWeaponLine[];
  /** Mounts that are bombs: not counted (p. 101). */
  bombs: number;
  /** Anti-missile systems (+1 heat and +0.3 of Point Defense each; 5 and 7 heat for laser ones). */
  ams: { standard: number; laserClan: number; laserIs: number };
  artillery: string[];
  blockers: Finding[];
  findings: Finding[];
  working: Working[];
}

const isAmmo = (m: AeroMount, catalog: Catalog): boolean => m.ammunition === true || (m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "ammunition") || (m.equipmentId ?? "").startsWith("ammo-");

function collectWeapons(record: AeroRecord, catalog: Catalog): Collected {
  const out: Collected = { lines: [], bombs: 0, ams: { standard: 0, laserClan: 0, laserIs: 0 }, artillery: [], blockers: [], findings: [], working: [] };
  const block = (f: Finding) => {
    out.blockers.push(f);
  };
  const linked = artemisLinked(record, catalog);
  const hasTc = record.mounts.some((m) => TARGETING_COMPUTER_IDS.includes(m.equipmentId ?? ""));
  const ammoMounts = record.mounts.filter((m) => isAmmo(m, catalog));
  const shotsOf = (m: AeroMount): number | undefined => {
    if (m.shots !== undefined) return m.shots;
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (row?.shotsPerTon === undefined) return row?.shots;
    return row.shotsPerTon * (m.amount ?? (typeof row.tons === "number" ? row.tons : 1));
  };

  interface Candidate {
    mount: AeroMount;
    id: string;
    std?: AsWeaponRow;
    cap?: CapitalWeaponRow;
  }
  const candidates: Candidate[] = [];
  for (const mount of record.mounts) {
    if (isAmmo(mount, catalog)) continue;
    if (mount.equipmentId === null) {
      block({ code: "unknown-mount", part: mount.name, message: "Our catalog does not know this item, so we cannot tell whether it is a weapon and cannot count its damage.", cite: WEAPON_PAGES.other });
      continue;
    }
    const id = mount.equipmentId;
    const row = catalog.byId(id);
    if (!row) {
      block({ code: "unknown-mount", part: mount.name, message: "Our catalog does not know this item, so we cannot tell whether it is a weapon and cannot count its damage.", cite: WEAPON_PAGES.other });
      continue;
    }
    if (row.kind !== "weapon") continue;
    if (/^bomb-/.test(id)) {
      out.bombs += 1;
      continue;
    }
    if (/^ams-/.test(id)) {
      out.ams.standard += 1;
      continue;
    }
    if (/^laser-anti-missile-system-/.test(id)) {
      if (id.endsWith("-clan")) out.ams.laserClan += 1;
      else out.ams.laserIs += 1;
      continue;
    }
    const notAdded = NOT_ADDED.get(id);
    if (notAdded) {
      out.working.push({ step: "weapons", rule: `${mount.name} is not added to the attack values`, detail: `it belongs to ${notAdded.ability}`, cite: notAdded.cite });
      if (notAdded.why === "artillery") out.artillery.push(id);
      continue;
    }
    if (WEAPONS_IGNORED.includes(id)) continue;
    const cap = CAPITAL_OF.get(id);
    if (cap) {
      candidates.push({ mount, id, cap });
      continue;
    }
    if (/^(sub-)?capital/i.test(row.bayClass ?? "")) {
      block({ code: "no-table-row", part: mount.name, message: "The book's capital and sub-capital table (p. 114) lists no row we can match to this weapon, so its damage cannot be placed.", cite: AERO_PAGES.capitalTable });
      continue;
    }
    const entry = ROW_OF.get(id);
    const std = entry && TABLE.get(`${entry.tech}/${entry.name}`);
    if (!std) {
      block({ code: "no-table-row", part: mount.name, message: "The book's weapon tables list no row we can match to this weapon, so its damage cannot be placed.", cite: WEAPON_PAGES.tablesIntro });
      continue;
    }
    candidates.push({ mount, id, std });
  }

  const counted = new Map<string, number>();
  for (const c of candidates) if (c.std) counted.set(c.id, (counted.get(c.id) ?? 0) + 1);
  const ammoFactor = (c: Candidate): { factor: number; detail: string } | null => {
    const row = c.std;
    if (!row) return { factor: 1, detail: "" };
    const needs = (row.section === "ballistic" || row.section === "missile") && !row.name.includes("Rocket Launcher");
    if (!needs) return { factor: 1, detail: "" };
    const mml = MML_ID.exec(c.id);
    const ids = mml ? [`ammo-mml-${mml[1]}-lrm-${mml[2]}`, `ammo-mml-${mml[1]}-srm-${mml[2]}`] : ammoIdsFor(c.id);
    if (!ids.some((x) => catalog.byId(x) !== undefined)) {
      block({ code: "no-ammunition-row", part: c.mount.name, message: "Our catalog has no ammunition row for this weapon, so we cannot count its shots for the ammunition rule.", cite: WEAPON_RULES.ammunition.cite });
      return null;
    }
    const feeders = (list: string[]) => ammoMounts.filter((a) => list.includes(a.loadedAs ?? a.equipmentId ?? ""));
    const sum = (list: AeroMount[]): number | undefined => list.reduce<number | undefined>((s, a) => { const n = shotsOf(a); return s === undefined || n === undefined ? undefined : s + n; }, 0);
    let shots: number | undefined;
    if (mml) {
      const lrm = sum(feeders([ids[0]!]));
      const srm = sum(feeders([ids[1]!]));
      shots = lrm === undefined || srm === undefined ? undefined : Math.floor((lrm + srm) / 2);
    } else shots = sum(feeders(ids));
    if (shots === undefined) {
      block({ code: "ammunition-shots", part: c.mount.name, message: "Our catalog gives no shot count for this weapon's ammunition, so the ammunition rule cannot be applied.", cite: WEAPON_RULES.ammunition.cite });
      return null;
    }
    const need = /^(Prototype )?Ultra/.test(row.name) ? WEAPON_RULES.ammunition.ultraShots : /^Rotary/.test(row.name) ? WEAPON_RULES.ammunition.rotaryShots : WEAPON_RULES.ammunition.shots;
    const count = counted.get(c.id) ?? 1;
    const per = shots / count;
    return per < need
      ? { factor: WEAPON_RULES.ammunition.multiplier, detail: `${String(shots)} shots for ${String(count)} weapon${count === 1 ? "" : "s"} = ${fmt(per)} each, fewer than ${String(need)}` }
      : { factor: 1, detail: `${String(shots)} shots for ${String(count)} weapon${count === 1 ? "" : "s"} = ${fmt(per)} each, ${String(need)} or more` };
  };

  for (const c of candidates) {
    const base = zero();
    let cls: AsArcClass = "std";
    let heat: number;
    let notes: string[];
    let tableRow: string;
    let cite: AscCite;
    const factors: { label: string; factor: number }[] = [];
    let plain = zero();
    let ammoDetail = "";
    if (c.cap) {
      cls = c.cap.class;
      c.cap.damage.forEach((v, i) => {
        base[RANGES[i]!] = v ?? 0;
      });
      plain = { ...base };
      heat = c.cap.heat;
      notes = c.cap.notes;
      tableRow = `${c.cap.name} (${c.cap.class.toUpperCase()})`;
      cite = c.cap.cite;
    } else {
      const row = c.std!;
      const level = linked.has(c.mount.id) ? 1 : 0;
      let missing = false;
      for (const range of RANGES) {
        const v = cell(row[range], level);
        if (v === null) missing = true;
        else base[range] = v;
      }
      if (missing) {
        block({ code: "fire-control-value", part: c.mount.name, message: "The table gives this launcher no value for the fire-control system it carries.", cite: row.cite });
        continue;
      }
      for (const range of RANGES) plain[range] = cell(row[range], 0) ?? base[range];
      const ammo = ammoFactor(c);
      if (ammo === null) continue;
      ammoDetail = ammo.detail;
      if (ammo.factor !== 1) factors.push({ label: "too few shots", factor: ammo.factor });
      if (hasTc && row.tc) factors.push({ label: "targeting computer", factor: WEAPON_RULES.targetingComputer.multiplier });
      const noHeat = /\bOS\b/.test(catalog.byId(c.id)?.type ?? "") || row.name.includes("Rocket Launcher");
      heat = noHeat ? 0 : row.heat;
      notes = row.notes;
      tableRow = `${row.tech === "clan" ? "Clan" : "Inner Sphere"}: ${row.name}`;
      cite = row.cite;
    }
    const damage = zero();
    for (const range of RANGES) damage[range] = tidy(factors.reduce((x, f) => x * f.factor, base[range]));
    for (const range of RANGES) plain[range] = tidy(factors.reduce((x, f) => x * f.factor, plain[range]));
    out.lines.push({ mountId: c.mount.id, name: c.mount.name, arc: c.mount.arc, aft: c.mount.aft === true, class: cls, tableRow, damage, plain, heat, notes, cite });
    const parts = [rangesText(base)];
    for (const f of factors) parts.push(`x ${String(f.factor)} ${f.label}`);
    if (ammoDetail) parts.push(`(${ammoDetail})`);
    out.working.push({ step: "weapons", rule: `${c.mount.name} (${c.mount.arc}${c.mount.aft === true ? ", aft" : ""}): ${tableRow}${cite.errata ? " (errata v1.6)" : ""}`, detail: factors.length > 0 ? `${parts.join(" ")} = ${rangesText(damage)}` : `${parts[0]!} (short/medium/long/extreme)`, cite });
  }
  return out;
}

// ---- Heat ----------------------------------------------------------------------------------------------------------------------------

/** The unit's heat dissipation (heat sinks only: a double one takes away two), or null where the record's type has none. */
function dissipationOf(record: AeroRecord): number | null {
  if (fighterKind(record) === "aerospace") return fighterHeat(record).capacity;
  if (craftKind(record) !== undefined) return craftHeat(record)?.capacity ?? null;
  if (capitalKind(record) !== undefined) return capitalHeat(record)?.capacity ?? null;
  return null;
}

const sumLines = (lines: AeroWeaponLine[]): RangeSet => {
  const total = zero();
  for (const l of lines) for (const r of RANGES) total[r] = tidy(total[r] + l.damage[r]);
  return total;
};

/** The heat-modified damage of a subtotal at a bracket. Extreme is handled as Long is (the Converting Heat errata names no rule for it: see the finding). */
const modifiedAt = (sub: number, range: Range, state: HeatState): number => heatModifiedDamage(sub, (range === "extreme" ? "long" : range) as HeatRange, state) ?? 0;

// ---- The conversion ------------------------------------------------------------------------------------------------------------------

const wrap = (finding: Finding): Finding => finding;

/** Converts an aero record to an Alpha Strike card, with the working and findings. A record of an older edition is refused with a finding that says to copy it to the current edition first. */
export function convertAero(record: AeroRecord, catalog: Catalog): AeroConversion {
  const working: Working[] = [];
  const findings: Finding[] = [];
  const unit: PartialAsUnit = {
    schema: 1,
    kind: "as-unit",
    name: { chassis: record.name.chassis, model: record.name.model },
    techBase: record.techBase === "mixed" ? "mixed" : record.techBase,
    year: record.year,
    card: {},
    source: { kind: "converted", ref: record.id, credit: "Converted from an aerospace record in this app" },
  };
  const result: AeroConversion = { unit, working, findings, lines: [], heat: null, specials: null, role: null, point: null, complete: false };
  const card = unit.card;

  if (record.editionId !== DEFAULT_AERO_EDITION && !CURRENT_EDITIONS.includes(record.editionId)) {
    findings.push({ code: "edition", part: "edition", message: "The Alpha Strike conversion reads the current construction rules' figures. This record is built under an older edition: copy it to the current edition first, check its parts, then convert it.", cite: AERO_PAGES.types });
    return result;
  }
  const code = aeroTypeCode(record);
  if (code === null) {
    findings.push({ code: "unit-type", part: record.unitType, message: "The book has no Alpha Strike type for this kind of unit.", cite: AERO_PAGES.types });
    return result;
  }
  const blockers: Finding[] = [];
  const stop = (f: Finding) => {
    blockers.push(f);
  };

  // Type and size.
  card.type = code;
  working.push({ step: "type", rule: "unit type", detail: `${record.unitType}${record.unitType === "dropship" || record.unitType === "small-craft" ? ` (${record.shape === "spheroid" ? "spheroid" : "aerodyne"})` : ""} is ${code}`, cite: AERO_PAGES.types });
  if (!(record.tons > 0)) stop({ code: "tons", part: "weight", message: "The weight is not a positive number of tons, so there is no size class.", cite: AERO_PAGES.size });
  else {
    const size = sizeOf(record, code);
    card.size = size.size;
    working.push({ step: "size", rule: "size class by weight", detail: `${String(record.tons)} tons is ${size.band.name}, size ${String(size.size)}`, cite: size.cite });
  }

  // Thrust and movement.
  const move = thrustOf(record, code);
  card.thrust = move.thrust;
  card.tmm = null;
  card.move = move.mode === "" ? [] : [{ inches: move.thrust, mode: move.mode }];
  working.push({ step: "movement", rule: "Thrust is the Safe Thrust, not multiplied", detail: move.text, cite: move.cite });

  // Armor, with the armor type's own rule (ferro-lamellor adds a fifth, rounded up; patchwork needs a look).
  const points = Object.values(record.armor.points).reduce((s, n) => s + n, 0);
  const capital = code === "JS" || code === "WS" || code === "SS";
  const armorTypes = new Set([record.armor.type, ...Object.values(record.armor.patchwork ?? {})]);
  const armorRule = armorTypes.size === 1 ? AERO_ARMOR_RULES.find((r) => r.armorType === record.armor.type) : undefined;
  if (armorTypes.size > 1) findings.push({ code: "patchwork", part: "patchwork armor", message: "The unit mixes armor types; the book's rules for a patchwork unit's armor abilities are not worked out here, so the armor counts at its face value and no armor ability is added.", cite: AERO_PAGES.specialArmor });
  if (/stealth/.test(record.armor.type)) findings.push({ code: "stealth-armor", part: "stealth armor", message: "Stealth armor adds 10 to the unit's heat output (Converting Heat errata); the Stealth ability's own conversion is not worked out here, so check it by hand.", cite: HEAT_PAGES.output });
  let armor: number;
  if (capital) {
    armor = roundHalfUp(points * AERO_ARMOR.capitalFactor.value);
    working.push({ step: "armor", rule: "capital armor: the capital points times 0.33, rounded normally", detail: `${String(points)} x 0.33 = ${fmt(points * 0.33)} gives ${String(armor)}`, cite: AERO_ARMOR.capitalFactor.cite });
  } else {
    const factor = armorRule ? Math.ceil(tidy(points * armorRule.multiplier)) : points;
    armor = roundHalfUp(factor / AERO_ARMOR.divisor.value);
    working.push({
      step: "armor",
      rule: armorRule && armorRule.multiplier !== 1 ? `armor factor times ${fmt(armorRule.multiplier)} (rounded up), over 30, rounded normally` : "armor factor over 30, rounded normally",
      detail: `${String(points)}${factor !== points ? ` x ${fmt(armorRule!.multiplier)} = ${String(factor)}` : ""} / 30 = ${fmt(factor / 30)} gives ${String(armor)}`,
      cite: armorRule && armorRule.multiplier !== 1 ? armorRule.cite : AERO_ARMOR.divisor.cite,
    });
  }
  card.armor = armor;

  // Structure.
  let si: number | null;
  if (code === "AF" || code === "CF") si = fighterSI(record);
  else if (craftKind(record) !== undefined) si = craftSI(record);
  else si = capitalSI(record);
  let structure: number | null = null;
  if (code === "JS" || code === "SS") {
    structure = AERO_STRUCTURE.jumpshipOrStation.value;
    working.push({ step: "structure", rule: "JumpShip and space station structure is 1", detail: "1", cite: AERO_STRUCTURE.jumpshipOrStation.cite });
  } else if (si === null) {
    stop({ code: "si", part: "Structural Integrity", message: "The record's Structural Integrity cannot be worked out, so there is no structure value.", cite: AERO_STRUCTURE.warship.cite });
  } else if (code === "WS") {
    structure = si;
    working.push({ step: "structure", rule: "WarShip structure is its Structural Integrity", detail: String(si), cite: AERO_STRUCTURE.warship.cite });
  } else {
    structure = roundHalfUp(si * AERO_STRUCTURE.half.value);
    working.push({ step: "structure", rule: "structure is half the Structural Integrity, rounded normally", detail: `${String(si)} / 2 = ${fmt(si / 2)} gives ${String(structure)}`, cite: AERO_STRUCTURE.half.cite });
  }
  if (structure !== null) card.structure = structure;

  // Threshold: Armor over 3, then over the number of firing arcs (1 for an aerospace fighter, 4 for any other unit), rounded up.
  if (code !== "CF") {
    const arcs = code === "AF" ? AERO_ARMOR.threshold.arcsFighter : AERO_ARMOR.threshold.arcsOther;
    card.threshold = Math.ceil(tidy(armor / AERO_ARMOR.threshold.over / arcs));
    working.push({ step: "armor", rule: `Threshold: Armor over 3, over ${String(arcs)} firing arc${arcs === 1 ? "" : "s"}, rounded up`, detail: `${String(armor)} / 3 / ${String(arcs)} = ${fmt(armor / 3 / arcs)} gives ${String(card.threshold)}`, cite: AERO_ARMOR.threshold.cite });
    if (code !== "AF") findings.push({ code: "threshold-rule", part: "Threshold", message: "The printed rule (over 3, then over 4 arcs, rounded up) is what we used. The book's own Agamemnon example divides by 1, and the published card sets give a figure close to Armor over 12 instead; the owner should choose which to follow.", cite: AERO_ARMOR.threshold.cite });
  }

  // Weapons.
  const arcSet = locationsOf(record).arcs;
  const collected = collectWeapons(record, catalog);
  working.push(...collected.working);
  findings.push(...collected.findings);
  blockers.push(...collected.blockers);
  for (const mount of record.mounts) {
    if (!isAmmo(mount, catalog) && mount.equipmentId !== null && !arcSet.includes(mount.arc) && catalog.byId(mount.equipmentId)?.kind === "weapon") {
      stop({ code: "unknown-arc", part: mount.name, message: `The record's firing arc "${mount.arc}" is not one of the current edition's arcs for this unit, so we cannot place the weapon.`, cite: AERO_PAGES.arcsFighter });
    }
  }
  result.lines = collected.lines;
  if (collected.artillery.length > 0) findings.push({ code: "artillery", part: "artillery", message: "Artillery weapons on an aerospace unit are not added to the attack values; their ART abilities and the Point Value factor for them (damage times 4) need the artillery's own figures and are not worked out here.", cite: WEAPON_PAGES.artillery });
  if (collected.bombs > 0) working.push({ step: "weapons", rule: "bombs are not added to the attack values", detail: `${String(collected.bombs)} bomb item${collected.bombs === 1 ? "" : "s"}`, cite: WEAPON_PAGES.tablesIntro });

  const dissipation = dissipationOf(record);
  const stealthHeat = /stealth/.test(record.armor.type) ? 10 : 0;
  const amsHeat = collected.ams.standard + 5 * collected.ams.laserClan + 7 * collected.ams.laserIs;
  const heatless = code === "CF";
  const small = code === "AF" || code === "CF";

  if (blockers.length === 0) {
    if (small) fighterDamage(record, code, collected, dissipation, heatless, amsHeat + stealthHeat, result);
    else largeDamage(record, code, collected, dissipation, amsHeat + stealthHeat, result);
    const specials = convertAeroSpecials(record, catalog, code, collected, result);
    result.specials = specials;
    card.specials = specials;
  } else {
    findings.push({ code: "damage-blocked", part: "damage", message: "A weapon or part of the unit could not be placed (see the other findings), so the damage, heat, abilities, role and Point Value are left blank: a sum without it would be a guess.", cite: WEAPON_PAGES.tablesIntro });
  }
  findings.unshift(...blockers);

  result.complete = blockers.length === 0 && card.damage !== undefined && card.armor !== undefined && card.structure !== undefined;
  if (result.complete) {
    const whole: AsCard = { ...newAsUnit("").card, ...card };
    const role = aeroRole(whole, code, record, collected);
    result.role = role;
    card.role = role.role;
    working.push({ step: "role", rule: `role ${role.role ?? "none"}`, detail: role.because, cite: role.cite });
    const point = aeroPointValue({ ...whole, role: role.role });
    result.point = point;
    if (point.value !== null) card.pv = point.value;
    for (const line of point.working) working.push({ step: "points", rule: line.rule, detail: line.detail, cite: line.cite });
    for (const f of point.findings) findings.push({ code: f.code, part: "Point Value", message: f.message, ...(f.cite ? { cite: f.cite } : {}) });
  } else {
    findings.push({ code: "pv-needs-card", part: "Point Value", message: "The Point Value starts from the whole card, and some of it has no figure yet, so we left it at 0." });
  }
  result.findings = dedupe(findings.map(wrap));
  return result;
}

function dedupe(list: Finding[]): Finding[] {
  const seen = new Set<string>();
  return list.filter((f) => {
    const key = `${f.code}|${f.part}|${f.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ---- Fighters: the damage line, heat, OV and OVL -------------------------------------------------------------------------------------

function fighterDamage(record: AeroRecord, code: AeroCode, collected: Collected, dissipation: number | null, heatless: boolean, extraHeat: number, result: AeroConversion): void {
  const { working, findings } = result;
  const card = result.unit.card;
  const front = collected.lines.filter((l) => !(l.arc === "AF" || l.aft));
  const rear = collected.lines.filter((l) => l.arc === "AF" || l.aft);
  // Capital weapons on a fighter would be unusual; they are counted as written in the table.
  const sub = sumLines(front);
  working.push({ step: "weapons", rule: "fighters count their nose and wing weapons, and not the rear ones", detail: `${String(front.length)} weapon${front.length === 1 ? "" : "s"}: ${rangesText(sub)}${rear.length > 0 ? `; ${String(rear.length)} rear weapon${rear.length === 1 ? "" : "s"} not counted` : ""}`, cite: AERO_PAGES.arcsFighter });
  const finishPlain = (modified: RangeSet, ov: number, ovl: boolean, heat: AeroHeat | null) => {
    card.damage = { s: finalDamage(modified.short), m: finalDamage(modified.medium), l: finalDamage(modified.long), e: finalDamage(modified.extreme) };
    card.ov = ov;
    result.heat = heat;
    working.push({
      step: "damage",
      rule: "final damage: heat-modified damage rounded up to the next whole number; more than 0 and under 0.5 is 0*; none is a dash",
      detail: `${rangesText(modified)} gives ${dmg(card.damage.s)}/${dmg(card.damage.m)}/${dmg(card.damage.l)}/${dmg(card.damage.e ?? null)}`,
      cite: HEAT_PAGES.final,
    });
    void ovl;
  };

  if (heatless || dissipation === null) {
    const state: HeatState = { output: 0, longOutput: 0, dissipation: 0, reduces: false, ovl: false };
    const modified = { short: modifiedAt(sub.short, "short", state), medium: modifiedAt(sub.medium, "medium", state), long: modifiedAt(sub.long, "long", state), extreme: modifiedAt(sub.extreme, "extreme", state) };
    working.push({ step: "heat", rule: heatless ? "a conventional fighter does not track heat" : "no heat sinks figure for this unit", detail: "each subtotal rounds up to the tenth", cite: HEAT_PAGES.output });
    if (!heatless) findings.push({ code: "no-heat-sinks", part: "heat sinks", message: "The record's heat sinks cannot be worked out, so the damage is not heat-modified.", cite: HEAT_PAGES.dissipation });
    finishPlain(modified, 0, false, null);
    return;
  }

  const heatOf = (lines: AeroWeaponLine[]) => tidy(lines.reduce((s, l) => s + l.heat, 0));
  const frontHeat = heatOf(front);
  const rearHeat = heatOf(rear);
  let weaponHeat = frontHeat;
  let longHeat = heatOf(front.filter((l) => l.damage.long > 0));
  if (rearHeat > frontHeat) {
    weaponHeat = rearHeat;
    longHeat = heatOf(rear.filter((l) => l.damage.long > 0));
    working.push({ step: "heat", rule: "the front weapons make less heat than the rear ones, so the rear heat is counted instead", detail: `${fmt(frontHeat)} front against ${fmt(rearHeat)} rear`, cite: HEAT_PAGES.output });
  }
  const output = tidy(weaponHeat + extraHeat);
  const longOutput = tidy(longHeat + extraHeat);
  working.push({ step: "heat", rule: "heat output: every counted weapon, plus anti-missile systems and stealth", detail: `${fmt(weaponHeat)} + ${fmt(extraHeat)} = ${fmt(output)}`, cite: HEAT_PAGES.output });
  working.push({ step: "heat", rule: "heat dissipation: the heat sinks", detail: fmt(dissipation), cite: HEAT_PAGES.dissipation });
  const margin = HEAT_RULES.margin;
  const state: HeatState = { output, longOutput, dissipation, reduces: output - margin > dissipation, ovl: false };
  if (!state.reduces) {
    const modified = { short: modifiedAt(sub.short, "short", state), medium: modifiedAt(sub.medium, "medium", state), long: modifiedAt(sub.long, "long", state), extreme: modifiedAt(sub.extreme, "extreme", state) };
    working.push({ step: "damage", rule: "dissipation is at least the heat output minus 4: no reduction", detail: `${fmt(dissipation)} >= ${fmt(output)} - ${String(margin)}`, cite: HEAT_PAGES.modified });
    finishPlain(modified, 0, false, { output, longOutput, dissipation, reduces: false, ov: 0, ovl: false });
    return;
  }
  working.push({ step: "damage", rule: "the unit makes more heat than it sheds plus 4: damage is heat-modified", detail: `each subtotal x ${fmt(dissipation)} / ${fmt(output - margin)}`, cite: HEAT_PAGES.modified });
  const baseRange: "medium" | "short" = sub.medium > 0 ? "medium" : "short";
  const before = upWhole(sub[baseRange]);
  const afterFinal = finalDamage(modifiedAt(sub[baseRange], baseRange, state));
  let ov = 0;
  if (afterFinal?.minimal) {
    findings.push({ code: "ov-minimal", part: "Overheat Value", message: "The heat-modified damage used for the Overheat Value is minimal damage (0*); the book does not say how that counts against the whole number, so we leave the Overheat Value at 0.", cite: HEAT_PAGES.overheat });
  } else {
    const after = afterFinal === null ? 0 : afterFinal.value;
    ov = Math.min(HEAT_RULES.overheatMax, Math.max(0, before - after));
    working.push({ step: "overheat", rule: `Overheat Value: how far ${baseRange} damage drops, at most ${String(HEAT_RULES.overheatMax)}`, detail: `${String(before)} - ${String(after)} = ${String(before - after)}`, cite: HEAT_PAGES.overheat });
  }
  let ovl = false;
  if (sub.long > 0) {
    const longBefore = upWhole(sub.long);
    const reducesLong = longOutput - margin > dissipation;
    const raw = reducesLong ? Math.ceil(tidy((sub.long * dissipation) / (longOutput - margin)) * 10) / 10 : sub.long;
    const longAfter = upWhole(raw);
    const drops = longBefore - longAfter >= HEAT_RULES.ovlDrop;
    working.push({ step: "overheat", rule: "Long-range check: the Long heat output decides whether Long damage drops by a whole point", detail: reducesLong ? `${String(longBefore)} against ${fmt(sub.long)} x ${fmt(dissipation)} / ${fmt(longOutput - margin)} rounded up ${String(longAfter)}: ${drops ? "drops by at least 1" : "does not drop by 1"}` : "no drop", cite: HEAT_PAGES.longCheck });
    if (drops && ov > 0) {
      ovl = true;
      state.ovl = true;
    } else if (drops) working.push({ step: "overheat", rule: "no OVL: the ability is given only to a unit that has an Overheat Value (errata v1.6 to p. 128)", detail: "Overheat Value 0", cite: HEAT_PAGES.ovlAbility });
  }
  const modified = { short: modifiedAt(sub.short, "short", state), medium: modifiedAt(sub.medium, "medium", state), long: modifiedAt(sub.long, "long", state), extreme: modifiedAt(sub.extreme, "extreme", state) };
  if (sub.extreme > 0) findings.push({ code: "extreme-heat", part: "Extreme range damage", message: "The Converting Heat errata gives no rule for heat-modifying the Extreme bracket; we treated it as Long (heat-modified only for a unit with OVL).", cite: HEAT_PAGES.longCheck });
  finishPlain(modified, ov, ovl, { output, longOutput, dissipation, reduces: true, ov, ovl });
}

// ---- Large craft: the arcs -----------------------------------------------------------------------------------------------------------

function recipeOf(code: AeroCode, record: AeroRecord): keyof typeof ARC_RECIPES {
  if (code === "WS") return "warship";
  if (code === "SS") return "station";
  if (code === "DA" || (code === "SC" && record.shape !== "spheroid")) return "aerodyne";
  return "spheroid";
}

function largeDamage(record: AeroRecord, code: AeroCode, collected: Collected, dissipation: number | null, extraHeat: number, result: AeroConversion): void {
  const { working, findings } = result;
  const card = result.unit.card;
  const recipe = ARC_RECIPES[recipeOf(code, record)];
  const lines = collected.lines;
  const output = tidy(lines.reduce((s, l) => s + l.heat, 0) + extraHeat);
  const longOutput = tidy(lines.filter((l) => l.damage.long > 0).reduce((s, l) => s + l.heat, 0) + extraHeat);
  let state: HeatState = { output: 0, longOutput: 0, dissipation: 0, reduces: false, ovl: false };
  if (dissipation === null) findings.push({ code: "no-heat-sinks", part: "heat sinks", message: "The record's heat sinks cannot be worked out, so the damage is not heat-modified.", cite: HEAT_PAGES.dissipation });
  else {
    state = { output, longOutput, dissipation, reduces: output - HEAT_RULES.margin > dissipation, ovl: false };
    working.push({ step: "heat", rule: "heat output: every weapon in every arc (the unit fires in several arcs), plus anti-missile systems and stealth", detail: fmt(output), cite: HEAT_PAGES.output });
    working.push({ step: "heat", rule: "heat dissipation: the heat sinks", detail: fmt(dissipation), cite: HEAT_PAGES.dissipation });
    working.push({
      step: "damage",
      rule: state.reduces ? "the unit makes more heat than it sheds plus 4: each weapon class is heat-modified on its own" : "dissipation is at least the heat output minus 4: no reduction",
      detail: state.reduces ? `each subtotal x ${fmt(dissipation)} / ${fmt(output - HEAT_RULES.margin)}` : `${fmt(dissipation)} >= ${fmt(output)} - ${String(HEAT_RULES.margin)}`,
      cite: HEAT_PAGES.modified,
    });
    if (state.reduces && lines.some((l) => l.damage.extreme > 0)) findings.push({ code: "extreme-heat", part: "Extreme range damage", message: "The Converting Heat errata gives no rule for heat-modifying the Extreme bracket; we treated it as Long (not heat-modified, since a large craft has no OVL).", cite: HEAT_PAGES.longCheck });
    result.heat = { output, longOutput, dissipation, reduces: state.reduces, ov: 0, ovl: false };
  }
  card.ov = 0;

  const classes: AsArcClass[] = ["std", "cap", "scap", "msl"];
  const arcs: AsArc[] = recipe.arcs.map((arcRecipe) => {
    const entry: AsArc = { name: arcRecipe.name, classes: {} };
    for (const cls of classes) {
      const sub = zero();
      let any = false;
      for (const line of lines) {
        if (line.class !== cls) continue;
        for (const from of arcRecipe.from) {
          if (line.arc === from.arc && (from.aft === true) === line.aft) {
            any = true;
            for (const r of RANGES) sub[r] = tidy(sub[r] + line.damage[r] * from.share);
          }
        }
      }
      if (!any) continue;
      const values = RANGES.map((r) => finalDamage(modifiedAt(sub[r], r, state)));
      entry.classes[cls] = { s: values[0]!, m: values[1]!, l: values[2]!, e: values[3]! };
    }
    return entry;
  });
  card.arcs = arcs;
  const folded = arcs.map((a) => `${a.name}: ${classes.filter((c) => a.classes[c]).map((c) => { const v = a.classes[c]!; return `${c.toUpperCase()} ${dmg(v.s)}/${dmg(v.m)}/${dmg(v.l)}/${dmg(v.e)}`; }).join(", ") || "no weapons"}`).join("; ");
  working.push({ step: "damage", rule: `weapons folded into the card's arcs (${recipe.arcs.map((a) => a.name).join(", ")}), each weapon class kept apart; then heat-modified and rounded up`, detail: folded, cite: recipe.cite });
  const first = arcs[0];
  const lead = first && (first.classes.std ?? first.classes.cap ?? first.classes.scap ?? first.classes.msl);
  card.damage = lead ? { s: lead.s, m: lead.m, l: lead.l, e: lead.e } : { s: null, m: null, l: null, e: null };
  working.push({ step: "damage", rule: "the card's own damage line is the first arc's standard damage (or its first class where there is none)", detail: `${dmg(card.damage.s)}/${dmg(card.damage.m)}/${dmg(card.damage.l)}/${dmg(card.damage.e ?? null)}`, cite: recipe.cite });
}

// ---- Special abilities ---------------------------------------------------------------------------------------------------------------

function convertAeroSpecials(record: AeroRecord, catalog: Catalog, code: AeroCode, collected: Collected, result: AeroConversion): AsSpecial[] {
  const { working, findings } = result;
  const specials: AsSpecial[] = [];
  const add = (s: AsSpecial, because: string, cite: AscCite) => {
    if (specials.some((x) => x.raw === s.raw)) return;
    specials.push(s);
    working.push({ step: "special", rule: `${s.raw}: ${because}`, detail: s.raw, cite });
  };
  const small = code === "AF" || code === "CF";
  const large = !small;
  const ids = record.mounts.map((m) => m.equipmentId ?? "");
  const mode = result.unit.card.move?.[0]?.mode ?? "";

  // Type and construction.
  if (small) add(make("BOMB", [String(result.unit.card.size ?? 1)]), "an aerospace or conventional fighter, valued at its Size", AERO_SPECIALS.bomb.cite);
  if (code === "AF") {
    const fuel = fuelPoints(record);
    if (fuel !== null) {
      const n = roundHalfUp(fuel / AERO_SPECIALS.fuel.divisor);
      if (n >= 1) add(make("FUEL", [String(n)]), `${String(fuel)} fuel points over 20, rounded normally`, AERO_SPECIALS.fuel.cite);
    }
  }
  if (code !== "CF") add(make("SPC"), "an aerospace unit that can operate in space", AERO_SPECIALS.spc.cite);
  if (code === "CF") add(make("ATMO"), "a conventional fighter is limited to atmosphere", AERO_SPECIALS.atmo.cite);
  if (mode === "a" || record.vstol === true) add(make("VSTOL"), record.vstol === true ? "built with vertical takeoff equipment" : "movement code a (aerodyne)", AERO_SPECIALS.vstol.cite);
  if (code === "SC") add(make("LG"), "a Small Craft is a large unit", AERO_SPECIALS.large.cite);
  if (code === "DS" || code === "DA") {
    const size = result.unit.card.size ?? 1;
    const kind = AERO_SPECIALS.large.dropship[size];
    if (kind) add(make(kind), `a DropShip of Size ${String(size)}`, kind === "LG" ? AERO_SPECIALS.large.cite : kind === "VLG" ? AERO_SPECIALS.large.citeVlg : AERO_SPECIALS.large.citeSlg);
  }
  if (large && code !== "SC") {
    const crewCount = record.crew ?? (craftKind(record) !== undefined ? craftCrew(record, catalog)?.minimum : capitalCrew(record, catalog)?.minimum);
    if (crewCount !== undefined) {
      const divisor = code === "DS" || code === "DA" ? AERO_SPECIALS.crew.dropship : AERO_SPECIALS.crew.capital;
      const n = roundHalfUp(crewCount / divisor);
      if (n >= 1) add(make("CRW", [String(n)]), `${String(crewCount)} crew over ${String(divisor)}, rounded normally`, AERO_SPECIALS.crew.cite);
    } else findings.push({ code: "crew", part: "crew", message: "The record gives no crew, so CRW was not worked out.", cite: AERO_SPECIALS.crew.cite });
  }
  if (large) {
    const collars = collarTotal(record);
    if (collars > 0) add(make("DT", [String(collars)]), "docking collars", AERO_SPECIALS.dt.cite);
  }
  if ((code === "JS" || code === "WS") && kfDrive(record) !== null) add(make("KF"), "carries a Kearny-Fuchida drive", AERO_SPECIALS.kf.cite);
  if (large && (record.systems?.["lithium-fusion-battery"] ?? 0) > 0) add(make("LF"), "carries a lithium-fusion battery", AERO_SPECIALS.lf.cite);

  // Cargo and transport bays.
  if (large) {
    let cargo = 0;
    let cargoDoors = 0;
    const byCode = new Map<string, { n: number; doors: number; cite: AscCite }>();
    for (const bay of record.bays ?? []) {
      if (bay.kind === "cargo") {
        cargo += bay.capacity;
        cargoDoors += bay.doors;
        continue;
      }
      if (/^infantry-/.test(bay.kind)) {
        const tons = (craftBayFigure(bay.kind, record.editionId)?.tons ?? 0) * bay.capacity;
        const prev = byCode.get("IT") ?? { n: 0, doors: 0, cite: AERO_SPECIALS.bays.infantry!.cite };
        byCode.set("IT", { n: prev.n + tons, doors: 0, cite: prev.cite });
        continue;
      }
      const row = own(AERO_SPECIALS.bays, bay.kind);
      if (!row) {
        findings.push({ code: "bay-kind", part: `${bay.kind} bay`, message: "The book's special abilities have no code we can match to this kind of transport bay, so it is left off the card.", cite: AERO_SPECIALS.bays.fighter!.cite });
        continue;
      }
      const prev = byCode.get(row.code) ?? { n: 0, doors: 0, cite: row.cite };
      byCode.set(row.code, { n: prev.n + bay.capacity, doors: prev.doors + bay.doors, cite: row.cite });
    }
    for (const [c, v] of byCode) add(make(c, [c === "IT" ? String(v.n) : `${String(v.n)}D${String(v.doors)}`]), c === "IT" ? "infantry bays, in tons" : "transport bays and their doors", v.cite);
    if (cargo > 0) {
      const kilo = cargo >= AERO_SPECIALS.cargoKilotons.ck;
      add(make(kilo ? "CK" : "CT", [`${fmt(kilo ? cargo / 1000 : cargo)}-D${String(cargoDoors)}`]), kilo ? "1,000 tons or more of cargo, in kilotons, with its doors" : "under 1,000 tons of cargo, with its doors", AERO_SPECIALS.cargoKilotons.cite);
    }
  }

  // Weapon classes and point defense.
  const classesPresent = new Set(collected.lines.map((l) => l.class));
  if (classesPresent.has("cap")) add(make("CAP"), "carries capital weapons (their values are in the arcs)", AERO_PAGES.capitalTable);
  if (classesPresent.has("scap")) add(make("SCAP"), "carries sub-capital weapons (their values are in the arcs)", AERO_PAGES.capitalTable);
  if (classesPresent.has("msl")) add(make("MSL"), "carries capital or sub-capital missiles (their values are in the arcs)", AERO_PAGES.capitalTable);
  const amsCount = collected.ams.standard + collected.ams.laserClan + collected.ams.laserIs;
  const pd = collected.lines.filter((l) => l.notes.includes("Point Defense"));
  if (pd.length > 0 || amsCount > 0) {
    const total = tidy(pd.reduce((s, l) => s + l.damage.short, 0) + amsCount * AERO_SPECIALS.pointDefense.perAms);
    add(make("PNT", [String(Math.ceil(total))]), `Short damage of the point-defense weapons plus 0.3 for each anti-missile system: ${fmt(total)}, rounded up`, AERO_SPECIALS.pointDefense.cite);
  }

  // Equipment abilities (probes, ECM, TAG and the rest) from the tables the 'Mech conversion uses.
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  const countOf = (list: string[]) => list.reduce((s, id) => s + (counts.get(id) ?? 0), 0);
  for (const e of EQUIPMENT_SPECIALS) {
    if (e.code === "AMS") continue;
    const n = countOf(e.ids);
    if (n === 0) continue;
    const times = n * (e.each ?? 1);
    if (e.count === "always") add(make(e.code, [String(times)]), e.because, e.cite);
    else if (e.count === "numberFromTwo") add(make(e.code, times >= 2 ? [String(times)] : []), e.because, e.cite);
    else add(make(e.code), e.because, e.cite);
    for (const also of ALSO_EARNS) if (also.from.some((id) => ids.includes(id))) for (const code2 of also.adds) add(make(code2), `${e.because} also earns it`, also.cite);
  }
  // Armor and engine abilities.
  const types = new Set([record.armor.type, ...Object.values(record.armor.patchwork ?? {})]);
  if (types.size === 1) {
    const rule = AERO_ARMOR_RULES.find((r) => r.armorType === record.armor.type);
    if (rule?.special) add(make(rule.special), `all armor is ${record.armor.type}`, rule.cite);
  }
  const engine = own(ENGINE_SPECIALS, record.engine.type);
  if (engine) add(make(engine.code), `${record.engine.type} engine`, engine.cite);
  const explosive = record.mounts.some((m) => {
    const id = m.equipmentId ?? "";
    return isAmmo(m, catalog) || EXPLOSIVE.weaponIds.includes(id) || EXPLOSIVE.items.includes(id) || EXPLOSIVE.weaponStems.some((s) => stemOf(id).includes(s));
  });
  if (!explosive) add(make("ENE"), "no ammunition or explosive component", AERO_SPECIALS.spc.cite);

  // Damage abilities, from the fighter's counted weapons (a large craft's abilities are per arc: see the findings).
  const state = result.heat;
  if (small && collected.lines.length > 0) {
    const counted = collected.lines.filter((l) => !(l.arc === "AF" || l.aft));
    const hs: HeatState = state ? { output: state.output, longOutput: state.longOutput, dissipation: state.dissipation, reduces: state.reduces, ovl: state.ovl } : { output: 0, longOutput: 0, dissipation: 0, reduces: false, ovl: false };
    const ability = (pick: (l: AeroWeaponLine) => RangeSet | null, own2: HeatState = hs) => {
      const sums = { short: 0, medium: 0, long: 0 };
      let any = false;
      for (const l of counted) {
        const r = pick(l);
        if (r === null) continue;
        any = true;
        for (const k of ["short", "medium", "long"] as const) sums[k] = tidy(sums[k] + r[k]);
      }
      return any ? (k: "short" | "medium" | "long") => heatModifiedDamage(sums[k], k, own2) ?? 0 : null;
    };
    for (const name of ["AC", "LRM", "SRM", "IATM"] as const) {
      const spec = DAMAGE_SPECIALS[name];
      const modified = ability((l) => (l.notes.includes(spec.note) ? (/\bMML\b/.test(l.tableRow) ? null : l.plain) : null));
      if (!modified || (spec.needsMedium && modified("medium") < 1)) continue;
      const finals = (["short", "medium", "long"] as const).map((k) => finalAbilityDamage(modified(k)));
      if (finals.every((d) => d === null)) continue;
      add(make(name, finals.map(dmg)), `${spec.note} weapons, heat-modified and rounded normally`, spec.cite);
    }
    const ifm = ability((l) => (l.notes.includes("Indirect Fire") ? l.plain : null));
    if (ifm) {
      const long = finalAbilityDamage(ifm("long"));
      if (long) add(make("IF", [dmg(long)]), "indirect-fire weapons: their Long-range damage", DAMAGE_SPECIALS.IF.cite);
    }
    const flak = counted.filter((l) => l.notes.includes("Flak"));
    if (flak.length > 0) {
      const output = tidy(flak.reduce((s, l) => s + l.heat, 0));
      const own3: HeatState = { ...hs, output, longOutput: output, reduces: state ? output - 4 > hs.dissipation : false };
      const m = ability((l) => (l.notes.includes("Flak") ? l.damage : null), own3);
      const finals = m ? (["short", "medium", "long"] as const).map((k) => finalAbilityDamage(m(k))) : [];
      if (finals.some((d) => d !== null)) add(make("FLK", finals.map(dmg)), "Flak weapons as a separate attack with their own heat", DAMAGE_SPECIALS.FLK.cite);
    }
    const rear = collected.lines.filter((l) => l.arc === "AF" || l.aft);
    if (rear.length > 0) {
      const output = tidy(rear.reduce((s, l) => s + l.heat, 0));
      const own3: HeatState = { ...hs, output, longOutput: output, reduces: state ? output - 4 > hs.dissipation : false };
      const sums = sumLines(rear);
      const finals = (["short", "medium", "long"] as const).map((k) => finalAbilityDamage(heatModifiedDamage(sums[k], k, own3) ?? 0));
      if (finals.some((d) => d !== null)) add(make("REAR", finals.map(dmg)), "rear-firing weapons as a separate attack with their own heat", DAMAGE_SPECIALS.REAR.cite);
    }
  } else if (large) {
    findings.push({ code: "arc-abilities", part: "damage abilities", message: "A large craft's AC, LRM, SRM, FLK and IF abilities are worked out for each arc on its card's SPE line; we do not work those out, so add them by hand.", cite: DAMAGE_SPECIALS.AC.cite });
  }
  if (result.heat?.ovl === true) add(make("OVL"), "its Long damage would drop by a whole point with the Long-range heat output", HEAT_PAGES.ovlAbility);
  return specials;
}

// ---- Role ----------------------------------------------------------------------------------------------------------------------------

function aeroRole(card: AsCard, code: AeroCode, record: AeroRecord, collected: Collected): AeroRoleResult {
  void collected;
  const transport = card.specials.filter((s) => TRANSPORT_CODES.includes(s.code));
  const cargoOk = (s: AsSpecial) => (s.code === "CT" ? Number.parseFloat(s.values[0] ?? "0") >= TRANSPORT_MIN_CARGO_TONS : true);
  if (transport.some(cargoOk)) return { role: "Transport", because: `it carries ${transport.map((s) => s.code).join(", ")} (a cargo bay counts only from ${String(TRANSPORT_MIN_CARGO_TONS)} tons)`, cite: AERO_PAGES.rolesMore };
  if (code !== "AF" && code !== "CF") return { role: null, because: "the book gives roles for fighters and transports only", cite: AERO_PAGES.roles };
  void record;
  const thrust = card.thrust ?? 0;
  const at = (d: AsDamage) => (d === null ? 0 : d.minimal ? 0.5 : d.value);
  const has = { short: at(card.damage.s) > 0, medium: at(card.damage.m) > 0, long: at(card.damage.l) > 0 };
  const fits = AERO_ROLES.filter((r) => thrust >= r.thrust.from && (r.thrust.to === null || thrust <= r.thrust.to) && has[r.range]);
  const reach = has.long ? "long" : has.medium ? "medium" : "short";
  const best = fits.find((r) => r.range === reach) ?? fits[0];
  if (!best) return { role: null, because: `no aerospace role fits Thrust ${fmt(thrust)} with its damage ranges`, cite: AERO_PAGES.roles };
  return { role: best.role, because: `Thrust ${fmt(thrust)} and damage out to ${reach} range${fits.length > 1 ? `; roles that fit: ${fits.map((f) => f.role).join(", ")}` : ""}`, cite: best.cite };
}

// ---- The draft -----------------------------------------------------------------------------------------------------------------------

/**
 * The draft the unit page opens from an aero conversion: whatever figures the conversion worked out, everything else as a blank card leaves it, so
 * the player checks it and saves. NOT OFFICIAL: that mark rests only on the Master Unit List. `source.values` keeps the card as converted.
 */
export function aeroConversionDraft(record: AeroRecord, conversion: AeroConversion, id: string, now: string): AsUnit {
  const blank = newAsUnit(id);
  const { card, source, ...rest } = conversion.unit;
  const whole: AsCard = { ...blank.card, ...card };
  return {
    ...blank,
    ...rest,
    id,
    card: whole,
    rulesLevel: record.rulesLevel,
    era: record.era,
    source: { ...blank.source, ...source, kind: "converted", ref: record.id, at: now, values: structuredClone(whole) },
  };
}

export type { CapitalClass };
