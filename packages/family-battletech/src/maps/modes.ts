/**
 * A transformable unit changing mode on the Classic map board (docs/fan-tro-transformables.md sections 5 and 10.1).
 *
 * The unit carries every mode's sheet from placement, so a saved board needs nothing else. A change takes the unit's whole
 * turn: it may not have moved or fired, and it neither moves nor fires while it changes. At its End Phase it takes the new
 * mode's sheet in the same hex with the same facing.
 *
 * Damage carries over by side, the team's reading of "armour and critical damage carry over": the armour and structure lost
 * on the front, left, right and rear of one sheet are marked off the same side of the other, location by location in a fixed
 * order (front: center torso then head; left: left torso, arm, leg; right: the same; rear: the torsos' rear armour). A rotor
 * or turret has no match on a 'Mech sheet: its damage waits and comes back when the unit returns to a mode that has it. Each
 * mode keeps its own critical slots, so a 'Mech's slot hits come back when it returns to 'Mech mode. Heat, warrior hits and
 * the crew's state carry over. A critical hit during the change fails it, and a destroyed leg or rotor, an immobile vehicle
 * or a hit conversion gear locks the mode.
 */
import type { BoardUnit, LocationState } from "./units";

/** One mode's sheet as the board holds it: what the unit's library record gives the board (ui/maps/unitChoices.ts). */
export interface ModeSheet {
  /** The mode's name, for example "VTOL mode". */
  name: string;
  role: BoardUnit["role"];
  move: number;
  weight?: BoardUnit["weight"];
  body?: BoardUnit["body"];
  weapons?: BoardUnit["weapons"];
  mech?: Pick<BoardUnit, "jump" | "sinks" | "canFlip" | "locations" | "slots">;
  extra?: Pick<BoardUnit, "vehicle" | "locations" | "troopers">;
}

/** A unit's modes and its change under way. */
export interface UnitModes {
  /** Every mode's sheet, the one in play included. */
  sheets: ModeSheet[];
  /** The mode in play, by name. */
  now: string;
  /** The mode it is changing to this turn. */
  changing?: string;
  /** Critical damage counted when the change began, so a hit during it fails the change. */
  critsAtStart?: number;
  /** Each left mode's critical slots and its unmatched damage (rotor, turret), kept for its return. */
  kept?: Partial<Record<string, { slots?: BoardUnit["slots"]; lost?: Partial<Record<string, { armor: number; structure: number }>>; vehicle?: BoardUnit["vehicle"] }>>;
}

type Side = "front" | "left" | "right" | "rear";

/** Where each location's damage goes when the sheet changes: a 'Mech's in a fixed order, a vehicle's by its facing. */
const MECH_SIDES: Record<Side, string[]> = { front: ["CT", "HD", "CL"], left: ["LT", "LA", "LL", "FLL", "RLL"], right: ["RT", "RA", "RL", "FRL", "RRL"], rear: [] };
const MECH_REAR = ["CT", "LT", "RT"];
const VEHICLE_SIDES: Record<Side, string[]> = { front: ["f"], left: ["l", "fl", "rl"], right: ["r", "fr", "rr"], rear: ["b"] };

const isMechSheet = (locations: BoardUnit["locations"]): boolean => locations !== undefined && "CT" in locations;
const sheetLocations = (sheet: ModeSheet): BoardUnit["locations"] => sheet.mech?.locations ?? sheet.extra?.locations;

/** The armor and structure each side has lost on a sheet. */
function sideLosses(full: BoardUnit["locations"], now: BoardUnit["locations"]): Record<Side, { armor: number; structure: number }> {
  const out: Record<Side, { armor: number; structure: number }> = { front: { armor: 0, structure: 0 }, left: { armor: 0, structure: 0 }, right: { armor: 0, structure: 0 }, rear: { armor: 0, structure: 0 } };
  if (!full || !now) return out;
  const mech = isMechSheet(full);
  const sides = mech ? MECH_SIDES : VEHICLE_SIDES;
  for (const side of Object.keys(sides) as Side[]) {
    for (const key of sides[side]) {
      const a = full[key];
      const b = now[key];
      if (!a || !b) continue;
      out[side].armor += Math.max(0, a.armor - b.armor);
      out[side].structure += Math.max(0, a.structure - b.structure);
    }
  }
  if (mech) for (const key of MECH_REAR) out.rear.armor += Math.max(0, (full[key]?.rear ?? 0) - (now[key]?.rear ?? 0));
  return out;
}

