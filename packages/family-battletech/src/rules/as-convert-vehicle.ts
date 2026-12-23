// Converting a Classic Combat Vehicle to an Alpha Strike card (Alpha Strike Companion pp. 91-101, 116-133, errata v1.6): type CV,
// size, movement with its motive letter and TMM, armor, structure, weapon damage by range, the turret (TUR) and rear (REAR) attacks,
// the special abilities, a suggested role and the Point Value. Combat Vehicles do not track heat, so they have no heat step, no heat
// modification and no Overheat Value; their damage rounds up to whole numbers (0* under 0.5). Pure functions over the record and the
// catalog; nothing throws on a record it does not understand. The tables are in data/as-convert-vehicle.ts and data/as-convert.ts.
import { FAN_AS_WEAPON_TABLE, FAN_EXPLOSIVE_IDS, FAN_HEAT_WEAPONS, FAN_LRM_AMMO_IDS, FAN_WEAPON_ROW_OF, fanAmmoIds } from "../data/as-convert-fan";
import { fanGearSpecials } from "./as-convert-fan-gear";
import {
  AS_WEAPON_TABLE,
  ASC_PAGES,
  FIRE_CONTROL,
  MOVE,
  WEAPONS_IGNORED,
  WEAPONS_NOT_ADDED,
  WEAPON_ATTACHMENTS,
  WEAPON_PAGES,
  WEAPON_ROW_OF,
  WEAPON_RULES,
} from "../data/as-convert";
import type { AsWeaponRow, ConversionCite, DamageValue } from "../data/as-convert";
import {
  ALSO_EARNS,
  ARMOR_SPECIALS,
  ARTILLERY_CITE,
  ARTILLERY_CODES,
  CASE_RULE,
  DAMAGE_SPECIALS,
  ENGINE_SPECIALS,
  ENE_CITE,
  EQUIPMENT_SPECIALS,
  EXPLOSIVE,
  HEAT_RULE,
  HEAT_WEAPONS,
  INDUSTRIAL_ENV,
  LARGE,
  MELEE_CITE,
  MELEE_IDS,
  MHQ_CITE,
  CARGO_TRANSPORT,
  LIQUID_CARGO_CODE,
  LIQUID_CARGO_TRANSPORT,
  MHQ_ITEMS,
  OMNI_CITE,
  STEALTH_IDS,
} from "../data/as-convert-specials";
import { LAUNCHER_MUNITIONS, TARGETING_COMPUTER_IDS } from "../data/bv";
import { VEHICLE_ARMOR_RULES, VEHICLE_ARMOR_SPECIALS, VEHICLE_CITES, VEHICLE_MOVE_CODES, VEHICLE_TYPE } from "../data/as-convert-vehicle";
import { convertSize, finalAbilityDamage, finalDamage, tmmOf } from "./as-convert";
import type { Finding, MechConversion, PartialAsUnit, RangeSet, Step, WeaponDamage, WeaponLine, Working } from "./as-convert";
import type { Catalog, EquipmentRow } from "./catalog";
import { loadedAsOf, loadedShots } from "./megamek/munitions";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { armorLocations, structurePoints } from "./vehicle/vehicle";
import { formatDamage, formatSpecial } from "./as-unit";
import { CONVERSION_WORKING, hasConversionGear } from "./as-convert-transformable";
import { TANDEM_ROTOR_CODE } from "./atmosphere";

const TANDEM_ROTOR_ID = "tandem-rotor-is";
const TANDEM_ROTOR_CITE = { book: "Salvage Rights Archive Team: house rule, thin atmosphere", page: 1, checked: "text" as const };
import type { AsDamage, AsSpecial } from "./as-unit";
import { own, roundHalfUp, stemOf, tidy } from "./walk";

const RANGES = ["short", "medium", "long"] as const;
type RangeName = (typeof RANGES)[number];
const RANGE_LABEL: Record<RangeName, string> = { short: "Short", medium: "Medium", long: "Long" };
const ZERO = (): RangeSet => ({ short: 0, medium: 0, long: 0, extreme: 0 });
const fmt = (x: number) => String(tidy(x));
const dmgText = (d: AsDamage) => formatDamage(d);

/** One equipment item of a Combat Vehicle with its catalog row. */
interface VehicleItem {
  mount: VehicleMount;
  row: EquipmentRow;
}

function vehicleItems(record: VehicleRecord, catalog: Catalog): { items: VehicleItem[]; unknown: VehicleMount[] } {
  const items: VehicleItem[] = [];
  const unknown: VehicleMount[] = [];
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : (catalog.rowFor(mount.equipmentId, record.editionId) ?? catalog.byId(mount.equipmentId));
    if (row === undefined) unknown.push(mount);
    else items.push({ mount, row });
  }
  return { items, unknown };
}

// ---- Type, size, movement, armor and structure ------------------------------------------------------------------------------------

export function convertVehicleType(): Step<string> {
  return {
    value: VEHICLE_TYPE.code,
    working: [{ step: "type", rule: "unit type by kind of unit", detail: VEHICLE_TYPE.name + " is " + VEHICLE_TYPE.code, cite: VEHICLE_TYPE.cite }],
    findings: [],
  };
}

export interface VehicleMovementResult {
  move: { inches: number; mode: string }[];
  tmm: number;
}

