// Battle Value 1 of a Combat Vehicle: the system of BattleTech Master Rules, Revised Edition (FanPro 35000), "Calculating Conventional Vehicle BV" (printed pp. 154-155) with the speed and
// defensive tables of p. 153, the weapon and equipment tables of pp. 156-158 and the skill multipliers of p. 158. It shares with Battle Value 2 (rules/vehicle/bv.ts) only the record, the result's
// shape and the neutral helpers: every table is in data/bv1.ts. A vehicle's steps are a 'Mech's with these differences: the Defensive Battle Rating is the armor factor once plus half the
// internal structure (turret and rotor included), with the defensive equipment, times the Vehicle Type Modifier and the Defensive Movement Factor, and takes off nothing; the Offensive Battle Rating
// has no heat step. Nothing here throws: an item the tables print no figure for is left out of the total and listed in `unvalued`, and `complete` says so. Where the page leaves a step open the
// reading taken is marked "our reading of p. N" at the line, and the Battle Values Maximum Tech, Revised prints for vehicles (pp. 95-98) decided it (.superpowers/master-rules-bv1-vehicle-sweep.md).
import {
  ARTEMIS,
  C3,
  DEFENSIVE_AMMO_STEMS,
  DEFENSIVE_MOVEMENT_FACTOR,
  NO_BV_OF_THEIR_OWN,
  REAR_FACTOR,
  TAG_ARROW,
  TARGETING_COMPUTER,
  VEHICLE_DEFENSIVE,
  VEHICLE_DEFENSIVE_STEMS,
  VEHICLE_NO_BV,
  VEHICLE_TYPE_MODIFIER,
  VEHICLE_VTOL,
  artemisFactorOf,
  bv1AmmoEntry,
  bv1Book,
  bv1Entry,
  launcherOfOneShot,
  isArtemisAmmo,
  BV1_LEVEL_THREE,
  BV1_PAGES,
  bv1LevelThreeBook,
} from "../../data/bv1";
import { rulesetOf } from "../../data/rulesets";
import { artemisAmmoBv, atLevelThree, levelThreeNote, movementModifier, skillMultiplier1, specialAmmoBv, speedFactor1 } from "../bv1";
import type { PilotSkills } from "../bv";
import type { Catalog } from "../catalog";
import { own, roundHalfUp, stemOf, tidy } from "../walk";
import type { VehicleBvLine, VehicleBvResult } from "./bv";
import { armorLocations, assignedArmor, itemFacts, playMovement, structurePoints } from "./vehicle";
import type { VehicleRecord } from "./vehicle";
import { mobileHqBonus } from "./level-three";

/** One weapon the offensive rating counts by arc. */
interface W {
  mountId: string;
  location: string;
  name: string;
  id: string;
  table: number;
  bv: number;
  rear: boolean;
}

/** The Speed Factor's total of movement points: Flanking MP plus "VTOL MP" (p. 154). Our reading of p. 154: see `VTOL_MP`. With Level Three's vehicle jump jets the jump MP is added to the flank MP, as for a 'Mech (Maximum Tech p. 92). */
export const vehicleSpeedMP = (record: Pick<VehicleRecord, "cruise" | "motive"> & Partial<Pick<VehicleRecord, "mounts" | "editionId" | "rulesLevel">>): number => {
  const move = playMovement(record);
  // The movement the equipment gives (a dune buggy's lower Cruising MP) is the Flank MP here; a supercharger or jet booster adds 1 to the total, as MASC does (Maximum Tech p. 91).
  return move.flank + (record.motive === "vtol" ? move.flank : 0) + jumpMP(record) + (move.boosted === undefined ? 0 : BV1_LEVEL_THREE.vehicle.speedBonus);
};

/** The jump MP of a vehicle's jump jets (Maximum Tech p. 92): the jets chosen, at Level Three. */
function jumpMP(record: Partial<Pick<VehicleRecord, "mounts" | "editionId" | "rulesLevel">>): number {
  if (record.mounts === undefined || record.editionId === undefined || !atLevelThree({ editionId: record.editionId, ...(record.rulesLevel === undefined ? {} : { rulesLevel: record.rulesLevel }) })) return 0;
  return record.mounts.filter((m) => stemOf(m.equipmentId ?? "") === BV1_LEVEL_THREE.vehicle.jumpStem).reduce((sum, m) => sum + Math.max(1, m.amount ?? 1), 0);
}

