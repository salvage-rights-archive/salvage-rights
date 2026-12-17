/**
 * A transformable unit on the Classic map board (docs/fan-tro-transformables.md sections 5 and 10.1).
 *
 * One sheet, one set of criticals, as a Land-Air 'Mech and a QuadVee are played (IO:AE pp. 100-109, 127). The unit keeps
 * a single damage record in every mode: the 'Mech's locations, critical slots and weapons for a unit built as a 'Mech, or
 * the vehicle's locations for two vehicle modes. A mode changes only how the unit moves: its role, its movement points,
 * its motive type and, for a VTOL mode, the rotor box it flies on.
 *
 * Damage in a 'Mech-built unit's vehicle mode lands on the 'Mech sheet:
 * - On the ground (the tripod vehicle on its tracks) it is played by the 'Mech combat rules, as a QuadVee in Vehicle mode
 *   is (IO:AE p. 127): the 'Mech Hit Location Table, 'Mech criticals, 'Mech heat.
 * - In VTOL mode the attack reads the VTOL Hit Location Table, and the side it strikes is marked on the 'Mech sheet, as the
 *   older books mark a LAM fighter's (Manual p. 75, Compendium p. 105): a roll of 2 strikes the head with a critical chance;
 *   the front strikes a torso, a side its arm, leg or side torso, the rear a torso's rear armor (1D6 each); the rotor its
 *   own box. Criticals follow the 'Mech rules (IO:AE p. 104); leg actuator hits cost no movement in a vehicle mode.
 *
 * A change takes the unit's whole turn: it may not have moved or fired, and it neither moves nor fires while it changes.
 * At its End Phase it takes the new mode in the same hex with the same facing. A critical hit during the change fails it.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import { TW_VTOL_HITS } from "../data/tw-damage-tables";
import type { ShotArc } from "./arcs";
import { damageAt, extraCritical, groupings, strike, type Strike } from "./damage";
import { onMechSheet, type BoardUnit, type LocationState, type VehicleState } from "./units";

/** One mode of a transformable unit: how it moves in that mode. The damage record is the unit's own, shared by every mode. */
export interface ModeSheet {
  /** The mode's name, for example "VTOL mode". */
  name: string;
  role: BoardUnit["role"];
  move: number;
  /** A 'Mech mode's Jumping MP (no mode but the 'Mech's jumps, IO:AE p. 127). */
  jump?: number;
  /** A vehicle mode's motive: type, cruise and engine, for the movement rules. */
  vehicle?: VehicleState;
  /** A VTOL mode's rotor box, fresh: used only in that mode (section 5.1). */
  rotor?: LocationState;
}

/** A unit's modes and its change under way. */
export interface UnitModes {
  /** Every mode, the one in play included. */
  sheets: ModeSheet[];
  /** The mode in play, by name. */
  now: string;
  /** The mode it is changing to this turn. */
  changing?: string;
  /** Critical damage counted when the change began, so a hit during it fails the change. */
  critsAtStart?: number;
  /** A 'Mech-built unit's rotor box as damaged, kept with the unit in every mode. */
  rotor?: LocationState;
}

const LEG_CODES = ["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"];
const sheetOf = (unit: BoardUnit, name: string | undefined): ModeSheet | undefined => unit.modes?.sheets.find((s) => s.name === name);

/** True for a unit in a flying mode (a VTOL mode). */
export const flyingMode = (unit: Pick<BoardUnit, "role" | "vehicle">): boolean => unit.role === "vtol" || unit.vehicle?.motive === "vtol";

/** The critical damage a unit has taken: slots hit, vehicle critical and motive results. */
export function critCount(unit: BoardUnit): number {
  const slots = Object.values(unit.slots ?? {}).reduce((n, list) => n + (list ?? []).filter((s) => s.hit === true).length, 0);
  return slots + (unit.vehicle?.crits?.length ?? 0) + (unit.vehicle?.motiveHits?.length ?? 0);
}

const slotHit = (unit: BoardUnit, kinds: readonly string[]): boolean => Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((s) => s.hit === true && kinds.includes(s.kind)));

/** The rotor box as it stands: in play on a vehicle sheet, kept with the modes on a 'Mech sheet. */
const rotorOf = (unit: BoardUnit): LocationState | undefined => (onMechSheet(unit) ? unit.modes?.rotor : unit.locations?.rot);

