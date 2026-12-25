/**
 * Critical hits on a 'Mech (Total Warfare pp. 124-128).
 *
 * A 'Mech placed from its record carries its Critical Hit Table: each location's slots, as the record lays them out, with
 * what fills each one. A hit that damages internal structure gives one roll on the Determining Critical Hits Table
 * (p. 124); so does a roll of 2 on the hit location table. Each critical hit picks a slot: 1D6 in a six-slot location (the
 * head and the legs), two dice in a twelve-slot one (the first die names the half, the second the slot). An empty slot, a
 * slot that cannot take a critical hit (endo steel, ferro-fibrous, CASE) or one already hit is rolled again. When no slot
 * in the location can take one, the critical hit transfers inward, but never out of the head or center torso (p. 125).
 *
 * The effects (pp. 125-128) are read from the slots that are hit: the engine (3 hits destroy the 'Mech; 5 and 10 heat a
 * turn), the gyro (a piloting skill roll at +3; the second hit is an automatic fall), the sensors (+2 to fire; two hits
 * and the 'Mech cannot fire), life support, the cockpit (the warrior dies), the arm and leg actuators, weapons, heat sinks,
 * jump jets and ammunition (an explosion on the internal structure, 2 points to the warrior). A destroyed side torso
 * counts the engine slots it held as hit (p. 126). This module picks the slots and says what each hit does; damage.ts
 * resolves the explosions and pilot.ts the rolls and falls.
 *
 * Our readings: the board does not count shots fired, so every ammunition bin is full when it explodes. A critical hit
 * transfers whenever no slot of the location can take one, whatever phase the earlier hits came in. IndustrialMech,
 * ICE and fuel cell engine rules are not modeled: every engine is read as a fusion engine.
 */
import { blowoutArmor, blowoutBins } from "../data/blowout-magazine";
import { HEDGEHOG_INWARD, isHedgehogBody } from "../data/hedgehog";
import { rollValue } from "@salvage-rights/shared";
import { determiningCriticals } from "../data/tw-damage-tables";
import type { Catalog, EquipmentRow } from "../rules/catalog";
import { layout, type MechRecord } from "../rules/mech";
import type { LimbHazard } from "./options/clubbing";
import type { BoardUnit, LocationState } from "./units";

/** What fills one critical slot, as far as the board's rules go. "none" is empty or cannot take a critical hit. */
export type SlotKind =
  | "engine"
  | "gyro"
  | "cockpit"
  | "sensors"
  | "lifeSupport"
  | "shoulder"
  | "upperArm"
  | "lowerArm"
  | "hand"
  | "hip"
  | "upperLeg"
  | "lowerLeg"
  | "foot"
  | "weapon"
  | "ammo"
  | "heatSink"
  | "jumpJet"
  | "equipment"
  | "none";

export interface CritSlot {
  kind: SlotKind;
  label: string;
  /** The record's mount id, so a multi-slot item is one item. */
  mount?: string;
  /** True once a critical hit has struck the slot. */
  hit?: true;
  /** The damage the slot explodes for: an ammunition bin's shots times its damage per shot, a Gauss rifle's capacitors. */
  boom?: number;
  /** The heat a heat sink takes away: 1, or 2 for a double heat sink. */
  sinks?: number;
  /** An ammunition bin's damage per shot, to find the most destructive bin when heat sets one off (p. 160). */
  perShot?: number;
  /** The armor a blowout magazine (data/blowout-magazine.ts) blows off when this bin explodes: the explosion is then one die times one shot's damage at most. */
  blowout?: number;
  /** True for a heavy-duty gyro (p. 126): three hits destroy it. */
  heavy?: true;
  /** True for a CASE slot: an ammunition explosion in its location vents out the back (p. 125). */
  vents?: true;
}

