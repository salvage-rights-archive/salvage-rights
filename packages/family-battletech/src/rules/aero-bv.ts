// Battle Value and C-bill cost of an aerospace unit, edition by edition (figures in data/aero-bv.ts, data/bv.ts and data/cost.ts). AeroTech (1986)
// and BattleSpace print neither, so both functions give null there. Nothing here throws: an item no table values or prices is left out and listed,
// and the total then says "at least". Where the book leaves a choice to the table (two sides that tie), the breakdown notes the one we took.
import { CONTROL_SYSTEM_BV_MULTIPLIERS } from "../data/control-systems";
import { AERO_BAY_PRICES, DROPSHIP_COLLAR_BY_YEAR, AERO_BV_METHOD, AERO_BV_OVERLAYS, AERO_CAPITAL_AMMO_PRICES, AERO_CAPITAL_COST, AT2R_LEAVES_OUT, AERO_COST, AERO_PRICE_OVERLAYS, AT2_BV_RULES, STATION_MULTIPLIERS, STATION_MULTIPLIER_CITE, TM_AERO_BV_RULES } from "../data/aero-bv";
import type { AeroBvMethod, AeroCostFigures, CapitalCostFigures } from "../data/aero-bv";
import { SMALL_AEROSPACE_COCKPIT, CAPITAL_FIGURES, CAPITAL_SYSTEMS, craftBaysFor, capitalSystemFigure, fighterArmorTypes, fighterPatchworkTypes, figureOf } from "../data/aero";
import { ADVANCED_BV_MODIFIERS, ARMOR_BV_MODIFIER, BV_METHOD, BV_RULE_ITEMS, HEAT_MULTIPLIER, TARGETING_COMPUTER_IDS } from "../data/bv";
import { VEHICULAR_STEALTH } from "../data/chassis";
import { modularPoints } from "./advanced-armor";
import type { BvOptions } from "../data/bv";
import { ARMOR_COST, ENGINE_COST } from "../data/cost";
import { aeroCatalogFigures, aeroWeaponFigures } from "../data/aero-weapons";
import { aeroItemTons, mountMakesHeat, vstolTons, smallCockpit, armorTypeAt, artemisLinked, capitalKind, capitalSystems, engineRating, fighterHeat, fighterKind, fighterPatchworkActive, fighterSI, fighterTally, collarTotal, jumpSail, kfDrive, locationsOf, maxThrust, patchworkTonsAt, stationKeeping, subCompact, vessel, CREW_QUARTERS, craftBayPersonnel } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { ammoBvEntryOf, bvEntryOf, defensiveMunitionBv, munitionAmmoEntry, retroStreakCap, speedFactor } from "./bv";
import type { Catalog, EquipmentRow } from "./catalog";
import { TARGETING_COMPUTER, bv1Entry } from "../data/bv1";
import { ammoBinPrice, priceOf } from "./cost";
import { own, roundHalfUp, stemOf, tidy } from "./walk";
import { SAMPSON_FIGURES_BOOK, STEALTH_CLOAK_ID } from "../data/archaeology-sampson-figures";

export interface AeroBvLine {
  label: string;
  value: number;
}
export interface AeroBvWeapon {
  mountId: string;
  name: string;
  arc: string;
  bv: number;
  heat: number;
  /** How it entered the weapon rating: "full", "half" (past heat efficiency), or an arc's share. */
  counted: string;
}
export interface AeroUnvalued {
  mountId: string;
  name: string;
  why: string;
}
export interface AeroBv {
  /** Final Battle Value, rounded (.5 up). */
  total: number;
  defensive: { lines: AeroBvLine[]; subtotal: number; modifier: number; rating: number };
  offensive: { weapons: AeroBvWeapon[]; lines: AeroBvLine[]; weaponRating: number; thrust: number; speedFactor: number; rating: number };
  /** AeroTech 2 books: the large-vessel divisor applied to the subtotal (1 for fighters). */
  divisor: number;
  /** Where the book leaves a choice to the table (a tie between two sides), the reading we took. */
  notes: string[];
  unvalued: AeroUnvalued[];
  /** The pages the method and its figures come from, as the panel shows them. */
  cite: string;
}

// ---- Item values ---------------------------------------------------------------------------------------------------------------

interface ItemBv {
  bv: number;
  ammoBv?: number;
  options: BvOptions;
}
const ARTEMIS = /\+artemis$/;
const isCapitalOrBomb = (row: EquipmentRow | undefined) => row !== undefined && (row.bayClass?.startsWith("Capital") === true || row.id.startsWith("bomb-"));

/** The overlay row of an edition for a catalog id, if any. */
function overlayOf(id: string, editionId: string): { bv: number | undefined; ammoBv: number | undefined } | undefined {
  for (const group of AERO_BV_OVERLAYS) {
    if (!group.editions.includes(editionId)) continue;
    const row = Object.hasOwn(group.rows, id) ? group.rows[id] : undefined;
    if (row) return { bv: row[0], ammoBv: row[1] };
  }
  return undefined;
}

/** The book AeroTech 2 names for its standard weapons: the BattleTech Master Rules of 1998, whose Battle Value tables (printed pp. 143-144) and price list (p. 138) are read as that
 * edition's own (data/bv1.ts, rules/cost.ts). AeroTech 2: Revised names the Revised Master Rules, which the overlays carry. */
const AT2_BOOK = "master-rules-1998";

/** A weapon's or item's BV in an edition: the overlay where the edition's book prints its own, else data/bv.ts. AeroTech 2 takes its standard weapons from the Master Rules of 1998
 * (pp. 143-144), so a weapon that table prints no row for (the Clan ATM, the improved Narc) has no value there. */
export function itemBv(id: string, editionId: string, catalog: Catalog): ItemBv | string {
  const baseId = id.replace(ARTEMIS, "");
  const entry = bvEntryOf(baseId);
  const overlay = overlayOf(baseId, editionId);
  if (editionId === "aerotech2" && !overlay && !isCapitalOrBomb(catalog.byId(baseId))) {
    const printed = bv1Entry(baseId, AT2_BOOK);
    if (printed === undefined) return "the Master Rules (1998) Battle Value tables (pp. 143-144), which AeroTech 2 names, print no figure for it";
    return { bv: ARTEMIS.test(id) ? printed.bv * AT2_BV_RULES.artemis : printed.bv, ...(printed.ammoBv === undefined ? {} : { ammoBv: printed.ammoBv }), options: entry?.options ?? {} };
  }
  const bv = overlay?.bv ?? entry?.bv;
  if (bv === undefined || !entry) return overlay?.bv !== undefined ? { bv: overlay.bv, options: {} } : "no printed Battle Value";
  const ammoBv = overlay?.ammoBv ?? entry.ammoBv;
  return { bv: ARTEMIS.test(id) ? bv * AT2_BV_RULES.artemis : bv, ...(ammoBv === undefined ? {} : { ammoBv }), options: entry.options };
}

/** The heat a weapon counts in the edition: its aerospace table figure (the AR-10 at 20 in the AeroTech 2 books). */
function heatOf(id: string, editionId: string, catalog: Catalog, options: BvOptions): number {
  const style = figureOf(AERO_BV_METHOD, editionId)?.style;
  if (style === "at2" && id.startsWith("ar-10-launcher")) return AT2_BV_RULES.ar10Heat;
  const heat = (aeroWeaponFigures(catalog, id, editionId) ?? aeroCatalogFigures(catalog, id.replace(ARTEMIS, "")))?.heat ?? 0;
  if (style !== "techmanual") return heat;
  return typeof options.heat === "number" ? options.heat : options.heat === undefined ? heat : heat * HEAT_MULTIPLIER[options.heat];
}

const isAmmo = (mount: AeroMount, row: EquipmentRow | undefined) => row?.kind === "ammunition" || (mount.equipmentId ?? "").startsWith("ammo-");

