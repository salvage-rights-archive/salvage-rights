// The rules check for a building of any classification: findings with the printed page they rest on. Findings are advice, never refusals: nothing is removed from a record
// and nothing throws on one this version does not understand. Messages are our own words and state the numbers. Sources: Tactical Operations: Advanced Rules (TO:AR) pp. 112-141,
// Tactical Operations: Advanced Units & Equipment (TO:AUE) pp. 82-83.
import {
  AUTO_SEALED,
  BUILDING_CLASS_RULES,
  BUILDING_DECKS,
  BUILDING_DOOR,
  BUILDING_ELEVATOR,
  BUILDING_FUEL,
  BUILDING_SUBSURFACE,
  BUILDING_WEIGHT,
  LIGHT_MEDIUM_PER_HEX_LEVEL,
  TO_AR,
  TO_AUE,
  buildingClassOf,
  powerGeneratorOf,
  structuralOptionOf,
} from "../../data/building";
import type { BuildingCite } from "../../data/building";
import { MOBILE_MIN_HEXES, MOBILE_RULES, mobileClassOf, mobileMotiveOf, mobilePowerOf, mobileTypeRow } from "../../data/mobile-structure";
import type { Catalog } from "../catalog";
import { equipmentAvailable } from "../availability";
import { DEFAULT_LEVEL } from "../levels";
import type { MechRecord } from "../mech";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import {
  allFacts,
  amplifierTons,
  armorRate,
  armorTons,
  buildingTally,
  capacity,
  capitalArmor,
  crewTally,
  elevatorTons,
  energyTons,
  generatorTonsFor,
  hasOwnPower,
  heatBalance,
  hexCount,
  hexLoads,
  hexesOf,
  heavyTonsByHex,
  liquidCapacity,
  ownFuel,
  printedForBuildings,
  rulesOf,
  standardCf,
  weaponLimit,
} from "./construct";
import { complexFindings, complexFuel, feedOf } from "./complex";
import { coveredHexes, deckKindOf, landingRadius } from "./decks";
import { connected, inLine, outerSides, sameHex, uniqueHexes } from "./layout";
import { isQuarter, mobileSystems } from "./mobile";

export interface BuildingFinding {
  check: string;
  level: "error" | "warning" | "note";
  message: string;
  where?: { field?: string; mountId?: string };
  cite?: string;
}

const page = (cite: BuildingCite): string => `${cite.book}, p. ${String(cite.page)}`;
const AR = (p: number | string): string => `${TO_AR}, p. ${String(p)}`;
const AUE = (p: number | string): string => `${TO_AUE}, p. ${String(p)}`;
const num = (n: number): string => String(tidy(n));

type Check = (record: BuildingRecord, catalog: Catalog, mates: readonly BuildingRecord[]) => BuildingFinding[];

/** "hex 2" for the second hex of the building; the hex as written where it is not one of them. */
const hexName = (record: BuildingRecord, hex: string): string => {
  const at = hexesOf(record).findIndex((h) => sameHex(h, hex));
  return hexCount(record) === 1 && at === 0 ? "the hex" : at < 0 ? `hex ${hex}` : `hex ${String(at + 1)}`;
};

const options = (record: BuildingRecord): string[] => record.structure?.options ?? [];

/** The largest size a type allows, halved (rounded up) for an underground building other than a Castles Brian (TO:AR p. 138). */
const undergroundLimit = (max: number, record: BuildingRecord): number => (record.structure?.subsurface?.environment === "underground" && options(record).includes("subsurface") && record.structure.classification !== "castle-brian" ? Math.ceil(max * BUILDING_SUBSURFACE.undergroundSizeShare) : max);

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
  const row = s.type === null ? cls.types["any"] : (cls.types[s.type] ?? cls.types["any"]);
  if (s.type === null && cls.types["any"] === undefined && s.classification !== "wall") out.push({ check: "structure", level: "warning", message: `A ${cls.label.toLowerCase()} has a type (${Object.keys(cls.types).join(", ")}); none is set.`, where: { field: "type" }, cite: AR(113) });
  if (s.type !== null && row === undefined) out.push({ check: "structure", level: "error", message: `A ${cls.label.toLowerCase()} has no ${s.type} type.`, where: { field: "type" }, cite: AR(113) });
  if (row) {
    const kind = cls.id === "castle-brian" ? "capital-scale CF" : "CF";
    if (s.cf < row.cf[0] || s.cf > row.cf[1]) out.push({ check: "structure", level: "error", message: `A ${s.type ?? ""} ${cls.label.toLowerCase()} has a ${kind} of ${String(row.cf[0])} to ${String(row.cf[1])}; this one has ${num(s.cf)}.`, where: { field: "cf" }, cite: AR(113) });
    const maxHexes = row.maxHexes === undefined ? undefined : undergroundLimit(row.maxHexes, record);
    const maxLevels = row.maxLevels === undefined ? undefined : undergroundLimit(row.maxLevels, record);
    const underground = maxHexes !== row.maxHexes || maxLevels !== row.maxLevels;
    if (maxHexes !== undefined && s.hexes.length > maxHexes) out.push({ check: "structure", level: "error", message: `It covers ${String(s.hexes.length)} hexes; the most for this type${underground ? ", built underground (half the surface size, rounded up)," : ""} is ${String(maxHexes)}.`, where: { field: "hexes" }, cite: underground ? AR(138) : AR(113) });
    if (maxLevels !== undefined && s.levels > maxLevels) out.push({ check: "structure", level: "error", message: `It is ${String(s.levels)} levels tall; the most for this type${underground ? ", built underground (half the surface size, rounded up)," : ""} is ${String(maxLevels)}.`, where: { field: "levels" }, cite: underground ? AR(138) : AR(113) });
  }
  if (s.levels < 1 || !Number.isInteger(s.levels)) out.push({ check: "structure", level: "error", message: "A building is at least one level tall, in whole levels.", where: { field: "levels" }, cite: AR(113) });
  if (s.hexes.length === 0) out.push({ check: "structure", level: "error", message: "The building covers no hexes.", where: { field: "hexes" }, cite: AR(127) });
  if (uniqueHexes(s.hexes).length !== s.hexes.length) out.push({ check: "structure", level: "error", message: "A hex is listed twice.", where: { field: "hexes" } });
  if (cls.id === "gun-emplacement" && (s.hexes.length !== 1 || s.levels !== 1)) out.push({ check: "structure", level: "error", message: `A gun emplacement is one hex and one level; this one has ${String(s.hexes.length)} hexes and ${String(s.levels)} levels.`, where: { field: "hexes" }, cite: AR(115) });
  const hexside = BUILDING_CLASS_RULES[cls.id].unit === "hexside";
  if (!connected(s.hexes) && !hexside) out.push({ check: "structure", level: "warning", message: "The hexes are not all joined: a building is one piece, and separate buildings of one project are a complex of several records (our reading of pp. 126-127).", where: { field: "hexes" }, cite: AR(127) });
  if (hexside && s.hexes.length > 0) out.push({ check: "structure", level: "note", message: `Each entry of a ${cls.label.toLowerCase()} stands for one hexside of its length: a continuous length is one building with one type, CF and height, and is priced by the hexside.`, cite: AR(127) });
  if (cls.id === "bridge") out.push({ check: "structure", level: "note", message: "A bridge has no height of its own (it is treated as a special road); its entries are the hexes along its length. Multi-level elevation changes are play, not construction.", cite: AR(127) });
  if (cls.id === "castle-brian") out.push({ check: "structure", level: "note", message: "A Castles Brian counts capital-scale CF and armor: a point is ten of the ordinary kind, and ten tons of capacity per level. It is sealed automatically.", cite: AR(127) });
  return out;
};

const armorCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const out: BuildingFinding[] = [];
  const cls = s.classification === null ? undefined : buildingClassOf(s.classification);
  if (cls && cls.armor === "none" && s.armor > 0) out.push({ check: "armor", level: "error", message: `A ${cls.label.toLowerCase()} cannot carry armor; only walls, gun emplacements, fortresses and Castles Brian may.`, where: { field: "armor" }, cite: AR(128) });
  if (cls && cls.armor === "cf" && s.armor > s.cf) out.push({ check: "armor", level: "error", message: `A hex carries at most its CF in armor points (${num(s.cf)}); this one has ${num(s.armor)}.`, where: { field: "armor" }, cite: AR(113) });
  if (cls && cls.armor === "cf-x2" && capitalArmor(record) > 2 * s.cf) out.push({ check: "armor", level: "error", message: `A Castles Brian hex carries at most twice its capital CF in capital armor points (${num(2 * s.cf)}); this one has ${num(capitalArmor(record))} (${num(s.armor)} ordinary points over ten).`, where: { field: "armor" }, cite: AR(113) });
  const rate = armorRate(record);
  if (s.armor > 0 && s.armor % rate !== 0) {
    const kind = record.techBase === "clan" ? "Clan" : "Inner Sphere";
    out.push({ check: "armor", level: "warning", message: `Armor is bought in whole tons, ${String(rate)} points a ton for a ${record.techBase === "mixed" ? "mixed building, counted at the Inner Sphere's rate" : `${kind} one`}; ${num(s.armor)} points is ${num(tidy(s.armor / rate))} tons, which weighs as ${String(armorTons(record))}.`, where: { field: "armor" }, cite: AR(128) });
  }
  return out;
};