/** Why the unit may not change to `to` now, or null. Leave `to` out to ask whether it may change at all. */
export function modeChangeProblem(unit: BoardUnit, to?: string): string | null {
  const modes = unit.modes;
  if (!modes || modes.sheets.length < 2) return `${unit.name} has no other mode.`;
  if (modes.changing) return `${unit.name} is already changing mode this turn.`;
  if (unit.spent > 0 || unit.jumped === true || unit.fired === true) return `${unit.name} has moved or fired this turn; a mode change takes the whole turn.`;
  if (unit.prone === true) return `${unit.name} is prone; it changes mode only standing on the ground.`;
  const loc = unit.locations ?? {};
  if (LEG_CODES.some((k) => loc[k] !== undefined && loc[k]?.structure === 0)) return `A destroyed leg locks ${unit.name} in its mode until repaired.`;
  if (unit.vehicle?.immobile === true && !onMechSheet(unit)) return `${unit.name} is immobile, which locks its mode.`;
  if (Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((s) => s.hit === true && /conversion gear/i.test(s.label)))) return `A hit on the Conversion Gear jams ${unit.name} in its mode until repaired.`;
  if (unit.vehicle?.crits?.some((c) => /conversion gear/i.test(c)) === true) return `A hit on the Conversion Gear jams ${unit.name} in its mode until repaired.`;
  // A flying mode follows the Land-Air 'Mech's limits on a 'Mech sheet (IO:AE p. 104): a gyro hit stops every change, an arm
  // or leg actuator hit (not the hand or foot) a change to or from flight.
  const target = to === undefined ? undefined : sheetOf(unit, to);
  const flight = modes.sheets.some((s) => s.role === "vtol" || s.vehicle?.motive === "vtol");
  if (onMechSheet(unit) && flight) {
    if (slotHit(unit, ["gyro"])) return `A gyro hit stops ${unit.name} changing mode, as it stops a Land-Air 'Mech (IO:AE p. 104).`;
    if (slotHit(unit, ["shoulder", "upperArm", "lowerArm", "hip", "upperLeg", "lowerLeg"])) return `An arm or leg actuator hit stops ${unit.name} changing to or from flight, as it stops a Land-Air 'Mech (IO:AE p. 104).`;
  }
  // On a vehicle sheet the rotor box belongs to the one shared lift assembly (a rotor-wing vehicle's blades are its WiGE
  // wing), so a destroyed rotor leaves nothing to fly on in either mode and locks the unit until repaired.
  const sharedRotor = !onMechSheet(unit) ? rotorOf(unit) : undefined;
  if (sharedRotor !== undefined && sharedRotor.structure <= 0) return `${unit.name}'s rotor is destroyed, and with it the wing it folds into: it is locked in its mode until repaired.`;
  if (target !== undefined && (target.role === "vtol" || target.vehicle?.motive === "vtol")) {
    const rotor = rotorOf(unit);
    if (rotor !== undefined && rotor.structure <= 0) return `${unit.name}'s rotor is destroyed: it cannot return to VTOL mode until the rotor is repaired.`;
  }
  return null;
}

/** Start a mode change: the unit spends its whole turn, moving and firing nothing, and changes at its End Phase. */
export function startModeChange(units: readonly BoardUnit[], unit: BoardUnit, to: string): { units: BoardUnit[]; problem: string | null } {
  if (unit.modes !== undefined && !unit.modes.sheets.some((s) => s.name === to && s.name !== unit.modes?.now)) return { units: [...units], problem: `${unit.name} has no ${to}.` };
  const problem = modeChangeProblem(unit, to);
  if (problem !== null) return { units: [...units], problem };
  // The unit stands still (no movement heat, a stationary target) and fires nothing: board-actions.ts refuses its orders.
  const changed: BoardUnit = { ...unit, fired: true, modes: { ...(unit.modes as UnitModes), changing: to, critsAtStart: critCount(unit) } };
  return { units: units.map((u) => (u === unit ? changed : u)), problem: null };
}

/** The unit's name with its mode: "Ravelin RVL-1 ('Mech mode)". */
const nameIn = (unit: BoardUnit, from: string, to: string): string => (unit.name.includes(`(${from})`) ? unit.name.replace(`(${from})`, `(${to})`) : `${unit.name} (${to})`);

/**
 * The unit in another mode: the same damage record, the mode's movement. A 'Mech-built unit keeps its rotor box with
 * its modes; a vehicle-built one keeps its motive and critical results, which are the unit's own whatever the mode.
 */
export function wearMode(unit: BoardUnit, sheet: ModeSheet): BoardUnit {
  const next: BoardUnit = { ...unit, role: sheet.role, move: sheet.move };
  for (const key of ["jump", "vehicle", "twist", "turret", "armsFlipped"] as const) delete next[key];
  if (sheet.jump !== undefined) next.jump = sheet.jump;
  if (sheet.vehicle !== undefined) {
    const carried = unit.vehicle;
    next.vehicle = {
      ...structuredClone(sheet.vehicle),
      ...(carried?.motiveHits ? { motiveHits: carried.motiveHits } : {}),
      ...(carried?.crits ? { crits: carried.crits } : {}),
      ...(carried?.stunned ? { stunned: true } : {}),
      ...(carried?.destroyed ? { destroyed: true } : {}),
    };
    if (onMechSheet(unit) && sheet.rotor !== undefined && (rotorOf(unit)?.structure ?? 1) <= 0) next.vehicle.immobile = true;
  }
  if (unit.modes !== undefined) next.modes = { ...unit.modes, now: sheet.name };
  return next;
}