interface Weapon {
  mount: AeroMount;
  id: string;
  bv: number;
  heat: number;
  defensive: boolean;
  gauss: boolean;
}
interface Ammo {
  mount: AeroMount;
  /** The id of the weapon whose ammunition it is. */
  weaponId: string;
  bv: number;
  explosive: boolean;
  defensive: boolean;
  tons: number;
}
interface Parts {
  weapons: Weapon[];
  ammo: Ammo[];
  /** Non-defensive equipment BV and defensive equipment BV. */
  equipment: number;
  defensiveEquipment: number;
  hasCase: boolean;
  /** Retro-Streak ammunition: its Defensive BV a ton (IO:AE p. 190), held to the Streak launchers' BV (panel ruling). */
  retroStreak: number;
  /** The launcher rows on the unit, for the munitions that take their figure from the launcher that fires them. */
  launchers: EquipmentRow[];
  unvalued: AeroUnvalued[];
}

function partsOf(record: AeroRecord, catalog: Catalog): Parts {
  const parts: Parts = { weapons: [], ammo: [], equipment: 0, defensiveEquipment: 0, hasCase: false, retroStreak: 0, launchers: [], unvalued: [] };
  parts.launchers = record.mounts.flatMap((m) => {
    const r = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId.replace(ARTEMIS, ""));
    return r?.kind === "weapon" ? [r] : [];
  });
  for (const mount of record.mounts) {
    const id = mount.equipmentId;
    const row = id === null ? undefined : catalog.byId(id.replace(ARTEMIS, ""));
    const name = row?.name ?? mount.name;
    if (id === null || !row) {
      parts.unvalued.push({ mountId: mount.id, name, why: "not in our equipment table" });
      continue;
    }
    if (/^case(-ii)?-(is|clan)$/.test(id)) parts.hasCase = true;
    if (isAmmo(mount, row)) {
      const retro = defensiveMunitionBv(row);
      if (retro !== undefined) {
        parts.retroStreak += retro * (mount.amount ?? 1);
        continue;
      }
      const special = munitionAmmoEntry(row, parts.launchers);
      if (special !== undefined) {
        if (typeof special === "string") parts.unvalued.push({ mountId: mount.id, name, why: special });
        else {
          const tons = mount.amount ?? 1;
          parts.ammo.push({ mount, weaponId: special.id, bv: (special.ammoBv ?? 0) * tons, explosive: special.options.inert !== true, defensive: special.options.defensiveAmmo === true, tons });
        }
        continue;
      }
      // A round that stands for its launcher's standard round (an Artemis-capable bin the file names) is worth that round, as the books' examples count it (AeroTech 2: Revised Edition p. 83).
      const entry = ammoBvEntryOf(mount.loadedAs ?? id);
      const missile = entry?.id;
      const value = missile === undefined ? undefined : itemBv(missile, record.editionId, catalog);
      // An AR10 round is worth its missile's figure and is held to the AR10 launchers that fire it.
      const weaponId = missile !== undefined && id.startsWith("ammo-ar-10-") ? `ar-10-launcher-${row.techBase === "clan" ? "clan" : "is"}` : missile;
      if (weaponId === undefined || value === undefined || typeof value === "string" || value.ammoBv === undefined) {
        parts.unvalued.push({ mountId: mount.id, name, why: typeof value === "string" ? value : "no printed Battle Value for this ammunition" });
        continue;
      }
      const tons = mount.amount ?? 1;
      const counted = value.options.perShot === true && row.tonsPerShot !== undefined ? tidy(tons / row.tonsPerShot) : tons;
      parts.ammo.push({ mount, weaponId, bv: value.ammoBv * counted, explosive: value.options.inert !== true, defensive: value.options.defensiveAmmo === true, tons });
      continue;
    }
    // A control system with a multiplier has no value of its own: it is applied to the finished total.
    if (Object.hasOwn(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(id))) continue;
    const value = itemBv(id, record.editionId, catalog);
    if (typeof value === "string") {
      if (row.kind === "weapon") parts.unvalued.push({ mountId: mount.id, name, why: value });
      continue;
    }
    if (value.options.none === true) continue;
    if (row.kind === "weapon" && value.options.defensive !== true) {
      parts.weapons.push({ mount, id, bv: value.bv, heat: mountMakesHeat(record, mount, catalog) ? heatOf(id, record.editionId, catalog, value.options) : 0, defensive: false, gauss: value.options.gauss === true });
    } else if (value.options.defensive === true) {
      parts.defensiveEquipment += value.bv;
      parts.weapons.push({ mount, id, bv: value.bv, heat: 0, defensive: true, gauss: value.options.gauss === true });
    } else parts.equipment += value.bv;
  }
  return parts;
}

/** Ammunition BV capped at the unmodified BV of the weapons of its model: the share of each bin that counts. The current method caps per model with all mounts together; the AeroTech 2
 * books worked Mjolnir (Revised pp. 83-84) caps each arc's weapons of a model against that arc's ammunition, which `perArc` follows. */
function ammoShares(parts: Parts, perArc = false): Map<Ammo, number> {
  const out = new Map<Ammo, number>();
  // A bin with no arc (a record sheet that names no area for its ammunition) counts against all the weapons of its model, as the current method does.
  const groups = new Set(parts.ammo.map((a) => `${a.weaponId}|${perArc ? a.mount.arc : ""}`));
  for (const group of groups) {
    const [model = "", arc = ""] = group.split("|");
    const pooled = !perArc || arc === "";
    const bins = parts.ammo.filter((a) => a.weaponId === model && (!perArc || a.mount.arc === arc));
    const ammoBv = bins.reduce((s, a) => s + a.bv, 0);
    const weaponBv = parts.weapons.filter((w) => w.id.replace(ARTEMIS, "") === model && (pooled || w.mount.arc === arc)).reduce((s, w) => s + w.bv / (ARTEMIS.test(w.id) ? AT2_BV_RULES.artemis : 1), 0);
    const share = ammoBv === 0 ? 0 : Math.min(1, weaponBv / ammoBv);
    for (const bin of bins) out.set(bin, bin.bv * share);
  }
  return out;
}

// ---- The unit's figures the methods read -----------------------------------------------------------------------------------------

interface Frame {
  kind: "fighter" | "craft" | "dropship" | "capital";
  armor: number;
  si: number;
  capacity: number;
  safe: number;
  max: number | null;
}
function frameOf(record: AeroRecord, catalog: Catalog): Frame | undefined {
  const armor = Object.values(record.armor.points).reduce((s, n) => s + n, 0);
  if (fighterKind(record)) {
    const si = fighterSI(record);
    return si === null ? undefined : { kind: "fighter", armor, si, capacity: fighterHeat(record).capacity, safe: record.thrust.safe, max: maxThrust(record) };
  }
  const v = vessel(record, catalog);
  if (!v || v.si === null) return undefined;
  const kind = v.group === "capital" ? "capital" : record.unitType === "dropship" ? "dropship" : "craft";
  return { kind, armor, si: v.si, capacity: v.heat?.capacity ?? 0, safe: record.thrust.safe, max: v.maxThrust };
}

const hasTargetingComputer = (record: AeroRecord): boolean => record.mounts.some((m) => m.equipmentId !== null && TARGETING_COMPUTER_IDS.includes(m.equipmentId));

// ---- AeroTech 2 and Revised -------------------------------------------------------------------------------------------------------