const weightCheck: Check = (record, catalog) => {
  if (record.kind !== "building" || !record.structure) return [];
  const s = record.structure;
  const out: BuildingFinding[] = [];
  const rules = rulesOf(record);
  const tally = buildingTally(record, catalog);
  if (rules?.capacity === "none") {
    if (record.mounts.length > 0) out.push({ check: "weight", level: "error", message: `A ${buildingClassOf(s.classification ?? "")?.label.toLowerCase() ?? "building"} has no internal weight capacity, so it can hold no equipment, weapons or armor.`, where: { field: "weight" }, cite: AR(127) });
  } else {
    for (const load of hexLoads(record, catalog)) {
      if (load.stray === true) out.push({ check: "weight", level: "error", message: `Items are placed in ${hexName(record, load.hex)}, which the building does not cover.`, where: { field: "hexes" }, cite: AR(127) });
      else if (load.left < 0) {
        const what = hexCount(record) === 1 ? "Everything weighs" : `${hexName(record, load.hex)[0]?.toUpperCase() ?? ""}${hexName(record, load.hex).slice(1)} carries`;
        out.push({ check: "weight", level: "error", message: `${what} ${num(load.total)} tons; ${hexCount(record) === 1 ? "the hex holds" : "a hex holds"} ${num(load.capacity)} (${BUILDING_CLASS_RULES[s.classification ?? "standard"].capacity === "hangar" ? `an open frame's triple of CF times levels, up to ${s.mobile === undefined ? "600" : String(MOBILE_RULES.hangarMaxPerFourLevels)} tons for every four levels` : "its CF times its levels"}${options(record).includes("heavy-metal") ? ", less a quarter for the heavy-metal frame" : ""}${s.mobile === undefined ? "" : ", less its share of the power, motive and fuel systems"}).`, where: { field: "weight" }, cite: s.mobile === undefined ? AR(127) : AUE(77) });
      }
    }
  }
  for (const name of tally.unknown) out.push({ check: "weight", level: "warning", message: `We do not know what ${name} weighs, so it is left out of the total.`, where: { field: "weight" } });
  const mounts = record.mounts;
  for (const m of mounts) if (m.level !== undefined && (m.level < 0 || m.level >= s.levels)) out.push({ check: "weight", level: "error", message: `${m.name} is on level ${String(m.level + 1)}, and the building has ${String(s.levels)}.`, where: { mountId: m.id }, cite: AR(127) });
  return out;
};

const weaponsCheck: Check = (record, catalog) => {
  if (record.kind !== "building" || !record.structure) return [];
  const s = record.structure;
  const rules = rulesOf(record);
  const label = buildingClassOf(s.classification ?? "")?.label.toLowerCase() ?? "building";
  const out: BuildingFinding[] = [];
  const facts = allFacts(record, catalog);
  if (rules === undefined) return out;
  if (rules.heavy) {
    const limit = weaponLimit(record);
    const how = s.classification === "gun-emplacement" ? "a third of its CF, rounded down" : s.classification === "fortress" ? "a tenth of its CF for each level (the mobile structure rule)" : "its capital CF for each level (a Castles Brian does not divide it)";
    for (const [hex, tons] of heavyTonsByHex(record, catalog)) if (tons > limit) out.push({ check: "weapons", level: "error", message: `A ${label} hex may carry Heavy weapons up to ${how}, ${num(limit)} tons; ${hexName(record, hex)} has ${num(tons)}. Ammunition, heat sinks, power amplifiers and turrets are not counted.`, where: { field: "weapons" }, cite: AR(129) });
  }
  const cells = new Map<string, number>();
  for (const f of facts) {
    const name = f.row?.name ?? f.mount.name;
    if (f.light) {
      if (!rules.lightMedium) out.push({ check: "weapons", level: "error", message: `${name} is a Light or Medium weapon; only hangars, standard buildings and walls mount those.`, where: { mountId: f.mount.id }, cite: AR(129) });
      else {
        const key = `${f.mount.location}|${String(f.mount.level ?? 0)}`;
        cells.set(key, (cells.get(key) ?? 0) + 1);
      }
    } else if (f.capital) {
      if (!rules.capital) out.push({ check: "weapons", level: "error", message: `${name} is a capital weapon; only fortresses and Castles Brian may carry those.`, where: { mountId: f.mount.id }, cite: AR(129) });
      else if (!f.capitalMissile && !hasOwnPower(record)) out.push({ check: "weapons", level: "error", message: `${name} is not a capital missile launcher; without a fission or fusion generator a building may carry only those among capital weapons.`, where: { mountId: f.mount.id }, cite: AUE(83) });
    } else if (f.weapon && f.heavy && !rules.heavy) out.push({ check: "weapons", level: "error", message: s.mobile === undefined ? `${name} is a Heavy weapon; only gun emplacements, fortresses and Castles Brian may carry those.` : `${name} is a Heavy weapon (half a ton or more); only a Fortress-type mobile structure may carry those.`, where: { mountId: f.mount.id }, cite: s.mobile === undefined ? AR(129) : AUE(82) });
    else if (f.weapon && !f.heavy && f.tons !== null) out.push({ check: "weapons", level: "warning", message: `${name} weighs under ${num(s.mobile === undefined ? BUILDING_WEIGHT.heavyFromTons : MOBILE_RULES.heavyFromTons)} ton, so it is not a Heavy weapon.`, where: { mountId: f.mount.id }, cite: s.mobile === undefined ? AR(129) : AUE(82) });
    if (f.mount.pintle === true && !f.light) out.push({ check: "weapons", level: "error", message: `${name} is on a pintle; pintles take Light and Medium weapons only.`, where: { mountId: f.mount.id }, cite: AUE(83) });
    if (f.mount.automated === true) {
      if (!f.heavy || f.row?.bayClass === "Artillery" || /artillery|arrow|long-tom|sniper|thumper/.test(f.row?.id ?? "")) out.push({ check: "weapons", level: "error", message: `${name} cannot be automated: only Heavy, non-artillery weapons may use an automated control system.`, where: { mountId: f.mount.id }, cite: AR(131) });
      else if (f.row !== undefined && !f.needsGunner) out.push({ check: "weapons", level: "error", message: `${name} needs no Gunnery Skill to fire, so it cannot use an automated control system.`, where: { mountId: f.mount.id }, cite: AR(131) });
    }
  }
  for (const [key, count] of cells) {
    if (count > LIGHT_MEDIUM_PER_HEX_LEVEL) {
      const [hex = "", level = "0"] = key.split("|");
      out.push({ check: "weapons", level: "error", message: `${hexName(record, hex)}, level ${String(Number(level) + 1)} has ${String(count)} Light and Medium weapons; the most is ${String(LIGHT_MEDIUM_PER_HEX_LEVEL)} to a hex on each level.`, where: { field: "weapons" }, cite: s.mobile === undefined ? AR(129) : AUE(82) });
    }
  }
  // Capital weapons: one non-missile weapon a hex, and no turret or pintle in the hex (TO:AUE p. 83).
  const capitalHexes = new Map<string, number>();
  for (const f of facts) if (f.capital && !f.capitalMissile) capitalHexes.set(f.mount.location, (capitalHexes.get(f.mount.location) ?? 0) + 1);
  for (const [hex, count] of capitalHexes) {
    if (count > 1) out.push({ check: "weapons", level: "error", message: `${hexName(record, hex)} has ${String(count)} capital weapons that are not missile launchers; a hex takes one.`, where: { field: "weapons" }, cite: AUE(83) });
    if (record.mounts.some((m) => sameHex(m.location, hex) && (m.turret === true || m.pintle === true))) out.push({ check: "weapons", level: "error", message: `${hexName(record, hex)} has a capital weapon, which keeps turrets and pintles out of its hex.`, where: { field: "weapons" }, cite: AUE(83) });
  }
  for (const f of facts) if (f.capital && f.capitalMissile === false && f.mount.turret === true) out.push({ check: "weapons", level: "error", message: `${f.row?.name ?? ""} is a capital weapon and cannot sit in a turret.`, where: { mountId: f.mount.id }, cite: AUE(83) });
  return out;
};

/** Flight decks, helipads and landing decks (TO:AUE pp. 83, 124, 130): the hexes each covers, the line a flight deck needs, the disc of a landing deck (one to a structure, on a mobile structure), and no
 * turret in a hex a deck occupies, since the decks take the turret space. */
const decksCheck: Check = (record) => {
  if (record.kind !== "building" || !record.structure) return [];
  const s = record.structure;
  const out: BuildingFinding[] = [];
  const decks = record.mounts.filter((m) => deckKindOf(m.equipmentId) !== undefined);
  if (decks.length === 0) return out;
  const landing = decks.filter((m) => deckKindOf(m.equipmentId) === "landing-deck");
  if (landing.length > 1) out.push({ check: "decks", level: "error", message: `A structure may carry only one landing deck; this one has ${String(landing.length)}.`, cite: AUE(130) });
  for (const m of decks) {
    const kind = deckKindOf(m.equipmentId);
    const name = m.name || "A deck";
    const covered = coveredHexes(m);
    for (const h of covered) if (!s.hexes.some((x) => sameHex(x, h))) out.push({ check: "decks", level: "error", message: `${name} covers ${h}, which is not one of the structure's hexes.`, where: { mountId: m.id }, cite: AUE(84) });
    if (kind === "flight-deck" && !(covered.length === BUILDING_DECKS.flightDeckHexes && inLine(covered))) out.push({ check: "decks", level: "error", message: `A flight deck needs three consecutive hexes in a line; ${name} covers ${String(covered.length)}${covered.length === BUILDING_DECKS.flightDeckHexes ? ", not in a line" : ""}.`, where: { mountId: m.id }, cite: AUE(124) });
    if (kind === "landing-deck") {
      if (landingRadius(covered) === undefined) out.push({ check: "decks", level: "error", message: `A landing deck is a centre hex and every hex around it out to a radius of ${String(BUILDING_DECKS.landingMinRadius)} to ${String(BUILDING_DECKS.landingMaxRadius)} hexes (7, 19 or 37 hexes); ${name} covers ${String(covered.length)} that are not such a disc.`, where: { mountId: m.id }, cite: AUE(130) });
      if (s.mobile === undefined) out.push({ check: "decks", level: "warning", message: "A landing deck may be mounted only on a mobile structure (it is built on the roof of one); on a static building it is outside the printed rules.", where: { mountId: m.id }, cite: AUE(130) });
    }
    for (const t of record.mounts) if (t.turret === true && covered.some((h) => sameHex(h, t.location))) out.push({ check: "decks", level: "error", message: `${t.name} is in a turret in ${hexName(record, t.location)}, which ${name} occupies; a deck takes the turret space of its hexes.`, where: { mountId: t.id }, cite: page(BUILDING_DECKS.turretCite) });
  }
  return out;
};

/** A turret is on the roof (the building's top level); underground, open-space and solar or transmission-fed buildings have no rooftop equipment. */
const rooftopCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const out: BuildingFinding[] = [];
  const noRoof = (why: string, cite: string) => {
    for (const m of record.mounts) if (m.turret === true) out.push({ check: "rooftop", level: "error", message: `${m.name} is in a turret, and ${why}.`, where: { mountId: m.id }, cite });
  };
  if (options(record).includes("subsurface") && s.subsurface?.environment === "underground") noRoof("an underground subsurface building has no rooftop equipment or turrets", AR(138));
  if (options(record).includes("open-space")) noRoof("an open-space building has no rooftop equipment, turrets included", AR(137));
  for (const m of record.mounts) {
    if (m.turret === true && m.level !== undefined && m.level !== s.levels - 1) out.push({ check: "rooftop", level: "error", message: `${m.name} is in a turret, which stands on the roof: level ${String(s.levels)}, this building's top level.`, where: { mountId: m.id }, cite: AUE(83) });
    if (options(record).includes("open-space") && m.level !== undefined && m.level !== 0) out.push({ check: "rooftop", level: "error", message: `${m.name} is on level ${String(m.level + 1)}; an open-space building's equipment is all on its ground level.`, where: { mountId: m.id }, cite: AR(137) });
  }
  return out;
};

const equipmentCheck: Check = (record, catalog) => {
  if (record.kind !== "building" || !record.structure) return [];
  const rules = rulesOf(record);
  const out: BuildingFinding[] = [];
  const subject: MechRecord = { techBase: record.techBase, year: record.year, rulesLevel: record.rulesLevel ?? DEFAULT_LEVEL, unitType: "mech", editionId: record.editionId } as unknown as MechRecord;
  for (const f of allFacts(record, catalog)) {
    if (f.generator || f.special) continue;
    if (!f.row) {
      out.push({ check: "equipment", level: "note", message: `${f.mount.name} is not in our equipment table, so it is kept but not checked.`, where: { mountId: f.mount.id } });
      continue;
    }
    if (record.techBase !== "mixed" && f.row.techBase !== record.techBase && !f.ammo) out.push({ check: "equipment", level: "error", message: `${f.row.name} is ${f.row.techBase === "clan" ? "Clan" : "Inner Sphere"} equipment on a ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} building; the two may not mix unless the mixed technology rules are used.`, where: { mountId: f.mount.id }, cite: AR(126) });
    const printed = printedForBuildings(f.row, rules);
    if (!printed) out.push({ check: "equipment", level: "warning", message: `${f.row.name} is not printed for DropShips or mobile structures, the equipment a building may use.`, where: { mountId: f.mount.id }, cite: AR(131) });
    else if (record.year !== null && !equipmentAvailable({ ...f.row, units: ["mech"] }, { ...subject, editionId: record.editionId }, catalog)) out.push({ check: "equipment", level: "warning", message: `${f.row.name} is not available at the building's year, tech base and rules level.`, where: { mountId: f.mount.id } });
  }
  return out;
};

const powerCheck: Check = (record, catalog, mates) => {
  if (record.kind !== "building" || !record.structure) return [];
  const rules = rulesOf(record);
  const out: BuildingFinding[] = [];
  const hasGenerator = record.mounts.some((m) => m.generator !== undefined);
  for (const m of record.mounts) {
    const generator = powerGeneratorOf(m.generator);
    if (!generator) continue;
    const book = generatorTonsFor(record, catalog, generator.id, feedOf(mates, catalog));
    if (m.size === undefined) out.push({ check: "power", level: "warning", message: `The ${generator.label.toLowerCase()} generator has no weight; the book gives ${num(book)} tons${mates.length > 0 ? " for this complex" : " for this building alone"}.`, where: { mountId: m.id }, cite: AR(132) });
    else if (m.size !== book) out.push({ check: "power", level: "warning", message: `The ${generator.label.toLowerCase()} generator weighs ${num(m.size)} tons; the book's formula gives ${num(book)} for ${mates.length > 0 ? `the ${String(mates.length + 1)} buildings of its complex` : "this building alone"} (hexes times levels plus a tenth of the Heavy energy weapons' tons, times ${num(generator.weightMultiplier)}, rounded up).${mates.length === 0 ? " A generator that feeds several buildings is worked out over all of them: name their complex." : ""}`, where: { mountId: m.id }, cite: AR(132) });
    if (generator.noRooftop === true && record.mounts.some((x) => x.turret === true)) out.push({ check: "power", level: "error", message: `A ${generator.label.toLowerCase()} generator keeps other rooftop equipment off the building; this one has a turret.`, where: { mountId: m.id }, cite: AR(132) });
    if (rules?.capacity === "none") out.push({ check: "power", level: "error", message: "This classification carries no equipment, so no generator.", where: { mountId: m.id }, cite: AR(127) });
  }
  if (record.mounts.filter((m) => m.generator !== undefined).length > 1) out.push({ check: "power", level: "note", message: "More than one generator: the destruction of any hex that holds one disables that generator.", cite: AR(131) });
  const amps = amplifierTons(record, catalog);
  if (amps > 0) out.push({ check: "power", level: "note", message: `Without a fusion or fission generator the Heavy energy weapons (${num(energyTons(record, catalog))} tons) need ${num(amps)} ton of power amplifiers, worked out hex by hex; they are counted in the weight.`, where: { field: "power" }, cite: AR(129) });
  const heat = heatBalance(record, catalog);
  if (heat.needed > heat.dissipated) out.push({ check: "heat", level: "warning", message: `Without a fusion or fission generator the energy weapons fired together make ${num(heat.needed)} heat and the heat sinks dissipate ${num(heat.dissipated)}. (A mobile structure with other power must carry enough sinks, ${AUE(83)}; we read the same for a building.)`, where: { field: "heat" }, cite: AR(130) });
  if (!hasGenerator && rules?.capacity !== "none") out.push({ check: "power", level: "note", message: "No power generator: the building draws power from the local grid (the book's default), so it is built as drawing power indirectly.", cite: AR(131) });
  const fuel = mates.length > 0 ? complexFuel(record, mates, catalog) : ownFuel(record, catalog);
  if (fuel !== undefined) {
    const stored = liquidCapacity(record, catalog);
    out.push({ check: "fuel", level: "note", message: `This generator burns ${num(fuel.daily)} tons a day (a month is ${num(fuel.month)}), counting ${mates.length > 0 ? "the whole complex" : "this building alone"} and ${String(fuel.hours)} hours of weapon use a day; a month's fuel wants ${num(Math.ceil(fuel.month / BUILDING_FUEL.liquidPerTon))} tons of liquid storage bay at ${String(BUILDING_FUEL.liquidPerTon)} ton of fuel to the ton, in this building or another.${stored > 0 ? ` This building holds ${num(stored)} tons of fuel.` : ""}`, cite: AR(133) });
  }
  return out;
};

const optionsCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const out: BuildingFinding[] = [];
  const ids = s.options ?? [];
  for (const id of ids) {
    const option = structuralOptionOf(id);
    if (!option) {
      out.push({ check: "options", level: "warning", message: `"${id}" is not a structural option we know.`, where: { field: "options" } });
      continue;
    }
    if (s.classification !== null && !option.classes.includes(s.classification)) out.push({ check: "options", level: "error", message: `${option.label} is not open to this classification.`, where: { field: "options" }, cite: page(option.cite) });
    else if (option.types !== undefined && s.type !== null && !option.types.includes(s.type)) out.push({ check: "options", level: "error", message: `${option.label} is open only to Heavy and Hardened types.`, where: { field: "options" }, cite: page(option.cite) });
  }
  if (ids.includes("high-ceiling") && ids.includes("low-ceiling")) out.push({ check: "options", level: "error", message: "A building may not combine high and low ceilings.", where: { field: "options" }, cite: AR(135) });
  if (ids.includes("open-space") && capacity(record) >= 600 && s.cf * 10 * s.levels > 600) out.push({ check: "options", level: "note", message: "Open-space construction caps the internal capacity of a hex at 600 tons, whatever the CF.", cite: AR(137) });
  const sub = s.subsurface;
  if (ids.includes("subsurface") && sub === undefined) out.push({ check: "options", level: "warning", message: "A subsurface building must say whether it lies underground or underwater and how deep its top level is.", where: { field: "subsurface" }, cite: AR(138) });
  if (sub !== undefined && !ids.includes("subsurface")) out.push({ check: "options", level: "error", message: "A subsurface position is set but the subsurface option is not chosen.", where: { field: "subsurface" }, cite: AR(138) });
  if (sub !== undefined) {
    if (sub.depth < 1) out.push({ check: "options", level: "error", message: "A subsurface building's highest level must be at least one level below the surface of the ground or water.", where: { field: "subsurface" }, cite: AR(138) });
    if (sub.environment === "underwater") {
      if (!ids.includes("sealed") && !AUTO_SEALED.includes(s.classification ?? "tent")) out.push({ check: "options", level: "error", message: "An underwater building needs environmental sealing.", where: { field: "options" }, cite: AR(138) });
      if (sub.depth > s.cf) out.push({ check: "options", level: "error", message: `An underwater building lies no deeper than its CF (${num(s.cf)}); this one lies ${num(sub.depth)} levels down.`, where: { field: "subsurface" }, cite: AR(138) });
    }
  }
  if (ids.includes("tunnel")) {
    if (record.mounts.length > 0) out.push({ check: "options", level: "error", message: "A tunnel may not install any equipment, inside or out.", where: { field: "weight" }, cite: AR(139) });
    if ((s.doors ?? []).length < 2) out.push({ check: "options", level: "warning", message: "A tunnel joins at least two buildings, with a large door at each connection; this one has fewer than two doors.", where: { field: "doors" }, cite: AR(139) });
  }
  if (s.classification === "bridge" && s.surface !== undefined && !["road", "rail", "maglev"].includes(s.surface)) out.push({ check: "options", level: "warning", message: `"${s.surface}" is not a bridge surface we know (road, rail, MagLev).`, where: { field: "surface" }, cite: AR(208) });
  if (s.classification === "bridge" && s.type === "rail" && s.surface === "road") out.push({ check: "options", level: "warning", message: "A rail-type bridge carries a rail, not a road.", where: { field: "surface" }, cite: AR(113) });
  return out;
};

