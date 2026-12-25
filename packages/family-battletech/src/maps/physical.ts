/**
 * What the attacks at arm's length share: their to-hit terms and the 'Mech Punch and Kick Location Tables (Total Warfare pp. 145, 147).
 */
import { rollValue } from "@salvage-rights/shared";
import { hexapodLegRoll, locationOf } from "./damage";
import type { ShotArc } from "./arcs";
import { hitColumn } from "./arcs";
import { toHitTerms } from "./fire";
import type { MapFile } from "./format";
import type { BoardUnit } from "./units";

export interface AttackTerm {
  label: string;
  value: number;
  cite: string;
}

/** The movement, terrain and target terms of an attack on the next hex (p. 144): those of a shot, without the attacker's heat and sensors. */
export function closeTerms(attacker: BoardUnit, target: BoardUnit, map: MapFile): AttackTerm[] {
  const { terms } = toHitTerms(attacker, target, { name: "", short: 3, medium: 6, long: 9, damage: 0 }, 1, 0, map);
  return terms.filter((term) => term.value !== 0 && !/^(heat|sensor hit)/.test(term.label)).map((term) => ({ label: term.label, value: term.value, cite: term.cite ?? `p. ${String(term.page)}` }));
}

/** The to-hit number and its sum in words. */
export function toHitSum(base: number, baseLabel: string, terms: readonly AttackTerm[]): { number: number; words: string } {
  const number = base + terms.reduce((sum, term) => sum + term.value, 0);
  return { number, words: `${baseLabel} ${String(base)}${terms.map((term) => ` ${term.value < 0 ? "-" : "+"} ${term.label} ${String(Math.abs(term.value))} (${term.cite})`).join("")} = ${String(number)}` };
}

const PUNCH: Record<"front" | "left" | "right", readonly string[]> = {
  left: ["Left Torso", "Left Torso", "Center Torso", "Left Arm", "Left Arm", "Head"],
  front: ["Left Arm", "Left Torso", "Center Torso", "Right Torso", "Right Arm", "Head"],
  right: ["Right Torso", "Right Torso", "Center Torso", "Right Arm", "Right Arm", "Head"],
};
const KICK: Record<"front" | "left" | "right", readonly string[]> = {
  left: ["Left Leg", "Left Leg", "Left Leg", "Left Leg", "Left Leg", "Left Leg"],
  front: ["Right Leg", "Right Leg", "Right Leg", "Left Leg", "Left Leg", "Left Leg"],
  right: ["Right Leg", "Right Leg", "Right Leg", "Right Leg", "Right Leg", "Right Leg"],
};

const ARMLESS: Record<string, readonly string[]> = { LA: ["LM", "FLL", "LT"], RA: ["RM", "FRL", "RT"], LL: ["RLL", "FLL", "CL"], RL: ["RRL", "FRL", "CL"] };

/** The location of this name on this 'Mech, or the one that stands in its place on a body without it. */
export function placeOn(unit: BoardUnit, code: string): string {
  if (unit.locations === undefined || unit.locations[code] !== undefined) return code;
  return (ARMLESS[code] ?? []).find((other) => unit.locations?.[other] !== undefined) ?? "CT";
}

/** One roll on the punch or the kick table. */
export function closeLocation(table: "punch" | "kick", target: BoardUnit, direction: ShotArc, seed: number): { code: string; die: number; seed: number; note: string } {
  const roll = rollValue(seed, 6);
  const entry = (table === "punch" ? PUNCH : KICK)[hitColumn(direction)][roll.value] ?? "Center Torso";
  // The four-legged column names the rear legs when the blow comes from behind (p. 145).
  const named = direction === "rear" && target.body === "quad" && table === "punch" ? entry.replace("Arm", "Leg") : entry;
  const code = placeOn(target, locationOf(named, target.body));
  if (target.body === "hexapod" && /Arm|Leg/.test(named)) {
    const leg = hexapodLegRoll(code, direction, roll.seed);
    return { code: leg.code, die: roll.value + 1, seed: leg.seed, note: leg.note };
  }
  return { code, die: roll.value + 1, seed: roll.seed, note: "" };
}
