// The rules check of a BattleSpace craft (`AeroRecord.bs`): what the 1993 Rulebook says a craft must be, held to the figures the record has. Findings are
// advice, never refusals, and every message states its numbers in our words. The Sourcebook's own catalog was not built by the Rulebook's steps, so
// a design taken from it is held only to what any craft must be (Maximum Thrust, the mass limits, a figure for every facing the book prints); the construction
// worksheet (rules/battlespace-construction.ts) is shown beside a design as information, not as a check.
import type { AeroFinding } from "./aero-checks";
import type { AeroRecord } from "./aero";
import {
  BS_BAY_MAX_WEAPONS,
  BS_CAPITAL_BAY_MAX_FIRE_FACTOR,
  bsBayCapitalFireFactor,
  bsBayFigures,
  bsBayWeaponCount,
  bsPartRows,
} from "./battlespace-bays";
import { BS_FIGHTER_MASS, bsFighterFuelPoints, bsFighterThrust } from "./battlespace-fighter";
import { BS_KIND_NAME, bsPrintedFacings } from "./battlespace-section";
import type { BsSection } from "./battlespace-section";
import {
  BS_MASS_LIMITS,
  BS_RULEBOOK,
  bsMaxThrust,
} from "./battlespace-construction";

const num = (n: number): string => String(Math.round(n * 1000) / 1000);
const BOOK = BS_RULEBOOK;

/**
 * The bays built from single weapons (Master Weapons Table, pp. 69-71) held to the bay rules of pp. 68 and 74: a known weapon of one class, at most eight weapons in
 * a DropShip's standard bay (none on a JumpShip or WarShip, p. 75) and 70 Fire Factors in a capital one, one kind of missile in a capital missile bay, one bay of a class in an arc, and figures that still agree with
 * the table. A printed line (no parts) is never held to these: the Sourcebook's ships were not built by the Rulebook's steps.
 */
function checkBuiltBays(bs: BsSection): AeroFinding[] {
  const out: AeroFinding[] = [];
  const seen = new Map<string, number>();
  bs.weapons.forEach((line, index) => {
    if (line.parts === undefined) return;
    const where = { field: `weapons.${String(index)}`, arc: line.arc };
    const label = `${line.arc} ${line.weaponClass}`.trim();
    const { rows, unknown } = bsPartRows(line.parts);
    for (const id of unknown)
      out.push({
        check: "bs-bay",
        level: "error",
        message: `${label}: "${id}" is not a weapon of the Master Weapons Table.`,
        where,
        cite: `${BOOK}, pp. 69-71`,
      });
    const classes = new Set(rows.map(({ weapon }) => weapon.bayClass));
    // The capital missile classes are one per missile (Whale, Shark, Bcuda), so this also says a capital missile bay holds one kind of missile.
    if (classes.size > 1)
      out.push({
        check: "bs-bay",
        level: "error",
        message: `${label}: a bay holds one class of weapon; this one mixes ${[...classes].map(String).join(" and ")}.`,
        where,
        cite: `${BOOK}, p. 68`,
      });
    if (
      rows.some(
        ({ weapon }) => weapon.bayClass === null || weapon.fireFactor === null,
      )
    )
      out.push({
        check: "bs-bay",
        level: "error",
        message: `${label}: a weapon here has no Fire Factor in the table and cannot stand in a bay.`,
        where,
        cite: `${BOOK}, pp. 69-71`,
      });
    const capital = rows.some(({ weapon }) => weapon.capital);
    if (capital && rows.some(({ weapon }) => !weapon.capital))
      out.push({
        check: "bs-bay",
        level: "error",
        message: `${label}: capital weapons and standard weapons do not share a bay.`,
        where,
        cite: `${BOOK}, p. 78`,
      });
    if (capital) {
      const factor = bsBayCapitalFireFactor(line.parts);
      if (factor > BS_CAPITAL_BAY_MAX_FIRE_FACTOR)
        out.push({
          check: "bs-bay",
          level: "warning",
          message: `${label}: a capital bay holds at most ${String(BS_CAPITAL_BAY_MAX_FIRE_FACTOR)} Fire Factors; this one has ${num(factor)}.`,
          where,
          cite: `${BOOK}, p. 78`,
        });
    } else if (
      // The eight-weapon limit is a DropShip rule (p. 68); a JumpShip's or WarShip's standard bay "may mount any number of standard weapons" (p. 75).
      bsBayWeaponCount(line.parts) > BS_BAY_MAX_WEAPONS &&
      bs.kind === "dropship"
    ) {
      out.push({
        check: "bs-bay",
        level: "warning",
        message: `${label}: a bay holds at most ${String(BS_BAY_MAX_WEAPONS)} weapons; this one has ${String(bsBayWeaponCount(line.parts))}.`,
        where,
        cite: `${BOOK}, p. 68`,
      });
    }
    const figures = bsBayFigures(line.parts);
    if (
      figures.heat !== (line.heat ?? 0) ||
      figures.s !== line.s ||
      figures.m !== line.m ||
      figures.l !== line.l ||
      figures.e !== line.e
    ) {
      out.push({
        check: "bs-bay",
        level: "note",
        message: `${label}: the figures on this line differ from what its weapons give in the table (heat ${String(figures.heat)}, ${[figures.s, figures.m, figures.l, figures.e].map((d) => String(d ?? "-")).join("/")}).`,
        where,
        cite: `${BOOK}, pp. 69-71`,
      });
    }
    const key = `${line.arc}|${line.weaponClass}`;
    if ((seen.get(key) ?? 0) >= 1)
      out.push({
        check: "bs-bay",
        level: "warning",
        message: `${label}: an arc has one bay of each class of weapon.`,
        where,
        cite: `${BOOK}, p. 68`,
      });
    seen.set(key, (seen.get(key) ?? 0) + 1);
  });
  return out;
}