/** The fixed slots a record sheet prints, by their label. */
export function fixedKind(label: string): SlotKind {
  if (/engine/i.test(label)) return "engine";
  if (/gyro/i.test(label)) return /no gyro/i.test(label) ? "none" : "gyro";
  if (/cockpit/i.test(label)) return "cockpit";
  if (/sensors/i.test(label)) return "sensors";
  if (/life support/i.test(label)) return "lifeSupport";
  if (/shoulder/i.test(label)) return "shoulder";
  if (/upper arm/i.test(label)) return "upperArm";
  if (/lower arm/i.test(label)) return "lowerArm";
  if (/hand/i.test(label)) return "hand";
  if (/^hip/i.test(label)) return "hip";
  if (/upper leg/i.test(label)) return "upperLeg";
  if (/lower leg/i.test(label)) return "lowerLeg";
  if (/foot/i.test(label)) return "foot";
  return label.trim() === "" ? "none" : "equipment";
}

const TORSOS = new Set(["CT", "LT", "RT"]);
export const LEG_CODES = ["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"] as const;
const LEG_SET = new Set<string>(LEG_CODES);

/** True when a location's internal structure is gone. A unit without locations has none destroyed. */
export const locationGone = (unit: BoardUnit, code: string): boolean => {
  const state: LocationState | undefined = unit.locations?.[code];
  return unit.locations !== undefined && (state === undefined || state.structure <= 0);
};

/** Every slot of the unit, with its location. */
function allSlots(unit: BoardUnit): { code: string; slot: CritSlot; index: number }[] {
  return Object.entries(unit.slots ?? {}).flatMap(([code, list]) => (list ?? []).map((slot, index) => ({ code, slot, index })));
}

/** True when a mount is out of action: one of its slots is hit (p. 125), or its location is destroyed. */
export function mountLost(unit: BoardUnit, mount: string): boolean {
  return allSlots(unit).some(({ code, slot }) => slot.mount === mount && (slot.hit === true || locationGone(unit, code)));
}

/** Hits on slots of one kind, in one location or anywhere. */
export const hitsOn = (unit: BoardUnit, kind: SlotKind, code?: string): number =>
  allSlots(unit).filter((one) => one.slot.kind === kind && one.slot.hit === true && (code === undefined || one.code === code)).length;

/** Engine hits (p. 126): engine slots hit, and the engine slots of a destroyed side torso. */
export const engineHits = (unit: BoardUnit): number =>
  allSlots(unit).filter(({ code, slot }) => slot.kind === "engine" && (slot.hit === true || (code !== "CT" && locationGone(unit, code)))).length;

/** Gyro hits, and whether the gyro is destroyed: the second hit, or the third on a heavy-duty gyro (p. 126). */
export function gyroState(unit: BoardUnit): { hits: number; heavy: boolean; destroyed: boolean } {
  const heavy = allSlots(unit).some(({ slot }) => slot.kind === "gyro" && slot.heavy === true);
  const hits = hitsOn(unit, "gyro");
  return { hits, heavy, destroyed: hits >= (heavy ? 3 : 2) };
}

/** The state of one leg: destroyed, its hip hit, and its other actuator hits. */
export function legState(unit: BoardUnit, code: string): { destroyed: boolean; hip: boolean; actuators: number } {
  return {
    destroyed: locationGone(unit, code),
    hip: hitsOn(unit, "hip", code) > 0,
    actuators: hitsOn(unit, "upperLeg", code) + hitsOn(unit, "lowerLeg", code) + hitsOn(unit, "foot", code),
  };
}

/** The legs the unit has. */
export const legsOf = (unit: BoardUnit): string[] => Object.keys(unit.locations ?? unit.slots ?? {}).filter((code) => LEG_SET.has(code));

/**
 * The to-hit modifier for a weapon in an arm (pp. 127-128): +4 with a shoulder hit (other arm hits then ignored), else
 * +1 for each upper and lower arm actuator hit. A hand actuator hit changes nothing for weapons.
 */