function at2Bv(record: AeroRecord, catalog: Catalog, method: AeroBvMethod, frame: Frame, parts: Parts): AeroBv {
  const fighter = frame.kind === "fighter";
  const capital = frame.kind === "capital";
  const offensive = parts.weapons.filter((w) => !w.defensive);
  const maxHeat = tidy(offensive.reduce((s, w) => s + w.heat, 0));
  const shares = ammoShares(parts, true);
  const defensiveAmmo = parts.ammo.filter((a) => a.defensive).reduce((s, a) => s + a.bv, 0);
  const lines: AeroBvLine[] = [
    { label: `Armor (${String(frame.armor)} x ${String(capital ? method.capitalArmor : method.armor)})`, value: frame.armor * (capital ? method.capitalArmor : method.armor) },
    { label: `Structural Integrity (${String(frame.si)} x ${String(capital ? method.capitalSi : method.si)})`, value: frame.si * (capital ? method.capitalSi : method.si) },
    { label: "Fuel (a point a ton)", value: record.fuelTons * (method.fuelPerTon ?? 0) },
    { label: "Defensive equipment and its ammunition", value: parts.defensiveEquipment + defensiveAmmo },
  ];
  if (fighter) {
    const caseOn = parts.hasCase || record.techBase === "clan";
    // Every ton of ammunition counts: the book's own example deducts the Eisensturm's Gauss ammunition (AeroTech 2: Revised Edition p. 83), and
    // its table prints the same 2,519 (p. 124), so the TechManual's inert Gauss ammunition does not carry over to these editions.
    const explosive = parts.ammo.filter((a) => !a.defensive).reduce((s, a) => s + a.tons, 0);
    lines.push({ label: `Explosive ammunition (${String(explosive)} t${caseOn ? ", with CASE" : ""})`, value: -explosive * (caseOn ? AT2_BV_RULES.ammoPerTon.case : AT2_BV_RULES.ammoPerTon.open) });
    if (maxHeat > frame.capacity) lines.push({ label: `Heat over capacity (${String(maxHeat)} - ${String(frame.capacity)}) x 5`, value: -(maxHeat - frame.capacity) * AT2_BV_RULES.heatOverPerPoint });
  }
  const subtotal = tidy(lines.reduce((s, l) => s + l.value, 0));
  const modifier = method.typeModifier[record.unitType as keyof AeroBvMethod["typeModifier"]] ?? 1;
  const defRating = tidy(subtotal * modifier);

  const weaponsBv = offensive.reduce((s, w) => s + w.bv, 0);
  const ammoBv = [...shares.entries()].filter(([a]) => !a.defensive).reduce((s, [, v]) => s + v, 0);
  // A targeting computer is worth a fifth of the weapons it links, none of their ammunition (the Master Rules note, BattleTech Master Rules, Revised Edition p. 158).
  const computer = hasTargetingComputer(record) ? tidy(offensive.filter((w) => TARGETING_COMPUTER.linked.some((p) => p.test(w.id))).reduce((s, w) => s + w.bv, 0) * TARGETING_COMPUTER.share) : 0;
  const base = tidy(weaponsBv + computer + ammoBv + parts.equipment);
  const offLines: AeroBvLine[] = [
    { label: "Weapons", value: weaponsBv },
    ...(computer > 0 ? [{ label: "Targeting computer (a fifth of the weapons it links)", value: computer }] : []),
    { label: "Ammunition (no more than its weapons)", value: tidy(ammoBv) },
    { label: "Other equipment", value: parts.equipment },
    { label: "Base weapon rating", value: base },
  ];
  let modified = base;
  if (maxHeat > frame.capacity && maxHeat > 0) {
    const x = (frame.capacity * base) / maxHeat;
    const y = (base - x) / (fighter ? AT2_BV_RULES.heatDivisor.fighter : AT2_BV_RULES.heatDivisor.other);
    modified = tidy(x + y);
    offLines.push({ label: `Heat ${String(maxHeat)} over capacity ${String(frame.capacity)}: X + Y`, value: modified });
  }
  if (fighter) offLines.push({ label: "Bombing rating (the tons)", value: record.tons });
  const weaponRating = tidy(modified + (fighter ? record.tons : 0));
  const thrust = fighter ? (frame.max ?? 0) : frame.safe;
  const factor = speedFactor(thrust);
  const offRating = tidy(weaponRating * factor);
  const sum = defRating + offRating;
  const divisor = fighter ? 1 : 1 + sum / AT2_BV_RULES.largeVesselDivisor;
  return {
    total: roundHalfUp(sum / divisor),
    defensive: { lines, subtotal, modifier, rating: defRating },
    offensive: {
      weapons: offensive.map((w) => ({ mountId: w.mount.id, name: catalog.byId(w.id.replace(ARTEMIS, ""))?.name ?? w.mount.name, arc: w.mount.arc, bv: w.bv, heat: w.heat, counted: "full" })),
      lines: offLines,
      weaponRating,
      thrust,
      speedFactor: factor,
      rating: offRating,
    },
    divisor,
    notes: [],
    unvalued: parts.unvalued,
    cite: AT2_BV_RULES.cite[record.editionId as keyof typeof AT2_BV_RULES.cite] ?? "",
  };
}

// ---- The current rules ---------------------------------------------------------------------------------------------------------

/** The arcs in order around the unit, so the two beside the front are its neighbours. A wing that fires aft is its own arc ("LW*"). */
function ringOf(record: AeroRecord): string[] {
  const loc = locationsOf(record);
  if (loc.arcs.includes("LB")) return ["NO", "FR", "RB", "AR", "AF", "AL", "LB", "FL"];
  if (loc.arcs.includes("FL")) return ["NO", "FR", "AR", "AF", "AL", "FL"];
  return loc.wingsFireAft ? ["NO", "RW", "RW*", "AF", "LW*", "LW"] : ["NO", "RW", "AF", "LW"];
}
const arcKey = (m: AeroMount) => (m.aft === true && (m.arc === "LW" || m.arc === "RW") ? `${m.arc}*` : m.arc);

/** Artemis IV on a current-edition unit is its own mount: the launchers it links are the ones `artemisLinked` picks (rules/aero.ts: the one rule the sheet shares), each worth 20 percent more. */
function applyArtemis(record: AeroRecord, catalog: Catalog, weapons: Weapon[]): void {
  const linked = artemisLinked(record, catalog);
  for (const w of weapons) if (!w.defensive && linked.has(w.mount.id)) w.bv = tidy(w.bv * TM_AERO_BV_RULES.artemis);
}