export function convertVehicleMovement(record: VehicleRecord, catalog: Catalog): Step<VehicleMovementResult> {
  const working: Working[] = [];
  const findings: Finding[] = [];
  const fail = (finding: Finding): Step<VehicleMovementResult> => ({ value: null, working, findings: [finding] });
  const row = own(VEHICLE_MOVE_CODES, record.motive);
  if (row === undefined) return fail({ code: "motive", part: record.motive, message: "The book's Movement Mode Table has no code for this motive type.", cite: VEHICLE_CITES.movement });
  if (!(record.cruise > 0)) return fail({ code: "cruise", part: "Cruising MP", message: "The Cruising MP is not a positive number, so there is no Move.", cite: VEHICLE_CITES.movement });

  const { items, unknown } = vehicleItems(record, catalog);
  if (unknown.length > 0) findings.push({ code: "unknown-mount", part: unknown.map((m) => m.name).join(", "), message: "Our catalog does not know these items, so any movement equipment among them is not counted." });

  let cruise = record.cruise;
  const boosters = items.filter((i) => stemOf(i.row.id) === "supercharger" || (record.motive === "vtol" && stemOf(i.row.id) === "vtol-jet-booster")).length;
  if (boosters > 0) {
    const boosted = roundHalfUp(cruise * MOVE.boost.one);
    working.push({ step: "movement", rule: record.motive === "vtol" ? "VTOL Jet Booster treated as a supercharger" : "engine supercharger", detail: `${String(cruise)} x ${String(MOVE.boost.one)} = ${String(boosted)} MP`, cite: MOVE.boost.cite });
    cruise = boosted;
  }
  const patchwork = Object.values(record.levelThree?.patchwork ?? {});
  const hardened = record.armor.type === "hardened" || patchwork.includes("hardened");
  if (hardened) {
    const reduced = Math.max(0, cruise - MOVE.hardenedArmorMP.value);
    working.push({ step: "movement", rule: "Hardened Armor reduces the Cruising MP by 1", detail: `${String(cruise)} - ${String(MOVE.hardenedArmorMP.value)} = ${String(reduced)} MP`, cite: VEHICLE_CITES.penalties });
    cruise = reduced;
  }

  let inches = cruise * MOVE.inchesPerMP.value;
  working.push({ step: "movement", rule: "Cruising MP, 2 inches each", detail: `${String(cruise)} MP, ${String(inches)} in, mode ${row.code} (${row.name})`, cite: VEHICLE_CITES.movement });
  const step = MOVE.roundUpTo.value;
  const rounded = Math.ceil(tidy(inches / step)) * step;
  if (rounded !== inches) {
    working.push({ step: "movement", rule: "Move rounds up to the next 2 inches", detail: `${String(inches)} to ${String(rounded)} in`, cite: VEHICLE_CITES.roundMove });
    inches = rounded;
  }
  const tmm = tmmOf(inches);
  working.push({ step: "tmm", rule: "TMM from the vehicle's Move", detail: `${String(inches)} in gives +${String(tmm)}`, cite: ASC_PAGES.tmm });
  return { value: { move: [{ inches, mode: row.code }], tmm }, working, findings };
}

export function convertVehicleArmor(record: VehicleRecord): Step<number> {
  const type = record.armor.type;
  const rule = VEHICLE_ARMOR_RULES.find((r) => r.armorType === type);
  if (rule === undefined) return { value: null, working: [], findings: [{ code: "armor-type", part: type, message: "The book has no conversion rule for this armor type.", cite: VEHICLE_CITES.armor }] };
  const locs = armorLocations(record);
  const factor = locs.reduce((sum, loc) => sum + (record.armor.points[loc] ?? 0), 0);
  const working: Working[] = [{ step: "armor", rule: "armor factor: every armor point on every location", detail: locs.map((loc) => `${loc} ${String(record.armor.points[loc] ?? 0)}`).join(", ") + ` = ${String(factor)}`, cite: VEHICLE_CITES.armor }];
  let adjusted = tidy(factor * rule.multiplier);
  if (rule.round === "up") adjusted = Math.ceil(adjusted);
  else if (rule.round === "normal") adjusted = roundHalfUp(adjusted);
  if (rule.multiplier !== 1) {
    working.push({ step: "armor", rule: `${type} armor changes the factor${rule.round === "none" ? "" : rule.round === "up" ? ", rounded up" : ", rounded normally"}`, detail: `${String(factor)} x ${String(rule.multiplier)} = ${String(adjusted)}`, cite: rule.cite });
  }
  const value = roundHalfUp(adjusted / 30);
  working.push({ step: "armor", rule: "divide by 30, round normally", detail: `${String(adjusted)} / 30 = ${String(value)}`, cite: VEHICLE_CITES.armor });
  return { value, working, findings: [] };
}

export function convertVehicleStructure(record: VehicleRecord): Step<number> {
  if (!(record.tons > 0)) return { value: null, working: [], findings: [{ code: "tons", part: "weight", message: "The weight is not a positive number of tons, so there is no structure.", cite: VEHICLE_CITES.structure }] };
  const perLocation = structurePoints(record) * (record.levelThree?.reinforced === true ? 2 : 1);
  const locs = armorLocations(record);
  const total = perLocation * locs.length;
  const value = Math.ceil(tidy(total / 10));
  const working: Working[] = [
    { step: "structure", rule: "Combat Vehicle structure: 1 point per hit location for every 10 tons, rounded up; sum every location; divide by 10, round up", detail: `${String(perLocation)} per location x ${String(locs.length)} locations (${locs.join(", ")}) = ${String(total)}; ${String(total)} / 10 = ${String(value)}`, cite: VEHICLE_CITES.structure },
  ];
  return { value, working, findings: [] };
}

// ---- Weapons, damage, TUR and REAR -------------------------------------------------------------------------------------------------

/** A weapon line of a vehicle, with where it sits so the turret and rear attacks can use it. */
export interface VehicleLine extends WeaponLine {
  location: string;
  turret: boolean;
  sponson: boolean;
}

export interface VehicleWeaponDamage extends Omit<WeaponDamage, "lines" | "all"> {
  lines: VehicleLine[];
  all: VehicleLine[];
  turret: VehicleLine[];
  /** The forward and turret lines; the base attack values and specials except REAR read these. */
  forward: VehicleLine[];
}

