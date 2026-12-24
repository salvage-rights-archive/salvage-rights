// Copying a unit into or out of the BattleSpace edition. The Rulebook's own conversion (pp. 78-79, "Converting AeroTech Craft") carries an AeroTech craft's
// performance over as it is (its Thrust is the Safe Thrust, the fuel tons and the Thrust Points a ton stay) and rebuilds the weapons and armor.
//
// Weapons: the craft's weapons are divided among the BattleSpace arcs by the Weapon Location Table (p. 78), grouped into one bay of each class in an arc, and each
// bay's heat and Fire Factors are the Master Weapons Table's (pp. 69-71, data/battlespace-weapons.ts, rules/battlespace-bays.ts). A copy IN builds those bays; a
// copy OUT turns every bay that was built from single weapons back into those weapons (a bay copied from the Sourcebook is a class with figures, not weapons, so
// it cannot be turned back and is named as lost). A weapon the table does not list, the ammunition (BattleSpace keeps none), equipment with no bay class and a
// targeting computer's +1 (which the book adds per arc) are named as not carried; the 75 percent rule for a weapon that fires fewer than 10 shots a round is not
// applied, since the book does not say which weapons those are.
//
// Armor: the Armor Conversion Table (p. 79) turns a fighter's armor into one Armor Value: the points of every location but the cockpit, divided by 4 and then by
// 10 (the page's own sentence: "divide the result of the formula by ten"), rounded to the nearest whole number; checked on the Sabre, Lightning, Eagle and
// Thunderbird, which the Sourcebook prints with the values this gives (2, 4, 6 and 6). The table's rows for DropShips, JumpShips and WarShips add 25 percent of
// "structure" or 33 percent of "side" armor and the SI; the book does not say what "structure" is, and the current edition's ships hold no side armor, so no
// large craft's armor is converted and the copy says so. The book prints no conversion out of BattleSpace's armor, so a copy out carries none.
import { DEFAULT_AERO_EDITION } from "../data/aero";
import type { BsBayPart } from "../data/battlespace-types";
import {
  bsCatalogIdsOf,
  bsWeaponById,
  bsWeaponOfCatalog,
} from "../data/battlespace-weapons";
import type { Lack } from "./copy-edition";
import type { AeroMount, AeroRecord } from "./aero";
import { craftFuelPoints, craftHeat, fighterHeat, fuelPoints, locationsOf, maxThrust } from "./aero";
import type { Catalog } from "./catalog";
import { bsBuiltBay } from "./battlespace-bays";
import { bsMaxThrust } from "./battlespace-construction";
import { bsKindOfUnitType, bsTotalHeat, emptyBs } from "./battlespace-section";
import type { BsBay, BsKind, BsSection } from "./battlespace-section";

export const BS_RULEBOOK_CONVERT = "BattleSpace Rulebook, pp. 78-79";

const FORE_ARCS = new Set(["NO", "FO", "FU"]);
const AFT_ARCS = new Set(["AF", "EN"]);

/** The BattleSpace arc an AeroTech mount fires in (Weapon Location Table, p. 78): a fighter's nose and fuselage are the Nose, its wings the wing arcs, its aft the Aft; a DropShip's front wing or side is a Fore side arc and its aft wing or side an Aft side arc; a ship's broadsides are its LBS and RBS. */
export function bsArcIn(
  mount: Pick<AeroMount, "arc" | "aft">,
  kind: BsKind,
): string {
  const arc = mount.arc;
  if (FORE_ARCS.has(arc)) return "Nose";
  if (AFT_ARCS.has(arc)) return "Aft";
  if (kind === "fighter" || kind === "small-craft") {
    if (arc === "LW" || arc === "LS") return mount.aft === true ? "Aft" : "LW";
    if (arc === "RW" || arc === "RS") return mount.aft === true ? "Aft" : "RW";
    // A spheroid small craft's front sides are its wings and its aft sides its aft, as the table has a fighter's aft wings.
    if (arc === "FL") return "LW";
    if (arc === "FR") return "RW";
    if (arc === "AL" || arc === "AR") return "Aft";
  } else if (kind === "dropship") {
    if (arc === "LW" || arc === "LS" || arc === "FL")
      return mount.aft === true ? "AL" : "FL";
    if (arc === "RW" || arc === "RS" || arc === "FR")
      return mount.aft === true ? "AR" : "FR";
  } else {
    if (arc === "LB" || arc === "LS") return "LBS";
    if (arc === "RB" || arc === "RS") return "RBS";
  }
  return arc;
}