/** The End Phase of a change: fails on a critical hit taken during it, else the unit takes the new mode. */
export function finishModeChange(unit: BoardUnit): { unit: BoardUnit; text: string } | null {
  const modes = unit.modes;
  if (!modes?.changing) return null;
  const to = sheetOf(unit, modes.changing);
  const from = sheetOf(unit, modes.now);
  const cleared: UnitModes = { ...modes };
  delete cleared.changing;
  delete cleared.critsAtStart;
  if (!to || !from) return { unit: { ...unit, modes: cleared }, text: `${unit.name} could not change mode.` };
  if (critCount(unit) > (modes.critsAtStart ?? 0)) return { unit: { ...unit, modes: cleared }, text: `${unit.name}: the mode change fails, because a critical hit struck during it.` };
  const next = wearMode({ ...unit, modes: cleared, name: nameIn(unit, from.name, to.name) }, to);
  return { unit: next, text: `${unit.name} changes to ${to.name}, with the same sheet and damage.` };
}

/** A mode's name by the kind of sheet: "'Mech mode", "VTOL mode", "Hover mode". */
export function modeName(role: BoardUnit["role"], motive: string | undefined): string {
  if (role === "mech") return "'Mech mode";
  const words: Partial<Record<string, string>> = { vtol: "VTOL", wige: "WiGE", hover: "Hover", hydrofoil: "Hydrofoil", submarine: "Submarine", naval: "Naval", tracked: "Tracked", wheeled: "Wheeled" };
  return `${words[motive ?? ""] ?? "Vehicle"} mode`;
}

/** The 1D6 pick on the 'Mech sheet for the side of a VTOL-mode unit an attack strikes (section 5.1). */
const VTOL_SIDES: Record<"front" | "left" | "right" | "rear" | "turret", readonly string[]> = {
  front: ["LT", "LT", "CT", "CT", "RT", "RT"],
  left: ["LA", "LA", "LL", "LL", "LT", "LT"],
  right: ["RA", "RA", "RL", "RL", "RT", "RT"],
  rear: ["LT", "LT", "CT", "CT", "RT", "RT"],
  turret: ["RA", "RA", "RA", "LA", "LA", "LA"],
};

/**
 * Damage on a 'Mech-built transformable unit in a vehicle mode, onto its one sheet. On the ground the 'Mech combat rules
 * (the QuadVee's, IO:AE p. 127); in VTOL mode the VTOL Hit Location Table, each side struck picked on the 'Mech sheet.
 */
export function strikeOnSheet(target: BoardUnit, groups: readonly number[], direction: ShotArc, seed: number, cover: boolean): Strike {
  if (!flyingMode(target)) return strike(target, groups, direction, seed, cover);
  let unit = target;
  let next = seed;
  const places: string[] = [];
  const notes: string[] = [];
  const column = direction === "left" || direction === "right" ? "side" : direction;
  for (const group of groups) {
    const pick = rollDice(next);
    next = pick.seed;
    const hit = TW_VTOL_HITS[column][pick.total - 2] ?? { location: "front" as const };
    if (hit.location === "rotor") {
      const rotor = unit.modes?.rotor;
      if (rotor === undefined) continue;
      // Damage to a rotor is a tenth of the grouping, rounding up, and slows the VTOL (p. 196).
      const points = Math.ceil(group / 10);
      const onArmor = Math.min(rotor.armor, points);
      const after: LocationState = { armor: rotor.armor - onArmor, structure: Math.max(0, rotor.structure - (points - onArmor)) };
      unit = { ...unit, move: Math.max(0, unit.move - 1), modes: { ...(unit.modes as UnitModes), rotor: after } };
      places.push(`${String(points)} on the rotor (a tenth of ${String(group)}, and -1 Cruising MP, p. 196)`);
      if (after.structure <= 0) {
        // A destroyed rotor brings the unit down: it falls as a 'Mech from its own level (p. 68), on its one sheet.
        unit = { ...unit, move: 0, ...(unit.vehicle ? { vehicle: { ...unit.vehicle, immobile: true } } : {}) };
        const fall = strike(unit, groupings(Math.ceil(unit.tons / 10), 5), "front", next, false);
        unit = fall.unit;
        next = fall.seed;
        notes.push(`The rotor is destroyed and ${unit.name} crashes, taking falling damage as a 'Mech (p. 68): ${fall.places.join("; ")}. It may change to a ground mode if its gear works.`, ...fall.notes);
      }
      continue;
    }
    let code: string;
    let rear = false;
    if (pick.total === 2) code = "HD";
    else {
      const side = hit.location === "side" ? (direction === "left" ? "left" : "right") : hit.location;
      const die = rollValue(next, 6);
      next = die.seed;
      code = VTOL_SIDES[side][die.value] ?? "CT";
      rear = side === "rear";
    }
    if (unit.locations?.[code] === undefined) code = "CT";
    const applied = damageAt(unit, code, group, rear, next);
    unit = applied.unit;
    next = applied.seed;
    places.push(applied.line);
    notes.push(...applied.notes);
    if (hit.critical === true || pick.total === 2) {
      const extra = extraCritical(unit, code, next);
      unit = extra.unit;
      next = extra.seed;
      notes.push(...extra.notes);
    }
  }
  return { unit, seed: next, places, notes };
}