// The book's rows, then our rows for fan-made weapons (data/as-convert-fan.ts), which it does not list.
const TABLE = new Map<string, AsWeaponRow>([...AS_WEAPON_TABLE, ...FAN_AS_WEAPON_TABLE].map((r) => [`${r.tech}/${r.name}`, r]));
const ROW_OF = new Map([...WEAPON_ROW_OF, ...FAN_WEAPON_ROW_OF].map((r) => [r.id, r]));
const NOT_ADDED = new Map(WEAPONS_NOT_ADDED.flatMap((g) => g.ids.map((id) => [id, g] as const)));
const MML_ID = /^mml-(\d+)-(is|clan)$/;
const TURRET_LOCATIONS = new Set(["t", "t2", "ch"]);
const SPONSON_LOCATIONS = new Set(["sl", "sr"]);

function cell(value: DamageValue, level: number): number | null {
  if (value === null) return 0;
  if (typeof value === "number") return level === 0 ? value : null;
  return value[level] ?? null;
}

const upToTenth = (x: number) => tidy(Math.ceil(tidy(x * 10)) / 10);
const sumRanges = (values: RangeSet[]): RangeSet => {
  const total = ZERO();
  for (const v of values) for (const r of ["short", "medium", "long", "extreme"] as const) total[r] = tidy(total[r] + v[r]);
  return total;
};

function ammoIdsFor(weaponId: string): string[] {
  const tech = /-(is|clan)$/.exec(weaponId)?.[1] ?? "is";
  const stem = stemOf(weaponId).replace(/-lsw$/, "");
  const lb = /^lb-(\d+)-x-ac$/.exec(stem);
  if (lb) return [`ammo-lb-${lb[1]}-x-${tech}`, `ammo-lb-${lb[1]}-x-cluster-${tech}`];
  return [`ammo-${stem}-${tech}`, `ammo-${stem}-half-${tech}`, ...fanAmmoIds(weaponId)];
}

const shotsOf = (item: VehicleItem): number | undefined => item.row.shots ?? (item.row.shotsPerTon === undefined ? undefined : item.row.shotsPerTon * (item.mount.amount ?? 1));