/** The AeroTech arc code (and whether a wing fires aft) a BattleSpace arc becomes in an edition whose arcs are `arcs`, or undefined where it has none. */
export function atArcOut(
  bsArc: string,
  arcs: readonly string[],
  wingsFireAft: boolean,
): { arc: string; aft?: true } | undefined {
  const has = (code: string) => arcs.includes(code);
  const first = (...codes: string[]) => codes.find(has);
  switch (bsArc) {
    case "Nose":
      return first("NO", "FO") === undefined
        ? undefined
        : { arc: first("NO", "FO") as string };
    case "Aft":
      return has("AF") ? { arc: "AF" } : undefined;
    case "LW":
    case "RW": {
      // A spheroid has front sides where a winged craft has wings.
      const arc = first(bsArc, bsArc === "LW" ? "FL" : "FR");
      return arc === undefined ? undefined : { arc };
    }
    case "FL":
    case "FR": {
      if (has(bsArc)) return { arc: bsArc };
      const wing = bsArc === "FL" ? "LW" : "RW";
      return has(wing) ? { arc: wing } : undefined;
    }
    case "AL":
    case "AR": {
      if (has(bsArc)) return { arc: bsArc };
      const wing = bsArc === "AL" ? "LW" : "RW";
      return has(wing) && wingsFireAft ? { arc: wing, aft: true } : undefined;
    }
    case "LBS":
      return has("LB") ? { arc: "LB" } : undefined;
    case "RBS":
      return has("RB") ? { arc: "RB" } : undefined;
    default:
      return undefined;
  }
}

/** The table's Artemis rule for a current-edition record: each Artemis system in an arc upgrades one LRM or SRM there (the same pairing the Battle Value uses, not repeated here). */
const ARTEMIS_ID = /^artemis-iv-(is|clan)$/;
const PAIRABLE = /^(lrm|srm)-\d+-(is|clan)$/;

interface Gathered {
  lines: BsBay[];
  /** What the weapons conversion could not carry, as the copy names it. */
  lost: string[];
}