export function armModifier(unit: BoardUnit, location: string | undefined): number {
  if (location !== "LA" && location !== "RA") return 0;
  if (hitsOn(unit, "shoulder", location) > 0) return 4;
  return hitsOn(unit, "upperArm", location) + hitsOn(unit, "lowerArm", location);
}

/** The heat its destroyed heat sinks no longer take away (p. 127). Engine-integral sinks have no slot and cannot be hit. */
export function sinksLost(unit: BoardUnit): number {
  const counted = new Set<string>();
  let lost = 0;
  for (const { slot } of allSlots(unit)) {
    if (slot.kind !== "heatSink" || slot.mount === undefined || counted.has(slot.mount)) continue;
    counted.add(slot.mount);
    if (mountLost(unit, slot.mount)) lost += slot.sinks ?? 1;
  }
  return lost;
}

/** The Jumping MP the jump jets still give: one for each jet not hit nor in a destroyed location (p. 127). */
export function jumpLeft(unit: BoardUnit): number {
  const jets = new Set(allSlots(unit).filter(({ slot }) => slot.kind === "jumpJet" && slot.mount !== undefined).map(({ slot }) => slot.mount as string));
  if (jets.size === 0) return unit.jump ?? 0;
  return Math.min(unit.jump ?? jets.size, [...jets].filter((mount) => !mountLost(unit, mount)).length);
}

/** What a critical hit sets off, for damage.ts and pilot.ts to resolve. */
export type CritEffect =
  | { type: "explosion"; code: string; points: number; blowout?: { perShot: number; armor: number } }
  | { type: "psr"; label: string; modifier: number; now: boolean }
  | { type: "fall"; label: string; pilotModifier: number }
  | { type: "pilot"; points: number; label: string }
  | { type: "blownOff"; code: string };

export interface CritResult {
  unit: BoardUnit;
  seed: number;
  lines: string[];
  effects: CritEffect[];
}

/** A bin's explosion: all its shots, less where a blowout magazine holds it (damage.ts rolls the die). */
const ammoBlast = (code: string, slot: CritSlot): CritEffect => ({
  type: "explosion",
  code,
  points: slot.boom ?? 0,
  ...(slot.blowout === undefined ? {} : { blowout: { perShot: slot.perShot ?? 0, armor: slot.blowout } }),
});

const WORDS: Record<string, string> = {
  HD: "head",
  CT: "center torso",
  LT: "left torso",
  RT: "right torso",
  LA: "left arm",
  RA: "right arm",
  LL: "left leg",
  RL: "right leg",
  CL: "center leg",
  FLL: "front left leg",
  FRL: "front right leg",
  MLL: "middle left leg",
  MRL: "middle right leg",
  RLL: "rear left leg",
  RRL: "rear right leg",
  LM: "left mount",
  RM: "right mount",
  CM: "center mount",
};

const INWARD: Record<string, string> = { LA: "LT", LL: "LT", FLL: "LT", MLL: "LT", RLL: "LT", RA: "RT", RL: "RT", FRL: "RT", MRL: "RT", RRL: "RT", CL: "CT", LT: "CT", RT: "CT" };

/** True when the slot can take a critical hit now. */
const hittable = (slot: CritSlot): boolean => slot.kind !== "none" && slot.hit !== true;

/** True for a slot that can explode (p. 124: only these are checked in a destroyed location). */
const explosive = (slot: CritSlot): boolean => (slot.boom ?? 0) > 0;

/**
 * Picks a slot by the dice (p. 124): 1D6 in six slots, two dice in twelve. Rolled again until a slot can take the hit. A fan-made Narrow Hull
 * (data/narrow-hull.ts) has a center torso of three or four groups of six: the first die names one of three by pairs, or one of four, a 5 or 6
 * being rolled again. Its side torsos of nine slots take the usual two dice, and a slot past the ninth is rolled again.
 */
