// Battle Value 1 of a 'Mech record: the system of BattleTech Master Rules, Revised Edition (FanPro 35000), printed pp. 152-159, with its tables
// in data/bv1.ts. It shares nothing with Battle Value 2 (rules/bv.ts) but the record it reads, the result's shape and the neutral helpers of
// rules/walk.ts. Nothing here throws: an item the tables print no figure for is left out of the total and listed in `unvalued`, and
// `complete` says so. Where the book's text is ambiguous the reading taken is noted at the line as "our reading of p. N".
import {
  ARTEMIS,
  ARTEMIS_AMMO,
  BV1_BOOK,
  BV1_PAGES,
  C3,
  CASE_STEMS,
  DEFENSIVE,
  DEFENSIVE_AMMO_STEMS,
  DEFENSIVE_MOVEMENT_FACTOR,
  DEFENSIVE_STEMS,
  ENHANCED_MOVEMENT,
  GAUSS,
  HEAT_MULTIPLIER,
  INERT_AMMO,
  MOVEMENT_HEAT,
  NO_BV_OF_THEIR_OWN,
  PHYSICAL,
  REAR_FACTOR,
  SKILL_MULTIPLIER,
  SPEED_FACTOR,
  STEALTH,
  TAG_ARROW,
  TARGET_MOVEMENT,
  TARGETING_COMPUTER,
  bv1AmmoEntry,
  bv1Entry,
  launcherOfOneShot,
} from "../data/bv1";
import type { BvResult, PilotSkills, Unvalued, WeaponLine } from "./bv";
import type { Catalog } from "./catalog";
import { totalHeatSinks, walkMP } from "./mech";
import type { LocationCode, MechRecord } from "./mech";
import { armorPoints, equipmentItems, heatSinkCapacity, jumpMP as jumpJets, mascOf, own, roundHalfUp, stemOf, structureTotal, tidy, tsmOf } from "./walk";
import type { Item } from "./walk";

/** Target Movement Modifier of a unit that moved this many hexes (the Attack Modifiers Table, p. 33). */
export function movementModifier(hexes: number): number {
  return TARGET_MOVEMENT.bands.find((band) => hexes <= band.upTo)?.modifier ?? 0;
}

/** Speed Factor of a Running MP + Jumping MP total: the table to 25, the book's formula beyond it (p. 153). */
export function speedFactor1(total: number): number {
  const { table, offset, divisor, exponent, decimals } = SPEED_FACTOR;
  if (total < table.length) return table[Math.max(0, total)] ?? 1;
  const scale = 10 ** decimals;
  return Math.round(((total - offset) / divisor + 1) ** exponent * scale) / scale;
}

/** BV Skill Multiplier (p. 158); a skill outside the table's 0 to 7 is held to its edge, our reading of a table that prints no more. */
export function skillMultiplier1(pilot: PilotSkills): number {
  const clamp = (n: number) => Math.min(7, Math.max(0, Math.round(n)));
  return SKILL_MULTIPLIER.rows[clamp(pilot.gunnery)]?.[clamp(pilot.piloting)] ?? 1;
}

/** Artemis-capable ammunition is worth the per-ton figure of the launcher it feeds (p. 131, note B): the standard launchers of its families on the unit (`launcherIds`). When they differ, or
 * there is none, which launcher the bin feeds is not known, and the answer is the reason it stays unvalued. Both the 'Mech and the vehicle calculation read it. */
export function artemisAmmoBv(feeds: readonly string[], launcherIds: readonly string[], unit = "'Mech"): number | string {
  const figures = new Set<number>();
  for (const id of launcherIds) {
    const family = /^([a-z]+)-\d+-(is|clan)$/.exec(id)?.[1];
    const figure = family !== undefined && feeds.includes(family) ? bv1Entry(id)?.ammoBv : undefined;
    if (figure !== undefined) figures.add(figure);
  }
  if (figures.size === 0) return `no launcher on this ${unit} for it to feed that the tables of ${BV1_BOOK} give an ammunition figure for (p. ${String(ARTEMIS_AMMO.page)})`;
  if (figures.size > 1) return `the launchers it could feed have different ammunition figures a ton (${[...figures].sort((a, b) => a - b).join(", ")}), so which one the bin feeds is not on the record (p. ${String(ARTEMIS_AMMO.page)})`;
  return [...figures][0] ?? 0;
}