export function convertVehicleWeapons(record: VehicleRecord, catalog: Catalog): Step<VehicleWeaponDamage> {
  const working: Working[] = [];
  const findings: Finding[] = [];
  const blockers: Finding[] = [];
  const block = (finding: Finding) => {
    blockers.push(finding);
  };
  const result = (value: VehicleWeaponDamage | null): Step<VehicleWeaponDamage> => ({ value: blockers.length > 0 ? null : value, working, findings: [...blockers, ...findings] });

  const { items, unknown } = vehicleItems(record, catalog);
  for (const mount of unknown) block({ code: "unknown-mount", part: mount.name, message: "Our catalog does not know this item, so we cannot tell whether it is a weapon and cannot count its damage.", cite: WEAPON_PAGES.other });

  interface Candidate {
    item: VehicleItem;
    row: AsWeaponRow;
    level: number;
    fireControl?: string;
    attachment?: string;
  }
  const weapons: Candidate[] = [];
  for (const item of items) {
    if (item.row.kind !== "weapon") continue;
    const id = item.row.id;
    const notAdded = NOT_ADDED.get(id);
    if (notAdded) {
      working.push({ step: "weapons", rule: `${item.mount.name} is not added to the attack values`, detail: `it belongs to ${notAdded.ability}`, cite: notAdded.cite });
      continue;
    }
    if (WEAPONS_IGNORED.includes(id)) {
      working.push({ step: "weapons", rule: `${item.mount.name} has no damage and no ability in the book`, detail: "an item the tables do not list and no other rule accounts for is ignored", cite: WEAPON_PAGES.other });
      continue;
    }
    const entry = ROW_OF.get(id);
    const row = entry && TABLE.get(`${entry.tech}/${entry.name}`);
    if (!row) {
      block({ code: "no-table-row", part: item.mount.name, message: "The book's weapon tables list no row we can match to this weapon, so its damage cannot be placed.", cite: WEAPON_PAGES.tablesIntro });
      continue;
    }
    weapons.push({ item, row, level: 0 });
  }

  const hostFor = (mount: VehicleMount, fits: (c: Candidate) => boolean, taken: Set<string>): Candidate | "ambiguous" | undefined => {
    const near = weapons.filter((c) => c.item.mount.location === mount.location && fits(c) && !taken.has(c.item.mount.id));
    if (near.length === 0) return undefined;
    return near.every((c) => c.item.row.id === near[0]!.item.row.id) ? near[0] : "ambiguous";
  };
  const taken = new Set<string>();
  for (const item of items) {
    const attachment = WEAPON_ATTACHMENTS.find((a) => a.itemIds.includes(item.row.id));
    if (!attachment) continue;
    const host = hostFor(item.mount, (c) => attachment.hosts.includes(c.row.name), taken);
    if (host === "ambiguous") block({ code: "attachment-host", part: item.mount.name, message: "More than one different weapon in its location could be its host, so we cannot tell which row of the table it changes.", cite: WEAPON_PAGES.tablesIntro });
    else if (host === undefined || !attachment.hosts.includes(host.row.name)) findings.push({ code: "attachment-alone", part: item.mount.name, message: "No weapon it works with is in its location, so it changes nothing here.", cite: WEAPON_PAGES.tablesIntro });
    else {
      const next = TABLE.get(`${host.row.tech}/${host.row.name}${attachment.suffix}`);
      if (!next) block({ code: "no-table-row", part: `${host.item.mount.name} with ${item.mount.name}`, message: "The book's tables have no row for this weapon with this attachment.", cite: WEAPON_PAGES.tablesIntro });
      else {
        taken.add(host.item.mount.id);
        working.push({ step: "weapons", rule: `${item.mount.name} changes the row of ${host.item.mount.name}`, detail: `${host.row.name} becomes ${next.name}`, cite: next.cite });
        host.row = next;
        host.attachment = item.mount.name;
      }
    }
  }
  const fcTaken = new Set<string>();
  for (const item of items) {
    const fc = own(FIRE_CONTROL, item.row.id);
    if (!fc) continue;
    const fits = (c: Candidate) => (fc.fits === "mrm" ? c.row.name.startsWith("MRM") : !c.row.name.startsWith("MRM") && Array.isArray(c.row.short));
    // With as many systems as launchers in the location, each launcher has one, so it does not matter which is whose.
    const free = weapons.filter((c) => c.item.mount.location === item.mount.location && fits(c));
    const oneEach = free.length > 0 && items.filter((i) => i.row.id === item.row.id && i.mount.location === item.mount.location).length >= free.length;
    const host = oneEach ? free.find((c) => !fcTaken.has(c.item.mount.id)) : hostFor(item.mount, fits, fcTaken);
    if (host === "ambiguous") block({ code: "fire-control-host", part: item.mount.name, message: "More than one different launcher in its location could be the one it serves, so we cannot tell which one gets the higher value.", cite: WEAPON_PAGES.missiles });
    else if (host === undefined || !fits(host)) findings.push({ code: "fire-control-alone", part: item.mount.name, message: "No launcher it serves is in its location, so it changes nothing here.", cite: WEAPON_PAGES.missiles });
    else {
      const value = cell(host.row.short, fc.index);
      if (value === null) block({ code: "fire-control-value", part: `${host.item.mount.name} with ${item.mount.name}`, message: "The table gives this launcher no value for this fire-control system.", cite: host.row.cite });
      else {
        fcTaken.add(host.item.mount.id);
        host.level = fc.index;
        host.fireControl = item.mount.name;
      }
    }
  }

  const hasTc = items.some((i) => TARGETING_COMPUTER_IDS.includes(i.row.id));
  const ammoItems = items.filter((i) => i.row.kind === "ammunition");
  // A bin of a special munition that says which launcher it is loaded for holds that launcher's shots. Artemis-capable rounds are standard rounds (TechManual p. 303), so
  // for them the one launcher they fit is enough.
  const loadedFor = (a: VehicleItem): string | undefined =>
    a.row.feeds === undefined ? undefined : (a.mount.loadedAs ?? (LAUNCHER_MUNITIONS.stems.includes(stemOf(a.row.id)) ? loadedAsOf(a.mount, a.row, record, catalog)?.id : undefined));
  const counted = new Map<string, number>();
  for (const c of weapons) counted.set(c.item.row.id, (counted.get(c.item.row.id) ?? 0) + 1);

  const ammoFactor = (c: Candidate): { factor: number; detail: string } | null => {
    const { row, item } = c;
    const needsAmmo = (row.section === "ballistic" || row.section === "missile") && !row.name.includes("Rocket Launcher");
    if (!needsAmmo) return { factor: 1, detail: "" };
    const id = item.row.id;
    const count = counted.get(id) ?? 1;
    const mml = MML_ID.exec(id);
    const feeders = (ids: string[]) => ammoItems.filter((a) => ids.includes(loadedFor(a) ?? a.row.id));
    const known = (ids: string[]) => ids.some((x) => catalog.byId(x) !== undefined);
    const ids = mml ? [`ammo-mml-${mml[1]}-lrm-${mml[2]}`, `ammo-mml-${mml[1]}-srm-${mml[2]}`] : ammoIdsFor(id);
    if (!known(ids)) {
      block({ code: "no-ammunition-row", part: item.mount.name, message: "Our catalog has no ammunition row for this weapon, so we cannot count its shots for the ammunition rule.", cite: WEAPON_RULES.ammunition.cite });
      return null;
    }
    const sum = (list: VehicleItem[]): number | undefined => list.reduce<number | undefined>((s, a) => { const as = loadedFor(a); const n = as === undefined ? shotsOf(a) : loadedShots(a.row, catalog.byId(as), a.mount.amount ?? 1); return s === undefined || n === undefined ? undefined : s + n; }, 0);
    let shots: number | undefined;
    let shotsText: string;
    if (mml) {
      const lrm = sum(feeders([ids[0]!]));
      const srm = sum(feeders([ids[1]!]));
      shots = lrm === undefined || srm === undefined ? undefined : Math.floor((lrm + srm) / 2);
      shotsText = `(${String(lrm)} + ${String(srm)}) / 2 rounded down = ${String(shots)} shots`;
    } else {
      shots = sum(feeders(ids));
      shotsText = `${String(shots)} shots`;
    }
    if (shots === undefined) {
      block({ code: "ammunition-shots", part: item.mount.name, message: "Our catalog gives no shot count for this weapon's ammunition, so the ammunition rule cannot be applied.", cite: WEAPON_RULES.ammunition.cite });
      return null;
    }
    // Our own LRM rounds count as shots, as on a 'Mech (rules/as-convert.ts).
    const ours = id.startsWith("lrm-") && [...counted.keys()].filter((x) => x.startsWith("lrm-")).length === 1 ? feeders([...FAN_LRM_AMMO_IDS]) : [];
    if (ours.length > 0) {
      shots += ours.reduce((s, a) => s + (catalog.byId(ids[0]!)?.shotsPerTon ?? 0) * (a.mount.amount ?? 1), 0);
      shotsText = `${String(shots)} shots`;
    }
    const need = /^(Prototype )?Ultra/.test(row.name) ? WEAPON_RULES.ammunition.ultraShots : /^Rotary/.test(row.name) ? WEAPON_RULES.ammunition.rotaryShots : WEAPON_RULES.ammunition.shots;
    const per = shots / count;
    return per < need
      ? { factor: WEAPON_RULES.ammunition.multiplier, detail: `${shotsText} for ${String(count)} weapon${count === 1 ? "" : "s"} = ${fmt(per)} each, fewer than ${String(need)}` }
      : { factor: 1, detail: `${shotsText} for ${String(count)} weapon${count === 1 ? "" : "s"} = ${fmt(per)} each, ${String(need)} or more` };
  };

  const lines: VehicleLine[] = [];
  for (const c of weapons) {
    const { row, item } = c;
    const base = ZERO();
    let missing = false;
    for (const range of ["short", "medium", "long", "extreme"] as const) {
      const v = cell(row[range], c.level);
      if (v === null) missing = true;
      else base[range] = v;
    }
    if (missing) {
      block({ code: "fire-control-value", part: item.mount.name, message: "The table gives this launcher no value for the fire-control system it carries.", cite: row.cite });
      continue;
    }
    const factors: WeaponLine["factors"] = [];
    const ammo = ammoFactor(c);
    if (ammo === null) continue;
    if (ammo.factor !== 1) factors.push({ label: "too few shots", factor: ammo.factor });
    if (hasTc && row.tc) factors.push({ label: "targeting computer", factor: WEAPON_RULES.targetingComputer.multiplier });
    const damage = ZERO();
    for (const range of ["short", "medium", "long", "extreme"] as const) damage[range] = tidy(factors.reduce((x, f) => x * f.factor, base[range]));
    const location = item.mount.location;
    const rear = location === "b";
    const turret = TURRET_LOCATIONS.has(location);
    const sponson = SPONSON_LOCATIONS.has(location);
    const tableRow = `${row.tech === "clan" ? "Clan" : "Inner Sphere"}: ${row.name}`;
    const noHeat = /\bOS\b/.test(item.row.type ?? "") || row.name.includes("Rocket Launcher");
    const plain = ZERO();
    for (const range of ["short", "medium", "long", "extreme"] as const) plain[range] = tidy(factors.reduce((x, f) => x * f.factor, cell(row[range], 0) ?? base[range]));
    const line: VehicleLine = { mountId: item.mount.id, name: item.mount.name, tableRow, rear, location, turret, sponson, base, factors, damage, heat: noHeat ? 0 : row.heat, notes: row.notes, plain, cite: row.cite };
    lines.push(line);
    const parts = [`${fmt(base.short)}/${fmt(base.medium)}/${fmt(base.long)}/${fmt(base.extreme)}${c.fireControl ? ` with ${c.fireControl}` : ""}`];
    for (const f of factors) parts.push(`x ${String(f.factor)} ${f.label}`);
    if (ammo.detail) parts.push(`(${ammo.detail})`);
    if (item.row.techBase !== record.techBase && record.techBase !== "mixed") parts.push("(a weapon of the other technology base: its own table)");
    working.push({
      step: "weapons",
      rule: `${item.mount.name}${rear ? " (rear)" : turret ? " (turret)" : ""}: ${tableRow}${"errata" in row.cite && row.cite.errata ? " (errata v1.6)" : ""}`,
      detail: factors.length > 0 || ammo.detail ? `${parts.join(" ")} = ${fmt(damage.short)}/${fmt(damage.medium)}/${fmt(damage.long)}/${fmt(damage.extreme)}` : `${parts[0]!} (short/medium/long/extreme)`,
      cite: row.cite,
    });
  }

  const forward = lines.filter((l) => !l.rear);
  const rear = lines.filter((l) => l.rear);
  const subtotal = sumRanges(forward.map((l) => l.damage));
  if (rear.length > 0) working.push({ step: "weapons", rule: "rear-facing weapons are not counted in the base attack values", detail: `${fmt(subtotal.short)}/${fmt(subtotal.medium)}/${fmt(subtotal.long)} forward; the rear ones may earn the REAR special`, cite: WEAPON_PAGES.arcs });
  const roundedUp = ZERO();
  for (const range of ["short", "medium", "long", "extreme"] as const) roundedUp[range] = upToTenth(subtotal[range]);
  for (const range of RANGES) working.push({ step: "weapons", rule: `damage subtotal at ${RANGE_LABEL[range]}`, detail: `${String(forward.length)} forward weapon${forward.length === 1 ? "" : "s"}: ${fmt(subtotal[range])}`, cite: WEAPON_PAGES.tablesIntro });

  return result({
    arc: "front",
    lines: forward,
    all: lines,
    forward,
    turret: forward.filter((l) => l.turret),
    subtotal,
    roundedUp,
  });
}