function pickSlot(list: readonly CritSlot[], seed: number): { index: number; seed: number } {
  let next = seed;
  for (let tries = 0; tries < 200; tries += 1) {
    let index: number;
    if (list.length > 6) {
      const half = rollValue(next, 6);
      const slot = rollValue(half.seed, 6);
      next = slot.seed;
      const group = list.length <= 12 ? Math.floor(half.value / 3) : list.length <= 18 ? Math.floor(half.value / 2) : half.value;
      index = group * 6 + slot.value;
    } else {
      const slot = rollValue(next, 6);
      next = slot.seed;
      index = slot.value;
    }
    const chosen = list[index];
    if (chosen !== undefined && hittable(chosen)) return { index, seed: next };
  }
  // Our reading: a roll that keeps missing (it cannot, while a slot is open) takes the first open slot.
  return { index: list.findIndex(hittable), seed: next };
}

/** The effect of one slot's critical hit, as a phrase and the effects it sets off (pp. 125-128). */
function slotEffect(unit: BoardUnit, code: string, slot: CritSlot): { phrase: string; effects: CritEffect[] } {
  switch (slot.kind) {
    case "engine": {
      const hits = engineHits(unit);
      if (hits >= 3) return { phrase: `engine hit ${String(hits)}: the engine shuts down for good and the 'Mech is destroyed (p. 126)`, effects: [] };
      return { phrase: `engine hit ${String(hits)}: ${hits === 1 ? "+5" : "+10"} heat a turn (p. 126)`, effects: [] };
    }
    case "gyro": {
      const gyro = gyroState(unit);
      if (gyro.destroyed) return { phrase: "the gyro is destroyed: the 'Mech falls and cannot stand (p. 126)", effects: [{ type: "fall", label: "the gyro is destroyed", pilotModifier: 6 }] };
      if (gyro.heavy && gyro.hits === 1) return { phrase: "heavy-duty gyro hit: +1 to piloting skill rolls (p. 126)", effects: [] };
      return { phrase: "gyro hit: a piloting skill roll at +3 now (p. 126)", effects: [{ type: "psr", label: "the gyro hit", modifier: 3, now: true }] };
    }
    case "cockpit":
      return { phrase: "cockpit hit: the warrior is killed (p. 125)", effects: [{ type: "pilot", points: 6, label: "the cockpit hit" }] };
    case "sensors":
      return { phrase: hitsOn(unit, "sensors") >= 2 ? "second sensor hit: the 'Mech cannot fire (p. 128)" : "sensor hit: +2 to fire (p. 128)", effects: [] };
    case "lifeSupport":
      return { phrase: "life support hit: the warrior takes heat damage at 15 or more (p. 127)", effects: [] };
    case "shoulder":
      return { phrase: "shoulder hit: +4 to fire the arm's weapons (p. 128)", effects: [] };
    case "upperArm":
      return { phrase: "upper arm actuator hit: +1 to fire the arm's weapons (p. 128)", effects: [] };
    case "lowerArm":
      return { phrase: "lower arm actuator hit: +1 to fire the arm's weapons (p. 127)", effects: [] };
    case "hand":
      return { phrase: "hand actuator hit (p. 126)", effects: [] };
    case "hip":
      return { phrase: "hip hit: Walking MP halved, a piloting skill roll at +2 at the end of the phase (p. 127)", effects: [{ type: "psr", label: `the ${WORDS[code] ?? code} hip hit`, modifier: 2, now: false }] };
    case "upperLeg":
    case "lowerLeg":
    case "foot":
      return {
        phrase: `${slot.kind === "foot" ? "foot" : slot.kind === "upperLeg" ? "upper leg" : "lower leg"} actuator hit: -1 Walking MP, a piloting skill roll at +1 at the end of the phase (pp. 126-128)`,
        effects: [{ type: "psr", label: `the ${WORDS[code] ?? code} actuator hit`, modifier: 1, now: false }],
      };
    case "weapon":
      return (slot.boom ?? 0) > 0
        ? {
            // Explosive components are handled as ammunition explosions (p. 128), so the warrior takes 2 as well.
            phrase: `${slot.label} hit: it explodes for ${String(slot.boom)} points, and the warrior takes 2 (pp. 128, 135-136)`,
            effects: [
              { type: "explosion", code, points: slot.boom ?? 0 },
              { type: "pilot", points: 2, label: "the explosion" },
            ],
          }
        : { phrase: `${slot.label} destroyed (p. 128)`, effects: [] };
    case "ammo":
      return (slot.boom ?? 0) > 0
        ? {
            phrase: slot.blowout === undefined ? `${slot.label} explodes for ${String(slot.boom)} points, and the warrior takes 2 (p. 125)` : `${slot.label} explodes in its blowout magazine, and the warrior takes 2 (p. 125)`,
            effects: [
              ammoBlast(code, slot),
              { type: "pilot", points: 2, label: "the ammunition explosion" },
            ],
          }
        : { phrase: `${slot.label} hit: the feed is destroyed and the ammunition does not explode (p. 135)`, effects: [] };
    case "heatSink":
      return { phrase: `${slot.label} destroyed: ${String(slot.sinks ?? 1)} less heat sunk a turn (p. 127)`, effects: [] };
    case "jumpJet":
      return { phrase: `${slot.label} destroyed: -1 Jumping MP (p. 127)`, effects: [] };
    default:
      return { phrase: `${slot.label} destroyed`, effects: [] };
  }
}