/** The bays an AeroTech record's weapons make under BattleSpace, and what it could not carry. */
export function bsWeaponsIn(
  record: AeroRecord,
  catalog: Catalog,
  kind: BsKind,
): Gathered {
  const lost: string[] = [];
  const mine = record.mounts.filter((m) => m.ammunition !== true);
  const groups = new Map<
    string,
    { arc: string; parts: Map<string, BsBayPart> }
  >();
  const unlisted = new Map<string, number>();
  const noClass = new Map<string, number>();
  const otherEquipment = new Map<string, number>();
  const ammoTons = { n: 0 };
  // Artemis: where the current edition keeps the system as an item of its own, it upgrades one LRM or SRM of the same arc.
  const artemisPerArc = new Map<string, number>();
  if (record.editionId === DEFAULT_AERO_EDITION) {
    for (const m of mine)
      if (ARTEMIS_ID.test(m.equipmentId ?? ""))
        artemisPerArc.set(
          `${m.arc}${m.aft === true ? "*" : ""}`,
          (artemisPerArc.get(`${m.arc}${m.aft === true ? "*" : ""}`) ?? 0) + 1,
        );
  }
  const spare = new Map(artemisPerArc);
  let unpaired = 0;
  const bump = (map: Map<string, number>, key: string) =>
    void map.set(key, (map.get(key) ?? 0) + 1);

  for (const mount of mine) {
    const id = mount.equipmentId;
    const row = id === null ? undefined : catalog.byId(id);
    const name = mount.name || row?.name || id || "an item";
    if (id === null || row === undefined) {
      bump(unlisted, name);
      continue;
    }
    if (row.kind === "ammunition") {
      ammoTons.n += mount.amount ?? 1;
      continue;
    }
    if (ARTEMIS_ID.test(id)) continue; // counted with the launcher it upgrades, or below as unpaired
    if (row.kind !== "weapon") {
      bump(otherEquipment, row.name);
      continue;
    }
    let artemis = id.endsWith("+artemis");
    const baseId = id.replace(/\+artemis$/, "");
    const arcKey = `${mount.arc}${mount.aft === true ? "*" : ""}`;
    if (!artemis && PAIRABLE.test(baseId) && (spare.get(arcKey) ?? 0) > 0) {
      artemis = true;
      spare.set(arcKey, (spare.get(arcKey) ?? 0) - 1);
    }
    const weapon = bsWeaponOfCatalog(baseId, artemis);
    if (weapon === undefined) {
      bump(unlisted, name);
      continue;
    }
    if (
      weapon.bayClass === null ||
      weapon.fireFactor === null ||
      weapon.asMissile === true
    ) {
      bump(noClass, name);
      continue;
    }
    const arc = bsArcIn(mount, kind);
    const key = `${arc}|${weapon.bayClass}`;
    const group = groups.get(key) ?? {
      arc,
      parts: new Map<string, BsBayPart>(),
    };
    const part = group.parts.get(weapon.id) ?? { weapon: weapon.id, count: 0 };
    part.count += 1;
    group.parts.set(weapon.id, part);
    groups.set(key, group);
  }
  for (const n of spare.values()) unpaired += n;

  const mounts = kind === "fighter" || kind === "small-craft";
  const lines = [...groups.values()].map((g) =>
    bsBuiltBay(g.arc, [...g.parts.values()], mounts),
  );
  const list = (map: Map<string, number>) =>
    [...map]
      .map(([n, c]) => `${c > 1 ? `${String(c)} x ` : ""}${n}`)
      .join(", ");
  if (unlisted.size > 0)
    lost.push(`${list(unlisted)} (not in the Master Weapons Table, pp. 69-71)`);
  if (noClass.size > 0)
    lost.push(
      `${list(noClass)} (the table gives it no bay class or Fire Factor)`,
    );
  if (otherEquipment.size > 0)
    lost.push(
      `${list(otherEquipment)} (equipment with no place on a BattleSpace sheet)`,
    );
  if (unpaired > 0)
    lost.push(
      `${String(unpaired)} Artemis system${unpaired === 1 ? "" : "s"} with no LRM or SRM in its arc to upgrade`,
    );
  if (ammoTons.n > 0)
    lost.push(
      `the ammunition (${String(ammoTons.n)} tons; BattleSpace keeps none)`,
    );
  return { lines, lost };
}

/** A fighter's or small craft's Armor Value under BattleSpace (p. 79): the points of every location but the cockpit, divided by 4 and by 10, to the nearest whole number. */
export function bsFighterArmorValue(record: AeroRecord): number | undefined {
  const points = Object.entries(record.armor.points).filter(
    ([location]) => location !== "CP",
  );
  const total = points.reduce((sum, [, p]) => sum + p, 0);
  return total > 0
    ? Math.round(Math.round((total / 40) * 1e6) / 1e6)
    : undefined;
}

