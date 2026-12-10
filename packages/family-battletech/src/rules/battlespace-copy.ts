// Copying a unit into or out of the BattleSpace edition. The Rulebook's own conversion (pp. 78-80, "Converting AeroTech Craft") carries an AeroTech craft's
// performance over as it is (its Thrust is the Safe Thrust, the fuel tons and the Thrust Points a ton stay) and rebuilds the weapons and armor from its
// Master Weapons Table and Armor Conversion Table. The app holds neither table, so a copy IN carries the identity, mass, thrust, fuel and crew, and names
// the weapons (with the BattleSpace arc each would stand in, by the book's Weapon Location Table) and the armor as what it did not carry; a copy OUT
// carries the same and names every weapon class, armor value and ship figure the AeroTech record has no place for. Nothing is dropped without being said.
import type { Lack } from "./copy-edition";
import type { AeroRecord } from "./aero";
import { maxThrust } from "./aero";
import { bsMaxThrust } from "./battlespace-construction";
import { bsKindOfUnitType, bsTotalHeat, emptyBs } from "./battlespace-section";
import type { BsSection } from "./battlespace-section";

/** The BattleSpace arc a fighter's or DropShip's AeroTech arc becomes (Weapon Location Table, Rulebook p. 78): the nose and fuselage are Fore, the wings Wing Arcs, the aft and aft wings Aft. */
const ARC_IN: Record<string, string> = {
  NO: "Fore",
  FU: "Fore",
  FO: "Fore",
  LW: "Left Wing",
  RW: "Right Wing",
  FL: "Fore-Left",
  FR: "Fore-Right",
  AL: "Aft-Left",
  AR: "Aft-Right",
  AF: "Aft",
  EN: "Aft",
  LB: "Left Broadside",
  RB: "Right Broadside",
  LS: "Left Side",
  RS: "Right Side",
};

/** The section a unit of another edition gets when it is copied into BattleSpace: its kind and Maximum Thrust, no weapons and no armor. */
export function bsFromAero(record: AeroRecord): BsSection {
  const kind = bsKindOfUnitType(record.unitType) ?? "dropship";
  const section = emptyBs(kind);
  // A large craft's Maximum Thrust is 1.5 times Safe Thrust, rounded up (p. 64); a fighter's is the AeroTech Overthrust, here the source edition's own figure (p. 78).
  const max = kind === "fighter" ? maxThrust(record) : bsMaxThrust(record.thrust.safe);
  if (max !== null && record.thrust.safe > 0) section.maxThrust = max;
  if (record.use !== undefined && (kind === "dropship")) section.type = `${record.use === "military" ? "Military" : "Civilian"} ${record.shape === "spheroid" ? "Spheroid" : "Aerodyne"}`;
  if (record.techBase === "clan") section.tech = "Clan";
  if (record.year !== null) section.introduced = record.year;
  return section;
}

/** What copying this unit into BattleSpace leaves behind. */
export function bsLacksIn(record: AeroRecord): Lack[] {
  const lacks: Lack[] = [];
  const named = new Map<string, number>();
  for (const mount of record.mounts) {
    const arc = ARC_IN[mount.arc] ?? mount.arc;
    const key = `${mount.name || mount.equipmentId || "an item"}, ${arc}`;
    named.set(key, (named.get(key) ?? 0) + 1);
  }
  if (named.size > 0) {
    const list = [...named].map(([item, count]) => `${count > 1 ? `${String(count)} x ` : ""}${item}`).join("; ");
    lacks.push({ what: "The weapons and equipment", why: `BattleSpace holds weapon classes per arc, worked out from its Master Weapons Table (Rulebook pp. 69-71, 78), which the app does not hold; the copy has none: ${list}.` });
  }
  const armored = Object.values(record.armor.points).some((p) => p > 0);
  if (armored) lacks.push({ what: "The armor points", why: `BattleSpace's armor values come from the Armor Conversion Table (p. 79), which the app does not hold; set each value on the copy.` });
  if (record.omni !== undefined) lacks.push({ what: "The OmniFighter chassis", why: "the copy is an ordinary craft." });
  return lacks;
}

/** What copying a BattleSpace unit into another edition leaves behind. */
export function bsLacksOut(record: AeroRecord): Lack[] {
  const bs = record.bs;
  if (bs === undefined) return [];
  const lacks: Lack[] = [];
  if (bs.weapons.length > 0) {
    const list = bs.weapons.map((line) => `${line.arc} ${line.weaponClass}${line.mounts === undefined ? "" : ` x${String(line.mounts)}`} (heat ${String(line.heat ?? "-")}; ${[line.s, line.m, line.l, line.e].map((d) => String(d ?? "-")).join("/")})`).join("; ");
    lacks.push({ what: "The weapon classes by arc", why: `the other editions hold single weapons, not classes: ${list}. The copy has none.` });
  }
  if (bs.armorValue !== undefined || bs.armor !== undefined || bs.armorEachSide !== undefined) {
    const armor = bs.armorValue !== undefined ? `Armor Value ${String(bs.armorValue)}` : bs.armorEachSide !== undefined ? `${String(bs.armorEachSide)} on each side` : Object.entries(bs.armor ?? {}).map(([facing, v]) => `${facing} ${String(v)}`).join(", ");
    lacks.push({ what: "The armor values", why: `BattleSpace's armor is a value per facing (${armor}); the copy starts with none.` });
  }
  const others = [
    bs.sailIntegrity !== undefined || bs.kfDriveIntegrity !== undefined ? "sail and K-F drive integrity" : "",
    bs.cargoBays !== undefined && bs.cargoBays.length > 0 ? "cargo bay lines" : "",
    bs.heatSinks !== undefined ? `${String(bs.heatSinks)} heat sinks` : "",
    bs.passengers !== undefined || bs.troops !== undefined || bs.marinePoints !== undefined ? "passengers, troops and marine points" : "",
    bs.cost !== undefined ? "the printed cost" : "",
    bs.tonsPerBurnDay !== undefined || bs.fuelPoints !== undefined ? "fuel points and the burn-day figure" : "",
  ].filter((x) => x !== "");
  if (others.length > 0) lacks.push({ what: "The BattleSpace ship figures", why: `${others.join(", ")}: the other editions work these out from their own parts.` });
  if (bsTotalHeat(bs.weapons) > 0 && bs.heatSinks === undefined) lacks.push({ what: "The weapon heat", why: "it stays with the classes." });
  return lacks;
}