/** The findings of a BattleSpace record; none for a record without the section. */
export function checkBattleSpace(record: AeroRecord): AeroFinding[] {
  const bs = record.bs;
  if (bs === undefined) return [];
  const out: AeroFinding[] = [];
  const name = BS_KIND_NAME[bs.kind];

  // Mass: the Rulebook's limits for the craft it builds (p. 64 DropShips, p. 72 JumpShips and WarShips).
  if (!(record.tons > 0)) out.push({ check: "bs-mass", level: "error", message: `The ${name.toLowerCase()} has no mass.`, where: { field: "tons" } });
  else if (bs.kind === "dropship") {
    const limits = BS_MASS_LIMITS[record.shape === "spheroid" ? "spheroid" : "aerodyne"];
    if (record.tons < limits.min || record.tons > limits.max) {
      out.push({ check: "bs-mass", level: "warning", message: `A ${record.shape === "spheroid" ? "spheroid" : "aerodyne"} DropShip masses ${num(limits.min)} to ${num(limits.max)} tons; this one is ${num(record.tons)}.`, where: { field: "tons" }, cite: `${BOOK}, p. 64` });
    }
  } else if (bs.kind === "jumpship" || bs.kind === "warship") {
    const max = BS_MASS_LIMITS[bs.kind].max;
    if (record.tons > max) out.push({ check: "bs-mass", level: "warning", message: `A ${name} masses at most ${num(max)} tons; this one is ${num(record.tons)}.`, where: { field: "tons" }, cite: `${BOOK}, p. 72` });
  }

  // Thrust: a large craft's Maximum Thrust is Safe Thrust times 1.5, rounded up (pp. 64, 73). A fighter's is its AeroTech Overthrust (p. 78), which the books round their own way.
  const large = bs.kind === "dropship" || bs.kind === "jumpship" || bs.kind === "warship";
  if (large && bs.maxThrust !== undefined && record.thrust.safe > 0 && bs.maxThrust !== bsMaxThrust(record.thrust.safe)) {
    out.push({
      check: "bs-thrust",
      level: "warning",
      message: `Safe Thrust ${num(record.thrust.safe)} gives a Maximum Thrust of ${num(bsMaxThrust(record.thrust.safe))} (one and a half times, rounded up), not ${num(bs.maxThrust)}.`,
      where: { field: "thrust" },
      cite: `${BOOK}, p. 64`,
    });
  }
  // A fighter's Maximum Thrust is its AeroTech Overthrust (p. 78); the 1.5 behind it is our reading. A printed design that still differs, where the rules cannot say which figure is wrong, is kept as printed.
  if (bs.kind === "fighter") {
    const thrust = bsFighterThrust(record, bs);
    if (thrust.differs) {
      const printed = record.official !== undefined;
      out.push({
        check: "bs-thrust",
        level: printed ? "note" : "warning",
        message: printed
          ? `Safe Thrust ${num(record.thrust.safe)} would give a Maximum Thrust of ${num(thrust.derived)} (Safe Thrust times 1.5, rounded up); the book prints ${num(thrust.held ?? 0)}, which differs; it is kept as printed, a printed difference and not a rule.`
          : `Safe Thrust ${num(record.thrust.safe)} gives a Maximum Thrust of ${num(thrust.derived)} (the AeroTech Overthrust becomes the Maximum Thrust, p. 78; Safe Thrust times 1.5, rounded up, is our reading), not ${num(thrust.held ?? 0)}.`,
        where: { field: "thrust" },
        cite: `${BOOK}, p. 78`,
      });
    }
    if (record.tons > 0 && (record.tons < BS_FIGHTER_MASS.min || record.tons > BS_FIGHTER_MASS.max)) {
      out.push({ check: "bs-mass", level: "note", message: `The Sourcebook's fighters mass ${num(BS_FIGHTER_MASS.min)} to ${num(BS_FIGHTER_MASS.max)} tons; the Rulebook names no limit, and this one is ${num(record.tons)}.`, where: { field: "tons" }, cite: `${BOOK}, pp. 36-41` });
    }
    if (bs.fuelPoints !== undefined && bs.fuelPoints !== bsFighterFuelPoints(record.fuelTons)) {
      out.push({ check: "bs-fuel", level: "note", message: `${num(record.fuelTons)} tons of fuel give ${num(bsFighterFuelPoints(record.fuelTons))} Thrust Points at the 15 a ton every Sourcebook fighter prints (the Rulebook keeps AeroTech's points a ton, p. 78); this one has ${num(bs.fuelPoints)}.`, where: { field: "fuelTons" }, cite: `${BOOK}, p. 78` });
    }
    if (bs.heatSinks === undefined) out.push({ check: "bs-heat", level: "note", message: "No heat sinks are set.", where: { field: "heatSinks" } });
  }
  if (bs.maxThrust !== undefined && bs.maxThrust < record.thrust.safe) {
    out.push({ check: "bs-thrust", level: "error", message: `Maximum Thrust ${num(bs.maxThrust)} is below Safe Thrust ${num(record.thrust.safe)}.`, where: { field: "thrust" }, cite: `${BOOK}, p. 64` });
  }

  // Armor: a fighter has one Armor Value, a DropShip, JumpShip or WarShip one per facing, a station one for each of six sides.
  if (bs.kind === "fighter" || bs.kind === "small-craft") {
    if (bs.armorValue === undefined) out.push({ check: "bs-armor", level: "note", message: "No Armor Value is set.", where: { field: "armor.points" } });
  } else if (bs.kind === "station") {
    if (bs.armorEachSide === undefined && bs.armor === undefined) out.push({ check: "bs-armor", level: "note", message: "No armor is set for the station's six sides.", where: { field: "armor.points" } });
  } else {
    const facings = bs.armor === undefined ? [] : Object.keys(bs.armor);
    for (const facing of bsPrintedFacings(bs)) {
      if (!facings.includes(facing) && !(facing === "Fore" && facings.includes("Nose"))) out.push({ check: "bs-armor", level: "note", message: `No armor value is set for the ${facing} facing.`, where: { field: `armor.points.${facing}` } });
    }
  }

  // Weapons: every line names its arc and its class; a damage or heat figure is never negative; a fighter's line has mounts.
  bs.weapons.forEach((line, index) => {
    const where = { field: `weapons.${String(index)}`, arc: line.arc };
    if (line.arc.trim() === "" || line.weaponClass.trim() === "") out.push({ check: "bs-weapons", level: "note", message: `Weapons line ${String(index + 1)} has no ${line.arc.trim() === "" ? "arc" : "class"}.`, where });
    for (const [label, value] of [["heat", line.heat], ["Short", line.s], ["Medium", line.m], ["Long", line.l], ["Extreme", line.e]] as const) {
      if (value !== null && value < 0) out.push({ check: "bs-weapons", level: "error", message: `${line.arc} ${line.weaponClass}: ${label} is below zero.`, where });
    }
    if ((bs.kind === "fighter" || bs.kind === "small-craft") && (line.mounts === undefined || line.mounts < 1)) out.push({ check: "bs-weapons", level: "note", message: `${line.arc} ${line.weaponClass}: no mount count is set.`, where });
  });

  out.push(...checkBuiltBays(bs));

  // Heat sinks against the heat of the whole table: the sheet shows the figures; a ship whose weapons make more heat than it has sinks is told so.
  const heat = bs.weapons.reduce((sum, line) => sum + (line.heat ?? 0), 0);
  if (bs.heatSinks !== undefined && bs.weapons.length > 0 && heat > bs.heatSinks) {
    out.push({ check: "bs-heat", level: "note", message: `Firing every weapon at once makes ${num(heat)} heat against ${num(bs.heatSinks)} heat sinks.`, where: { field: "heatSinks" } });
  }
  return out;
}