function tmBv(record: AeroRecord, catalog: Catalog, method: AeroBvMethod, frame: Frame, parts: Parts): AeroBv {
  const capital = frame.kind === "capital";
  const smallUnit = frame.kind === "fighter" || frame.kind === "craft";
  const notes: string[] = [];
  // The Armor Type Modifier of a fighter's armor (TO:AUE p. 192: aerospace units apply the same table), the modular armor it carries (counted at that modifier, its penalties not counted),
  // and the 0.3 a fighter with vehicular stealth armor adds to its unit type modifier.
  const armorType = frame.kind === "fighter" && !fighterPatchworkActive(record) ? fighterArmorTypes(record.editionId).find((t) => t.id === record.armor.type) : undefined;
  // A Blue Shield adds 0.2 to that modifier and to the Structural Integrity (TO:AUE pp. 192-193).
  const blueShield = record.mounts.some((m) => m.equipmentId !== null && BV_RULE_ITEMS.blueShield.ids.includes(m.equipmentId)) ? BV_RULE_ITEMS.blueShield.modifier : 0;
  const armorMod = tidy((armorType === undefined ? 1 : (own(ARMOR_BV_MODIFIER.values, armorType.like) ?? own(ADVANCED_BV_MODIFIERS.armor, armorType.like)?.value ?? 1)) + blueShield);
  const siMod = 1 + blueShield;
  const modular = frame.kind === "fighter" ? modularPoints(record.mounts) : 0;
  const stealthExtra = frame.kind === "fighter" && record.armor.type === VEHICULAR_STEALTH.id && !fighterPatchworkActive(record) ? VEHICULAR_STEALTH.fighterTypeModifier : 0;
  if (fighterPatchworkActive(record)) notes.push("Patchwork armor: the aerospace method gives no armor type a modifier, so every armor point counts the same wherever it sits (TechManual Battle Value v4.1 p. 313, step 1; Tactical Operations: AUE p. 194 works the armor location by location, which here changes nothing).");
  applyArtemis(record, catalog, parts.weapons);
  const shares = ammoShares(parts);
  // A targeting computer multiplies the direct-fire weapons, after the ammunition is held to their unmodified value (TechManual Battle Value v4.1 p. 302).
  if (hasTargetingComputer(record)) for (const w of parts.weapons) if (!w.defensive && catalog.byId(w.id)?.directFire === true) w.bv = tidy(w.bv * BV_METHOD.targetingComputer);
  const defensiveAmmo = Math.min(
    parts.defensiveEquipment,
    [...shares.keys()].filter((a) => a.defensive).reduce((s, a) => s + a.bv, 0),
  );
  const lines: AeroBvLine[] = [
    { label: `Armor (${String(frame.armor + modular)} x ${String(capital ? method.capitalArmor : method.armor)}${armorMod === 1 ? "" : ` x ${String(armorMod)} armor type`})`, value: (frame.armor + modular) * (capital ? method.capitalArmor : method.armor) * armorMod },
    { label: `Structural Integrity (${String(frame.si)} x ${String(capital ? method.capitalSi : method.si)}${siMod === 1 ? "" : ` x ${String(siMod)} Blue Shield`})`, value: frame.si * (capital ? method.capitalSi : method.si) * siMod },
    { label: "Defensive equipment and its ammunition", value: parts.defensiveEquipment + defensiveAmmo },
  ];
  const retro = Math.min(parts.retroStreak, retroStreakCap(parts.launchers));
  if (parts.retroStreak > 0) lines.push({ label: "Retro-Streak ammunition (no more than its launchers)", value: retro });
  let subtotal = tidy(lines.reduce((s, l) => s + l.value, 0));
  if (smallUnit && record.techBase !== "clan" && !parts.hasCase) {
    const types = new Set(parts.ammo.filter((a) => a.explosive && !a.defensive).map((a) => a.mount.equipmentId)).size;
    const gauss = parts.weapons.filter((w) => w.gauss).length;
    const cut = types * TM_AERO_BV_RULES.ammoPerType + gauss * TM_AERO_BV_RULES.gaussEach;
    if (cut > 0) {
      lines.push({ label: `Explosive ammunition (${String(types)} kinds) and Gauss weapons (${String(gauss)}), no CASE`, value: -cut });
      subtotal = Math.max(1, tidy(subtotal - cut));
    }
  }
  const modifier = tidy((method.typeModifier[record.unitType as keyof AeroBvMethod["typeModifier"]] ?? 1) + stealthExtra);
  const defRating = tidy(subtotal * modifier);

  const offensive = parts.weapons.filter((w) => !w.defensive);
  const offAmmo = [...shares.entries()].filter(([a]) => !a.defensive);
  const weapons: AeroBvWeapon[] = [];
  const offLines: AeroBvLine[] = [];
  let weaponRating = 0;
  if (smallUnit) {
    // Rear-firing weapons (the aft arc) count half; if the nose's weapons are worth less than them, the forward ones are halved instead.
    const rear = offensive.filter((w) => w.mount.arc === "AF");
    const nose = offensive.filter((w) => w.mount.arc === "NO").reduce((s, w) => s + w.bv, 0);
    const rearSum = rear.reduce((s, w) => s + w.bv, 0);
    const halveRear = nose >= rearSum;
    const modified = offensive.map((w) => ({ w, bv: (w.mount.arc === "AF") === halveRear ? w.bv * TM_AERO_BV_RULES.rearFactor : w.bv }));
    const efficiency = frame.capacity + TM_AERO_BV_RULES.heatEfficiencyBonus;
    const totalHeat = tidy(offensive.reduce((s, w) => s + w.heat, 0));
    const ammoBv = tidy(offAmmo.reduce((s, [, v]) => s + v, 0));
    offLines.push({ label: "Ammunition (no more than its weapons)", value: ammoBv }, { label: "Other equipment", value: parts.equipment });
    offLines.push({ label: `Heat efficiency (${String(frame.capacity)} + 6) against weapon heat ${String(totalHeat)}`, value: efficiency });
    weaponRating = ammoBv + parts.equipment;
    const cold = modified.filter((m) => m.w.heat === 0);
    const hot = modified.filter((m) => m.w.heat > 0).sort((a, b) => b.bv - a.bv || a.w.heat - b.w.heat);
    let running = 0;
    let over = false;
    for (const m of [...cold, ...hot]) {
      const half = totalHeat > efficiency && m.w.heat > 0 && over;
      const value = half ? m.bv / 2 : m.bv;
      weaponRating += value;
      weapons.push({ mountId: m.w.mount.id, name: catalog.byId(m.w.id.replace(ARTEMIS, ""))?.name ?? m.w.mount.name, arc: m.w.mount.arc, bv: tidy(value), heat: m.w.heat, counted: m.w.heat === 0 ? "no heat" : half ? "half" : "full" });
      if (m.w.heat > 0) {
        running += m.w.heat;
        if (running >= efficiency) over = true;
      }
    }
  } else {
    // DropShips (TechManual v4.1 p. 313) and capital ships (SO:AA p. 148): by arc. The front is the arc worth most (a WarShip compares its nose,
    // broadsides and aft only), the side beside it worth more comes next, then the other side, then the rest at a quarter.
    const ring = ringOf(record);
    const arcBv = new Map<string, number>(ring.map((a) => [a, 0]));
    const arcHeat = new Map<string, number>(ring.map((a) => [a, 0]));
    for (const w of offensive) {
      const key = arcKey(w.mount);
      arcBv.set(key, (arcBv.get(key) ?? 0) + w.bv);
      arcHeat.set(key, (arcHeat.get(key) ?? 0) + w.heat);
    }
    const arcAmmo = new Map<string, number>();
    for (const [a, v] of offAmmo) arcAmmo.set(arcKey(a.mount), (arcAmmo.get(arcKey(a.mount)) ?? 0) + v);
    const candidates = record.unitType === "warship" ? ring.filter((a) => ["NO", "LB", "RB", "AF"].includes(a)) : ring;
    const front = candidates.reduce((best, a) => ((arcBv.get(a) ?? 0) > (arcBv.get(best) ?? 0) ? a : best), candidates[0] ?? "NO");
    const i = ring.indexOf(front);
    const leftOf = ring[(i - 1 + ring.length) % ring.length] ?? front;
    const rightOf = ring[(i + 1) % ring.length] ?? front;
    const efficiency = frame.capacity;
    const value = (a: string) => tidy((arcBv.get(a) ?? 0) + (arcAmmo.get(a) ?? 0));
    const heat = (a: string) => arcHeat.get(a) ?? 0;
    // The arcs' shares with a given side taken second.
    const sharesWith = (side: string, other: string): [string, number][] => {
      let running = heat(front);
      // The front counts in full even when its own heat is over capacity. The first side: a DropShip weighs the heat fired before it
      // (TechManual Battle Value v4.1 p. 312); a capital ship weighs it with the side's own heat, "would be exceeded by firing this arc"
      // (Strategic Operations: Advanced Aerospace Rules p. 149). "Exceeded" is strictly over capacity.
      const sideOver = capital ? running + heat(side) > efficiency : running > efficiency;
      running += heat(side);
      // The opposite side, for both: the front and first side's heat only, not its own (TechManual p. 312 step 7, which SO:AA p. 149 leaves
      // standing "except as noted"; panel reading, CONFLICTS 81).
      const otherOver = running > efficiency;
      const all: [string, number][] = [
        [front, 1],
        [side, sideOver ? TM_AERO_BV_RULES.arcs.side[1] : TM_AERO_BV_RULES.arcs.side[0]],
        [other, otherOver ? TM_AERO_BV_RULES.arcs.otherSide[1] : TM_AERO_BV_RULES.arcs.otherSide[0]],
        ...ring.filter((a) => a !== front && a !== side && a !== other).map((a): [string, number] => [a, TM_AERO_BV_RULES.arcs.rear]),
      ];
      return front === side ? all.slice(0, 1) : all;
    };
    const sumOf = (list: [string, number][]) => tidy(list.reduce((s, [a, share]) => s + tidy(value(a) * share), 0));
    const left = arcBv.get(leftOf) ?? 0;
    const right = arcBv.get(rightOf) ?? 0;
    const chosen = right > left ? sharesWith(rightOf, leftOf) : sharesWith(leftOf, rightOf);
    // On a tie the book picks a side at random; we always take the left, and say so where the other choice would change the figure.
    if (left === right && leftOf !== rightOf && sumOf(chosen) !== sumOf(sharesWith(rightOf, leftOf))) {
      notes.push(`Sides tie: we took the left (the book picks at random, ${capital ? "Strategic Operations: Advanced Aerospace Rules p. 149" : "TechManual Battle Value v4.1 p. 313"}).`);
    }
    for (const [a, share] of chosen) {
      const v = tidy(value(a) * share);
      weaponRating += v;
      offLines.push({ label: `${a.replace("*", " (aft)")} x ${String(share)}`, value: v });
    }
    for (const w of offensive) weapons.push({ mountId: w.mount.id, name: catalog.byId(w.id.replace(ARTEMIS, ""))?.name ?? w.mount.name, arc: arcKey(w.mount), bv: w.bv, heat: w.heat, counted: "in its arc" });
    weaponRating += parts.equipment;
    if (parts.equipment > 0) offLines.push({ label: "Other equipment", value: parts.equipment });
  }
  weaponRating = tidy(weaponRating);
  const kind = capitalKind(record);
  const thrust = kind === "jumpship" || kind === "space-station" ? TM_AERO_BV_RULES.capitalThrust[kind] : (frame.max ?? 0);
  const factor = speedFactor(Math.ceil(thrust));
  const offRating = tidy(weaponRating * factor);
  const cockpit = smallCockpit(record) ? SMALL_AEROSPACE_COCKPIT.bvMultiplier : 1;
  if (cockpit !== 1) notes.push("Small cockpit: the whole Battle Value is 5 percent less (Tactical Operations: AUE p. 198).");
  // One control system drives a unit; the multiplier is the lowest of those it carries.
  const drone = record.mounts.reduce((least, m) => Math.min(least, (m.equipmentId === null ? undefined : own(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(m.equipmentId))) ?? 1), 1);
  if (drone !== 1) notes.push(`Robotic or drone control system: the whole Battle Value is multiplied by ${String(drone)} (Interstellar Operations: Alternate Eras p. 190).`);
  return {
    total: roundHalfUp(tidy((defRating + offRating) * cockpit * drone)),
    defensive: { lines, subtotal, modifier, rating: defRating },
    offensive: { weapons, lines: offLines, weaponRating, thrust, speedFactor: factor, rating: offRating },
    divisor: 1,
    notes,
    unvalued: parts.unvalued,
    cite: capital ? "Strategic Operations: Advanced Aerospace Rules pp. 148-149, TechManual Battle Value v4.1 pp. 312-313" : "TechManual Battle Value v4.1 pp. 312-313, TechManual pp. 316-318",
  };
}