const doorsCheck: Check = (record) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const doors = Array.isArray(s.doors) ? s.doors : [];
  if (doors.length === 0) return [];
  const rules = rulesOf(record);
  const out: BuildingFinding[] = [];
  const hexes = hexesOf(record);
  const seen = new Set<string>();
  for (const d of doors) {
    if (rules !== undefined && !rules.doors) out.push({ check: "doors", level: "error", message: "A gun emplacement, tent or bridge may not install large doors.", where: { field: "doors" }, cite: page(BUILDING_DOOR.cite) });
    if (!hexes.some((h) => sameHex(h, d.hex))) out.push({ check: "doors", level: "error", message: `A door is in a hex the building does not cover (${d.hex}).`, where: { field: "doors" }, cite: page(BUILDING_DOOR.cite) });
    else if (rules?.unit !== "hexside" && !outerSides(d.hex, hexes).includes(d.side)) out.push({ check: "doors", level: "error", message: `A door in ${hexName(record, d.hex)} faces another hex of the building; doors go on the outer hexsides.`, where: { field: "doors" }, cite: page(BUILDING_DOOR.cite) });
    if (d.height < 1 || d.height > s.levels) out.push({ check: "doors", level: "error", message: `A door is ${String(d.height)} levels high; from 1 level up to the building's ${String(s.levels)}.`, where: { field: "doors" }, cite: page(BUILDING_DOOR.cite) });
    const key = `${hexes.findIndex((h) => sameHex(h, d.hex))}|${String(d.side)}`;
    if (seen.has(key)) out.push({ check: "doors", level: "error", message: `A hexside has two large doors (${hexName(record, d.hex)}, side ${String(d.side + 1)}); it may have one.`, where: { field: "doors" }, cite: page(BUILDING_DOOR.cite) });
    seen.add(key);
  }
  return out;
};