/** Marks a side's losses off the new sheet's locations in order; armor first, then structure, each spilling to the next location. */
function markSide(locations: Partial<Record<string, LocationState>>, keys: readonly string[], lost: { armor: number; structure: number }, rear = false): void {
  let armor = lost.armor;
  let structure = lost.structure;
  for (const key of keys) {
    const loc = locations[key];
    if (!loc) continue;
    const next = { ...loc };
    if (rear) {
      const take = Math.min(next.rear ?? 0, armor);
      next.rear = (next.rear ?? 0) - take;
      armor -= take;
    } else {
      const take = Math.min(next.armor, armor);
      next.armor -= take;
      armor -= take;
      const hurt = Math.min(next.structure, structure);
      next.structure -= hurt;
      structure -= hurt;
    }
    locations[key] = next;
  }
}

/** Keys a vehicle sheet has beyond its four sides (rotor, turrets, chin turret): their damage only fits a sheet that has them. */
const extraKeys = (locations: BoardUnit["locations"]): string[] => Object.keys(locations ?? {}).filter((k) => !Object.values(VEHICLE_SIDES).flat().includes(k) && !isMechSheet(locations));

/** The critical damage a unit has taken: slots hit, vehicle critical and motive results. */
export function critCount(unit: BoardUnit): number {
  const slots = Object.values(unit.slots ?? {}).reduce((n, list) => n + (list ?? []).filter((s) => s.hit === true).length, 0);
  return slots + (unit.vehicle?.crits?.length ?? 0) + (unit.vehicle?.motiveHits?.length ?? 0);
}

/** Why the unit may not change mode now, or null. */
export function modeChangeProblem(unit: BoardUnit): string | null {
  const modes = unit.modes;
  if (!modes || modes.sheets.length < 2) return `${unit.name} has no other mode.`;
  if (modes.changing) return `${unit.name} is already changing mode this turn.`;
  if (unit.spent > 0 || unit.jumped === true || unit.fired === true) return `${unit.name} has moved or fired this turn; a mode change takes the whole turn.`;
  if (unit.prone === true) return `${unit.name} is prone; it changes mode only standing on the ground.`;
  const loc = unit.locations ?? {};
  if (["LL", "RL", "CL", "FLL", "FRL", "RLL", "RRL"].some((k) => loc[k] !== undefined && loc[k]?.structure === 0)) return `A destroyed leg locks ${unit.name} in its mode until repaired.`;
  if (loc.rot !== undefined && loc.rot.structure === 0) return `A destroyed rotor locks ${unit.name} in its mode until repaired.`;
  if (unit.vehicle?.immobile === true) return `${unit.name} is immobile, which locks its mode.`;
  if (Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((s) => s.hit === true && /conversion gear/i.test(s.label)))) return `A hit on the Conversion Gear jams ${unit.name} in its mode until repaired.`;
  if (unit.vehicle?.crits?.some((c) => /conversion gear/i.test(c)) === true) return `A hit on the Conversion Gear jams ${unit.name} in its mode until repaired.`;
  return null;
}

/** Start a mode change: the unit spends its whole turn, moving and firing nothing, and changes at its End Phase. */
export function startModeChange(units: readonly BoardUnit[], unit: BoardUnit, to: string): { units: BoardUnit[]; problem: string | null } {
  const problem = modeChangeProblem(unit);
  if (problem !== null) return { units: [...units], problem };
  if (!unit.modes?.sheets.some((s) => s.name === to && s.name !== unit.modes?.now)) return { units: [...units], problem: `${unit.name} has no ${to}.` };
  // The unit stands still (no movement heat, a stationary target) and fires nothing: board-actions.ts refuses its orders.
  const changed: BoardUnit = { ...unit, fired: true, modes: { ...unit.modes, changing: to, critsAtStart: critCount(unit) } };
  return { units: units.map((u) => (u === unit ? changed : u)), problem: null };
}

/** The unit's name with its mode: "Ravelin RVL-1 ('Mech mode)". */
const nameIn = (unit: BoardUnit, from: string, to: string): string => (unit.name.includes(`(${from})`) ? unit.name.replace(`(${from})`, `(${to})`) : `${unit.name} (${to})`);