/** The unit's Battle Value under its edition, or null where the edition prints none (AeroTech, BattleSpace) or the unit is not one it builds. */
export function aeroBattleValue(record: AeroRecord, catalog: Catalog): AeroBv | null {
  const method = figureOf(AERO_BV_METHOD, record.editionId);
  const frame = method && frameOf(record, catalog);
  if (!method || !frame) return null;
  const parts = partsOf(record, catalog);
  return method.style === "at2" ? at2Bv(record, catalog, method, frame, parts) : tmBv(record, catalog, method, frame, parts);
}

// ---- Cost ---------------------------------------------------------------------------------------------------------------------------

export interface AeroCostLine {
  label: string;
  cost: number;
  how: string;
}
export interface AeroCost {
  /** Final cost: rounded to the nearest C-bill (to the nearest million for large craft in the AeroTech 2 books). */
  total: number;
  lines: AeroCostLine[];
  subtotal: number;
  multiplier: number;
  /** What the final multiplier is for, in words ("JumpShip", "space station with a K-F adapter"); empty for a fighter and a small craft. */
  multiplierFor: string;
  unpriced: { id: string | null; name: string; why: string }[];
  cite: string;
}

const n = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 3 });

/** What a bin of ammunition costs in the AeroTech 2 books: the capital rounds from the books' own table (a ton, or each missile), the standard rounds from the Master Rules the book
 * names (Revised's table is the overlay; AeroTech 2's is the 1998 price list, p. 138), a multiple of normal from the weapon the round is fired from. A string says why there is no price. */
function aeroAmmoPrice(row: EquipmentRow, mount: AeroMount, record: AeroRecord, catalog: Catalog): { cost: number; how: string } | string {
  const editionId = record.editionId;
  const tons = mount.amount ?? 1;
  const key = stemOf(row.id);
  const capital = figureOf(AERO_CAPITAL_AMMO_PRICES, editionId);
  if (capital && Object.hasOwn(capital.perTon, key)) return { cost: (capital.perTon[key] ?? 0) * tons, how: `${n(capital.perTon[key] ?? 0)} x ${n(tons)} t` };
  if (capital && Object.hasOwn(capital.perMissile, key)) {
    const each = capital.perMissile[key] ?? 0;
    const shots = row.tonsPerShot === undefined ? tons : tidy(tons / row.tonsPerShot);
    return { cost: each * shots, how: `${n(each)} x ${n(shots)} missiles` };
  }
  const group = AERO_PRICE_OVERLAYS.find((g) => g.editions.includes(editionId));
  if (group && Object.hasOwn(group.ammoPerTon, key)) return { cost: (group.ammoPerTon[key] ?? 0) * tons, how: `${n(group.ammoPerTon[key] ?? 0)} x ${n(tons)} t` };
  if (editionId === "aerotech2-revised" && AT2R_LEAVES_OUT.includes(key)) return "AeroTech 2: Revised Edition's table does not take this round from the Master Rules list (owner to rule)";
  const bookEdition = editionId === "aerotech2" ? AT2_BOOK : editionId === "aerotech2-revised" ? "master-rules-revised" : undefined;
  if (bookEdition === undefined) return "no ammunition price in this edition's table";
  // A special round stands for its launcher's standard round where the bin says so (`loadedAs`, set by a file import); otherwise every launcher on the craft is a candidate.
  const only = mount.loadedAs?.replace(/^ammo-/, "");
  const items = record.mounts.flatMap((m) => {
    const launcher = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId.replace(ARTEMIS, ""));
    return launcher?.kind === "weapon" && (only === undefined || launcher.id === only) ? [{ row: launcher }] : [];
  });
  const found = ammoBinPrice(row, tons, bookEdition, items, catalog, { unit: "craft", book: editionId === "aerotech2" ? "The BattleTech Master Rules (1998)" : "The BattleTech Master Rules, Revised Edition" });
  return typeof found === "string" ? found : { cost: found.cost, how: found.how };
}
/** What AeroTech 2 prices in its own tables rather than from the Master Rules: the capital weapons and bombs (p. 54) and the lifeboats and escape pods of its component cost table (p. 52: 5,000 each). */
const aeroOwnPrice = (row: EquipmentRow): boolean => isCapitalOrBomb(row) || /^(lifeboat|escape-pod)-/.test(row.id);
export function weaponPriceOf(row: EquipmentRow, editionId: string, tons: number): number | undefined {
  const group = AERO_PRICE_OVERLAYS.find((g) => g.editions.includes(editionId));
  const key = stemOf(row.id);
  if (group && Object.hasOwn(group.weapons, key)) return group.weapons[key];
  // AeroTech 2 prices its standard weapons from the Master Rules of 1998 (p. 138): a weapon that list prints nothing for has no price.
  // A fan site's row (the Archaeology-TRO) has our price in every edition, not that list's.
  const current = priceOf(row);
  const ours = current !== undefined && current.cite.book.startsWith("Archaeology-TRO: ");
  const price = (editionId === "aerotech2" && !aeroOwnPrice(row) && !ours ? priceOf(row, AT2_BOOK) : current)?.price;
  if (price === undefined) return undefined;
  if (typeof price === "number") return price;
  if ("perTon" in price) return price.perTon * Math.ceil(tons);
  if ("perWeight" in price) return (price.base ?? 0) + price.perWeight * tons;
  return undefined;
}

