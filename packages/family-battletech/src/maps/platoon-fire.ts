/**
 * Weapon attacks by conventional infantry (Total Warfare pp. 213-217; TechManual pp. 147-152).
 *
 * A platoon makes one weapon attack in a turn (p. 214), all round (p. 213), with no attacker movement modifier (p. 213).
 * Its to-hit modifier for range comes from its weapon's own row (p. 215), one figure for each hex. A hit rolls 2D6 on the
 * Cluster Hits Table in the column of its troopers left; one trooper always hits (p. 215). Those troopers' damage goes
 * on a unit in groups of 2, each on its own location, and on another platoon all at once (p. 215), where a Heavy Burst
 * weapon adds 1D6 (p. 215; TechManual p. 148). A Non-Penetrating weapon affects only conventional infantry (p. 215). A
 * foot platoon with two support weapons a squad moves or shoots, not both.
 *
 * Field guns (Tactical Operations: Advanced Units and Equipment, p. 123) fire as the same weapon on a vehicle. A gun needs
 * its crew, and cannot fire in a turn in which the platoon moves.
 *
 * Our readings: a platoon of more than 30 troopers with no column of its own rolls on the 30 column and again for the
 * rest, as battle armor does with its missiles (p. 217). A gun may swing to any side, since the board fires one weapon a
 * turn. The board does not offer a flame weapon's heat in place of damage, and does not count a field gun's ammunition.
 */
import { rollDice } from "@salvage-rights/shared";
import { RANGE_MODIFIERS } from "../data/infantry-tables";
import { clusterHits } from "../data/tw-tables";
import type { BoardUnit } from "./units";
import type { BoardWeapon, TroopFire } from "./weapons";

const LARGEST_COLUMN = 30;

/** The last hex, counted from the next one, at which the row's modifier is no more than `most`; 0 when there is none. */
const lastWithin = (mods: readonly number[], most: number): number => mods.reduce((last, value, hex) => (hex > 0 && value <= most ? hex : last), 0);

/** A platoon's own weapons as one board weapon. `damage` is what the whole platoon does. */
export function troopWeapon(name: string, damage: number, fire: TroopFire): BoardWeapon {
  return { name, short: lastWithin(fire.mods, 0), medium: lastWithin(fire.mods, 2), long: fire.mods.length - 1, damage, heat: 0, troops: fire };
}

/** Whether the range row is one the book prints. The same-hex figure also takes the weapon's own changes, so it is only bounded. */
export const soundTroopRow = (mods: readonly number[]): boolean =>
  Math.abs(mods[0] ?? 99) <= 4 && RANGE_MODIFIERS.some((row) => row.length === mods.length && row.every((value, hex) => hex === 0 || value === mods[hex]));

/** Why a platoon cannot use this weapon now, or null when it can. */
export function platoonWeaponProblem(unit: BoardUnit, weapon: BoardWeapon): string | null {
  const moved = unit.spent > 0 || unit.jumped === true;
  if (weapon.crew !== undefined) {
    const left = unit.troopers?.left ?? 0;
    if (left < weapon.crew) return `${weapon.name} needs a crew of ${String(weapon.crew)}, and ${unit.name} has ${String(left)} troopers left (TO:AUE p. 123).`;
    if (moved) return `${unit.name} has moved, and a field gun cannot fire in the same turn (TO:AUE p. 123).`;
  }
  if (weapon.troops?.still === true && moved) return `${unit.name} has moved, and with two support weapons in each squad it moves or shoots, not both (p. 213).`;
  return null;
}

/** Whether the weapon can do anything to the target (p. 215): a Non-Penetrating one affects only conventional infantry. */
export const affects = (weapon: BoardWeapon, target: BoardUnit): boolean => weapon.troops?.soft !== true || target.troopers !== undefined;

/** Whether firing this weapon keeps the platoon where it is for the rest of the turn. */
export const plantsPlatoon = (weapon: BoardWeapon): boolean => weapon.crew !== undefined || weapon.troops?.still === true;

export interface Volley {
  /** The damage of the troopers that hit. */
  points: number;
  seed: number;
  /** The roll and the damage, in words. */
  line: string;
}

/** What a platoon's hit does: the troopers that hit (Cluster Hits Table), and their damage. */
export function platoonVolley(unit: BoardUnit, seed: number): Volley {
  const left = unit.troopers?.left ?? 0;
  const each = unit.troopers?.hit ?? 0;
  let next = seed;
  let hits = 0;
  const rolls: number[] = [];
  let rest = left;
  while (rest > 0) {
    if (rest === 1) {
      hits += 1;
      break;
    }
    const column = rest <= LARGEST_COLUMN || clusterHits(7, rest) !== null ? rest : LARGEST_COLUMN;
    const roll = rollDice(next);
    next = roll.seed;
    rolls.push(roll.total);
    hits += clusterHits(roll.total, column) ?? 0;
    rest -= column;
  }
  const whole = Math.floor(hits * each + 0.5);
  // A dispersed platoon does half (maps/options/infantry-against-mechs.ts).
  const points = unit.dispersed === true ? Math.ceil(whole / 2) : whole;
  const rolled = rolls.length === 0 ? "" : `Cluster roll ${rolls.map(String).join(" and ")}: `;
  return {
    points,
    seed: next,
    line: `${rolled}${String(hits)} of ${String(left)} troopers hit (p. 215), for ${String(whole)} damage${unit.dispersed === true ? `, halved to ${String(points)} for a dispersed platoon (Stardate Vol. 3 No. 4, p. 259)` : ""}.`,
  };
}
