// Battle Value 1 of a ProtoMech: BattleTech Master Rules, Revised Edition (FanPro 35000), "Calculating ProtoMech BV" (printed pp. 155-156), which says a ProtoMech is worked as a conventional vehicle (p. 154) with
// a few changes: its tonnage is added to the Defensive Battle Rating, it has no Vehicle Type Modifier, its Defensive Movement Factor is 0.1 higher, a launcher built by the tube has its own table (p. 155) and
// ammunition is valued by the kilogram with the fractions kept. The speed and defensive tables are p. 153, the weapon and equipment tables pp. 156-158 and the skill multipliers p. 158 (the 5 column, for
// a ProtoMech pilot has no Piloting Skill). Every table is in data/bv1.ts; this shares with Battle Value 2 (rules/protomech/rating.ts) only the record and the result's shape. Nothing throws: an item the
// tables print no figure for is left out and listed in `unvalued`. Where the page leaves a step open the reading taken is marked "our reading of p. N" at the line.
import { ARTEMIS, BV1_BOOK, DEFENSIVE_MOVEMENT_FACTOR, NO_BV_OF_THEIR_OWN, PROTO_DEFENSIVE, REAR_FACTOR, TAG_ARROW, VEHICLE_DEFENSIVE_STEMS, bv1Entry, protoLauncherBv } from "../../data/bv1";
import type { PilotSkills } from "../bv";
import { movementModifier, skillMultiplier1, speedFactor1 } from "../bv1";
import type { Catalog } from "../catalog";
import { roundHalfUp, stemOf, tidy } from "../walk";
import { armorPoints, ammoKg, artemisHosts, isArtemis, launcherOf, mountName, plainRun, rowOf, structurePoints, tubesOf } from "./build";
import type { ProtoBv, ProtoBvLine, ProtoBvStep, Unvalued } from "./rating";
import type { ProtoMount, ProtoRecord } from "./record";

/** One weapon the offensive rating counts: its figure, its ammunition's BV a ton, and whether it fires to the rear. */
interface W {
  mount: ProtoMount;
  name: string;
  bv: number;
  ammoPerTon: number;
  rear: boolean;
}