/** The unit with one slot marked hit. A later hit on another slot of an item already knocked out changes nothing more (p. 125). */
function markHit(unit: BoardUnit, code: string, index: number): BoardUnit {
  const slots = { ...(unit.slots ?? {}) };
  slots[code] = (slots[code] ?? []).map((slot, at) => (at === index ? { ...slot, hit: true as const } : slot));
  return { ...unit, slots };
}

/** The unit with a limb blown off (p. 125, p. 127): its armor and structure gone. */
function blowOff(unit: BoardUnit, code: string): BoardUnit {
  const locations = { ...(unit.locations ?? {}) };
  const state = locations[code];
  locations[code] = { armor: 0, ...(state?.rear === undefined ? {} : { rear: 0 }), structure: 0 };
  return { ...unit, locations };
}

/** What a slot leaves in a blown-off limb that may still go off (Stardate Vol. 3 No. 2, p. 83). */
function hazardOf(slot: CritSlot): LimbHazard | null {
  if (slot.hit === true) return null;
  if (slot.kind === "weapon") return /flamer/i.test(slot.label) ? "flamer" : /\bppc\b|particle/i.test(slot.label) ? "ppc" : null;
  if (slot.kind !== "ammo") return null;
  if (/srm|lrm|missile|streak/i.test(slot.label)) return "missiles";
  return /machine gun|\bmg\b|\bac\b|ac\/|autocannon/i.test(slot.label) ? "rounds" : null;
}

/** The unit with a blown-off arm or leg left lying in its hex (p. 146). */
export function dropLimb(unit: BoardUnit, code: string): BoardUnit {
  const seen = new Set<string>();
  const hazards = (unit.slots?.[code] ?? []).flatMap((slot, index) => {
    const hazard = hazardOf(slot);
    const item = slot.mount ?? String(index);
    if (hazard === null || seen.has(item)) return [];
    seen.add(item);
    return [hazard];
  });
  return { ...unit, limbs: [...(unit.limbs ?? []), { code, of: unit.name, column: unit.column, row: unit.row, hazards }] };
}

/** One slot struck without a roll, and what it sets off. */
export function strikeSlot(unit: BoardUnit, code: string, index: number): { unit: BoardUnit; phrase: string; effects: CritEffect[] } {
  const slot = unit.slots?.[code]?.[index];
  if (slot === undefined) return { unit, phrase: "nothing there to hit", effects: [] };
  const struck = markHit(unit, code, index);
  return { unit: struck, ...slotEffect(struck, code, slot) };
}