/** The section a unit of another edition gets when it is copied into BattleSpace: its kind, Maximum Thrust, the weapons the Master Weapons Table lists as built bays, and a fighter's Armor Value. */
export function bsFromAero(record: AeroRecord, catalog?: Catalog): BsSection {
  const kind = bsKindOfUnitType(record.unitType) ?? "dropship";
  const section = emptyBs(kind);
  // A large craft's Maximum Thrust is 1.5 times Safe Thrust, rounded up (p. 64); a fighter's is the AeroTech Overthrust, here the source edition's own figure (p. 78).
  const max =
    kind === "fighter" ? maxThrust(record) : bsMaxThrust(record.thrust.safe);
  if (max !== null && record.thrust.safe > 0) section.maxThrust = max;
  if (record.use !== undefined && kind === "dropship")
    section.type = `${record.use === "military" ? "Military" : "Civilian"} ${record.shape === "spheroid" ? "Spheroid" : "Aerodyne"}`;
  if (record.techBase === "clan") section.tech = "Clan";
  if (record.year !== null) section.introduced = record.year;
  if (catalog !== undefined)
    section.weapons = bsWeaponsIn(record, catalog, kind).lines;
  if (kind === "fighter" || kind === "small-craft") {
    const value = bsFighterArmorValue(record);
    if (value !== undefined) section.armorValue = value;
  }
  // The miscellaneous statistics "do not change from AeroTech to BattleSpace" (p. 79) and the fuel's Thrust Points a ton stay (p. 78): the heat sinks (the sinks, not the heat a double sink takes away) and fuel points of a fighter or small craft are carried.
  if (kind === "fighter" || kind === "small-craft") {
    const heat = kind === "fighter" ? fighterHeat(record) : craftHeat(record);
    if (heat !== null && heat.total > 0) section.heatSinks = heat.total;
    const points = kind === "fighter" ? fuelPoints(record) : craftFuelPoints(record);
    if (points !== null && points > 0) section.fuelPoints = points;
  }
  return section;
}

/** What copying this unit into BattleSpace leaves behind. */
export function bsLacksIn(record: AeroRecord, catalog?: Catalog): Lack[] {
  const lacks: Lack[] = [];
  const kind = bsKindOfUnitType(record.unitType) ?? "dropship";
  if (catalog !== undefined) {
    const { lines, lost } = bsWeaponsIn(record, catalog, kind);
    if (lines.length > 0) {
      lacks.push({
        what: "The single weapons",
        why: `BattleSpace holds a bay for each class of weapon in an arc: the copy builds ${String(lines.length)} bay${lines.length === 1 ? "" : "s"} from the Master Weapons Table (${BS_RULEBOOK_CONVERT}) and the weapons are no longer separate items; the 75 percent rule for a weapon that fires fewer than 10 shots a round is not applied (mark such weapons in the bay).`,
      });
    }
    for (const what of lost)
      lacks.push({ what, why: "the copy does not carry it." });
    if (
      kind === "fighter" &&
      record.mounts.some((m) => /targeting-computer/.test(m.equipmentId ?? ""))
    )
      lacks.push({
        what: "The targeting computer's +1 Fire Factor",
        why: "the book adds it to each arc's Fire Factor, and BattleSpace's lines are by class; it is not applied.",
      });
  } else if (record.mounts.length > 0) {
    lacks.push({
      what: "The weapons and equipment",
      why: `BattleSpace holds weapon classes per arc, worked out from its Master Weapons Table (${BS_RULEBOOK_CONVERT}).`,
    });
  }
  const armored = Object.values(record.armor.points).some((p) => p > 0);
  if (armored) {
    if (kind === "fighter" || kind === "small-craft") {
      lacks.push({
        what: "The armor by location",
        why: `BattleSpace has one Armor Value for a fighter or small craft: the points but the cockpit's, divided by 4 and by 10 (p. 79).`,
      });
    } else {
      lacks.push({
        what: "The armor points",
        why: `the Armor Conversion Table (p. 79) adds 25 percent of "structure" or 33 percent of side armor to each facing and divides by ten; the book does not say what its "structure" is and the current edition's ships hold no side armor, so no armor value is converted. Set each value on the copy.`,
      });
    }
  }
  if (kind === "fighter") {
    const parts = [
      `the ${record.engine.type} engine`,
      "the structural integrity",
      record.cockpit !== undefined ? "the small cockpit" : "the cockpit",
      `the ${record.armor.type} armor type`,
      record.vstol === true ? "the VSTOL equipment" : "",
      record.heatSinks.type === "double" ? "the double heat sinks' second point of cooling (the sinks are counted once)" : `the ${record.heatSinks.type} heat sink type`,
    ].filter((x) => x !== "");
    lacks.push({
      what: "The AeroTech fighter's parts",
      why: `${parts.join(", ")}: BattleSpace's fighter prints only its mass, thrust, fuel, Armor Value, heat sinks and weapon classes (pp. 36-41). The copy carries the Safe Thrust, the Maximum Thrust (the AeroTech Overthrust, p. 78), the fuel and its Thrust Points, and the heat sinks as a count (p. 79).`,
    });
  }
  if (record.omni !== undefined)
    lacks.push({
      what: "The OmniFighter chassis",
      why: "the copy is an ordinary craft.",
    });
  return lacks;
}