export function protoBattleValue1(record: ProtoRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }): ProtoBv {
  const ctx = { editionId: record.editionId, catalog };
  const unvalued: Unvalued[] = [];
  const noBv: string[] = [];
  const artemis: { mount: ProtoMount; name: string }[] = [];
  const weapons: W[] = [];
  let defensiveSystems = 0;
  let defensiveAmmo = 0;
  let equipment = 0;
  const kgOf = (mount: ProtoMount) => ammoKg(mount, ctx);

  for (const mount of record.mounts) {
    const name = mountName(mount) || "Unnamed item";
    const launch = launcherOf(mount);
    if (launch) {
      const figure = protoLauncherBv(launch.kind, tubesOf(mount));
      if (figure === undefined) unvalued.push({ mountId: mount.id, name, why: `the tables of ${BV1_BOOK} print no BV1 figure for a launcher of that kind and size` });
      else weapons.push({ mount, name, bv: figure.bv, ammoPerTon: figure.ammoBv, rear: mount.rear === true });
      continue;
    }
    const row = rowOf(catalog, record, mount);
    if (!row) {
      unvalued.push({ mountId: mount.id, name, why: "an item not in our equipment table" });
      continue;
    }
    // An Artemis IV has no BV of its own: it raises the launcher it serves, below (note B).
    if (isArtemis(mount)) {
      artemis.push({ mount, name });
      continue;
    }
    const stem = stemOf(row.id);
    // CASE, MASC and triple-strength myomer have no BV of their own (note C); a TAG has none of its own either, but adds to the final BV when the unit or its fighting group has an Arrow IV with homing missiles (note A: a group is not on a record, so that is not worked out here).
    if (NO_BV_OF_THEIR_OWN.stems.includes(stem)) {
      noBv.push(`${name} (no BV of its own: it changes neither the damage dealt nor survival, p. ${String(NO_BV_OF_THEIR_OWN.page)})`);
      continue;
    }
    if (TAG_ARROW.tagIds.includes(row.id)) {
      noBv.push(`${name} (no BV of its own; with Arrow IV and homing missiles it adds ${String(TAG_ARROW.points)} to the final BV, p. ${String(TAG_ARROW.page)})`);
      continue;
    }
    const entry = bv1Entry(row.id);
    if (entry === undefined) {
      unvalued.push({ mountId: mount.id, name, why: `the tables of ${BV1_BOOK} print no BV1 figure for it` });
    } else if (VEHICLE_DEFENSIVE_STEMS.includes(stem)) {
      // An anti-missile system with its ammunition and an ECM suite are defensive (p. 154); no cap on the ammunition is printed (our reading of p. 152).
      defensiveSystems += entry.bv;
      defensiveAmmo += (kgOf(mount) / 1000) * (entry.ammoBv ?? 0);
    } else if (row.kind === "weapon") {
      weapons.push({ mount, name, bv: entry.bv, ammoPerTon: entry.ammoBv ?? 0, rear: mount.rear === true });
    } else {
      equipment += entry.bv;
    }
  }

  // Artemis IV adds 20 percent to the BV of the launcher it serves and nothing to that launcher's ammunition (note B, pp. 157-158).
  const hosts = artemisHosts(record.mounts);
  for (const { mount, name } of artemis) {
    const host = weapons.find((w) => w.mount.id === hosts.get(mount.id)?.id);
    if (host === undefined) {
      unvalued.push({ mountId: mount.id, name, why: "it serves no launcher of a standard size in its location, so its bonus is not counted" });
      continue;
    }
    host.bv *= ARTEMIS.factor;
    noBv.push(`${name} (no BV of its own: it adds ${String(Math.round((ARTEMIS.factor - 1) * 100))} percent to the BV of the launcher it serves, not to its ammunition, p. ${String(ARTEMIS.page)} note B)`);
  }

  // Rear-mounted weapons count half; if their total BV is higher than that of the other arcs, the rear arc is taken as the front and the others as the rear (p. 154, repeated p. 155).
  const rearBv = weapons.filter((w) => w.rear).reduce((sum, w) => sum + w.bv, 0);
  const frontBv = weapons.filter((w) => !w.rear).reduce((sum, w) => sum + w.bv, 0);
  const swapped = rearBv > frontBv;
  const counted = (w: W) => ((swapped ? !w.rear : w.rear) ? w.bv * REAR_FACTOR : w.bv);
  const lines: ProtoBvLine[] = weapons.map((w) => ({ mountId: w.mount.id, name: w.name, bv: w.bv, counted: counted(w), ammoBv: (kgOf(w.mount) / 1000) * w.ammoPerTon }));
  const ammunition = lines.reduce((sum, line) => sum + line.ammoBv, 0);
  const weaponBv = lines.reduce((sum, line) => sum + line.counted, 0) + ammunition + equipment;

  // ---- Defensive Battle Rating (pp. 154, 156) -------------------------------------------------------------------------------------
  const armor = armorPoints(record) * PROTO_DEFENSIVE.armorFactor;
  const structure = (structurePoints(record) ?? 0) * PROTO_DEFENSIVE.structureFactor;
  const tonnage = record.tons * PROTO_DEFENSIVE.tonnage;
  const defensiveEquipment = defensiveSystems + defensiveAmmo;
  const subtotal = armor + structure + tonnage + defensiveEquipment;
  // The Defensive Movement Factor is that of the highest potential Target Movement Modifier: the hexes it runs (p. 33), or the hexes it jumps, 1 more (p. 153). The table stops at +5.
  const running = plainRun(record.walk);
  const jumping = Math.max(0, record.jump);
  const modifier = Math.min(DEFENSIVE_MOVEMENT_FACTOR.factors.length - 1, Math.max(movementModifier(running), jumping > 0 ? movementModifier(jumping) + 1 : 0));
  const factor = tidy((DEFENSIVE_MOVEMENT_FACTOR.factors[modifier] ?? 1) + PROTO_DEFENSIVE.movementBonus);
  const defensiveRating = subtotal * factor;

  // ---- Offensive Battle Rating (pp. 154-155) --------------------------------------------------------------------------------------
  // The Speed Factor is of the Running MP and the Jumping MP added together (p. 153): the page for a ProtoMech sends the reader to the vehicle's "Flanking MP + VTOL MP" and a ProtoMech has no flanking
  // speed of its own, so its Running MP stands for it and its jump adds as a 'Mech's does (our reading of p. 155; the Roc and the Minotaur reach the Battle Values Technical Readout: 3060 prints on pp. 201 and 203 only with the full jump).
  const speed = running + jumping;
  const speedFactor = speedFactor1(speed);
  const offensiveRating = weaponBv * speedFactor;

  // ---- Final (p. 154, 158): the sum rounded, then the skill multiplier, last ------------------------------------------------------
  const baseBv = roundHalfUp(defensiveRating + offensiveRating);
  const skillMultiplier = skillMultiplier1({ gunnery: pilot.gunnery, piloting: PROTO_DEFENSIVE.skillColumn });
  const total = roundHalfUp(baseBv * skillMultiplier);
  const steps: ProtoBvStep[] = [
    { label: "Armor factor", value: tidy(armor), note: `${String(armorPoints(record))} points x ${String(PROTO_DEFENSIVE.armorFactor)}` },
    { label: "Half the structure points", value: tidy(structure), note: `${String(structurePoints(record) ?? 0)} / 2` },
    { label: "Tonnage", value: tonnage, note: "added for a ProtoMech" },
    { label: "Defensive equipment", value: tidy(defensiveEquipment) },
    { label: "Defensive subtotal", value: tidy(subtotal), note: `${String(tidy(armor))} + ${String(tidy(structure))} + ${String(tonnage)} + ${String(tidy(defensiveEquipment))}` },
    { label: "Defensive movement factor", value: factor, note: `Running ${String(running)}${jumping > 0 ? `, jumping ${String(jumping)} (1 more for the jump)` : ""}: Target Movement Modifier +${String(modifier)}, and 0.1 more for a ProtoMech` },
    { label: "Defensive Battle Rating", value: tidy(defensiveRating) },
    { label: "Weapons, ammunition and equipment", value: tidy(weaponBv), note: swapped ? "the weapons that fire to the rear counted as the front, being worth more" : undefined },
    { label: "Speed factor", value: speedFactor, note: `Running ${String(running)} + Jumping ${String(jumping)} = ${String(speed)}` },
    { label: "Offensive Battle Rating", value: tidy(offensiveRating) },
    { label: "Defensive + Offensive, rounded", value: baseBv, note: `${String(tidy(defensiveRating))} + ${String(tidy(offensiveRating))} = ${String(tidy(defensiveRating + offensiveRating))}` },
    { label: "Skill multiplier", value: skillMultiplier, note: `Gunnery ${String(pilot.gunnery)}, column ${String(PROTO_DEFENSIVE.skillColumn)}: a ProtoMech pilot has no Piloting Skill` },
    { label: "BV1 for this pilot", value: total },
  ];
  return {
    total,
    defensive: { armor: tidy(armor), structure: tidy(structure), equipment: tidy(defensiveEquipment), subtotal: tidy(subtotal), targetModifier: modifier, factor, rating: tidy(defensiveRating), tonnage },
    offensive: { weapons: tidy(weaponBv), ammunition: tidy(ammunition), speed, speedFactor, rating: tidy(offensiveRating) },
    lines,
    unvalued,
    baseBv,
    skillMultiplier,
    steps,
    noBv,
  };
}