/** One open slot of these kinds in a location, by an even roll, or null when none is left. */
export function randomSlot(unit: BoardUnit, code: string, kinds: ReadonlySet<SlotKind>, seed: number): { index: number; seed: number } | null {
  const open = (unit.slots?.[code] ?? []).flatMap((slot, index) => (kinds.has(slot.kind) && slot.hit !== true ? [index] : []));
  if (open.length === 0) return null;
  const pick = rollValue(seed, open.length);
  return { index: open[pick.value] ?? 0, seed: pick.seed };
}

/** A critical hit that needs no roll on the Determining Critical Hits Table, or null when the location has no slot left to take it. */
export function sureCritical(unit: BoardUnit, code: string, seed: number): { unit: BoardUnit; phrase: string; effects: CritEffect[]; seed: number } | null {
  const list = unit.slots?.[code] ?? [];
  if (!list.some(hittable)) return null;
  const pick = pickSlot(list, seed);
  return { ...strikeSlot(unit, code, pick.index), seed: pick.seed };
}

/**
 * One chance for a critical hit on a location (p. 124): the roll on the Determining Critical Hits Table, then each
 * critical hit's slot and effect. In a destroyed location only an explosive slot can be struck (p. 124): our reading is
 * that the slot is rolled as usual and any other result is lost.
 */
export function criticalChance(unit: BoardUnit, start: string, seed: number): CritResult {
  if (unit.slots === undefined) return { unit, seed, lines: [], effects: [] };
  // A destroyed location is checked only for what can still explode in it (p. 124).
  if (locationGone(unit, start) && !(unit.slots[start] ?? []).some((slot) => hittable(slot) && explosive(slot))) return { unit, seed, lines: [], effects: [] };
  const roll = rollValue(seed, 6);
  const second = rollValue(roll.seed, 6);
  const total = roll.value + second.value + 2;
  let next = second.seed;
  const torso = TORSOS.has(start);
  const table = determiningCriticals(total, torso);
  const name = WORDS[start] ?? start;
  if (table.blownOff) {
    if (locationGone(unit, start)) return { unit, seed: next, lines: [`critical roll ${String(total)} on the ${name}, already destroyed`], effects: [] };
    if (start === "HD") {
      return {
        unit: blowOff(unit, start),
        seed: next,
        lines: [`critical roll 12: the head is blown off, the warrior is killed (p. 126)`],
        effects: [{ type: "pilot", points: 6, label: "the head blown off" }],
      };
    }
    const leg = LEG_SET.has(start);
    return {
      unit: blowOff(dropLimb(unit, start), start),
      seed: next,
      lines: [`critical roll 12: the ${name} is blown off (p. ${leg ? "127" : "125"})`],
      effects: [{ type: "blownOff", code: start }, ...(leg ? [{ type: "fall" as const, label: `the ${name} blown off`, pilotModifier: 0 }] : [])],
    };
  }
  if (table.count === 0) return { unit, seed: next, lines: [`critical roll ${String(total)} on the ${name}: no critical hit (p. 124)`], effects: [] };

  let current = unit;
  const lines = [`critical roll ${String(total)} on the ${name}: ${String(table.count)} critical hit${table.count === 1 ? "" : "s"} (p. 124)`];
  const effects: CritEffect[] = [];
  for (let n = 0; n < table.count; n += 1) {
    // A critical hit with no open slot transfers inward, but not out of the head or the center torso (p. 125).
    let code: string | undefined = start;
    while (code !== undefined && !(current.slots?.[code] ?? []).some(hittable)) code = code === "HD" || code === "CT" ? undefined : (isHedgehogBody(current.slots) ? HEDGEHOG_INWARD : INWARD)[code];
    if (code === undefined) {
      lines.push("no slot left to take it, so it is lost (p. 125)");
      continue;
    }
    const list = current.slots?.[code] ?? [];
    const picked = pickSlot(list, next);
    next = picked.seed;
    const slot = list[picked.index];
    if (slot === undefined) continue;
    // In a destroyed location only an explosive slot is struck; any other hit is discarded (p. 124).
    if (locationGone(current, code) && !explosive(slot)) {
      lines.push(`${slot.label} in the destroyed ${WORDS[code] ?? code}: discarded (p. 124)`);
      continue;
    }
    current = markHit(current, code, picked.index);
    const effect = slotEffect(current, code, slot);
    lines.push(`${code === start ? "" : `transferred to the ${WORDS[code] ?? code}: `}${effect.phrase}`);
    effects.push(...effect.effects);
  }
  return { unit: current, seed: next, lines, effects };
}