// ---- All of the vehicle conversion -------------------------------------------------------------------------------------------------

export interface VehicleConversion extends MechConversion {
  weapons: VehicleWeaponDamage | null;
}

export function convertVehicle(record: VehicleRecord, catalog: Catalog): VehicleConversion {
  const type = convertVehicleType();
  const size = convertSize(record);
  const movement = convertVehicleMovement(record, catalog);
  const armor = convertVehicleArmor(record);
  const structure = convertVehicleStructure(record);
  const weapons = convertVehicleWeapons(record, catalog);
  const unit: PartialAsUnit = {
    schema: 1,
    kind: "as-unit",
    name: { chassis: record.name.chassis, model: record.name.model },
    techBase: record.techBase,
    year: record.year,
    card: {},
    source: { kind: "converted", ref: record.id, credit: "Converted from a Classic record in this app" },
  };
  if (type.value !== null) unit.card.type = type.value;
  if (size.value !== null) unit.card.size = size.value;
  if (movement.value !== null) {
    unit.card.move = movement.value.move;
    unit.card.tmm = movement.value.tmm;
  }
  if (armor.value !== null) unit.card.armor = armor.value;
  if (structure.value !== null) unit.card.structure = structure.value;
  unit.card.ov = 0;
  if (weapons.value !== null) {
    const d = weapons.value.subtotal;
    unit.card.damage = { s: finalDamage(d.short), m: finalDamage(d.medium), l: finalDamage(d.long) };
  }
  const working = [type, size, movement, armor, structure, weapons].flatMap((s) => s.working);
  const findings = [type, size, movement, armor, structure, weapons].flatMap((s) => s.findings);
  return {
    unit,
    pending: ["specials", "role", "pv"],
    earned: {},
    weapons: weapons.value,
    heat: null,
    working,
    findings: dedupe(findings),
  };
}