const elevatorsCheck: Check = (record, catalog) => {
  const s = record.structure;
  if (!s || record.kind !== "building") return [];
  const elevators = s.elevators ?? [];
  if (elevators.length === 0) return [];
  const rules = rulesOf(record);
  const out: BuildingFinding[] = [];
  const hexes = hexesOf(record);
  const limit = standardCf(record);
  for (const e of elevators) {
    if (rules !== undefined && !rules.elevators) out.push({ check: "elevators", level: "warning", message: "This classification has no interior levels for an industrial elevator to serve (the book gives no list; our reading).", where: { field: "elevators" }, cite: page(BUILDING_ELEVATOR.cite) });
    if (!hexes.some((h) => sameHex(h, e.hex))) out.push({ check: "elevators", level: "error", message: `An elevator is in a hex the building does not cover (${e.hex}).`, where: { field: "elevators" }, cite: page(BUILDING_ELEVATOR.cite) });
    if (e.capacity > limit) out.push({ check: "elevators", level: "error", message: `An elevator carries at most the building's CF (${num(limit)} tons${s.classification === "castle-brian" ? ", the capital CF times ten: our reading" : ""}); this one carries ${num(e.capacity)}.`, where: { field: "elevators" }, cite: page(BUILDING_ELEVATOR.cite) });
    if (e.from < 0 || e.to >= s.levels || e.from > e.to) out.push({ check: "elevators", level: "error", message: `An elevator runs between levels of the building (1 to ${String(s.levels)}); this one is set from ${String(e.from + 1)} to ${String(e.to + 1)}.`, where: { field: "elevators" }, cite: page(BUILDING_ELEVATOR.cite) });
    else {
      for (const m of record.mounts) {
        if (!sameHex(m.location, e.hex)) continue;
        const lvl = m.level ?? 0;
        if (lvl >= e.from && lvl <= e.to) out.push({ check: "elevators", level: "error", message: `${m.name} is on a level the elevator in ${hexName(record, e.hex)} reaches; no other equipment goes on those levels of its hex.`, where: { mountId: m.id }, cite: page(BUILDING_ELEVATOR.cite) });
        else if (m.turret === true && e.to >= s.levels - 1) out.push({ check: "elevators", level: "error", message: `An elevator that reaches the roof keeps turrets out of its hex (${m.name}).`, where: { mountId: m.id }, cite: page(BUILDING_ELEVATOR.cite) });
      }
      out.push({ check: "elevators", level: "note", message: `The elevator in ${hexName(record, e.hex)} weighs ${num(elevatorTons(e))} tons: a ton for each 20 tons of capacity for each level it serves, the ground level not counted.`, cite: page(BUILDING_ELEVATOR.cite) });
    }
  }
  void catalog;
  return out;
};