export function vehicleBattleValue1(record: VehicleRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }): VehicleBvResult {
  const lines: VehicleBvLine[] = [];
  const unvalued: string[] = [];
  const noBv: string[] = [];
  const additions: { label: string; points: number }[] = [];
  // The edition's own book for every cite the figure carries, and no figure for an item its book dropped (plan 1998, task 10).
  const book = bv1Book(record.editionId);
  const page = (basePage: number, key?: string) => book.page(basePage, key) ?? basePage;
  // The Level Three book as this edition names it (Maximum Tech, 1999 under the 1998 edition).
  const threeBook = bv1LevelThreeBook(record.editionId);
  const WHY_NONE = `the tables of ${book.book} (pp. ${String(page(BV1_PAGES.tables))}-${String(page(158))}) print no BV1 figure for it`;

  // ---- Movement (pp. 33, 59, 153-154) ------------------------------------------------------------------------------------------
  // The Defensive Movement Factor is that of the unit's highest potential Target Movement Modifier: the hexes it can move in a turn (Flanking MP), from the Attack Modifiers Table (p. 33),
  // and for a VTOL the modifier for jumping, 1 more (p. 59: "Use the target movement modifier for jumping to resolve attacks against VTOLs"; p. 154: "bonuses for VTOL movement capability").
  // With a supercharger or VTOL jet booster the greatest possible movement counts (Maximum Tech p. 91), the boosted flank where it is greater.
  const move = playMovement(record);
  const flank = Math.max(move.flank, move.boosted?.flank ?? 0);
  const vtol = record.motive === "vtol";
  const targetModifier = Math.min(DEFENSIVE_MOVEMENT_FACTOR.factors.length - 1, movementModifier(flank) + (vtol ? 1 : 0));
  const factor = DEFENSIVE_MOVEMENT_FACTOR.factors[targetModifier] ?? 1;

  // ---- The items ----------------------------------------------------------------------------------------------------------------
  const weapons: W[] = [];
  let defensiveEquipment = 0;
  let equipment = 0;
  let ammunition = 0;
  // Maximum Tech's Level Three additions (p. 92): what each adds to which step, kept apart from the Master Rules figures.
  const L3 = BV1_LEVEL_THREE.vehicle;
  const levelThree = atLevelThree(record);
  let baseDefensiveAdd = 0;
  let baseWeaponAdd = 0;
  let bridgeAdd = 0;
  let typeModifierAdd = 0;
  const pagesUsed = new Set<number>(move.boosted === undefined ? [] : [BV1_LEVEL_THREE.pages.mech]);
  const itemList = record.mounts.map((m) => ({ mount: m, facts: itemFacts(m, record, catalog) }));
  const isDefensive = (id: string) => VEHICLE_DEFENSIVE_STEMS.includes(stemOf(id));
  const named = (mount: { name: string }, row: { name: string }) => mount.name || row.name;
  for (const { mount, facts } of itemList) {
    const row = facts.row;
    if (row === undefined) {
      unvalued.push(`${mount.name || "an unnamed item"} (not in our equipment table)`);
      continue;
    }
    if (row.kind === "ammunition" || row.kind === "heat-sink" || row.kind === "jump-jet") continue;
    const stem = stemOf(row.id);
    if (row.kind === "weapon") {
      const launcher = launcherOfOneShot(row.id);
      const entry = bv1Entry(launcher ?? row.id, record.editionId);
      const figure = launcher ? entry?.oneShotBv : entry?.bv;
      if (figure === undefined) unvalued.push(`${named(mount, row)} (${WHY_NONE})`);
      else if (isDefensive(row.id)) defensiveEquipment += figure; // an anti-missile system (p. 154)
      // Rear-mounted is the rear location alone: a weapon in a side or the turret is not rear-mounted (our reading of p. 154, whose arcs are those of the 'Mech sheet; the turret turns to every side).
      else weapons.push({ mountId: mount.id, name: named(mount, row), id: row.id, location: mount.location, table: figure, bv: figure, rear: mount.location === "b" });
      continue;
    }
    if (ARTEMIS.ids.includes(row.id) || (levelThree && BV1_LEVEL_THREE.artemisV.ids.includes(row.id)) || C3.ids.includes(row.id) || TARGETING_COMPUTER.ids.includes(row.id)) continue; // valued with the weapons they serve
    // Below Level Three these are items the book's tables print no rule for: they count nothing, and the level check names each (the unit is valued as the book's unit tables value it).
    const threeStem = stem === L3.crew.stem || stem === L3.mastMount.stem || stem === L3.jumpStem || stem === L3.hq.stem || stem === L3.uplink.stem || Object.hasOwn(L3.baseDefensive, stem) || Object.hasOwn(L3.bridge, stem) || Object.hasOwn(L3.typeModifier, stem) || L3.noEffect.includes(stem) || Object.hasOwn(L3.counted, stem);
    if (!levelThree && threeStem) {
      noBv.push(`${named(mount, row)} (counts nothing below Level Three, where Maximum Tech's rule for it applies: ${threeBook} p. ${String(L3.page)})`);
      continue;
    }
    if (levelThree) {
      const cite = `${threeBook} p. ${String(L3.page)}`;
      if (threeStem) pagesUsed.add(L3.page);
      if (stem === L3.crew.stem) {
        baseWeaponAdd += L3.crew.baseWeapon;
        continue;
      }
      if (stem === L3.mastMount.stem) {
        baseWeaponAdd += L3.mastMount.baseWeapon;
        continue;
      }
      if (Object.hasOwn(L3.baseDefensive, stem)) {
        baseDefensiveAdd += L3.baseDefensive[stem] ?? 0;
        continue;
      }
      if (Object.hasOwn(L3.bridge, stem)) {
        bridgeAdd += L3.bridge[stem] ?? 0;
        continue;
      }
      if (Object.hasOwn(L3.typeModifier, stem)) {
        typeModifierAdd += L3.typeModifier[stem] ?? 0;
        continue;
      }
      if (stem === L3.jumpStem) continue; // its jump MP is in the speed factor
      if (stem === L3.uplink.stem) {
        noBv.push(`${named(mount, row)} (no BV of its own; its side adds ${String(L3.uplink.side)}, once for the side, not in this figure, ${threeBook} p. ${String(BV1_LEVEL_THREE.pages.mech)})`);
        continue;
      }
      if (stem === L3.hq.stem) {
        const side = mobileHqBonus(record) >= 2 ? L3.hq.mobile : L3.hq.field;
        noBv.push(`${named(mount, row)} (no BV of its own; its side adds ${String(side)}, once for the side and shared with an uplink, not in this figure, ${cite})`);
        continue;
      }
      if (Object.hasOwn(L3.counted, stem)) {
        noBv.push(`${named(mount, row)} (no BV of its own; counted in the ${L3.counted[stem]?.in ?? ""}, ${threeBook} p. ${String(L3.counted[stem]?.page ?? 0)})`);
        continue;
      }
      if (L3.noEffect.includes(stem)) {
        noBv.push(`${named(mount, row)} (no significant effect on Battle Value: ${threeBook} p. ${String(BV1_LEVEL_THREE.pages.general)} gives it no figure)`);
        continue;
      }
    }
    if (VEHICLE_NO_BV.stems.includes(stem) || NO_BV_OF_THEIR_OWN.stems.includes(stem)) {
      noBv.push(`${named(mount, row)} (no BV of its own: it changes neither the damage dealt nor survival, p. ${String(VEHICLE_NO_BV.page)})`);
      continue;
    }
    if (book.tagIds.includes(row.id)) {
      noBv.push(`${named(mount, row)} (no BV of its own; with Arrow IV and homing missiles it adds ${String(TAG_ARROW.points)} to the final BV, p. ${String(page(TAG_ARROW.page))})`);
      continue;
    }
    const entry = bv1Entry(row.id, record.editionId);
    if (entry === undefined) unvalued.push(`${named(mount, row)} (${WHY_NONE})`);
    else if (isDefensive(row.id)) defensiveEquipment += entry.bv; // an ECM suite (p. 154)
    else equipment += entry.bv;
  }
  // Ammunition, a bin at the tons it holds (a bin whose weight is not known counts as a ton).
  for (const { mount, facts } of itemList) {
    const row = facts.row;
    if (row === undefined || row.kind !== "ammunition") continue;
    const tons = facts.tons !== null && facts.tons > 0 ? facts.tons : 1;
    // Special ammunition at Level Three: the table's multiplier on the weapon's round (Maximum Tech p. 91).
    const special = levelThree ? specialAmmoBv(row, weapons.map((w) => w.id), itemList.some((i) => i.facts.row !== undefined && book.tagIds.includes(i.facts.row.id)), "vehicle", record.editionId) : undefined;
    if (typeof special === "number") {
      ammunition += special * tons;
      continue;
    }
    if (typeof special === "string") {
      unvalued.push(`${named(mount, row)} (${special})`);
      continue;
    }
    const entry = bv1AmmoEntry(row.id, record.editionId);
    const base = stemOf(row.id).replace(/-half$/, "");
    if (DEFENSIVE_AMMO_STEMS.includes(base)) defensiveEquipment += (entry?.ammoBv ?? 0) * tons; // the anti-missile system's rounds are defensive with it (p. 154); no cap is printed (our reading of p. 152)
    else if (entry) ammunition += entry.ammoBv * tons;
    else if (isArtemisAmmo(base, levelThree)) {
      const figure = artemisAmmoBv(row.feeds ?? [], mount.loadedAs !== undefined ? [mount.loadedAs.replace(/^ammo-/, "")] : weapons.map((w) => w.id), "vehicle", record.editionId);
      if (typeof figure === "number") ammunition += figure * tons;
      else unvalued.push(`${named(mount, row)} (${figure})`);
    } else unvalued.push(`${named(mount, row)} (${WHY_NONE})`);
  }
  // Artemis IV raises the BV of the launcher it serves, not its ammunition: one system to a launcher of the same location (our reading of p. 131: a vehicle's mount has no link to its launcher).
  const served = new Set<W>();
  for (const { mount, facts } of itemList) {
    if (facts.row === undefined || !(ARTEMIS.ids.includes(facts.row.id) || (levelThree && BV1_LEVEL_THREE.artemisV.ids.includes(facts.row.id)))) continue;
    const host = weapons.find((w) => !served.has(w) && ARTEMIS.launchers.test(w.id) && w.location === mount.location);
    if (host === undefined) unvalued.push(`${named(mount, facts.row)} (not on a launcher it can serve, so its bonus is not counted)`);
    else {
      served.add(host);
      host.bv = host.table * (BV1_LEVEL_THREE.artemisV.ids.includes(facts.row.id) ? BV1_LEVEL_THREE.artemisV.factor : artemisFactorOf(facts.row.id)); // the Artemis V is 30 percent (Maximum Tech p. 90), the Artemis IV 20
    }
  }

  // Rear-mounted weapons count half; if their total BV is higher than that of the other arcs, the rear arc is taken as the front and the others as the rear (p. 154).
  const rearBv = weapons.filter((w) => w.rear).reduce((sum, w) => sum + w.bv, 0);
  const otherBv = weapons.filter((w) => !w.rear).reduce((sum, w) => sum + w.bv, 0);
  const swapped = rearBv > otherBv;
  const asRear = (w: W) => (swapped ? !w.rear : w.rear);
  const effective = (w: W) => (asRear(w) ? w.bv * REAR_FACTOR : w.bv);
  const weaponTotal = weapons.reduce((sum, w) => sum + effective(w), 0);
  // A targeting computer is worth a fifth of the lasers, PPCs, Gauss rifles and autocannon it links, rear ones halved, no ammunition (note D, p. 158).
  const hasTc = itemList.some((i) => i.facts.row !== undefined && TARGETING_COMPUTER.ids.includes(i.facts.row.id));
  const targetingComputer = hasTc ? weapons.filter((w) => TARGETING_COMPUTER.linked.some((p) => p.test(w.id))).reduce((sum, w) => sum + effective(w), 0) * TARGETING_COMPUTER.share : 0;

  // ---- Defensive Battle Rating (p. 154) -------------------------------------------------------------------------------------------
  const armor = assignedArmor(record) * VEHICLE_DEFENSIVE.armorFactor;
  const structure = structurePoints(record) * armorLocations(record).length * VEHICLE_DEFENSIVE.structureFactor; // every location's boxes, the turret's and the rotor's among them
  const modifier = own(VEHICLE_TYPE_MODIFIER.values, record.motive);
  if (modifier === undefined) unvalued.push(`the ${record.motive} motive type (the Vehicle Type Modifiers Table, p. ${String(page(VEHICLE_TYPE_MODIFIER.page))}, has no modifier for it)`);
  const typeModifier = tidy((modifier ?? 1) + typeModifierAdd);
  // The bridge's figure is added after the type and movement factors (Maximum Tech p. 92); the bulldozer's, the minesweeper's and the coolant systems' go into the base rating.
  const defensive = (armor + structure + defensiveEquipment + baseDefensiveAdd) * typeModifier * factor + bridgeAdd;
  lines.push(
    { label: "Armor factor", value: tidy(armor), note: `${String(assignedArmor(record))} x ${String(VEHICLE_DEFENSIVE.armorFactor)}` },
    { label: "Half the structure points", value: tidy(structure), note: `${String(structurePoints(record) * armorLocations(record).length)} / 2` },
    { label: "Defensive equipment", value: tidy(defensiveEquipment) },
    ...(baseDefensiveAdd > 0 ? [{ label: "Level Three additions to the base rating", value: baseDefensiveAdd, note: `${threeBook} p. ${String(L3.page)}` }] : []),
    { label: "Vehicle type modifier", value: typeModifier, note: typeModifierAdd > 0 ? `${String(tidy(modifier ?? 1))} and ${String(typeModifierAdd)} for its motive equipment, ${threeBook} p. ${String(L3.page)}` : undefined },
    { label: "Defensive movement factor", value: factor, note: `${move.boosted === undefined ? "" : "boosted "}flank ${String(flank)} MP, Target Movement Modifier +${String(targetModifier)}${vtol ? ` (a VTOL's, with the jumping bonus, p. ${String(page(VEHICLE_VTOL.page))})` : ""}` },
    ...(bridgeAdd > 0 ? [{ label: "Bridge, after the factors", value: bridgeAdd, note: `${threeBook} p. ${String(L3.page)}` }] : []),
    { label: "Defensive Battle Rating", value: tidy(defensive) },
  );

  // ---- Offensive Battle Rating (pp. 154-155) --------------------------------------------------------------------------------------
  const base = weaponTotal + targetingComputer + ammunition + equipment + baseWeaponAdd;
  const speedMP = vehicleSpeedMP(record);
  const speed = speedFactor1(speedMP);
  const offensive = base * speed;
  lines.push(
    { label: "Weapons, ammunition and equipment", value: tidy(base), note: swapped ? "the forward weapons counted as the rear, the rear ones being worth more" : undefined },
    { label: "Speed factor", value: speed, note: `${String(speedMP)} MP, flanking${vtol ? " and VTOL" : ""}${jumpMP(record) > 0 ? " and jumping" : ""}${move.boosted === undefined ? "" : ", 1 more for its supercharger or booster"}` },
    { label: "Offensive Battle Rating", value: tidy(offensive) },
  );

  // ---- Final (pp. 154-155, 157-158) -----------------------------------------------------------------------------------------------
  // C3 master, slave and improved C3: 35 percent of the unit's weapons (no ammunition, defensive equipment or artillery), rear ones halved, on the final BV, as a record is worked as if its network
  // were complete (our reading of note D, as for a 'Mech).
  if (itemList.some((i) => i.facts.row !== undefined && C3.ids.includes(i.facts.row.id))) {
    const share = weapons.filter((w) => !C3.artillery.includes(stemOf(w.id))).reduce((sum, w) => sum + effective(w), 0) * C3.share;
    additions.push({ label: `C3 network: ${String(C3.share * 100)} percent of the weapons' BV (note D, p. ${String(page(C3.page))})`, points: tidy(share) });
  }
  const arrow = weapons.some((w) => stemOf(w.id) === TAG_ARROW.arrowStem);
  const homing = itemList.some((i) => i.facts.row?.kind === "ammunition" && stemOf(i.facts.row.id) === TAG_ARROW.homingAmmoStem);
  if (arrow && homing && itemList.some((i) => i.facts.row !== undefined && book.tagIds.includes(i.facts.row.id))) additions.push({ label: `Arrow IV with homing missiles and a TAG (note A, p. ${String(page(TAG_ARROW.page))})`, points: TAG_ARROW.points });
  for (const a of additions) lines.push({ label: a.label, value: a.points });
  const baseBv = roundHalfUp(defensive + offensive + additions.reduce((s, a) => s + a.points, 0));
  // The skill multiplier comes last, on the rounded Battle Value (our reading of p. 158, as for a 'Mech). A vehicle crew has the Gunnery and Piloting (driving) skills the table is indexed by
  // (p. 154: "a vehicle controlled by a vehicle crew with the standard Gunnery and Piloting Skill levels of Gunnery 4 and Piloting 5"), so it reads the table's rows and columns as a 'Mech does.
  const multiplier = skillMultiplier1(pilot);
  const total = roundHalfUp(baseBv * multiplier);
  // A Level Three rule that changes the figure: say what the unit is at Level Two, which is what the book's unit tables print for a published unit (p. 6).
  const levelTwo = levelThree && record.editionId !== undefined ? vehicleBattleValue1({ ...record, rulesLevel: rulesetOf(record.editionId).levels[0] ?? "standard" }, catalog, pilot).total : total;
  return {
    total,
    ...(levelTwo === total ? {} : { levelThreeNote: levelThreeNote(levelTwo, pagesUsed, threeBook) }),
    defensive: tidy(defensive),
    offensive: tidy(offensive),
    skillMultiplier: multiplier,
    lines,
    unvalued,
    complete: unvalued.length === 0,
    baseBv,
    noBv,
  };
}