// ---- Special abilities ------------------------------------------------------------------------------------------------------------

const make = (code: string, values: string[] = [], inner?: AsSpecial[]): AsSpecial => {
  const special: AsSpecial = { code, values, raw: "", ...(inner === undefined ? {} : { inner }) };
  return { ...special, raw: formatSpecial(special) };
};

const AMS_STEMS = ["ams", "laser-anti-missile-system", "risc-advanced-point-defense-system"];

function explosiveComponents(items: VehicleItem[]): string[] {
  const out: string[] = [];
  for (const i of items) {
    const id = i.row.id;
    if (i.row.kind === "ammunition") {
      if (!EXPLOSIVE.ammoNot.some((s) => id.includes(s))) out.push(i.mount.name);
    } else if (EXPLOSIVE.weaponStems.some((s) => id.includes(s)) || EXPLOSIVE.weaponIds.includes(id) || EXPLOSIVE.items.includes(id) || FAN_EXPLOSIVE_IDS.includes(id)) {
      out.push(i.mount.name);
    }
  }
  return out;
}

/** A damage ability's values from a set of lines, with no heat modification: the sum before rounding is tested for Medium needs, and
 * the final values round normally (ASC pp. 116, 120, 126, 130, 131). */
function abilityForVehicle(code: string, list: VehicleLine[], pick: (l: VehicleLine) => RangeSet | null): { finals: AsDamage[] } | null {
  const spec = own(DAMAGE_SPECIALS, code);
  if (spec === undefined) return null;
  const sums = { short: 0, medium: 0, long: 0 };
  let any = false;
  for (const l of list) {
    const r = pick(l);
    if (r === null) continue;
    any = true;
    for (const k of RANGES) sums[k] = tidy(sums[k] + r[k]);
  }
  if (!any) return null;
  if ("needsMedium" in spec && spec.needsMedium && sums.medium < 1) return null;
  const finals = RANGES.map((k) => finalAbilityDamage(sums[k]));
  if (finals.every((d) => d === null)) return null;
  return { finals };
}

function pickFor(code: string, l: VehicleLine): RangeSet | null {
  const spec = own(DAMAGE_SPECIALS, code);
  if (spec === undefined) return null;
  if (!("note" in spec)) return null;
  if (!l.notes.includes(spec.note)) return null;
  if (/\bMML\b/.test(l.tableRow)) {
    if (code === "LRM") return { short: 0, medium: tidy(l.plain.medium / 2), long: l.plain.long, extreme: 0 };
    if (code === "SRM") return { short: l.plain.short, medium: tidy(l.plain.medium / 2), long: 0, extreme: 0 };
  }
  if (code === "FLK") return l.damage;
  return l.plain;
}