/** The checks of a mobile structure that are its own (Tactical Operations: Advanced Units & Equipment pp. 75-86): its type, size, CF, motive and power systems, MP, armor, linkages,
 * crew, amplifiers and heat. The weight, weapon, roof and equipment checks are shared with the buildings and read the mobile rules through `rulesOf`. */
const mobileCheck: Check = (record, catalog) => {
  const s = record.structure;
  const m = s?.mobile;
  if (!s || !m) return [];
  const out: BuildingFinding[] = [];
  const cls = mobileClassOf(s.classification);
  if (!cls) {
    out.push({ check: "structure", level: "error", message: "A mobile structure is a Building, a Hangar or a Fortress; this classification is none of those.", where: { field: "classification" }, cite: AUE(75) });
    return out;
  }
  const row = mobileTypeRow(s.classification, s.type);
  if (row === undefined) out.push({ check: "structure", level: "error", message: `A mobile ${cls.label.toLowerCase()} is ${Object.keys(cls.types).join(", ")}; ${s.type === null ? "none is set" : `"${s.type}" is not one of them`}.`, where: { field: "type" }, cite: AUE(76) });
  else {
    if (s.cf < row.cf[0] || s.cf > row.cf[1]) out.push({ check: "structure", level: "error", message: `A ${s.type ?? ""} mobile ${cls.label.toLowerCase()} has a CF of ${String(row.cf[0])} to ${String(row.cf[1])}; this one has ${num(s.cf)}.`, where: { field: "cf" }, cite: AUE(76) });
    if (s.hexes.length > row.maxHexes) out.push({ check: "structure", level: "error", message: `It covers ${String(s.hexes.length)} hexes; the most for this type is ${String(row.maxHexes)}.`, where: { field: "hexes" }, cite: AUE(76) });
    if (s.levels > row.maxLevels) out.push({ check: "structure", level: "error", message: `It is ${String(s.levels)} levels tall; the most for this type is ${String(row.maxLevels)}.`, where: { field: "levels" }, cite: AUE(76) });
  }
  if (s.levels < 1 || !Number.isInteger(s.levels)) out.push({ check: "structure", level: "error", message: "A mobile structure is at least one level tall, in whole levels.", where: { field: "levels" }, cite: AUE(77) });
  if (s.hexes.length < MOBILE_MIN_HEXES) out.push({ check: "structure", level: "error", message: `A mobile structure is at least ${String(MOBILE_MIN_HEXES)} hexes; this one covers ${String(s.hexes.length)}.`, where: { field: "hexes" }, cite: AUE(77) });
  if (uniqueHexes(s.hexes).length !== s.hexes.length) out.push({ check: "structure", level: "error", message: "A hex is listed twice.", where: { field: "hexes" } });
  if (!connected(s.hexes)) out.push({ check: "structure", level: "error", message: "The hexes are not one continuous group; a mobile structure's shape is a single connected group of hexes.", where: { field: "hexes" }, cite: AUE(77) });
  if (record.techBase === "mixed") out.push({ check: "structure", level: "note", message: "A mixed-technology mobile structure is worked out at the Inner Sphere's figures; the book gives Inner Sphere and Clan columns only.", cite: AUE(76) });

  const motive = mobileMotiveOf(m.motive);
  const power = mobilePowerOf(m.power);
  if (!motive) out.push({ check: "mobile", level: "error", message: `"${m.motive}" is not a motive system of the book (ground, air, naval surface or submersible).`, where: { field: "motive" }, cite: AUE(78) });
  else {
    if (!cls.motives.includes(m.motive)) out.push({ check: "mobile", level: "error", message: `A ${cls.label.toLowerCase()}-type mobile structure may not have a ${motive.label.toLowerCase()} motive system${cls.id === "fortress" ? " (a Fortress cannot fly)" : ""}.`, where: { field: "motive" }, cite: AUE(76) });
    if (!(m.mp > 0)) out.push({ check: "mobile", level: "error", message: "A mobile structure needs a maximum MP above zero.", where: { field: "mp" }, cite: AUE(78) });
    else {
      if (!isQuarter(m.mp)) out.push({ check: "mobile", level: "error", message: `MP is bought in quarter points; ${num(m.mp)} is not.`, where: { field: "mp" }, cite: AUE(78) });
      if (m.mp > motive.maxMp) out.push({ check: "mobile", level: "error", message: `A ${motive.label.toLowerCase()} mobile structure moves at most ${String(motive.maxMp)} MP; this one is set to ${num(m.mp)}.`, where: { field: "mp" }, cite: AUE(78) });
    }
    if (m.motive === "ground") out.push({ check: "mobile", level: "note", message: `A ground structure stands ${String(MOBILE_RULES.groundBonusLevels)} levels above its height for line of sight; those levels count for nothing in the weights, capacity or size limit, and no equipment goes in them.`, cite: AUE(78) });
    if (m.motive === "submersible") out.push({ check: "mobile", level: "note", message: "A submersible has environmental sealing built in; none is added to its weight.", cite: AUE(81) });
  }
  if (!power) out.push({ check: "mobile", level: "error", message: `"${m.power}" is not a power system of the book.`, where: { field: "power" }, cite: AUE(78) });
  else if (power.fuelPer100Km !== undefined && !(m.rangeKm !== undefined && m.rangeKm > 0)) out.push({ check: "mobile", level: "warning", message: `A ${power.label.toLowerCase()} power system burns fuel, and no operating range is set, so no fuel is carried.`, where: { field: "range" }, cite: AUE(79) });
  else if (power.fuelPer100Km === undefined && m.rangeKm !== undefined && m.rangeKm > 0) out.push({ check: "mobile", level: "note", message: `${power.label} power needs no fuel: the range is unlimited, and none is carried.`, cite: AUE(80) });

  if (s.armor > 0) {
    if (cls.id !== "fortress") out.push({ check: "armor", level: "error", message: "Only Fortress-type mobile structures may be armored.", where: { field: "armor" }, cite: AUE(82) });
    else if (s.armor > s.cf) out.push({ check: "armor", level: "error", message: `A hex carries at most its CF in armor points (${num(s.cf)}); this one has ${num(s.armor)}.`, where: { field: "armor" }, cite: AUE(82) });
    else out.push({ check: "armor", level: "note", message: `${num(s.armor)} armor points on every hex weigh ${String(armorTons(record))} ton${armorTons(record) === 1 ? "" : "s"} a hex: every ${String(armorRate(record))} points or part of that is a ton, so the points need not fill a whole ton.`, cite: AUE(82) });
  }

  const sys = mobileSystems(record);
  for (const h of m.linkages ?? []) {
    if (!s.hexes.some((x) => sameHex(x, h))) out.push({ check: "mobile", level: "error", message: `A modular linkage is in a hex the structure does not cover (${h}).`, where: { field: "linkages" }, cite: AUE(81) });
    else if (outerSides(h, s.hexes).length === 0) out.push({ check: "mobile", level: "error", message: `A modular linkage goes in an outermost hex; ${hexName(record, h)} is surrounded by the structure.`, where: { field: "linkages" }, cite: AUE(81) });
  }
  if (sys && sys.linkageHexes.length > 0) out.push({ check: "mobile", level: "note", message: `${String(sys.linkageHexes.length)} modular linkage${sys.linkageHexes.length === 1 ? "" : "s"} of ${String(sys.linkageTons)} tons each (half the CF, rounded up), 4 more crew each. A modular structure links only with another of the same motive type and MP.`, cite: AUE(81) });

  if (record.mounts.some((x) => x.generator !== undefined)) out.push({ check: "power", level: "error", message: "A mobile structure's power is its power system; a building's separate generator does not apply to it.", where: { field: "power" }, cite: AUE(78) });
  if ((s.doors ?? []).length > 0 || (s.elevators ?? []).length > 0 || (s.options ?? []).length > 0) out.push({ check: "structure", level: "warning", message: "Large doors, elevators and structural options are rules for buildings (TO:AR); a mobile structure has bay doors and environmental sealing instead, and these are ignored.", cite: AUE(81) });

  if (sys) out.push({ check: "mobile", level: "note", message: `Power system ${String(sys.powerTons)} tons and motive system ${String(sys.motiveTons)} tons, spread over ${String(sys.hexes)} hexes (${num(sys.powerPerHex)} and ${num(sys.motivePerHex)} tons a hex, rounded up to the half ton)${sys.fuelTons > 0 ? `; fuel ${String(sys.fuelTons)} tons` : ""}.`, cite: AUE(79) });
  const crew = crewTally(record, catalog);
  out.push({ check: "crew", level: "note", message: `Minimum crew ${String(crew.minimum)}: ${String(crew.nonGunners)} operating and support crew, ${String(crew.gunners)} gunners and ${String(crew.officers)} officers. Quarters for them come free with the design; bay personnel are not counted.`, cite: AUE(80) });

  const amps = amplifierTons(record, catalog);
  if (amps > 0) out.push({ check: "power", level: "note", message: `Without fission or fusion power the Heavy energy weapons (${num(energyTons(record, catalog))} tons) need ${num(amps)} tons of power amplifiers, worked out hex by hex and rounded up to the half ton; they are counted in the weight.`, cite: AUE(83) });
  const heat = heatBalance(record, catalog);
  if (heat.needed > heat.dissipated) out.push({ check: "heat", level: "warning", message: `A mobile structure has no free heat sinks, and without a fission or fusion power system it needs enough for the energy weapons fired together: ${num(heat.needed)} heat to cover, ${num(heat.dissipated)} dissipated.`, where: { field: "heat" }, cite: AUE(83) });
  return out;
};

/** Every finding for a gun emplacement or building. */
export function checkBuilding(record: BuildingRecord, catalog: Catalog, mates: readonly BuildingRecord[] = []): BuildingFinding[] {
  if (record.structure?.mobile !== undefined) return [mobileCheck, weightCheck, weaponsCheck, rooftopCheck, decksCheck, equipmentCheck].flatMap((check) => check(record, catalog, mates));
  return [structureCheck, armorCheck, weightCheck, weaponsCheck, rooftopCheck, decksCheck, equipmentCheck, powerCheck, optionsCheck, doorsCheck, elevatorsCheck].flatMap((check) => check(record, catalog, mates)).concat(complexFindings(record, mates));
}