const heatMultiplier = (id: string): number => {
  for (const rule of [HEAT_MULTIPLIER.ultra, HEAT_MULTIPLIER.streak, HEAT_MULTIPLIER.rotary]) if (rule.pattern.test(id)) return rule.factor;
  return 1;
};

/** Where damage goes on from an arm (the Damage Transfer Diagram): CASE in the torso next inward covers the arm (p. 153). */
const INWARD: Partial<Record<LocationCode, LocationCode>> = { LA: "LT", RA: "RT" };
const ARMS: LocationCode[] = ["LA", "RA"];
const TORSOS: LocationCode[] = ["LT", "RT"];
const BODY: LocationCode[] = ["CT", "HD"];

const WHY_NONE = `the tables of ${BV1_BOOK} (pp. ${String(BV1_PAGES.tables)}-158) print no BV1 figure for it`;

/** One weapon the offensive rating counts by arc, and the arithmetic done on it. */
interface W {
  item: Item;
  /** The table's figure, and what it is after Artemis IV. */
  table: number;
  bv: number;
  heat: number;
  rear: boolean;
  notes: string[];
}

export function battleValue1(record: MechRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }): BvResult {
  const unvalued: Unvalued[] = [];
  const zeroByRule: Unvalued[] = [];
  const additions: { label: string; points: number }[] = [];
  const { chassis } = record;
  const { items, unknown } = equipmentItems(record, catalog);
  for (const mount of unknown) unvalued.push({ mountId: mount.id, name: mount.name, why: "not in our equipment table" });
  const has = (ids: string[]) => items.some((i) => ids.includes(i.row.id));
  /** Tons in a bin; a bin whose weight is not known counts as a ton. */
  const binTons = (tons: number | undefined) => (tons !== undefined && tons > 0 ? tons : 1);
  const clan = record.techBase === "clan";
  const stealth = chassis.armorType === "stealth";

  // ---- Movement (pp. 20-21, 145, 148, 153) -------------------------------------------------------------------------------------
  const walk = walkMP(record) ?? Math.max(0, Math.floor(chassis.engine.rating / Math.max(1, record.tons)));
  const tsm = tsmOf(record, items) !== undefined;
  const mascFound = mascOf(record, items);
  // A record that names MASC as its myomer has it as surely as one that mounts it: either counts (our reading of p. 145).
  const masc = mascFound.named || mascFound.mounts.length > 0;
  const runMP = Math.ceil(walk * 1.5);
  const jumpMP = jumpJets(items);
  // The highest Target Movement Modifier: running (MASC doubles the Walking MP; triple-strength myomer adds 1 to it first) or jumping, which adds 1.
  const fastest = Math.max(runMP, masc ? walk * ENHANCED_MOVEMENT.mascRunFactor : 0, tsm ? Math.ceil((walk + ENHANCED_MOVEMENT.tsmWalkBonus) * 1.5) : 0);
  const targetModifier = Math.max(movementModifier(fastest), jumpMP > 0 ? movementModifier(jumpMP) + TARGET_MOVEMENT.jumpBonus : 0);
  const factor = DEFENSIVE_MOVEMENT_FACTOR.factors[Math.min(targetModifier, DEFENSIVE_MOVEMENT_FACTOR.factors.length - 1)] ?? 1;
  // The most heat movement can make in a turn: running, or jumping (p. 21).
  const movementHeat = Math.max(MOVEMENT_HEAT.running, jumpMP > 0 ? Math.max(MOVEMENT_HEAT.jumpMinimum, jumpMP * MOVEMENT_HEAT.jumpPerHex) : 0);

  // ---- Weapons: every item the tables give a figure, by firing arc -----------------------------------------------------------------
  const isDefensive = (id: string) => DEFENSIVE_STEMS.includes(stemOf(id));
  const isPhysical = (id: string) => Object.hasOwn(PHYSICAL.rows, stemOf(id));
  const weapons: W[] = [];
  /** Every weapon's heat but an anti-missile system's (see below), the physical weapons included. */
  const heatOf: { item: Item; heat: number }[] = [];
  for (const item of items) {
    const { row, mount } = item;
    if (row.kind !== "weapon") continue;
    const noHeat = "its heat is not printed, so the heat steps cannot be worked out";
    const heat = (row.heat ?? 0) * heatMultiplier(row.id);
    // An anti-missile system's heat is not counted: the book calls it defensive equipment (p. 152) and counts the heat of the weapons a 'Mech fires (p. 153). Our reading
    // before was that it fires too; the Battle Value printed for the Grim Reaper GRM-R-PR29 in Maximum Tech, Revised (p. 99) is reached only without its 1 heat.
    if (!isDefensive(row.id)) heatOf.push({ item, heat });
    if (isDefensive(row.id) || isPhysical(row.id)) continue;
    const launcher = launcherOfOneShot(row.id);
    const entry = bv1Entry(launcher ?? row.id);
    const figure = launcher ? entry?.oneShotBv : entry?.bv;
    // One line for a weapon, with every reason that applies.
    if (figure === undefined) {
      unvalued.push({ mountId: mount.id, name: mount.name, why: row.heat === undefined ? `${WHY_NONE}, and ${noHeat}` : WHY_NONE });
      continue;
    }
    if (row.heat === undefined) unvalued.push({ mountId: mount.id, name: mount.name, why: noHeat });
    weapons.push({ item, table: figure, bv: figure, heat, rear: mount.rear === true, notes: [] });
  }

  // Artemis IV raises the BV of the launcher it serves, not its ammunition: the launcher it is linked to, else the first standard LRM or SRM launcher in its location (a head
  // Artemis serves a center torso launcher, p. 131). Each launcher has its own.
  const served = new Set<W>();
  for (const { mount, row } of items.filter((i) => ARTEMIS.ids.includes(i.row.id))) {
    const host =
      weapons.find((w) => w.item.mount.id === mount.linkedTo) ??
      weapons.find((w) => !served.has(w) && ARTEMIS.launchers.test(w.item.row.id) && (w.item.mount.location === mount.location || (mount.location === "HD" && w.item.mount.location === "CT")));
    if (host && ARTEMIS.launchers.test(host.item.row.id) && !served.has(host)) {
      served.add(host);
      host.bv = host.table * ARTEMIS.factor;
      host.notes.push(`${row.name}: x${String(ARTEMIS.factor)}`);
    } else unvalued.push({ mountId: mount.id, name: mount.name, why: "not linked to a launcher it can serve, so its bonus is not counted" });
  }

  // Rear-mounted weapons count half; if their total BV is higher than that of the other firing arcs (an arm's weapons among them), the rear arc is taken as the front and the
  // others as the rear (p. 153). The arc counted as the rear is the one whose weapons count half and whose heat is ignored (our reading of p. 153).
  const rearBv = weapons.filter((w) => w.rear).reduce((sum, w) => sum + w.bv, 0);
  const otherBv = weapons.filter((w) => !w.rear).reduce((sum, w) => sum + w.bv, 0);
  const swapped = rearBv > otherBv;
  const asRear = (rear: boolean) => (swapped ? !rear : rear);
  const effective = (w: W) => (asRear(w.rear) ? w.bv * REAR_FACTOR : w.bv);
  for (const w of weapons) {
    if (asRear(w.rear)) w.notes.push(swapped && !w.rear ? "forward arc taken as the rear, the rear weapons being worth more: half" : "rear-firing: half");
  }

  // ---- Defensive Battle Rating (pp. 152-153) -----------------------------------------------------------------------------------
  const armor = armorPoints(record) * DEFENSIVE.armorFactor;
  const structureFactor = own(DEFENSIVE.structureFactor, chassis.engine.type);
  if (structureFactor === undefined) unvalued.push({ name: `engine type "${chassis.engine.type}"`, why: "no printed internal structure rate; counted as a standard engine's 1.5" });
  const structure = structureTotal(record) * (structureFactor ?? DEFENSIVE.structureFactor.standard ?? 1.5);

  // Defensive equipment: anti-missile systems with their ammunition, anti-personnel pods and ECM suites (p. 152). No cap is printed on the ammunition (our reading of p. 152).
  let defensiveEquipment = 0;
  for (const { mount, row, tons } of items) {
    if (row.kind === "ammunition") {
      if (DEFENSIVE_AMMO_STEMS.includes(stemOf(row.id).replace(/-half$/, ""))) defensiveEquipment += (bv1AmmoEntry(row.id)?.ammoBv ?? 0) * binTons(tons);
    } else if (isDefensive(row.id)) {
      const entry = bv1Entry(row.id);
      if (entry) defensiveEquipment += entry.bv;
      else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
    }
  }

  // Explosive ammunition (20 a ton) and Gauss rifles (a ton each), by where they are: a Clan 'Mech's only in the center torso, legs and head; an Inner Sphere XL 'Mech's anywhere;
  // any other Inner Sphere 'Mech's in the center torso, legs and head, in a torso with no CASE, and in an arm with no CASE in it or the torso next inward (p. 153).
  const xl = chassis.engine.type.startsWith("xl");
  const caseAt = (loc: LocationCode | undefined) => loc !== undefined && items.some((i) => i.mount.location === loc && CASE_STEMS.includes(stemOf(i.row.id)));
  const exposed = (loc: LocationCode | null): boolean => {
    if (loc === null || BODY.includes(loc) || (!TORSOS.includes(loc) && !ARMS.includes(loc))) return true; // center torso, head, legs, or not placed
    if (clan) return false;
    if (xl) return true;
    return TORSOS.includes(loc) ? !caseAt(loc) : !(caseAt(loc) || caseAt(INWARD[loc]));
  };
  let explosive = 0;
  for (const { mount, row, tons } of items) {
    const ammo = row.kind === "ammunition" && !INERT_AMMO.stems.includes(stemOf(row.id).replace(/-half$/, ""));
    if (ammo && exposed(mount.location)) explosive += DEFENSIVE.explosivePerTon * binTons(tons);
    if (row.kind === "weapon" && GAUSS.stems.includes(stemOf(row.id)) && exposed(mount.location)) explosive += DEFENSIVE.explosivePerTon * DEFENSIVE.gaussTons;
  }

  // Maximum potential heat: every weapon fired and the hottest movement, the heat of the rear-firing arc ignored (p. 153).
  const sinks = heatSinkCapacity(record) ?? totalHeatSinks(chassis.heatSinks);
  const weaponHeat = heatOf.reduce((sum, h) => sum + (asRear(h.item.mount.rear === true) ? 0 : h.heat), 0);
  const maximumHeat = weaponHeat + movementHeat;
  const heatSubtraction = Math.max(0, maximumHeat - sinks) * DEFENSIVE.heatPoint;
  const before = armor + structure + record.tons + defensiveEquipment;
  const subtotal = Math.max(DEFENSIVE.floor, before - explosive - heatSubtraction);
  const defensiveRating = subtotal * factor;

  // ---- Offensive Battle Rating (pp. 153-154) -----------------------------------------------------------------------------------
  const lines: WeaponLine[] = weapons.map((w) => ({
    mountId: w.item.mount.id,
    name: w.item.mount.name,
    unmodifiedBv: w.table,
    modifiedBv: effective(w),
    heat: w.heat,
    counted: asRear(w.rear) ? "rear half" : "full",
    notes: w.notes,
  }));
  const weaponTotal = weapons.reduce((sum, w) => sum + effective(w), 0);
  // A targeting computer is worth a fifth of the lasers, PPCs, Gauss rifles and autocannon it links, rear ones halved, no ammunition (note E, p. 158).
  const linked = weapons.filter((w) => TARGETING_COMPUTER.linked.some((pattern) => pattern.test(w.item.row.id)));
  const targetingComputer = has(TARGETING_COMPUTER.ids) ? linked.reduce((sum, w) => sum + effective(w), 0) * TARGETING_COMPUTER.share : 0;

  let ammunition = 0;
  for (const { mount, row, tons } of items) {
    if (row.kind !== "ammunition" || DEFENSIVE_AMMO_STEMS.includes(stemOf(row.id).replace(/-half$/, ""))) continue;
    const entry = bv1AmmoEntry(row.id);
    if (entry) ammunition += entry.ammoBv * binTons(tons);
    else if (stemOf(row.id).replace(/-half$/, "") === ARTEMIS_AMMO.stem) {
      const figure = artemisAmmoBv(row.feeds ?? [], weapons.map((w) => w.item.row.id));
      if (typeof figure === "number") ammunition += figure * binTons(tons);
      else unvalued.push({ mountId: mount.id, name: mount.name, why: figure });
    } else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
  }

  // Other offensive equipment: the probes and the physical weapons (a hatchet or sword counts damage times its factor). Items the tables mark as having no BV of their own are noted.
  let equipment = 0;
  const perMechSaid = new Set<string>();
  for (const { mount, row } of items) {
    if (row.kind === "weapon" && !isPhysical(row.id)) continue; // a weapon is counted by arc above
    if (row.kind === "ammunition" || row.kind === "heat-sink" || row.kind === "jump-jet" || isDefensive(row.id)) continue;
    const stem = stemOf(row.id);
    const physical = own(PHYSICAL.rows, stem);
    if (physical) equipment += (Math.ceil(record.tons / physical.tonsPerPoint - 1e-9) + physical.bonus) * physical.factor;
    else if (ARTEMIS.ids.includes(row.id) || C3.ids.includes(row.id) || TARGETING_COMPUTER.ids.includes(row.id)) continue; // valued above and below
    else if (NO_BV_OF_THEIR_OWN.stems.includes(stem)) {
      // A myomer is mounted once for each of its slots (rules/walk.ts): the line is said once for the item.
      if (row.perMech !== undefined) {
        if (perMechSaid.has(row.id)) continue;
        perMechSaid.add(row.id);
      }
      zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own: it is counted in the defensive and speed figures (p. ${String(NO_BV_OF_THEIR_OWN.page)})` });
    }
    else if (TAG_ARROW.tagIds.includes(row.id)) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own; with Arrow IV and homing missiles it adds ${String(TAG_ARROW.points)} to the final BV (p. ${String(TAG_ARROW.page)})` });
    else {
      const entry = bv1Entry(row.id);
      if (entry) equipment += entry.bv;
      else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
    }
  }

  const base = weaponTotal + targetingComputer + ammunition + equipment;
  // The heat adjustment (p. 154): when the maximum potential heat, with stealth armor's 10 more, exceeds the heat sinks, X = (sinks x base) / heat, Y = (base - X) / 2, and X + Y is
  // the rating. The 10 for stealth armor is printed in this step alone, so it is not in the defensive subtraction (our reading of pp. 153-154).
  const offensiveHeat = maximumHeat + (stealth ? STEALTH.heat : 0);
  const over = offensiveHeat > sinks;
  const x = (sinks * base) / Math.max(1, offensiveHeat);
  const y = (base - x) / 2;
  const modified = over ? x + y : base;
  // Speed: Running MP + Jumping MP, 1 more with MASC or triple-strength myomer; stealth armor adds 0.2 to the factor (p. 154).
  const speedMP = runMP + jumpMP + (masc || tsm ? ENHANCED_MOVEMENT.speedBonus : 0);
  const speed = tidy(speedFactor1(speedMP) + (stealth ? STEALTH.speedFactor : 0));
  const offensiveRating = modified * speed;

  // ---- Final (p. 154, notes A and D pp. 157-158, p. 158) -----------------------------------------------------------------------------
  // C3 master, slave and improved C3: 35 percent of the unit's weapons (no ammunition, defensive equipment or artillery), rear ones halved, on the final BV. The book makes it
  // depend on the fighting group having a complete network; a record is worked as if it did (our reading of note D).
  if (has(C3.ids)) {
    const share = weapons.filter((w) => !C3.artillery.includes(stemOf(w.item.row.id))).reduce((sum, w) => sum + effective(w), 0) * C3.share;
    additions.push({ label: `C3 network: ${String(C3.share * 100)} percent of the weapons' BV, when the force has a complete network (note D, p. ${String(C3.page)})`, points: tidy(share) });
  }
  // Arrow IV with homing missiles and a TAG (or an Inner Sphere C3 master) together: 200 points. The book counts the unit's fighting group too; only what is on this record is known.
  const arrow = weapons.some((w) => stemOf(w.item.row.id) === TAG_ARROW.arrowStem);
  const homing = items.some((i) => i.row.kind === "ammunition" && stemOf(i.row.id) === TAG_ARROW.homingAmmoStem);
  if (arrow && homing && has(TAG_ARROW.tagIds)) additions.push({ label: `Arrow IV with homing missiles and a TAG (note A, p. ${String(TAG_ARROW.page)})`, points: TAG_ARROW.points });
  const sum = defensiveRating + offensiveRating + additions.reduce((s, a) => s + a.points, 0);
  const baseBv = roundHalfUp(sum);
  // The skill multiplier comes last and is applied to the rounded Battle Value (our reading of p. 158: the multiplier follows "all other modifiers", the rounding is p. 154's).
  const multiplier = skillMultiplier1(pilot);
  return {
    total: roundHalfUp(baseBv * multiplier),
    baseBv,
    pilot,
    skillMultiplier: multiplier,
    complete: unvalued.length === 0,
    defensive: {
      armor: tidy(armor),
      structure: tidy(structure),
      gyro: 0,
      equipment: defensiveEquipment,
      explosiveAmmo: tidy(explosive),
      subtotal: tidy(subtotal),
      targetModifier,
      factor,
      rating: tidy(defensiveRating),
      tonnage: record.tons,
      heatSubtraction: tidy(heatSubtraction),
    },
    offensive: {
      weapons: lines,
      ammunition: tidy(ammunition),
      equipment: tidy(equipment),
      tonnage: 0,
      weaponRating: tidy(modified),
      heatSinkCapacity: sinks,
      stealthHeat: stealth ? STEALTH.heat : 0,
      heatEfficiency: sinks - movementHeat,
      movementHeat,
      totalWeaponHeat: tidy(weaponHeat),
      runMP,
      jumpMP,
      speedMP,
      speedFactor: speed,
      rating: tidy(offensiveRating),
      targetingComputer: tidy(targetingComputer),
      baseWeaponRating: tidy(base),
      heatAdjusted: over ? { x: tidy(x), y: tidy(y), rating: tidy(modified) } : undefined,
    },
    modifiers: { smallCockpit: false, torsoCockpit: false, tsm, industrialTsm: false, noFireControl: false },
    unvalued,
    zeroByRule,
    additions,
    cite: { book: BV1_BOOK, firstPage: BV1_PAGES.first, lastPage: BV1_PAGES.last },
  };
}