export function convertVehicleSpecials(record: VehicleRecord, catalog: Catalog, conversion: MechConversion): Step<AsSpecial[]> {
  const working: Working[] = [];
  const findings: Finding[] = [];
  const earned = new Map<string, { special: AsSpecial; because: string; cite: ConversionCite }>();
  const add = (special: AsSpecial, because: string, cite: ConversionCite) => {
    if (earned.has(special.code)) return;
    earned.set(special.code, { special, because, cite });
    working.push({ step: "special", rule: `${special.raw}: ${because}`, detail: "", cite });
  };
  const { items, unknown } = vehicleItems(record, catalog);
  const count = (ids: string[]) => items.filter((i) => ids.includes(i.row.id)).length;
  const hasAny = (ids: string[]) => count(ids) > 0;
  const card = conversion.unit.card;

  // ---- Equipment tables ----
  for (const entry of EQUIPMENT_SPECIALS) {
    const n = count(entry.ids);
    if (n === 0) continue;
    if (entry.count === "always") add(make(entry.code, [fmt(n * (entry.each ?? 1))]), entry.because, entry.cite);
    else if (entry.count === "numberFromTwo") add(make(entry.code, n >= 2 ? [String(n)] : []), entry.because, entry.cite);
    else add(make(entry.code), entry.because, entry.cite);
  }
  for (const also of ALSO_EARNS) {
    if (!hasAny(also.from)) continue;
    for (const code of also.adds) add(make(code), `it comes with the equipment that earns it (${also.from[0] ?? ""})`, also.cite);
  }
  if (hasAny(MELEE_IDS)) add(make("MEL"), "a melee item (having more than one adds nothing)", MELEE_CITE);
  if (hasAny(STEALTH_IDS)) add(make("STL"), "a stealth system", ARMOR_SPECIALS.stealth!.cite);
  // The fan-made tandem rotor (docs/house-rule-thin-atmosphere.md): our own ability, which thin-air play reads.
  if (record.motive === "vtol" && hasAny([TANDEM_ROTOR_ID])) add(make(TANDEM_ROTOR_CODE), "a fan-made tandem rotor: it loses 2 inches of Move in thin air instead of 4", TANDEM_ROTOR_CITE);
  if (hasConversionGear(record)) {
    add(make("CONV"), "fan-made Conversion Gear: the card uses the unofficial transformable rules", CONVERSION_WORKING.cite);
  }

  for (const e of fanGearSpecials(count)) add(make(e.code, e.values), e.because, e.cite);
  if (count(["vacuum-sealing-is", "vacuum-sealing-clan"]) > 0) add(make("SEAL"), "environmental sealing", INDUSTRIAL_ENV.cite);
  // As for a sealed IndustrialMech: with an engine that needs no air it works in a vacuum.
  if (count(["vehicle-environmental-sealing-is", "vacuum-sealing-is", "vacuum-sealing-clan"]) > 0 && INDUSTRIAL_ENV.soaEngines.includes(record.engine.type)) add(make("SOA"), "sealing and a fusion, fission or fuel cell engine", INDUSTRIAL_ENV.soa);

  // ---- Armor, engine, size, Omni ----
  const armorType = record.armor.type;
  const armorSpecial = Object.hasOwn(VEHICLE_ARMOR_SPECIALS, armorType) ? VEHICLE_ARMOR_SPECIALS[armorType] : Object.hasOwn(ARMOR_SPECIALS, armorType) ? ARMOR_SPECIALS[armorType] : undefined;
  if (armorSpecial) {
    if (armorSpecial.code === "BAR" && (card.armor ?? 0) === 0) working.push({ step: "special", rule: "no BAR: a unit with 0 Armor does not receive it", detail: "", cite: VEHICLE_CITES.armor });
    else add(make(armorSpecial.code), `${armorType} armor`, armorSpecial.cite);
  }
  const engine = Object.hasOwn(ENGINE_SPECIALS, record.engine.type) ? ENGINE_SPECIALS[record.engine.type] : undefined;
  if (engine) add(make(engine.code), `${record.engine.type} engine`, engine.cite);
  if (record.tons > LARGE.overTons) {
    add(make(LARGE.code), `a Combat Vehicle over ${String(LARGE.overTons)} tons`, LARGE.cite);
    findings.push({ code: "superheavy-lg", part: "superheavy vehicle", message: "The Companion errata (v1.6) removes the asterisk that gave a superheavy unit the LG special, but Alpha Strike: Commander's Edition still shows one as Size 4 with LG, so we keep LG.", cite: LARGE.cite });
  }
  if (record.omni !== undefined) add(make("OMNI"), "an OmniVehicle", OMNI_CITE);
  if (hasAny(["armored-motive-system-is", "armored-motive-system-clan"])) add(make("ARS"), "an Armored Motive System", VEHICLE_CITES.armoredMotive);
  if (hasAny(["armored-component-is", "armored-component-clan"])) add(make("ARM"), "an Armored Component", VEHICLE_CITES.armoredComponent);
  if (hasAny(["trailer-hitch-is", "trailer-hitch-clan"]) || (record.quirks ?? []).some((q) => String((q as { id?: unknown }).id ?? q).includes("trailer"))) add(make("HTC"), "a Trailer Hitch", VEHICLE_CITES.trailerHitch);

  // Infantry Transport: the tons devoted to infantry compartments or bays (p. 125).
  const infantryTons = items
    .filter((i) => stemOf(i.row.id) === "compartment-infantry" || stemOf(i.row.id).startsWith("bay-infantry") || stemOf(i.row.id).startsWith("bay-battle-armor"))
    .reduce((sum, i) => sum + (i.mount.amount ?? 0), 0);
  if (infantryTons >= 1) add(make("IT", [fmt(infantryTons)]), `${fmt(infantryTons)} tons devoted to infantry transport`, VEHICLE_CITES.infantryTransport);

  // Cargo Transport (p. 122): the tons of cargo space.
  const cargo = items.reduce((sum, i) => sum + ((CARGO_TRANSPORT.byAmount as readonly string[]).includes(i.row.id) ? (i.mount.amount ?? 0) : (CARGO_TRANSPORT.containers as readonly string[]).includes(i.row.id) ? CARGO_TRANSPORT.containerTons : 0), 0);
  if (tidy(cargo) > 0) add(make("CT", [fmt(cargo)]), `${fmt(cargo)} tons of cargo space`, CARGO_TRANSPORT.cite);
  const liquid = items.reduce((sum, i) => sum + ((LIQUID_CARGO_TRANSPORT.ids as readonly string[]).includes(i.row.id) ? (i.mount.amount ?? 0) : 0), 0);
  if (tidy(liquid) > 0) add(make(LIQUID_CARGO_CODE, [fmt(liquid)]), `${fmt(liquid)} tons of liquid cargo space (the team's LCT)`, LIQUID_CARGO_TRANSPORT.cite);

  // Mobile headquarters (p. 127): the points of the listed items, rounded down.
  const mhq = MHQ_ITEMS.reduce((sum, entry) => sum + items.filter((i) => entry.ids.includes(i.row.id)).reduce((s, i) => s + entry.points * (entry.perTon ? (i.mount.amount ?? 0) : 1), 0), 0);
  if (Math.floor(tidy(mhq)) >= 1) add(make("MHQ", [String(Math.floor(tidy(mhq)))]), `${fmt(mhq)} points of mobile headquarters equipment, rounded down`, MHQ_CITE);

  // ---- Explosive components: CASE and ENE ----
  const explosive = explosiveComponents(items);
  const listsCase = hasAny(CASE_RULE.ids);
  if (record.techBase === "clan") {
    if (explosive.length > 0) add(make("CASE"), `a Clan unit with explosive components (${explosive[0] ?? ""})`, CASE_RULE.cite);
  } else if (listsCase) {
    add(make("CASE"), "it lists CASE", CASE_RULE.cite);
    if (record.techBase === "mixed") findings.push({ code: "case-mixed", part: "mixed technology", message: "A mixed-technology unit might also get CASE for Clan explosive components; the book does not say how to tell, so we gave it only for a CASE item.", cite: CASE_RULE.cite });
  }
  if (explosive.length === 0 && unknown.length === 0) add(make("ENE"), "no explosive components", ENE_CITE);

  // ---- Heat-generating weapons (HT applies even to a vehicle that does not track heat) ----
  const allLines = (conversion.weapons as VehicleWeaponDamage | null)?.all ?? [];
  const heatTotals: [number, number, number] = [0, 0, 0];
  for (const line of allLines) {
    const name = line.tableRow.slice(line.tableRow.indexOf(": ") + 2);
    const row = HEAT_WEAPONS[name] ?? FAN_HEAT_WEAPONS[name];
    if (row) for (let i = 0; i < 3; i += 1) heatTotals[i] = (heatTotals[i] ?? 0) + (row[i] ?? 0);
  }
  if (heatTotals.some((t) => t >= HEAT_RULE.oneAt)) {
    const rating = (t: number) => (t >= HEAT_RULE.twoAt ? 2 : t >= HEAT_RULE.oneAt ? 1 : 0);
    add(make("HT", heatTotals.map((t) => String(rating(t)))), `heat-generating weapons: ${heatTotals.join("/")} at Short, Medium, Long`, HEAT_RULE.cite);
  }

  // ---- Artillery, turret, MASH ----
  const artillery = new Map<string, number>();
  for (const i of items) {
    const code = Object.hasOwn(ARTILLERY_CODES, i.row.id) ? ARTILLERY_CODES[i.row.id] : undefined;
    if (code !== undefined) artillery.set(code, (artillery.get(code) ?? 0) + 1);
  }
  for (const [code, n] of artillery) add(make(`ART${code}`, [String(n)]), `${String(n)} artillery weapon${n === 1 ? "" : "s"}`, ARTILLERY_CITE);
  // The number is the operating theaters: the core unit has one, and each added theater is one more (TechManual p. 228).
  const theaters = count(["mash-core-unit-is", "mash-core-unit-clan", "mash-added-theater-is", "mash-added-theater-clan"]);
  if (theaters > 0) add(make("MASH", [String(theaters)]), `${String(theaters)} operating theater${theaters === 1 ? "" : "s"}`, { book: "Alpha Strike Companion", page: 127, errata: "v1.6", checked: "page" });

  const weapons = conversion.weapons as VehicleWeaponDamage | null;
  if (weapons) {
    // Base damage abilities from the forward and turret weapons.
    for (const code of ["AC", "LRM", "SRM", "IATM", "FLK", "REL"] as const) {
      const result = abilityForVehicle(code, weapons.lines, (l) => pickFor(code, l));
      if (!result) continue;
      const spec = own(DAMAGE_SPECIALS, code);
      const note = spec && "note" in spec ? spec.note : code;
      add(make(code, result.finals.map(dmgText)), `${note} weapons, rounded normally`, spec?.cite ?? WEAPON_PAGES.other);
    }
    const ifResult = abilityForVehicle("IF", weapons.lines, (l) => pickFor("IF", l));
    if (ifResult) {
      const long = ifResult.finals[2] ?? null;
      if (long) add(make("IF", [dmgText(long)]), "indirect-fire weapons: their Long-range damage, left-most value", DAMAGE_SPECIALS.IF.cite);
    }

    // Turret (p. 133): the turret's own attack values, and the abilities of the turret-only weapons inside it.
    if (record.turret && weapons.turret.length > 0) {
      const sums = sumRanges(weapons.turret.map((l) => l.damage));
      const finals = RANGES.map((k) => finalDamage(sums[k]));
      if (finals.some((d) => d !== null)) {
        const inner: AsSpecial[] = [];
        for (const code of ["AC", "LRM", "SRM", "IATM", "FLK", "REL"] as const) {
          const r = abilityForVehicle(code, weapons.turret, (l) => pickFor(code, l));
          if (r) inner.push(make(code, r.finals.map(dmgText)));
        }
        const ifT = abilityForVehicle("IF", weapons.turret, (l) => pickFor("IF", l));
        if (ifT && ifT.finals[2]) inner.push(make("IF", [dmgText(ifT.finals[2])]));
        inner.sort((a, b) => a.code.localeCompare(b.code));
        const values = finals.map((d) => (d === null ? "0" : formatDamage(d)));
        add(make("TUR", values, inner), "turret-mounted weapons: their own attack values and turret-only abilities", VEHICLE_CITES.turret);
      }
    }

    // Rear weapons (p. 129): the rear-facing weapons' own attack, without heat.
    const rear = weapons.all.filter((l) => l.rear);
    if (rear.length > 0) {
      const sums = sumRanges(rear.map((l) => l.damage));
      const finals = RANGES.map((k) => finalAbilityDamage(sums[k]));
      if (finals.some((d) => d !== null)) add(make("REAR", finals.map(dmgText)), "rear-firing weapons as a separate attack", VEHICLE_CITES.rear);
    }

    // Point Defense (p. 128): the Short damage of the Point Defense weapons plus 0.3 for each anti-missile system, rounded up.
    const pdShort = tidy(weapons.lines.filter((l) => l.notes.includes("Point Defense")).reduce((sum, l) => sum + l.damage.short, 0));
    const ams = items.filter((i) => AMS_STEMS.includes(stemOf(i.row.id))).length;
    const pnt = tidy(pdShort + ams * 0.3);
    if (pnt > 0) add(make("PNT", [String(Math.ceil(pnt))]), `point-defense weapons' Short damage ${fmt(pdShort)} plus ${String(ams)} anti-missile system${ams === 1 ? "" : "s"} x 0.3, rounded up`, VEHICLE_CITES.pointDefense);
  } else {
    findings.push({ code: "specials-need-damage", part: "damage abilities", message: "The damage abilities (AC, LRM, SRM, IF, FLK, REAR and the like) start from the weapon damage step, which has no value yet, so we left them out." });
  }

  const specials = [...earned.values()].map((e) => e.special).sort((a, b) => a.code.localeCompare(b.code));
  return { value: specials, working, findings: dedupe(findings) };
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