/** The End Phase of a change: fails on a critical hit taken during it, else the unit takes the new sheet with its damage carried over. */
export function finishModeChange(unit: BoardUnit): { unit: BoardUnit; text: string } | null {
  const modes = unit.modes;
  if (!modes?.changing) return null;
  const to = modes.sheets.find((s) => s.name === modes.changing);
  const from = modes.sheets.find((s) => s.name === modes.now);
  const cleared: UnitModes = { ...modes };
  delete cleared.changing;
  delete cleared.critsAtStart;
  if (!to || !from) return { unit: { ...unit, modes: cleared }, text: `${unit.name} could not change mode.` };
  if (critCount(unit) > (modes.critsAtStart ?? 0)) return { unit: { ...unit, modes: cleared }, text: `${unit.name}: the mode change fails, because a critical hit struck during it.` };

  const oldFull = sheetLocations(from);
  const oldNow = unit.locations;
  const losses = sideLosses(oldFull, oldNow);
  const kept = { ...(cleared.kept ?? {}) };
  // What the old sheet leaves behind: its critical slots, and damage on locations the new sheet lacks.
  const unmatched: Partial<Record<string, { armor: number; structure: number }>> = {};
  for (const key of extraKeys(oldFull)) {
    const a = oldFull?.[key];
    const b = oldNow?.[key];
    if (a && b) unmatched[key] = { armor: a.armor - b.armor, structure: a.structure - b.structure };
  }
  kept[from.name] = { ...(unit.slots ? { slots: unit.slots } : {}), lost: unmatched, ...(unit.vehicle ? { vehicle: unit.vehicle } : {}) };

  const fresh = structuredClone(sheetLocations(to) ?? {});
  const mech = isMechSheet(fresh);
  for (const side of ["front", "left", "right"] as const) markSide(fresh, (mech ? MECH_SIDES : VEHICLE_SIDES)[side], losses[side]);
  if (mech) markSide(fresh, MECH_REAR, losses.rear, true);
  else markSide(fresh, VEHICLE_SIDES.rear, losses.rear);
  // A rotor's or turret's damage comes back when the unit returns to a mode that has it.
  const back = kept[to.name];
  for (const key of extraKeys(fresh)) {
    const was = back?.lost?.[key] ?? unmatched[key];
    const loc = fresh[key];
    if (was && loc) fresh[key] = { ...loc, armor: Math.max(0, loc.armor - was.armor), structure: Math.max(0, loc.structure - was.structure) };
  }
  const slots = back?.slots ?? to.mech?.slots;

  const next: BoardUnit = { ...unit, role: to.role, move: to.move, name: nameIn(unit, from.name, to.name), locations: fresh, modes: { ...cleared, now: to.name, kept } };
  for (const key of ["weight", "body", "weapons", "jump", "sinks", "canFlip", "slots", "vehicle", "troopers", "turret", "twist", "armsFlipped"] as const) delete next[key];
  if (to.weight !== undefined) next.weight = to.weight;
  if (to.body !== undefined) next.body = to.body;
  if (to.weapons !== undefined) next.weapons = structuredClone(to.weapons);
  if (to.mech?.jump !== undefined) next.jump = to.mech.jump;
  if (to.mech?.sinks !== undefined) next.sinks = to.mech.sinks;
  if (to.mech?.canFlip !== undefined) next.canFlip = to.mech.canFlip;
  if (slots !== undefined) next.slots = structuredClone(slots);
  if (to.extra?.vehicle !== undefined) {
    // A vehicle mode keeps the crew's state and the motive and critical results of a vehicle mode before it.
    const carried = unit.vehicle ?? back?.vehicle;
    next.vehicle = { ...structuredClone(to.extra.vehicle), ...(carried?.motiveHits ? { motiveHits: carried.motiveHits } : {}), ...(carried?.crits ? { crits: carried.crits } : {}), ...(carried?.stunned ? { stunned: true } : {}) };
  }
  const destroyed = Object.entries(fresh).some(([key, loc]) => (key === "CT" || key === "HD") && loc?.structure === 0);
  return { unit: next, text: `${unit.name} changes to ${to.name}, its damage carried over.${destroyed ? " The damage carried over leaves it no structure where it matters: it is destroyed." : ""}` };
}

/** A mode's name by the kind of sheet: "'Mech mode", "VTOL mode", "Hover mode". */
export function modeName(role: BoardUnit["role"], motive: string | undefined): string {
  if (role === "mech") return "'Mech mode";
  const words: Partial<Record<string, string>> = { vtol: "VTOL", wige: "WiGE", hover: "Hover", hydrofoil: "Hydrofoil", submarine: "Submarine", naval: "Naval", tracked: "Tracked", wheeled: "Wheeled" };
  return `${words[motive ?? ""] ?? "Vehicle"} mode`;
}