/** The damage a Gauss rifle's critical hit does (pp. 135-136), by name; 0 for a weapon that does not explode. */
export function gaussBoom(name: string): number {
  if (!/gauss/i.test(name)) return 0;
  if (/light gauss/i.test(name)) return 16;
  if (/heavy gauss/i.test(name)) return 25;
  if (/AP Gauss|anti-personnel gauss/i.test(name)) return 3;
  // Our reading: only the Total Warfare rifles explode on the board; the other Gauss weapons do not.
  return /^gauss rifle/i.test(name) ? 20 : 0;
}

/** One shot's damage from a weapon row: a launcher's missiles each do their points ("1/Msl" on an LRM 20 is 20). */
export function shotDamage(row: Pick<EquipmentRow, "damage" | "name">): number {
  const printed = row.damage ?? "";
  const perMissile = /(\d+)\s*\/\s*Msl/i.exec(printed);
  if (perMissile) return Number(perMissile[1]) * Number(/(\d+)\s*$/.exec(row.name)?.[1] ?? 1);
  return Number(/^\d+/.exec(printed)?.[0] ?? 0);
}

/** The weapon an ammunition row feeds: its id less "ammo-", the half-ton and munition words. */
function weaponOfAmmo(id: string, byId: (id: string) => EquipmentRow | undefined): EquipmentRow | undefined {
  const stem = id.replace(/^ammo-/, "").replace(/-half(?=-(is|clan)$)/, "");
  const tries = [stem, stem.replace(/-cluster(?=-(is|clan)$)/, "")];
  for (const one of tries) {
    const row = byId(one);
    if (row?.kind === "weapon") return row;
  }
  return undefined;
}

/**
 * What one full bin of ammunition does when it explodes: its shots times one shot's damage (p. 125), and that one shot's
 * damage. `tons` is the bin's size where the record names one. Gauss rounds do not explode (p. 135).
 */
export function binDamage(row: EquipmentRow, byId: (id: string) => EquipmentRow | undefined, tons?: number): { boom: number; perShot: number } {
  if (row.kind !== "ammunition" || /gauss/i.test(row.id)) return { boom: 0, perShot: 0 };
  const shots = row.shots ?? (row.shotsPerTon === undefined ? 0 : row.shotsPerTon * (tons ?? (typeof row.tons === "number" ? row.tons : 1)));
  const weapon = weaponOfAmmo(row.id, byId);
  const perShot = weapon === undefined ? 0 : shotDamage(weapon);
  return { boom: shots * perShot, perShot };
}

/**
 * The 'Mech's Critical Hit Table read from its record (the record sheet's slots, rules/mech.ts `layout`). An ammunition
 * bin explodes for its shots times one shot's damage (p. 125); Gauss ammunition does not explode (p. 135). Endo steel,
 * ferro-fibrous and CASE slots cannot take a critical hit (p. 124). Null when the record has no fixed layout.
 * Our reading: a bin carries a full load, as the board does not count shots fired.
 */
