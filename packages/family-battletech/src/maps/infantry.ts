/**
 * Damage to conventional infantry (Total Warfare pp. 212-217).
 *
 * A platoon has one box for each trooper (p. 212), and it is out of the fight when none is left (p. 128). A weapon of a
 * 'Mech or vehicle does its whole Damage Value, a cluster weapon its most (p. 215), and the Non-Infantry Weapon Damage
 * Against Infantry Table (p. 216) turns that into troopers: direct fire and physical attacks a tenth, cluster ballistic a
 * tenth plus 1, pulse a tenth plus 2, cluster missile a fifth, area effect twice the damage, every fraction rounded up; a
 * weapon of several types takes the type that kills most. Burst-fire weapons roll dice instead (p. 217): AP Gauss 2D6,
 * light machine gun 1D6, machine gun 2D6, heavy machine gun 3D6, small and micro pulse lasers 2D6, flamers 4D6. A
 * platoon in Clear terrain, or any ground that gives no terrain to-hit modifier, takes double (p. 216); a mechanized
 * platoon takes double from a non-infantry weapon (p. 216), but against burst fire and other infantry each of its troopers
 * takes two points (p. 217). Another platoon's damage is counted as it stands (p. 216; maps/platoon-fire.ts). The armor
 * kit's damage divisor divides the damage, rounding up (TO:AUE p. 129).
 *
 * Our readings: the divisor is applied to the troopers the table gives, before the doublings; a weapon whose type the
 * table does not name counts as direct fire. A platoon takes no critical hits (p. 124). The board places no battle armor.
 */
import { rollValue } from "@salvage-rights/shared";
import { TO_AUE_DIVISOR_PAGE, burstDice, troopersHit } from "../data/tw-damage-tables";
import type { BoardUnit, TrooperState } from "./units";
import type { BoardWeapon } from "./weapons";

export interface InfantryHit {
  unit: BoardUnit;
  seed: number;
  /** What the hit did, in words. */
  line: string;
}

/** The weapon's type codes: "M, C, S" is M, C and S. */
const typesOf = (weapon: BoardWeapon): string[] => (weapon.type ?? "").split(/[\s,/]+/).filter((one) => one !== "");

/** One hit of a 'Mech's or vehicle's weapon on a platoon. `clear` when the platoon's hex gives no terrain to-hit modifier. */
export function hitPlatoon(target: BoardUnit, weapon: BoardWeapon, seed: number, clear: boolean): InfantryHit {
  const troopers = target.troopers;
  if (troopers === undefined) return { unit: target, seed, line: "" };
  const full = weapon.damage * (weapon.missiles ?? 1);
  const dice = burstDice(weapon.name);
  let next = seed;
  let base: number;
  let how: string;
  if (dice !== null) {
    let total = 0;
    for (let die = 0; die < dice; die += 1) {
      const one = rollValue(next, 6);
      next = one.seed;
      total += one.value + 1;
    }
    base = total;
    how = `burst fire, ${String(dice)}D6 = ${String(total)} (p. 217)`;
  } else {
    base = troopersHit(full, typesOf(weapon)) ?? Math.ceil(full / 10);
    how = `${String(full)} damage on the Non-Infantry Weapon Damage Against Infantry Table: ${String(base)} (p. 216)`;
  }
  return takeTroopers(target, troopers, base, next, how, clear, dice !== null);
}

/** One hit by another conventional platoon: its damage as it stands (p. 216), and 1D6 more from a Heavy Burst weapon (p. 215). */
export function hitByPlatoon(target: BoardUnit, points: number, burst: boolean, seed: number, clear: boolean): InfantryHit {
  const troopers = target.troopers;
  if (troopers === undefined) return { unit: target, seed, line: "" };
  if (!burst) return takeTroopers(target, troopers, points, seed, `${String(points)} damage from infantry (p. 216)`, clear, true);
  const die = rollValue(seed, 6);
  const extra = die.value + 1;
  return takeTroopers(target, troopers, points + extra, die.seed, `${String(points)} damage from infantry, and 1D6 = ${String(extra)} for its heavy burst weapon: ${String(points + extra)} (p. 215)`, clear, true);
}

/** Bombs on the platoon's hex: an area-effect attack does double damage to conventional infantry (p. 247), and double again in the open. */
export function hitByBombs(target: BoardUnit, points: number, seed: number, clear: boolean): InfantryHit {
  const troopers = target.troopers;
  if (troopers === undefined) return { unit: target, seed, line: "" };
  return takeTroopers(target, troopers, points * 2, seed, `${String(points)} damage from bombs, doubled for an area-effect weapon: ${String(points * 2)} (p. 247)`, clear, false);
}

/** Takes the troopers off. `small` for burst fire and infantry weapons, of which a mechanized trooper takes two points (p. 217). */
function takeTroopers(target: BoardUnit, troopers: TrooperState, base: number, next: number, how: string, clear: boolean, small: boolean): InfantryHit {
  let killed = Math.ceil(base / Math.max(1, troopers.divisor));
  const steps = [how];
  if (troopers.divisor > 1) steps.push(`divided by its armor's ${String(troopers.divisor)}, rounding up: ${String(killed)} (TO:AUE p. ${String(TO_AUE_DIVISOR_PAGE)})`);
  if (target.dispersed === true) {
    // A dispersed platoon takes half, and no double damage in the open (maps/options/infantry-against-mechs.ts).
    killed = Math.ceil(killed / 2);
    steps.push(`halved for a dispersed platoon: ${String(killed)} (Stardate Vol. 3 No. 4, p. 259)`);
  } else if (clear) {
    killed *= 2;
    steps.push(`doubled in clear terrain: ${String(killed)} (p. 216)`);
  }
  let hurt = troopers.hurt === true;
  if (troopers.mechanized && small) {
    const points = killed + (hurt ? 1 : 0);
    killed = Math.floor(points / 2);
    hurt = points % 2 === 1;
    steps.push(`two points for each mechanized trooper: ${String(killed)}${hurt ? ", and one trooper hurt" : ""} (p. 217)`);
  } else if (troopers.mechanized) {
    killed *= 2;
    steps.push(`doubled for a mechanized platoon: ${String(killed)} (p. 216)`);
  }
  const left = Math.max(0, troopers.left - killed);
  const kept: TrooperState = { ...troopers, left };
  if (hurt && left > 0) kept.hurt = true;
  else delete kept.hurt;
  return {
    unit: { ...target, troopers: kept },
    seed: next,
    line: `${steps.join("; ")}. ${String(Math.min(killed, troopers.left))} troopers fall, ${String(left)} of ${String(troopers.full)} left.`,
  };
}