/** The mounts a bay built from single weapons becomes in an edition whose arcs are `arcs`, and what could not be placed. */
function mountsOut(
  line: BsBay,
  record: AeroRecord,
  arcs: readonly string[],
  wingsFireAft: boolean,
  catalog: Catalog,
): { mounts: AeroMount[]; lost: string[] } {
  const mounts: AeroMount[] = [];
  const lost: string[] = [];
  const place = atArcOut(line.arc, arcs, wingsFireAft);
  for (const part of line.parts ?? []) {
    const weapon = bsWeaponById(part.weapon);
    if (weapon === undefined) {
      lost.push(
        `${String(part.count)} x ${part.weapon} (not a weapon of the table)`,
      );
      continue;
    }
    const ids = bsCatalogIdsOf(
      weapon,
      record.techBase === "clan" ? "clan" : "inner-sphere",
    );
    if (place === undefined) {
      lost.push(
        `${String(part.count)} x ${weapon.name} in the ${line.arc} arc (the target edition has no such arc)`,
      );
      continue;
    }
    for (const id of ids) {
      const row = catalog.byId(id);
      if (row === undefined) {
        lost.push(
          `${String(part.count)} x ${weapon.name} (the catalog has no ${id})`,
        );
        continue;
      }
      for (let i = 0; i < part.count; i += 1) {
        const mount: AeroMount = {
          id: crypto.randomUUID(),
          equipmentId: id,
          name: row.name,
          arc: place.arc,
        };
        if (place.aft === true) mount.aft = true;
        mounts.push(mount);
      }
    }
  }
  return { mounts, lost };
}