/** The unit's C-bill cost under its edition (TechManual pp. 283, 285; AeroTech 2 pp. 51-52; AeroTech 2: Revised Edition pp. 77-78; Strategic Operations:
 * Advanced Aerospace Rules pp. 146-148 for JumpShips, WarShips and stations), or null where the edition prints no costs. */
export function aeroCost(record: AeroRecord, catalog: Catalog): AeroCost | null {
  const costs = figureOf(AERO_COST, record.editionId);
  const fighter = fighterKind(record);
  const v = fighter ? null : vessel(record, catalog);
  if (!costs || (!fighter && v === null)) return null;
  const kind = v?.group === "capital" ? capitalKind(record) : undefined;
  const big = figureOf(AERO_CAPITAL_COST, record.editionId);
  if (kind !== undefined && big === undefined) return null;
  const lines: AeroCostLine[] = [];
  const add = (label: string, cost: number, how: string) => lines.push({ label, cost: tidy(cost), how });
  const unpriced: AeroCost["unpriced"] = [];
  const t = record.tons;
  const heatSinks = fighter ? fighterHeat(record).total : (v?.heat?.total ?? 0);
  if (fighter === "aerospace") {
    const cockpit = smallCockpit(record) ? SMALL_AEROSPACE_COCKPIT.cost : costs.cockpit;
    add(smallCockpit(record) ? "Cockpit (small)" : "Cockpit", cockpit, n(cockpit));
    add("Life support", costs.lifeSupport, n(costs.lifeSupport));
    add("Sensors", costs.sensorsPerTon * t, `${n(costs.sensorsPerTon)} x ${n(t)}`);
  } else if (fighter === "conventional") {
    const control = fighterTally(record, catalog).lines.find((l) => l.label === "Cockpit and controls")?.tons ?? 0;
    add("Avionics", costs.avionicsPerControlTon * control, `${n(costs.avionicsPerControlTon)} x ${n(control)}`);
  } else {
    // The crew and the passengers in quarters; the crew's own quarters (CREW_QUARTERS) are not counted a second time.
    const passengers = Object.entries(record.quarters ?? {}).filter(([kind]) => !Object.hasOwn(CREW_QUARTERS, kind)).reduce((sum, [, people]) => sum + people, 0);
    // AeroTech 2's newest errata (1.2, 11 January 2003, to p. 48) says life support costs must be included for the bay personnel. AeroTech 2: Revised Edition prints the same sentence (p. 68), and both
    // books charge them (owner ruling, 2026-12-10), although Revised's worked Mjolnir cost (pp. 79-80) leaves them out: 7,384,108,400 printed, 7,385,000,000 here.
    const bayPeople = craftBayPersonnel(record).total;
    const crew = (record.crew ?? v?.crew?.minimum ?? 0) + passengers + bayPeople;
    const arcs = new Set(record.mounts.filter((m) => catalog.byId(m.equipmentId ?? "")?.kind === "weapon").map((m) => m.arc)).size;
    add("Bridge", costs.bridge.base + costs.bridge.perTon * t, `${n(costs.bridge.base)} + ${n(costs.bridge.perTon)} x ${n(t)}`);
    add("Computer", costs.computer, n(costs.computer));
    add("Life support", costs.lifeSupportPerPerson * crew, `${n(costs.lifeSupportPerPerson)} x ${n(crew)} ${bayPeople > 0 ? "crew, passengers and bay personnel" : "crew and passengers"}`);
    add("Sensors", costs.craftSensors, n(costs.craftSensors));
    add("Fire control computer", costs.fireControl, n(costs.fireControl));
    add("Gunnery control", costs.gunneryPerArc * arcs, `${n(costs.gunneryPerArc)} x ${n(arcs)} arcs`);
  }
  const si = fighter ? (fighterSI(record) ?? 0) : (v?.si ?? 0);
  const siEach = fighter === "aerospace" ? costs.siPerPoint["aerospace-fighter"] : fighter === "conventional" ? costs.siPerPoint["conventional-fighter"] : costs.siPerPoint.craft;
  add("Structural Integrity", siEach * si, `${n(siEach)} x ${n(si)}`);
  const printed = (line: "attitude" | "landing-gear" | "fuel") => !(costs.omitted ?? []).includes(line);
  if (printed("attitude")) add("Attitude thrusters", costs.attitudeThruster, n(costs.attitudeThruster));
  if (kind === undefined && printed("landing-gear")) add("Landing gear", costs.landingGearPerTon * t, `${n(costs.landingGearPerTon)} x ${n(t)}`);
  if (record.unitType === "dropship") {
    // Current rules: the collar's price follows the year (the pre-boom collar, the prototype boom, then 100,000); no year reads 100,000.
    const era = record.editionId === "tw-tm-so" && record.year !== null ? DROPSHIP_COLLAR_BY_YEAR.find((row) => record.year !== null && record.year < row.before) : undefined;
    add(era === undefined ? "Docking collar" : `Docking collar (${era.what})`, era?.price ?? costs.dockingCollar, n(era?.price ?? costs.dockingCollar));
  }
  if (fighter) {
    const rating = engineRating(record) ?? 0;
    const perRating = Object.hasOwn(ENGINE_COST.rows, record.engine.type) ? ENGINE_COST.rows[record.engine.type]?.perRating : undefined;
    if (perRating === undefined) unpriced.push({ id: null, name: "Engine", why: "no price for this engine type" });
    else add("Engine", (perRating * rating * t) / ENGINE_COST.divisor, `${n(perRating)} x ${n(rating)} x ${n(t)} / 75`);
  } else {
    const engine = v?.engineTons ?? 0;
    // A station-keeping drive gives the thrust its own rule names (Strategic Operations: Advanced Aerospace Rules p. 135: 0.2); the AeroTech 2 books print none, so the Safe Thrust entered is used.
    const thrust = kind !== undefined && stationKeeping(record) ? (figureOf(CAPITAL_FIGURES.stationKeepingThrust, record.editionId) ?? record.thrust.safe) : record.thrust.safe;
    add("Drive unit", (costs.driveUnit.perThrustTon * thrust * t) / costs.driveUnit.tonsDivisor, `${n(costs.driveUnit.perThrustTon)} x ${n(thrust)} x ${n(t)} / 100`);
    add("Engine", costs.craftEnginePerTon * engine, `${n(costs.craftEnginePerTon)} x ${n(engine)} t`);
    // The Engine Control Unit is on the capital ship table (Strategic Operations: Advanced Aerospace Rules p. 146) and on the AeroTech 2 books' list; TechManual's DropShip table has none.
    const control = kind === undefined ? costs.engineControl : big?.engineControl;
    if (control !== undefined) add("Engine control", control, n(control));
  }
  // TechManual's DropShip example (p. 277) prices the fuel tanks on the fuel and its pumps together (408 tons for 400 of fuel); AeroTech 2: Revised Edition's WarShip example (p. 79) prices the fuel alone.
  const pumps = !fighter && record.editionId === "tw-tm-so" ? (v?.pumpTons ?? 0) : 0;
  if (printed("fuel")) add("Fuel tanks", costs.fuelPerTon * (record.fuelTons + pumps), pumps > 0 ? `${n(costs.fuelPerTon)} x ${n(tidy(record.fuelTons + pumps))} t of fuel and pumps` : `${n(costs.fuelPerTon)} x ${n(record.fuelTons)} t`);
  if (fighter && fighterPatchworkActive(record)) {
    // Patchwork armor is priced a type at a time, on the tons of the locations that wear it (TO:AUE p. 189); the two Interstellar Operations types take their price from its cost table (p. 215).
    const types = new Map<string, number>();
    for (const loc of Object.keys(record.armor.points)) types.set(armorTypeAt(record, loc), (types.get(armorTypeAt(record, loc)) ?? 0) + (patchworkTonsAt(record, loc) ?? 0));
    for (const [id, typeTons] of types) {
      const type = fighterPatchworkTypes(record.editionId).find((t) => t.id === id);
      const each = Object.hasOwn(costs.armorPerTon, id) ? costs.armorPerTon[id] : type === undefined ? undefined : own(ARMOR_COST.rows, type.like)?.perTon;
      if (each === undefined) unpriced.push({ id: null, name: `Armor (${type?.name ?? id})`, why: "no price for this armor type" });
      else if (typeTons > 0) add(`Armor (${type?.name ?? id})`, each * typeTons, `${n(each)} x ${n(typeTons)} t`);
    }
  } else {
    const armorEach = Object.hasOwn(costs.armorPerTon, record.armor.type) ? costs.armorPerTon[record.armor.type] : own(ARMOR_COST.rows, fighterArmorTypes(record.editionId).find((t) => t.id === record.armor.type)?.like ?? "")?.perTon;
    if (armorEach === undefined) unpriced.push({ id: null, name: "Armor", why: "no price for this armor type" });
    else add("Armor", armorEach * record.armor.tons, `${n(armorEach)} x ${n(record.armor.tons)} t`);
  }
  const sinkEach = record.heatSinks.type === "double" ? costs.heatSinkEach.double : costs.heatSinkEach.single;
  // The Manual and the Compendium charge a single sink only above the ten the engine gives free; a double sink is charged every time.
  const paidSinks = costs.sinksOverFree === true && record.heatSinks.type !== "double" ? fighterHeat(record).added : heatSinks;
  if (sinkEach !== undefined) add("Heat sinks", sinkEach * paidSinks, `${n(sinkEach)} x ${n(paidSinks)}`);
  if (fighter === "conventional" && costs.amplifierPerTon !== undefined) {
    const amps = fighterTally(record, catalog).lines.find((l) => l.label === "Power amplifiers")?.tons ?? 0;
    if (amps > 0) add("Power amplifiers", costs.amplifierPerTon * amps, `${n(costs.amplifierPerTon)} x ${n(amps)} t`);
  }
  if (kind !== undefined && big !== undefined) largeCraftLines(record, kind, big, add, unpriced);
  // A DropShip built to tow carries the towing adapter AeroTech 2 prices (p. 51; the current rules count it among the equipment).
  const adapters = record.unitType === "dropship" ? (record.systems?.["towing-adapter"] ?? 0) : 0;
  const adapterPrice = big?.systems["towing-adapter"];
  if (adapters > 0 && adapterPrice !== undefined && "each" in adapterPrice) add("Towing adapter", adapterPrice.each * adapters, `${n(adapterPrice.each)} x ${n(adapters)}`);
  if (kind === undefined && record.unitType === "dropship" && big !== undefined) systemLines(record, big, add, unpriced);
  if (!fighter) bayLines(record, add, unpriced);
  // The Compendium (p. 131) prices Omni capability as three quarters of every other structural cost; the weapons and equipment come after, outside it.
  if (fighter === "aerospace" && record.omni !== undefined && costs.omniCapability !== undefined) {
    const structure = tidy(lines.reduce((sum, line) => sum + line.cost, 0));
    add("Omni capability", structure * costs.omniCapability, `${n(costs.omniCapability)} x ${n(structure)} of the other structural costs`);
  }
  if (fighter === "conventional" && vstolTons(record) > 0) {
    if (costs.vstolPerTon === undefined) unpriced.push({ id: null, name: "VSTOL equipment", why: "the cost chart prints no line for it" });
    else add("VSTOL equipment", costs.vstolPerTon * vstolTons(record), `${n(costs.vstolPerTon)} x ${n(vstolTons(record))} t`);
  }
  const ammoClasses = new Set<string>();
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId.replace(ARTEMIS, ""));
    const name = row?.name ?? mount.name;
    if (!row || mount.equipmentId === null) {
      unpriced.push({ id: mount.equipmentId, name, why: "not in our equipment table" });
      continue;
    }
    if (isAmmo(mount, row)) {
      ammoClasses.add(stemOf(row.id));
      if (!costs.buysAmmunition) continue;
      const found = aeroAmmoPrice(row, mount, record, catalog);
      if (typeof found === "string") unpriced.push({ id: row.id, name, why: found });
      else add(name, found.cost, found.how);
      continue;
    }
    const tons = aeroItemTons(row.id, record, catalog, mount.amount) ?? 0;
    let price = weaponPriceOf(row, record.editionId, tons);
    if (price !== undefined && ARTEMIS.test(mount.equipmentId)) {
      const artemis = catalog.byId(`artemis-iv-${row.techBase === "clan" ? "clan" : "is"}`);
      const extra = artemis && weaponPriceOf(artemis, record.editionId, 1);
      price = extra === undefined ? undefined : price + extra;
    }
    if (price === undefined) unpriced.push({ id: row.id, name, why: record.editionId === "aerotech2" && !aeroOwnPrice(row) ? "the Master Rules (1998) price list (p. 138), which AeroTech 2 names, prints no price for it" : "no price in the cost tables" });
    else add(name, price, n(price));
  }
  if (fighter && costs.casePerAmmoClass !== undefined && record.mounts.some((m) => /^case-(is|clan)$/.test(m.equipmentId ?? ""))) {
    add("CASE", costs.casePerAmmoClass * ammoClasses.size, `${n(costs.casePerAmmoClass)} x ${n(ammoClasses.size)} ammunition classes`);
  }
  const subtotal = tidy(lines.reduce((s, l) => s + l.cost, 0));
  const f = costs.final;
  const finalFor = kind !== undefined && big !== undefined ? capitalMultiplier(record, kind, big.multiplier[kind]) : undefined;
  const multiplier = finalFor
    ? finalFor.value
    : fighter
      ? // The Omni factor is for aerospace fighters only; the books never make a conventional fighter Omni (TechManual pp. 181, 285), so one marked so is priced as any other.
        (record.omni !== undefined && fighter === "aerospace" ? f.omni : 1) * (1 + t / f.fighterDivisor)
      : record.unitType === "small-craft"
        ? 1 + t / f.smallCraftDivisor
        : record.shape === "spheroid"
          ? f.spheroid
          : f.aerodyne;
  // Sampson's Stealth Cloak: "installing it doubles the fighter's cost" (the site's New Equipment page). The row's own price is 0 and the doubling is
  // taken on the finished cost, after the final multiplier (our reading: the cost the fighter would have without it, twice).
  const cloaked = fighter !== undefined && record.mounts.some((m) => m.equipmentId === STEALTH_CLOAK_ID);
  const raw = subtotal * multiplier * (cloaked ? 2 : 1);
  const large = !fighter && record.unitType !== "small-craft" && costs.roundLargeToMillion;
  return {
    total: large ? Math.round(raw / 1_000_000) * 1_000_000 : roundHalfUp(raw),
    lines,
    subtotal,
    multiplier: tidy(multiplier * (cloaked ? 2 : 1)),
    multiplierFor: cloaked ? `x 2 for the Stealth Cloak (${SAMPSON_FIGURES_BOOK}: installing it doubles the fighter's cost)` : (finalFor?.what ?? ""),
    unpriced,
    cite: costCite(record.editionId) + (finalFor?.cite === undefined ? "" : `; ${finalFor.cite}`),
  };
}