export function slotsFrom(record: MechRecord, catalog: Pick<Catalog, "byId" | "factsOf">): Partial<Record<string, CritSlot[]>> | null {
  const sheet = layout(record, catalog.factsOf);
  if (!sheet.supported) return null;
  const mounts = new Map(record.mounts.map((mount) => [mount.id, mount]));
  const heavyGyro = record.chassis.gyro === "heavy-duty";
  const kits = blowoutBins(record.mounts, (mount) => {
    const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
    return row !== undefined && binDamage(row, catalog.byId, mount.amount).boom > 0;
  }).served;
  const slots: Partial<Record<string, CritSlot[]>> = {};
  for (const [code, cells] of Object.entries(sheet.slots)) {
    slots[code] = (cells ?? []).map((cell): CritSlot => {
      if (cell.kind === "empty") return { kind: "none", label: "" };
      if (cell.kind === "fixed") {
        const kind = fixedKind(cell.label);
        return { kind, label: cell.label, ...(kind === "gyro" && heavyGyro ? { heavy: true as const } : {}) };
      }
      const mount = cell.mountId === undefined ? undefined : mounts.get(cell.mountId);
      if (mount === undefined) return { kind: "none", label: cell.label };
      if (mount.part !== undefined) return { kind: "none", label: cell.label };
      const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
      const tag = { label: row?.name ?? cell.label, mount: mount.id };
      if (/^case/i.test(mount.equipmentId ?? "")) return { kind: "none", ...tag, vents: true };
      switch (row?.kind) {
        case "weapon": {
          const boom = gaussBoom(row.name);
          return { kind: "weapon", ...tag, ...(boom > 0 ? { boom } : {}) };
        }
        case "ammunition": {
          const { boom, perShot } = binDamage(row, catalog.byId, mount.amount);
          return { kind: "ammo", ...tag, ...(boom > 0 ? { boom, perShot, ...(kits.has(mount.id) ? { blowout: blowoutArmor(mount.amount) } : {}) } : {}) };
        }
        case "heat-sink":
          return { kind: "heatSink", ...tag, sinks: /double|laser heat sink|compact/i.test(row.name) ? 2 : 1 };
        case "jump-jet":
          return { kind: "jumpJet", ...tag };
        default:
          return { kind: "equipment", ...tag };
      }
    });
  }
  return slots;
}

/** The most destructive ammunition bin left: the most damage a shot, then the most shots (p. 160). */
export function worstBin(unit: BoardUnit): { code: string; index: number; slot: CritSlot } | null {
  let best: { code: string; index: number; slot: CritSlot } | null = null;
  for (const one of allSlots(unit)) {
    if (one.slot.kind !== "ammo" || one.slot.hit === true || (one.slot.boom ?? 0) <= 0 || locationGone(unit, one.code)) continue;
    const better =
      best === null ||
      (one.slot.perShot ?? 0) > (best.slot.perShot ?? 0) ||
      ((one.slot.perShot ?? 0) === (best.slot.perShot ?? 0) && (one.slot.boom ?? 0) > (best.slot.boom ?? 0));
    if (better) best = one;
  }
  return best;
}

/** The unit with one ammunition bin set off by heat (p. 160): the slot is spent, and the explosion and the warrior's 2 points follow. */
export function heatExplosion(unit: BoardUnit): { unit: BoardUnit; effects: CritEffect[]; phrase: string } | null {
  const bin = worstBin(unit);
  if (bin === null) return null;
  return {
    unit: markHit(unit, bin.code, bin.index),
    effects: [
      ammoBlast(bin.code, bin.slot),
      { type: "pilot", points: 2, label: "the ammunition explosion" },
    ],
    phrase: `${bin.slot.label} in the ${WORDS[bin.code] ?? bin.code} explodes ${bin.slot.blowout === undefined ? `for ${String(bin.slot.boom ?? 0)} points` : "in its blowout magazine"} (p. 160)`,
  };
}

/** True when CASE in the location vents an ammunition explosion (p. 125). */
export const vented = (unit: BoardUnit, code: string): boolean => (unit.slots?.[code] ?? []).some((slot) => slot.vents === true);

/** True when the 'Mech is destroyed by its critical hits: three engine hits (p. 128). */
export const engineDestroyed = (unit: BoardUnit): boolean => unit.slots !== undefined && engineHits(unit) >= 3;