/** What copying a BattleSpace unit into `target` (an AeroTech edition) turns back into weapons, and what it leaves behind. */
export function bsOutOf(
  record: AeroRecord,
  target: string,
  catalog?: Catalog,
): { mounts: AeroMount[]; lacks: Lack[] } {
  const bs = record.bs;
  if (bs === undefined) return { mounts: [], lacks: [] };
  const lacks: Lack[] = [];
  const mounts: AeroMount[] = [];
  const built = bs.weapons.filter(
    (line) => line.parts !== undefined && line.parts.length > 0,
  );
  const printed = bs.weapons.filter(
    (line) => line.parts === undefined || line.parts.length === 0,
  );
  if (built.length > 0 && catalog !== undefined) {
    const where = locationsOf({
      editionId: target,
      unitType: record.unitType,
      shape: record.shape,
    });
    const lostAll: string[] = [];
    for (const line of built) {
      const out = mountsOut(
        line,
        record,
        where.arcs,
        where.wingsFireAft,
        catalog,
      );
      mounts.push(...out.mounts);
      lostAll.push(...out.lost);
    }
    if (mounts.length > 0)
      lacks.push({
        what: "The bays' classes and Fire Factors",
        why: `the bays built from single weapons become those weapons (${String(mounts.length)} item${mounts.length === 1 ? "" : "s"}); the figures BattleSpace worked out, the bays' grouping and any 75 percent mark are not kept, and no ammunition is added.`,
      });
    for (const what of lostAll)
      lacks.push({ what, why: "the copy does not carry it." });
  }
  if (printed.length > 0) {
    const list = printed
      .map(
        (line) =>
          `${line.arc} ${line.weaponClass}${line.mounts === undefined ? "" : ` x${String(line.mounts)}`} (heat ${String(line.heat ?? "-")}; ${[line.s, line.m, line.l, line.e].map((d) => String(d ?? "-")).join("/")})`,
      )
      .join("; ");
    lacks.push({
      what: "The weapon classes by arc",
      why: `these lines are a class with figures, not single weapons (they were not built from the table), so they cannot be turned back into weapons: ${list}. The copy has none.`,
    });
  }
  if (
    bs.armorValue !== undefined ||
    bs.armor !== undefined ||
    bs.armorEachSide !== undefined
  ) {
    const armor =
      bs.armorValue !== undefined
        ? `Armor Value ${String(bs.armorValue)}`
        : bs.armorEachSide !== undefined
          ? `${String(bs.armorEachSide)} on each side`
          : Object.entries(bs.armor ?? {})
              .map(([facing, v]) => `${facing} ${String(v)}`)
              .join(", ");
    lacks.push({
      what: "The armor values",
      why: `BattleSpace's armor is a value per facing (${armor}) and the book prints no conversion back to AeroTech's armor points; the copy starts with none.`,
    });
  }
  const others = [
    bs.sailIntegrity !== undefined || bs.kfDriveIntegrity !== undefined
      ? "sail and K-F drive integrity"
      : "",
    bs.cargoBays !== undefined && bs.cargoBays.length > 0
      ? "cargo bay lines"
      : "",
    bs.heatSinks !== undefined && bs.kind !== "fighter" ? `${String(bs.heatSinks)} heat sinks` : "",
    bs.passengers !== undefined ||
    bs.troops !== undefined ||
    bs.marinePoints !== undefined
      ? "passengers, troops and marine points"
      : "",
    bs.cost !== undefined ? "the printed cost" : "",
    bs.tonsPerBurnDay !== undefined ||
    (bs.fuelPoints !== undefined && bs.kind !== "fighter")
      ? "fuel points and the burn-day figure"
      : "",
  ].filter((x) => x !== "");
  if (others.length > 0)
    lacks.push({
      what: "The BattleSpace ship figures",
      why: `${others.join(", ")}: the other editions work these out from their own parts.`,
    });
  if (bsTotalHeat(bs.weapons) > 0 && bs.heatSinks === undefined)
    lacks.push({ what: "The weapon heat", why: "it stays with the classes." });
  if (bs.kind === "fighter") {
    lacks.push({
      what: "The Maximum Thrust",
      why: `BattleSpace's Maximum Thrust${bs.maxThrust === undefined ? "" : ` (${String(bs.maxThrust)})`} is the AeroTech Overthrust (p. 78), which the target edition works out from the Safe Thrust. The mass, Safe Thrust and fuel tons are kept; the heat sinks are kept as a count (the target's free sinks come off it).`,
    });
    lacks.push({
      what: "The fighter's engine, structure and cockpit",
      why: "BattleSpace prints none of them; the copy has the target edition's standard engine and cockpit, and the structural integrity the rules derive.",
    });
  }
  return { mounts, lacks };
}

/** What copying a BattleSpace unit into another edition leaves behind. */
export function bsLacksOut(
  record: AeroRecord,
  target = DEFAULT_AERO_EDITION,
  catalog?: Catalog,
): Lack[] {
  return bsOutOf(record, target, catalog).lacks;
}