const KIND_WORDS: Record<string, string> = { jumpship: "JumpShip", warship: "WarShip", "space-station": "space station" };

/** The final multiplier of a large craft: its type's, or (a station) the one its K-F adapter or modular station replaces it with (Interstellar Operations: Alternate Eras p. 180). */
function capitalMultiplier(record: AeroRecord, kind: string, own: number): { value: number; what: string; cite?: string } {
  if (kind === "space-station") {
    for (const [system, value] of Object.entries(STATION_MULTIPLIERS)) {
      if ((record.systems?.[system] ?? 0) > 0 && capitalSystemFigure(system, record.editionId) !== undefined) {
        return { value, what: `space station with ${CAPITAL_SYSTEMS.find((r) => r.kind === system)?.label.toLowerCase() ?? system}`, cite: STATION_MULTIPLIER_CITE };
      }
    }
  }
  return { value: own, what: KIND_WORDS[kind] ?? kind };
}

type AddLine = (label: string, cost: number, how: string) => void;
type Unpriced = AeroCost["unpriced"];

/** The systems whose price is not a line of their own: the K-F drive's multiplier (a battery, the sub-compact core) and a station's final multiplier (the K-F adapter, the modular station); the collars have a line each below. */
const NO_OWN_LINE = ["docking-hardpoint", "lithium-fusion-battery", "jump-sail", "sub-compact-kf-drive", "space-station-kf-adapter", "modular-space-station"];

