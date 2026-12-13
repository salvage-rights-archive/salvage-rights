/** A unit on the map board in words: its kind, its weapons and its armor. */
import { locationLine } from "../../maps/damage";
import { armourLeft } from "../../maps/fire";
import { armourFor, kindLabel, type BoardUnit } from "../../maps/units";
import type { UnitKind } from "./unitChoices";

/** A unit's tonnage and kind in words: "75 tons, heavy 'Mech", or "infantry" for a platoon. */
export const describe = (unit: UnitKind): string =>
  unit.role === "infantry" ? kindLabel(unit) : `${String(unit.tons)} tons, ${kindLabel(unit)}`;

/** A unit's weapons with their range bands, in a line: "Weapons: Medium Laser (3/6/9), LRM 20 (7/14/21)." */
export const weaponsLine = (unit: BoardUnit): string =>
  unit.weapons === undefined || unit.weapons.length === 0
    ? "The board cannot read a weapon on this unit."
    : `Weapons: ${unit.weapons
        .map((weapon) => `${weapon.name} (${String(weapon.short)}/${String(weapon.medium)}/${String(weapon.long)})`)
        .join(", ")}.`;

/** A 'Mech's armor and structure by location, in a line, a platoon's troopers, or its pool of armour. */
export function armourWords(unit: BoardUnit): string {
  if (unit.troopers !== undefined) {
    return `Troopers ${String(unit.troopers.left)} of ${String(unit.troopers.full)}${unit.troopers.divisor > 1 ? `, damage divisor ${String(unit.troopers.divisor)}` : ""}${unit.troopers.mechanized ? ", mechanized" : ""}.`;
  }
  if (unit.locations !== undefined) {
    const codes = Object.keys(unit.locations);
    return `Armor and structure: ${codes.map((code) => locationLine(code, unit.locations?.[code])).join("; ")}.`;
  }
  return `Armour ${String(armourLeft(unit))} of ${String(unit.armour ?? armourFor(unit.tons))}.`;
}