/** The parts only a JumpShip, WarShip or station has: docking collars, the K-F drive (its parts and the core multiplier, and the support systems) or a station's sail, and the ship systems. */
function largeCraftLines(record: AeroRecord, kind: string, big: CapitalCostFigures, add: AddLine, unpriced: Unpriced): void {
  const systems = record.systems ?? {};
  const has = (system: string) => capitalSystemFigure(system, record.editionId) !== undefined && (systems[system] ?? 0) > 0;
  const hardpoints = has("docking-hardpoint") ? (systems["docking-hardpoint"] ?? 0) : 0;
  if (hardpoints > 0) add("Docking collars", big.collar * hardpoints, `${n(big.collar)} x ${n(hardpoints)}`);
  // The K-F parts are priced by every collar the vessel carries, the two each naval repair facility and DropShuttle bay incorporates among them.
  const collars = collarTotal(record);
  const { kf } = big;
  const drive = kfDrive(record);
  const sail = jumpSail(record);
  if (drive) {
    const parts: [string, number, string][] = [
      ["K-F drive coil", kf.coil.base + kf.coil.perCollar * collars, `${n(kf.coil.base)} + ${n(kf.coil.perCollar)} x ${n(collars)} collars`],
      ["K-F initiator", kf.initiator.base + kf.initiator.perCollar * collars, `${n(kf.initiator.base)} + ${n(kf.initiator.perCollar)} x ${n(collars)} collars`],
      ["K-F controller", kf.controller, n(kf.controller)],
      ["K-F tankage", kf.tankagePerIntegrity * drive.integrity, `${n(kf.tankagePerIntegrity)} x ${n(drive.integrity)} integrity`],
      ...(sail ? ([["Jump sail", kf.sailPerTon * sail.tons, `${n(kf.sailPerTon)} x ${n(sail.tons)} t`]] as [string, number, string][]) : []),
      ["K-F charging system", kf.charging.base + kf.charging.perCollar * collars, `${n(kf.charging.base)} + ${n(kf.charging.perCollar)} x ${n(collars)} collars`],
    ];
    for (const [label, cost, how] of parts) add(label, cost, how);
    const sum = parts.reduce((total, [, cost]) => total + cost, 0);
    const battery = has("lithium-fusion-battery");
    const sub = subCompact(record) && kf.subCompact !== undefined;
    // The sub-compact core is x16; with a lithium-fusion battery x16 times the battery's x3 = 48, the pattern of the compact core's x5 and x15 (owner ruling, 2026-11-27; the tables print no combined figure).
    const factor = sub ? (kf.subCompact ?? 1) * (battery ? kf.battery : 1) : kind === "warship" ? (battery ? kf.compactBattery : kf.compact) : battery ? kf.battery : 1;
    const core = sub ? "sub-compact core" : kind === "warship" ? (battery ? "compact core with a lithium-fusion battery" : "compact core") : battery ? "standard core with a lithium-fusion battery" : "standard core";
    if (factor !== 1) add(`K-F drive core (${core})`, sum * (factor - 1), `x ${n(factor)} on the drive parts above`);
  } else if (sail) {
    // A station's energy collection sail is the one K-F part it can have; no core multiplier applies.
    add("Jump sail", kf.sailPerTon * sail.tons, `${n(kf.sailPerTon)} x ${n(sail.tons)} t`);
  }
  const support = big.support;
  if (support && drive && kind === "jumpship") add("K-F drive support systems", support.jumpship.rate * (record.tons / support.jumpship.perTons), `${n(support.jumpship.rate)} x (${n(record.tons)} / ${n(support.jumpship.perTons)})`);
  if (support && drive && kind === "warship") add("K-F drive support systems", support.warship.rate * (support.warship.base + record.tons / support.warship.perTons), `${n(support.warship.rate)} x (${n(support.warship.base)} + ${n(record.tons)} / ${n(support.warship.perTons)})`);
  systemLines(record, big, add, unpriced);
}

/** The price of each ship system the record holds that has a line of its own (not the towing adapter, which a DropShip's cost adds itself). */
function systemLines(record: AeroRecord, big: CapitalCostFigures, add: AddLine, unpriced: Unpriced): void {
  for (const line of capitalSystems(record).lines) {
    if (NO_OWN_LINE.includes(line.kind) || (line.kind === "towing-adapter" && record.unitType === "dropship") || line.count <= 0 || !line.allowed) continue;
    const label = CAPITAL_SYSTEMS.find((r) => r.kind === line.kind)?.label ?? line.kind;
    const price = Object.hasOwn(big.systems, line.kind) ? big.systems[line.kind] : undefined;
    if (price === undefined) unpriced.push({ id: null, name: label, why: "no price in the cost tables" });
    else if ("each" in price) add(label, price.each * line.count, `${n(price.each)} x ${n(line.count)}`);
    else add(label, price.perTon * line.tons, `${n(price.perTon)} x ${n(line.tons)} t`);
  }
}

/** Transport bays and their doors: a price for each cubicle and door in the edition's table; infantry and battle armor bays are free, a kind the table prices not at all is listed.
 * TechManual p. 293 prices the ProtoMech bay for each five cubicles. */
function bayLines(record: AeroRecord, add: AddLine, unpriced: Unpriced): void {
  const prices = figureOf(AERO_BAY_PRICES, record.editionId);
  if (!prices) return;
  let doors = 0;
  for (const bay of record.bays ?? []) {
    doors += bay.doors;
    if (prices.free.includes(bay.kind)) continue;
    const label = craftBaysFor(record.editionId).find((r) => r.kind === bay.kind)?.label ?? bay.kind;
    if (Object.hasOwn(prices.cubicle, bay.kind)) {
      const each = prices.cubicle[bay.kind] ?? 0;
      add(label, each * bay.capacity, `${n(each)} x ${n(bay.capacity)} cubicles`);
    } else if (bay.kind === "protomech" && prices.protomechPer !== undefined) {
      const lots = Math.ceil(tidy(bay.capacity / 5));
      add(label, prices.protomechPer * lots, `${n(prices.protomechPer)} x ${n(lots)} lots of 5 cubicles`);
    } else unpriced.push({ id: null, name: label, why: "not printed: this edition's cost table has no price for this kind of bay" });
  }
  if (doors > 0) add("Bay doors", prices.door * doors, `${n(prices.door)} x ${n(doors)}`);
}

function costCite(editionId: string): string {
  const row = AERO_COST.find((r) => r.editions.includes(editionId));
  return row?.cite[editionId] ?? "";
}

/** The figures the cost uses, for the panel's note. */
export type { AeroCostFigures };
