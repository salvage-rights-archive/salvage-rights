// The table state of one Alpha Strike unit in play: armor and structure left, heat, critical hits, what it moved this turn, and the
// numbers that follow from them. Shared by the Alpha Strike table and by Aces. Pure: nothing here rolls dice or throws; a caller that
// needs a die gives us the roll (`roll` below), so the app can roll for the player or take what the player typed.
import { AS_AMMO_SAFE, AS_CRIT_TABLES, AS_CRIT_TABLE_OF, AS_HEAT, AS_MOTIVE_MODIFIER, AS_MOTIVE_ROWS, AS_UNIT_TYPES } from "../data/alpha-strike";
import type { CritKind, PlayVariant } from "../data/alpha-strike";
import { formatSpecial } from "./as-unit";
import type { AsCard, AsDamage, AsMove } from "./as-unit";
import { environmentInches, type Environment } from "./as-environment";
import { asAtmosphereInches, asAtmosphereProblem, hasTandemRotor, type Atmosphere } from "./atmosphere";

export type { CritKind, PlayVariant };

/** One entry of the order a unit's movement was impaired in: an MP hit, or a Motive Systems Damage result. */
export type MoveHit = "mp" | "motive-2" | "motive-half" | "immobile";

/** A hit that has landed in the Combat Phase and waits for the End Phase. */
export interface StagedHit {
  /** Points of damage (a minimal-damage hit counts as 1: the caller converts). */
  damage: number;
  /** Roll for a critical hit even without structure damage: a natural 12, Death from Above, an Anti-'Mech attack (ASCE p. 50). */
  critCheck?: boolean;
  /** Heat from outside attacks (the HT special); the End Phase keeps at most 2 a turn (ASCE p. 52). */
  heat?: number;
  /** The hit upsets the target for the turn after: a magnetic pulse, Haywire or Taser interference, +1 to its attacks; with "move" 2" less Move as well (ASCE pp. 86, 90, 143-150). */
  jams?: "attack" | "move";
  /** A Taser or TSEMP hit that shuts the target down for the next turn (ASCE p. 90). */
  stops?: boolean;
  /** A physical attack: only Cooling System Flaws ask (Alpha Strike Companion p. 64). */
  physical?: boolean;
}

export interface PlayState {
  armor: number;
  structure: number;
  /** 0 to 4; 4 is shutdown (ASCE p. 53). */
  heat: number;
  /** Critical hits that stack by count. Move impairments are in `moveHits`, in the order they came. */
  crits: { engine: number; fireControl: number; weapon: number; /** Aerospace Crew Hits (ASCE p. 187). */ crew?: number; /** A DropShip's one Thruster Hit. */ thruster?: number };
  moveHits: MoveHit[];
  /** Where a vehicle's first engine hit came among the others, so its halving is applied in the order received (ASCE errata v7.02, p. 51
   * "Multiple Modifiers"): how many Weapon Hits and how many move hits had landed before it. Absent: it comes after all of them. */
  engineAfter?: { weapon: number; move: number };
  /** A stunned crew: no move or attack next turn, and an immobile target meanwhile. */
  stunned: boolean;
  /** What the unit did in this turn's Movement Phase. `tmm` is the number a shooter reads off it. */
  moved: { mode: MoveMode; tmm: number } | null;
  staged: StagedHit[];
  shutdown: boolean;
  destroyed: boolean;
  escaped: boolean;
  /** True once a HEX unit (the fan-made hexapod, data/hexapod.ts) has shrugged off its first MP critical hit. */
  hexLegsSpent?: boolean;
  /** The air of the game, copied onto each unit by the table or the Aces game (rules/atmosphere.ts). Absent: standard. */
  atmosphere?: Atmosphere;
  /**
   * The team's optional Autorotation house rule (docs/house-rule-autorotation.md), copied onto each unit by the table or the
   * Aces game: "on", or "dunker" when crews are trained to get out of a ditched, flooded cabin. Absent: the plain game.
   */
  autorotation?: Autorotation;
  /** Armored Components (ARM) used up: its one ignored critical hit chance has been spent (ASCE p. 76). */
  armSpent?: boolean;
  /** Hull down: TMM +0 and +1 to be hit except from the rear, attacks cut, no movement until it leaves (ASCE p. 38). */
  hullDown?: boolean;
  /** A VTOL or WiGE in the air (true) or landed (false). Absent: a VTOL is in the air, a WiGE on the ground (see isAirborne). */
  airborne?: boolean;
  /** In water: partly submerged (a hull breach roll may save it) or completely submerged (ASCE p. 48). Absent: not submerged. */
  submerged?: "partial" | "full";
  /** The table's conditions, copied onto each unit (rules/as-environment.ts). Absent: fair weather, 1 G. */
  environment?: Environment;
  /** Interference from last turn's hits, in force until the End Phase: +1 to its attacks, and 2" less Move with "move". */
  jammed?: "attack" | "move";
  /** Its crew has bailed out or ejected: it stands where it is, immobile and without attacks, until it is destroyed (ASCE p. 161). */
  abandoned?: boolean;
  /** An aerospace unit's altitude over the map: 0 on the ground, 1 Low, 2 Middle, 3 High, 4 Extreme. Absent: not tracked (ASCE p. 180). */
  altitude?: 0 | 1 | 2 | 3 | 4;
  /** A coolant flush system (RHS, ECS) that failed and is struck off for the game (ASCE pp. 88-89). */
  flushSpent?: boolean;
  /** A self-destruct that failed after the crew got out: shut down for the rest of the game (ASCE p. 162). */
  dead?: boolean;
  /** The unit's design quirks, by id in `AS_QUIRKS`, while the game plays with them (Alpha Strike Companion pp. 59-67). Absent: they do not count. */
  quirks?: readonly string[];
  /** A Cowl has had its one critical hit of 12 rolled again. */
  cowlSpent?: boolean;
  /** Cooling System Flaws have opened: 1 more heat in each turn it moves and makes a weapon attack. */
  coolantLeak?: boolean;
  /** The special an Ammunition Feed Problem has jammed, for the rest of the game. */
  feedJam?: string;
  /** An enemy's Demoralizer, Animal Mimicry or Antagonizer worked on it this turn; it counts from this End Phase through the next (ASCE pp. 92-94, errata v7.02). */
  cowing?: "intimidated" | "enraged";
  cowed?: "intimidated" | "enraged";
  /** The enemy unit that did it, where the game knows its units (Aces). */
  cowingBy?: string;
  cowedBy?: string;
  /** The pilot's abilities (`spaIds`), where the game keeps them on the unit (Aces). The table passes them in instead. */
  spas?: readonly string[];
  /** Abilities with a limit: how often each has been used, or the turn it was last used (rules/as-spa-table.ts). */
  uses?: Readonly<Record<string, number>>;
  /** The enemy a Blood Stalker has chosen, by unit id (ASCE p. 93). */
  chosenEnemy?: string;
  /** Terrain it stands in that its pilot's abilities ask about: the Terrain Masters and Urban Guerrilla (ASCE pp. 100-101). */
  stands?: "woods" | "water" | "swamp" | "urban";
  /** Optional Extreme ("E") or Extreme and Horizon range ("H") count in this Aces game (ASCE p. 163). */
  reach?: "E" | "H";
  /** It spends this whole turn's movement on pavement or ice (Sure-Footed, Drag Racer; ASCE p. 100). */
  paved?: boolean;
}

const quirky = (state: Pick<PlayState, "quirks">, id: string): boolean => state.quirks?.includes(id) === true;

/** The Autorotation house rule in play: on, or on with crews trained in water egress (the dunker course). */
export type Autorotation = "on" | "dunker";

export const AUTOROTATION_CHOICES: readonly { id: Autorotation | "off"; label: string }[] = [
  { id: "off", label: "Off (the plain game)" },
  { id: "on", label: "On" },
  { id: "dunker", label: "On, crews trained in water egress (dunker)" },
];

/** The crew's 2D6 roll to walk away from a VTOL lost in a crash: on land, and after a ditching untrained or dunker-trained. */
export const AS_CREW_ROLL = { land: 7, ditch: 9, ditchTrained: 6 } as const;

export type MoveMode = "standstill" | "ground" | "jump" | "sprint";

export function newPlayState(card: AsCard): PlayState {
  return {
    armor: card.armor,
    structure: card.structure,
    heat: 0,
    crits: { engine: 0, fireControl: 0, weapon: 0 },
    moveHits: [],
    stunned: false,
    moved: null,
    staged: [],
    shutdown: false,
    destroyed: false,
    escaped: false,
  };
}

/** Our own plain-words record of something the rules did, with its page. */
export interface PlayEvent {
  id: string;
  text: string;
  cite: string;
}

const cite = (pages: string): string => `Alpha Strike: Commander's Edition, ${pages}`;

const has = (card: AsCard, code: string): boolean => card.specials.some((s) => s.code === code);

/** Wet-navy units: Move letter n (surface) or s (submersible) only. They operate only in water Depth 1+ (Total Warfare pp. 52-53). */
export const isWaterOnly = (card: Pick<AsCard, "move">): boolean => {
  const moving = card.move.filter((m) => m.inches > 0);
  return moving.length > 0 && moving.every((m) => m.mode === "n" || m.mode === "s");
};

/** A submersible card (Move letter s) fights from under the surface: only its TUR weapons and weapons that can fire underwater are usable. */
export const isSubmergedCard = (card: Pick<AsCard, "move">): boolean => card.move.some((m) => m.inches > 0 && m.mode === "s");

/** The reminder a water-only card carries, in words built from the card itself, as play rules it: where it may be, and for a
 * submerged unit what it fires (its turret's TUR values when it has a turret, as attackDamage takes them, and its torpedoes,
 * TOR); never SRM, LRM or indirect fire. Null for any other card. */
export function waterOnlyNote(card: Pick<AsCard, "move" | "specials">): string | null {
  if (!isWaterOnly(card)) return null;
  if (!isSubmergedCard(card)) return "Water-only: it moves only on the surface of Depth 1+ water, never on land.";
  const tur = card.specials.find((s) => s.code === "TUR");
  const tor = card.specials.find((s) => s.code === "TOR");
  const fires = tur ? `it attacks with its turret's ${tur.raw} values${tor ? ` and its torpedoes, ${tor.raw}` : ""}` : tor ? `its torpedoes, ${tor.raw}, still fire` : "";
  return `Water-only, submerged: it moves only underwater in Depth 1+ water${fires ? `; ${fires}` : ""}. SRM, LRM and indirect fire cannot fire underwater.`;
}

/** True when the unit may use its IF special: a submerged submarine cannot fire SRM, LRM or their IF attack underwater. */
export const canUseIf = (card: Pick<AsCard, "move" | "specials">): boolean => !isSubmergedCard(card) && card.specials.some((s) => s.code === "IF");

/** Large (LG, VLG, SLG): attacks against it take -1, its physical attacks take +1 (ASCE p. 64). */
export const isLarge = (card: Pick<AsCard, "specials">): boolean => card.specials.some((s) => s.code === "LG" || s.code === "VLG" || s.code === "SLG");

/** TAG reaches Medium (24 inches); Light TAG reaches Short (6 inches). 0 without either. */
export const tagRange = (card: Pick<AsCard, "specials">): number => (card.specials.some((s) => s.code === "TAG") ? 24 : card.specials.some((s) => s.code === "LTAG") ? 6 : 0);
const typeOf = (card: AsCard) => AS_UNIT_TYPES.find((t) => t.code === card.type);
export const tracksHeat = (card: AsCard): boolean => typeOf(card)?.heat === true;
const isVehicle = (card: AsCard): boolean => card.type === "CV" || card.type === "SV";
/** Fighters, small craft and DropShips: the units with Thrust and the aerospace critical tables (ASCE p. 187). */
export const isAero = (card: Pick<AsCard, "type">): boolean => ["AF", "CF", "SC", "DS", "DA"].includes(card.type);
const isDropShip = (card: AsCard): boolean => ["SC", "DS", "DA"].includes(card.type);

/**
 * Thrust after engine and thruster hits (ASCE p. 187). A fighter's first engine hit halves it, rounded down, at least 1 lost. A
 * DropShip's or small craft's first takes 25% of the card's Thrust and the second 50%, rounded normally, at least 1 lost. A Thruster
 * Hit takes 1 more. The last engine hit leaves 0.
 */
export function aeroThrust(state: PlayState, card: AsCard): number {
  const base = card.move.find((m) => m.mode === "a")?.inches ?? card.move[0]?.inches ?? 0;
  const hits = state.crits.engine;
  let t = base;
  if (isDropShip(card)) {
    if (hits >= 3) return 0;
    if (hits >= 1) t = base - Math.max(1, Math.round(base * (hits === 1 ? 0.25 : 0.5)));
  } else {
    if (hits >= 2) return 0;
    if (hits === 1) t = base - Math.max(1, base - Math.floor(base / 2));
  }
  return Math.max(0, t - (state.crits.thruster ?? 0));
}
const isBuilding = (card: AsCard): boolean => card.type === "BD";

// ---- Damage values -------------------------------------------------------------------------------------------------------

const isZero = (d: AsDamage): boolean => d === null || (d.value === 0 && d.minimal !== true);

/** One Weapon Hit: 1 becomes 0*, 0* becomes 0, anything else loses 1 (ASCE p. 50). */
function oneLess(d: AsDamage): AsDamage {
  if (d === null) return null;
  if (d.minimal) return { value: 0 };
  if (d.value <= 0) return d;
  return d.value === 1 ? { value: 0, minimal: true } : { value: d.value - 1 };
}

const halved = (d: AsDamage): AsDamage => (d === null ? null : { value: d.minimal ? 0 : Math.floor(d.value / 2) });

/** A DropShip's Weapon Hit: every value loses a quarter, rounded down (ASCE p. 184, errata v7.02). */
const quarterLess = (d: AsDamage): AsDamage => (d === null ? null : { value: d.minimal ? 0 : Math.floor(d.value * 0.75) });

/** A unit with several arcs loses a quarter of every value to a Weapon Hit, not 1 point: DropShips, and any card with arcs (ASCE p. 184, errata v7.02). */
const manyArcs = (card: AsCard): boolean => card.type === "DS" || card.type === "DA" || card.arcs !== undefined;

/** The damage values now: the Weapon Hits and a vehicle's engine hit (which halves them), in the order they were received (ASCE p. 50; errata v7.02, p. 51). */
export function currentDamage(state: PlayState, card: AsCard): AsCard["damage"] {
  let d = unjammed(state, card);
  const oneHit = manyArcs(card) ? quarterLess : oneLess;
  const engineAt = isVehicle(card) && state.crits.engine >= 1 ? Math.min(state.engineAfter?.weapon ?? state.crits.weapon, state.crits.weapon) : -1;
  for (let i = 0; i <= state.crits.weapon; i += 1) {
    if (i === engineAt) d = { s: halved(d.s), m: halved(d.m), l: halved(d.l), ...(d.e !== undefined ? { e: halved(d.e) } : {}) };
    if (i < state.crits.weapon) d = { s: oneHit(d.s), m: oneHit(d.m), l: oneHit(d.l), ...(d.e !== undefined ? { e: oneHit(d.e) } : {}) };
  }
  return d;
}

/** The specials an Ammunition Feed Problem can jam (Companion p. 64): ballistic and missile weapons with a damage value of their own. */
const FEED_SPECIALS = ["AC", "FLK", "IATM", "LRM", "SRM", "TOR"];

const numberOf = (v: string | undefined): number => Number.parseInt(v ?? "0", 10) || 0;

/** The best ammunition special a feed problem jams, or null when the card has none. */
export function feedSpecial(card: AsCard): string | null {
  const best = card.specials.filter((x) => FEED_SPECIALS.includes(x.code)).sort((a, b) => Math.max(0, ...b.values.map(numberOf)) - Math.max(0, ...a.values.map(numberOf)))[0];
  return best?.code ?? null;
}

/** The card's damage with half of a jammed special (rounded up) taken off at each range (Companion p. 64). */
function unjammed(state: PlayState, card: AsCard): AsCard["damage"] {
  const jammed = state.feedJam === undefined ? undefined : card.specials.find((x) => x.code === state.feedJam);
  if (!jammed) return { ...card.damage };
  const less = (d: AsDamage, v: string | undefined): AsDamage => (d === null ? null : d.minimal === true ? d : { value: Math.max(0, d.value - Math.ceil(numberOf(v) / 2)) });
  return { ...card.damage, s: less(card.damage.s, jammed.values[0]), m: less(card.damage.m, jammed.values[1]), l: less(card.damage.l, jammed.values[2]) };
}

/** The Indirect Fire value now: the card's IF number with Weapon Hits taken off it (Aces p. 3); `IF0*` is minimal damage. Null with no IF. */
export function currentIf(state: PlayState, card: AsCard): AsDamage {
  const raw = card.specials.find((s) => s.code === "IF")?.values[0];
  if (raw === undefined) return null;
  let d: AsDamage = raw.trim().endsWith("*") ? { value: 0, minimal: true } : { value: Number.parseInt(raw, 10) || 0 };
  for (let i = 0; i < state.crits.weapon; i += 1) d = oneLess(d);
  return d;
}

/** The specials whose figures are damage values and so lose 1 to a Weapon Hit (ASCE errata v7.02, p. 50: AC, FLK, HT, IF, LRM, REAR, SRM, TOR, TUR).
 * ARTX is on the book's list but its number on a card is a count of weapons, not a damage value, so it is left alone. */
const WEAPON_HIT_SPECIALS = ["AC", "FLK", "HT", "IF", "LRM", "REAR", "SRM", "TOR", "TUR"];

const parseSpecialDamage = (raw: string | undefined): AsDamage => {
  if (raw === undefined) return null;
  const t = raw.trim();
  if (t === "" || t === "-") return null;
  return t.endsWith("*") ? { value: 0, minimal: true } : { value: Number.parseInt(t, 10) || 0 };
};

/** The TUR damage values now, with Weapon Hits and a vehicle's engine hit applied (ASCE p. 50; errata v7.02, p. 51). Null with no TUR. */
export function currentTurret(state: PlayState, card: AsCard): AsCard["damage"] | null {
  const turret = currentSpecials(state, card).find((s) => s.code === "TUR");
  if (!turret) return null;
  let d = { s: parseSpecialDamage(turret.values[0]), m: parseSpecialDamage(turret.values[1]), l: parseSpecialDamage(turret.values[2]) };
  if (isVehicle(card) && state.crits.engine >= 1) d = { s: halved(d.s), m: halved(d.m), l: halved(d.l) };
  return d;
}

/** The REAR damage values now, with Weapon Hits and a vehicle's engine hit applied (ASCE p. 50; errata v7.02, p. 51). Null with no REAR. */
export function currentRear(state: PlayState, card: AsCard): AsCard["damage"] | null {
  const rear = currentSpecials(state, card).find((s) => s.code === "REAR");
  if (!rear) return null;
  let d = { s: parseSpecialDamage(rear.values[0]), m: parseSpecialDamage(rear.values[1]), l: parseSpecialDamage(rear.values[2]) };
  if (isVehicle(card) && state.crits.engine >= 1) d = { s: halved(d.s), m: halved(d.m), l: halved(d.l) };
  return d;
}

/** The damage values a unit fires with now: a submerged submarine uses only its turret's values (dive-boat rules). */
export function attackDamage(state: PlayState, card: AsCard): AsCard["damage"] {
  if (isSubmergedCard(card)) {
    const turret = currentTurret(state, card);
    if (turret) return turret;
  }
  return currentDamage(state, card);
}

// ---- Hull down (ASCE p. 38) ------------------------------------------------------------------------------------------------

/** Move a hull down attempt costs: 2" for infantry, else 4" (a Quad or Tripod 'Mech also pays 2", which the card does not show; a HEX hexapod
 * pays 2", which its special shows). Leaving costs 4". */
export const hullDownCost = (card: AsCard): number => (card.type === "BA" || card.type === "CI" || card.specials.some((s) => s.code === "HEX") ? 2 : 4);

/** The 2D6 a hull down attempt needs: 7, or 5 in terrain with an extra movement cost or within 2" of an elevation change. */
export const hullDownTarget = (assisted: boolean): number => (assisted ? 5 : 7);

/** Records a hull down attempt: on the target or more the unit is hull down; it cannot move until it leaves. */
export const tryHullDown = (state: PlayState, roll: number, assisted: boolean): PlayState => (roll >= hullDownTarget(assisted) ? { ...state, hullDown: true } : state);

/** The unit leaves its hull down position (4" of Move, no roll). */
export const leaveHullDown = (state: PlayState): PlayState => {
  const next = { ...state };
  delete next.hullDown;
  return next;
};

/**
 * What a hull down unit attacks with: a vehicle only its turret's values; a 'Mech every value 1 lower, never below 0* where it had
 * damage; any other unit half, rounded down (ASCE p. 38). Null for a vehicle with no turret: it cannot attack while hull down.
 * Any unit with a turret may fire the turret alone with no hull down penalty, which `currentTurret` gives.
 */
export function hullDownDamage(state: PlayState, card: AsCard): AsCard["damage"] | null {
  if (isVehicle(card)) return currentTurret(state, card);
  const d = attackDamage(state, card);
  if (card.type === "BM" || card.type === "IM") {
    const less = (x: AsDamage): AsDamage => (x === null || x.minimal === true || x.value === 0 ? x : oneLess(x));
    return { s: less(d.s), m: less(d.m), l: less(d.l) };
  }
  return { s: halved(d.s), m: halved(d.m), l: halved(d.l) };
}

/** One damage figure of a special as typed ("2", "0*", "-"), after one Weapon Hit: 1 becomes 0*, 0* becomes 0, the rest lose 1. */
function oneLessText(v: string): string {
  const t = v.trim();
  if (t === "0*") return "0";
  const n = Number(t);
  if (!Number.isInteger(n) || n <= 0 || t === "") return t;
  return n === 1 ? "0*" : String(n - 1);
}

/** The card's specials with each Weapon Hit taken off the damage values of the specials that have them (ASCE errata v7.02, p. 50). A TUR's
 * own inner specials lose the same. Everything else is returned as it is. */
export function currentSpecials(state: PlayState, card: AsCard): AsCard["specials"] {
  const hits = state.crits.weapon;
  if (hits === 0) return card.specials;
  const reduce = (s: AsCard["specials"][number]): AsCard["specials"][number] => {
    if (!WEAPON_HIT_SPECIALS.includes(s.code)) return s;
    let values = s.values;
    for (let i = 0; i < hits; i += 1) values = values.map(oneLessText);
    const inner = s.inner?.map(reduce);
    const next = { ...s, values, ...(inner ? { inner } : {}) };
    return { ...next, raw: formatSpecial(next) };
  };
  return card.specials.map(reduce);
}

/** The target number added to every weapon attack by Fire Control Hits: +2 each, not on physical attacks (ASCE p. 50). */
export const fireControlModifier = (state: PlayState): number => 2 * state.crits.fireControl + ((state.crits.crew ?? 0) >= 1 ? 2 : 0);

/** Overheat the unit may use: its card value, none when it does not track heat, is shut down or is destroyed. */
export function currentOv(state: PlayState, card: AsCard): number {
  return tracksHeat(card) && !state.shutdown && !state.destroyed ? card.ov : 0;
}

// ---- Movement ------------------------------------------------------------------------------------------------------------

/** Halving rounds down; `minLoss` is the least the value must drop (2 inches or 1 TMM, ASCE p. 50). */
const halve = (v: number, minLoss: number): number => Math.max(0, Math.min(Math.floor(v / 2), v - minLoss));

function afterHits(value: number, hits: MoveHit[], variant: PlayVariant, unit: "move" | "tmm"): number {
  const step = unit === "move" ? 2 : 1;
  let v = value;
  for (const hit of hits) {
    if (hit === "mp") v = halve(v, step);
    else if (hit === "motive-2") v = Math.max(0, v - step);
    else if (hit === "motive-half") v = variant === "aces" ? Math.floor(v / 2) : halve(v, step);
    else v = 0;
  }
  return v;
}

/** A value after critical hits only: the order received, then a vehicle's first engine hit halves it (ASCE pp. 50-51). */
function afterCrits(value: number, state: PlayState, card: AsCard, variant: PlayVariant, unit: "move" | "tmm"): number {
  if (!(isVehicle(card) && state.crits.engine >= 1)) return afterHits(value, state.moveHits, variant, unit);
  // The engine hit halves the value at the point it was received among the move hits (errata v7.02, p. 51).
  const at = Math.min(state.engineAfter?.move ?? state.moveHits.length, state.moveHits.length);
  const before = afterHits(value, state.moveHits.slice(0, at), variant, unit);
  return afterHits(Math.floor(before / 2), state.moveHits.slice(at), variant, unit);
}

/** The state as the pilot's abilities leave it: a Hopper ignores the effects of the first MP hit (ASCE p. 97). */
function withSpaHits(state: PlayState, spas: readonly string[]): PlayState {
  if (!spas.includes("hopper")) return state;
  const first = state.moveHits.indexOf("mp");
  if (first < 0) return state;
  const engineAfter = state.engineAfter && first < state.engineAfter.move ? { ...state.engineAfter, move: state.engineAfter.move - 1 } : state.engineAfter;
  return { ...state, moveHits: state.moveHits.filter((_, i) => i !== first), ...(engineAfter ? { engineAfter } : {}) };
}

/** The heat level that counts for Move, TMM and attacks: a Hot Dog counts as one level lower (ASCE p. 97). */
export const effectiveHeat = (state: PlayState, spas: readonly string[] = state.spas ?? []): number => (spas.includes("hot-dog") ? Math.max(0, state.heat - 1) : state.heat);

/**
 * Each movement mode of the card as it is now. Heat is temporary, so it is taken off last, and not from a jump (ASCE pp. 51-52). `spas`
 * are the pilot's abilities (ASCE pp. 97-101): Speed Demon, Foot Cavalry, Light Horseman and, on pavement or ice, Sure-Footed and the Drag
 * Racer add 2 inches to a ground unit's Move, Hopper ignores the first MP hit, and Hot Dog counts heat one level lower. An intimidated unit
 * loses 2 inches, down to 2 (errata v7.02, pp. 92-93).
 */
export function currentMove(state: PlayState, card: AsCard, variant: PlayVariant = "asce", spas: readonly string[] = state.spas ?? []): AsMove[] {
  const used = withSpaHits(state, spas);
  const tandem = hasTandemRotor(card);
  const cow = (inches: number): number => (state.cowed === "intimidated" && inches > 2 ? Math.max(2, inches - 2) : inches);
  return card.move.map((m) => {
    // Thrust: the aerospace critical hits act on it, not the ground rules (ASCE p. 187). Poor Performance costs 1 of it (Companion p. 66).
    if (isAero(card) && m.mode === "a") {
      const thrust = aeroThrust(state, card);
      return { ...m, inches: state.shutdown || thrust <= 0 ? 0 : Math.max(0, thrust + (spas.includes("speed-demon") ? 1 : 0) - (quirky(state, "poor-performance") ? 1 : 0)) };
    }
    const damaged = afterCrits(m.inches + (m.inches > 0 ? spaInches(state, card, m.mode, spas) : 0), used, card, variant, "move");
    // The air acts on what the damage leaves (rules/atmosphere.ts): thin air slows a VTOL, WiGE or hover and may ground a VTOL.
    const aired = damaged > 0 ? asAtmosphereInches(m.mode, damaged, tandem, state.atmosphere).inches : damaged;
    if (state.shutdown || state.abandoned === true) return { ...m, inches: 0 };
    // Then the conditions (gravity, heat, wind), and 2" less under magnetic pulse interference (ASCE pp. 62-64, 86).
    const hit = Math.max(0, environmentInches(state.environment, card, m.mode, aired, spas).inches - (state.jammed === "move" ? 2 : 0));
    const level = effectiveHeat(state, spas);
    const heat = tracksHeat(card) && m.mode !== "j" ? AS_HEAT.inchesPerLevel * level : 0;
    // TSM wakes at heat 1+: 2 more inches of ground Move, and at heat 1 the heat costs no Move (ASCE p. 79).
    if (has(card, "TSM") && m.mode !== "j" && level >= 1 && hit > 0) return { ...m, inches: cow(Math.max(0, hit + 2 - (level === 1 ? 0 : heat))) };
    return { ...m, inches: cow(Math.max(0, hit - heat)) };
  });
}

/** Inches the pilot's abilities add to one Move entry of a ground unit (ASCE pp. 99-101): 2 for each ability that applies. */
function spaInches(state: PlayState, card: AsCard, mode: string, spas: readonly string[]): number {
  if (AS_UNIT_TYPES.some((t) => t.code === card.type && t.aerospace)) return 0;
  const infantry = card.type === "CI" && mode !== "j";
  return (spas.includes("speed-demon") ? 2 : 0) + (infantry && spas.includes("light-horseman") ? 2 : 0) + (infantry && mode === "f" && spas.includes("foot-cavalry") ? 2 : 0) + (mode !== "j" && onPavement(state, spas) ? 2 : 0);
}

/** A Sure-Footed pilot or a Drag Racer spending the whole turn on pavement or ice (ASCE p. 100). */
const onPavement = (state: PlayState, spas: readonly string[]): boolean => state.paved === true && (spas.includes("sure-footed") || spas.includes("terrain-master-drag-racer"));

/** Why the game's air keeps this unit from moving, or null (rules/atmosphere.ts). */
export const atmosphereProblem = (state: PlayState, card: AsCard): string | null => asAtmosphereProblem(card, state.atmosphere);

/** A unit that cannot move now: Move 0 (any cause), shut down, a stunned crew, or an emplacement (ASCE pp. 32, 53; Aces p. 6). */
export function isImmobile(state: PlayState, card: AsCard, variant: PlayVariant = "asce"): boolean {
  if (state.shutdown || state.abandoned === true || state.stunned || isBuilding(card) || has(card, "IMMOBILE")) return true;
  const move = currentMove(state, card, variant);
  return move.length > 0 && move.every((m) => m.inches === 0);
}

/**
 * The TMM a shooter uses against this unit (ASCE p. 42): -4 when immobile, otherwise the card's number after critical hits and
 * then heat (1 off from heat 2, not for a jump). Null for a card with no TMM, such as an aerospace unit.
 */
export function currentTmm(state: PlayState, card: AsCard, variant: PlayVariant = "asce", jumping = false, spas: readonly string[] = state.spas ?? []): number | null {
  if (isImmobile(state, card, variant)) return -4;
  if (card.tmm === null) return null;
  // A hull down unit has a TMM of +0; the +1 for attacks not from its rear is the attack piece's (ASCE p. 38).
  if (state.hullDown === true) return 0;
  const hit = afterCrits(card.tmm, withSpaHits(state, spas), card, variant, "tmm");
  const heat = tracksHeat(card) && !jumping && effectiveHeat(state, spas) >= AS_HEAT.tmmFromLevel ? 1 : 0;
  // Poor Performance costs 1 (Companion p. 66), and so does being intimidated (ASCE pp. 92-93, errata v7.02); never below 0.
  return Math.max(0, hit - heat - (quirky(state, "poor-performance") ? 1 : 0) - (state.cowed === "intimidated" ? 1 : 0));
}

/**
 * Sprint Move: the current ground Move times 1.5, rounded up; never jumping Move, and only for a ground unit (ASCE p. 38). Null where
 * the unit cannot sprint: an aerospace unit, or one with no ground Move left. Its TMM does not change, and it may not attack. A Speed Demon,
 * and a Sure-Footed pilot or Drag Racer on pavement or ice, adds 4 inches to the sprint in place of the 2 to the Move (pp. 99-100).
 */
export function sprintMove(state: PlayState, card: AsCard, variant: PlayVariant = "asce", spas: readonly string[] = state.spas ?? []): number | null {
  if (AS_UNIT_TYPES.some((t) => t.code === card.type && t.aerospace)) return null;
  const plain = { ...state };
  delete plain.paved;
  const ground = currentMove(plain, card, variant, spas.filter((id) => id !== "speed-demon")).find((m) => m.mode !== "j" && m.mode !== "a");
  if (ground === undefined || ground.inches <= 0) return null;
  return Math.ceil(ground.inches * 1.5) + (spas.includes("speed-demon") ? 4 : 0) + (onPavement(state, spas) ? 4 : 0);
}

/** Records how the unit moved: standing still is TMM 0 and a jump adds 1 (ASCE p. 42); the strong and weak jump jets are for the attack piece. */
export function recordMove(state: PlayState, card: AsCard, mode: MoveMode, variant: PlayVariant = "asce", spas: readonly string[] = state.spas ?? []): PlayState {
  const base = currentTmm(state, card, variant, mode === "jump", spas);
  const tmm = base !== null && base < 0 ? base : base === null || mode === "standstill" ? 0 : mode === "jump" ? base + 1 : base;
  return { ...state, moved: { mode, tmm } };
}

// ---- Critical hit tables -------------------------------------------------------------------------------------------------

/** What a 2D6 roll of `roll` does to this unit type. Infantry and emplacements take only a Weapon Hit; types with no table take none. */
export function critKind(type: string, variant: PlayVariant, roll: number): CritKind {
  const which = AS_CRIT_TABLE_OF[type];
  if (which === undefined) return "none";
  if (which === "weapon-only") return "weapon";
  const table = which === "vehicle" && variant === "aces" ? AS_CRIT_TABLES["vehicle-aces"] : AS_CRIT_TABLES[which];
  return table[Math.min(12, Math.max(2, Math.round(roll))) - 2] ?? "none";
}

/** What a unit's armor does to its critical hit rolls: -2 with critical-resistant armor (CR), +1 with impact-resistant (IRA) while any
 * armor is left (ASCE pp. 84, 86). */
export const critRollModifier = (card: AsCard, armored = true): number => (has(card, "CR") ? -2 : 0) + (has(card, "IRA") && armored ? 1 : 0);

/** The critical hit a roll gives this unit, its armor's modifier counted: 1 or less is no hit, over 12 an Engine Hit (ASCE pp. 84, 86). */
export function critOfRoll(card: AsCard, variant: PlayVariant, roll: number, armored = true): CritKind {
  const total = roll + critRollModifier(card, armored);
  if (total <= 1) return "none";
  if (total > 12 && card.type !== "CI" && card.type !== "BA") return "engine";
  return critKind(card.type, variant, total);
}

/** An aerospace unit's damage threshold: the card's number, else a third of its starting armor, rounded up (ASCE p. 184). */
export const damageThreshold = (card: AsCard): number => card.threshold ?? Math.ceil(card.armor / 3);

/** The Control Roll a damaged aerospace unit makes in the End Phase (ASCE pp. 180-188): Skill +2 (+1 for a Maneuvering Ace, 0 for a Wind
 * Walker or with Ride the Wash), +4 with a Thruster Hit, +2 with a Crew Hit. */
export function controlTarget(state: PlayState, skill: number, spas: readonly string[] = state.spas ?? []): number {
  // Design quirks move the +2 for the atmosphere (Companion pp. 62-65): +1 for an Atmospheric Flyer, +3 with Flight Instability.
  const air = quirky(state, "atmospheric-flyer") ? 1 : quirky(state, "flight-instability") ? 3 : 2;
  const felt = spas.includes("wind-walker") || spas.includes("ride-the-wash") ? Math.max(0, air - 2) : spas.includes("maneuvering-ace") ? Math.max(1, air - 1) : air;
  const handling = (quirky(state, "easy-to-pilot") ? -1 : 0) + (quirky(state, "hard-to-pilot") ? 1 : 0) + (quirky(state, "cramped-cockpit") ? 1 : 0);
  return skill + felt + handling + ((state.crits.thruster ?? 0) > 0 ? 4 : 0) + ((state.crits.crew ?? 0) > 0 ? 2 : 0);
}

export const ALTITUDES = ["On the ground", "Low", "Middle", "High", "Extreme"] as const;

export type MotiveResult = "none" | "minus" | "half" | "immobile";

/** The Motive Systems Damage Table: the movement letter's modifier added to 2D6 (ASCE p. 51; Aces p. 4). */
export function motiveResult(mode: string, roll: number): MotiveResult {
  const total = roll + (AS_MOTIVE_MODIFIER[mode.toLowerCase()] ?? 0);
  if (total <= AS_MOTIVE_ROWS.none) return "none";
  if (total <= AS_MOTIVE_ROWS.minus) return "minus";
  return total <= AS_MOTIVE_ROWS.half ? "half" : "immobile";
}

// ---- Applying damage and critical hits -----------------------------------------------------------------------------------

/** What a roll is for. Every kind is 2D6 but "d6", one die: prototype CASE and the coolant flushes. */
export type RollKind = "crit" | "motive" | "crew" | "breach" | "control" | "quirk" | "d6";

/** A source of 2D6 results (1D6 for the kind "d6"): the app's dice, or what the player rolled and typed. It is told what each roll is for, in the order they are asked. */
export type Roll2d6 = (kind?: RollKind) => number;

interface Work {
  s: PlayState;
  card: AsCard;
  variant: PlayVariant;
  roll: Roll2d6;
  /** The unit's Skill, for its hull breach roll (ASCE p. 48). */
  skill: number;
  /** Some armor was left when the End Phase began: impact-resistant armor still counts (ASCE p. 86). */
  armored: boolean;
  events: PlayEvent[];
}

const note = (w: Work, id: string, text: string, pages: string): void => {
  w.events.push({ id, text, cite: cite(pages) });
};

/** One critical hit applied to a copy of the state: for a hit rolled by hand, or a check of one effect alone. */
export function applyCrit(state: PlayState, card: AsCard, kind: CritKind, variant: PlayVariant = "asce"): { state: PlayState; events: PlayEvent[] } {
  const events: PlayEvent[] = [];
  const s: PlayState = { ...state, crits: { ...state.crits }, moveHits: [...state.moveHits] };
  critEffect({ s, card, variant, roll: () => 7, skill: 4, armored: state.armor > 0, events }, kind);
  return { state: s, events };
}

/** The effect of one critical hit (ASCE p. 50). An effect that cannot apply costs 1 point of damage instead, with no further critical roll. */
function critEffect(w: Work, kind: CritKind): void {
  const { s, card } = w;
  if (s.destroyed) return;
  switch (kind) {
    case "none":
      return;
    case "weapon": {
      const d = currentDamage(s, card);
      if (isZero(d.s) && isZero(d.m) && isZero(d.l)) soak(w, 1);
      else s.crits.weapon += 1;
      note(w, "weapon", manyArcs(card) ? "A weapon hit: every damage value is a quarter lower." : "A weapon hit: every damage value is one lower.", manyArcs(card) ? "p. 184" : "p. 50");
      return;
    }
    case "fire-control":
      s.crits.fireControl += 1;
      note(w, "fire-control", "A fire control hit: weapon attacks are 2 harder.", "p. 50");
      return;
    case "mp":
      // A hexapod's spare legs take its first MP hit of the game (data/hexapod.ts, rule I in Alpha Strike).
      if (card.specials.some((x) => x.code === "HEX") && s.hexLegsSpent !== true) {
        s.hexLegsSpent = true;
        note(w, "mp", "A movement hit on a hexapod: its spare legs take the first one, with no effect (HEX, unofficial).", "p. 50");
        return;
      }
      s.moveHits.push("mp");
      note(w, "mp", "A movement hit: Move and TMM are halved.", "p. 50");
      return;
    case "engine":
      s.crits.engine += 1;
      if (s.crits.engine === 1) s.engineAfter = { weapon: s.crits.weapon, move: s.moveHits.length };
      if (s.crits.engine >= (isDropShip(card) ? 3 : 2)) s.destroyed = true;
      note(w, "engine", s.destroyed ? (isAero(card) ? "The last engine hit: Thrust 0, it crashes and is destroyed." : "A second engine hit: the unit is destroyed.") : isAero(card) ? "An engine hit: Thrust is cut." : "An engine hit.", isAero(card) ? "p. 187" : "p. 50");
      return;
    case "fuel":
      s.destroyed = true;
      note(w, "fuel", "A fuel hit: the unit crashes and is destroyed.", "p. 187");
      return;
    case "thruster":
      if ((s.crits.thruster ?? 0) >= 1) return;
      s.crits.thruster = 1;
      if (aeroThrust(s, card) <= 0) s.destroyed = true;
      note(w, "thruster", s.destroyed ? "A thruster hit leaves 0 Thrust: it crashes and is destroyed." : "A thruster hit: 1 Thrust lost.", "p. 187");
      return;
    case "crew-hit":
      s.crits.crew = (s.crits.crew ?? 0) + 1;
      if (s.crits.crew >= 2) s.destroyed = true;
      note(w, "crew-hit", s.destroyed ? "A second crew hit: the crew is killed and the unit destroyed." : "A crew hit: +2 to its weapon attacks and Control Rolls.", "p. 187");
      return;
    case "door":
    case "kf-boom":
    case "docking-collar":
      note(w, kind, kind === "door" ? "A door hit: one cargo bay's doors no longer work." : "No effect in standard play.", "p. 187");
      return;
    case "ammo":
      if (AS_AMMO_SAFE.some((code) => has(card, code))) return;
      // Prototype CASE: 1D6, and on 3 or more the hit is ignored (ASCE p. 88).
      if (has(card, "CASEP") && !has(card, "CASE") && w.roll("d6") >= 3) {
        note(w, "ammo-casep", "An ammunition hit, vented by prototype CASE: no effect.", "p. 88");
        return;
      }
      if (has(card, "CASE")) {
        applyDamage(w, 1, false);
        note(w, "ammo-case", "An ammunition hit, held to 1 point of damage by CASE.", "p. 50");
      } else {
        s.destroyed = true;
        note(w, "ammo", "An ammunition hit: the unit is destroyed.", "p. 50");
      }
      return;
    case "crew-stunned":
      s.stunned = true;
      note(w, "stunned", "The crew is stunned: no move or attack next turn.", "p. 50");
      return;
    case "crew-killed":
    case "destroyed":
      s.destroyed = true;
      note(w, kind, "The unit is destroyed.", "p. 50");
  }
}

const QUIRK_PAGES: Readonly<Record<string, number>> = { "cowl": 62, "poor-workmanship": 67, "prototype": 67, "fragile-fuel-tank": 65, "exposed-linkage": 65, "illegal-design": 65, "cooling-flaws": 64, "poor-life-support": 66, "poor-sealing": 67, "combat-computer": 62 };
const quirkNote = (w: Work, id: string, text: string): void => {
  w.events.push({ id: `quirk-${id}`, text, cite: `Alpha Strike Companion, p. ${String(QUIRK_PAGES[id] ?? "59-67")}` });
};

/**
 * One critical hit roll with the unit's design quirks (Companion pp. 62-67): a Cowl rolls its first 12 again, Poor Workmanship rolls again
 * when the result does nothing, a Prototype takes one more roll for a hit that counts, Poor Sealing adds 2 under water (12 or more destroys
 * it), and a Fragile Fuel Tank may blow up with every roll.
 */
function rollCrit(w: Work, modifier = 0, more = false): void {
  const { s, card } = w;
  const underwater = s.submerged !== undefined && quirky(s, "poor-sealing") ? 2 : 0;
  let value = w.roll("crit");
  if (value === 12 && quirky(s, "cowl") && s.cowlSpent !== true) {
    s.cowlSpent = true;
    value = w.roll("crit");
    quirkNote(w, "cowl", "Cowl: its first critical hit of 12 is rolled again.");
  }
  let total = value + modifier + underwater;
  let kind = critOfRoll(card, w.variant, total, w.armored);
  if (kind === "none" && quirky(s, "poor-workmanship")) {
    total = w.roll("crit") + modifier + underwater;
    kind = critOfRoll(card, w.variant, total, w.armored);
    quirkNote(w, "poor-workmanship", "Poor Workmanship: the critical hit roll did nothing, so it is rolled again.");
  }
  if (modifier + underwater > 0 && total >= 12) {
    s.destroyed = true;
    quirkNote(w, underwater > 0 ? "poor-sealing" : "illegal-design", `${underwater > 0 ? "Poor Sealing" : "Illegal Design"}: ${String(total)} on the critical hit roll destroys it.`);
    return;
  }
  critEffect(w, kind);
  if (!s.destroyed && quirky(s, "fragile-fuel-tank") && w.roll("quirk") >= 10) {
    s.destroyed = true;
    quirkNote(w, "fragile-fuel-tank", "Fragile Fuel Tank: the tank blows up and the unit is destroyed.");
  }
  if (!s.destroyed && kind !== "none" && !more && quirky(s, "prototype")) {
    quirkNote(w, "prototype", "Prototype: the critical hit brings one more critical hit roll.");
    rollCrit(w, modifier, true);
  }
}

/** Damage that does not roll further critical hits (the extra point from an inapplicable effect). */
function soak(w: Work, points: number): void {
  const { s } = w;
  const toArmor = Math.min(s.armor, points);
  s.armor -= toArmor;
  const toStructure = Math.min(s.structure, points - toArmor);
  s.structure -= toStructure;
  if (points - toArmor - toStructure > 0 || (toStructure > 0 && s.structure === 0)) s.destroyed = true;
}

/** How many critical rolls a hit calls for (ASCE p. 50): one for a forced check, plus one or two when it damaged structure. */
function critRolls(card: AsCard, damaged: boolean, structureHit: boolean, forced: boolean): number {
  const infantry = card.type === "BA" || card.type === "CI";
  let n = forced ? 1 : 0;
  if (structureHit && !infantry) n += card.type === "IM" || has(card, "BAR") ? 2 : 1;
  else if (damaged && has(card, "BAR")) n += 1;
  return n;
}

/** Armor, then structure (ASCE p. 49); roll criticals and, for a vehicle, motive damage when `follow` is set. */
function applyDamage(w: Work, points: number, follow: boolean, forced = false): void {
  const { s, card } = w;
  // A hit that deals no damage forces no critical: the natural 12 needs at least one point of damage (ASCE errata v7.02, p. 45).
  if (s.destroyed || points <= 0) return;
  let left = points;
  const toArmor = Math.min(s.armor, left);
  s.armor -= toArmor;
  left -= toArmor;
  const toStructure = Math.min(s.structure, left);
  s.structure -= toStructure;
  left -= toStructure;
  const structureHit = toStructure > 0;
  if (left > 0 || (structureHit && s.structure === 0)) {
    s.destroyed = true;
    note(w, "destroyed", "All structure is gone: the unit is destroyed.", "p. 49");
    return;
  }
  // A completely submerged unit that loses all its armor sinks (ASCE p. 48).
  if (s.submerged === "full" && toArmor > 0 && s.armor === 0) {
    s.destroyed = true;
    note(w, "sunk", "Completely submerged with all its armor gone, the unit sinks: destroyed.", "p. 48");
    return;
  }
  let rolls = critRolls(card, points > 0, structureHit, forced);
  // An aerospace unit also rolls when one hit beats its damage threshold, armor or not (ASCE p. 184).
  if (isAero(card) && !structureHit && points > damageThreshold(card)) {
    rolls += 1;
    note(w, "threshold", `One hit of ${String(points)} beats its damage threshold of ${String(damageThreshold(card))}: a critical hit roll.`, "p. 184");
  }
  // HarJel seals a breach at once (ASCE p. 83).
  const sealed = ["BHJ", "BHJ2", "BHJ3"].some((code) => has(card, code));
  // Vacuum and trace air: a damaged ground unit rolls 2D6 for a breach, 8+ or 10+, and then a critical hit (ASCE p. 61).
  if ((s.atmosphere === "vacuum" || s.atmosphere === "trace") && !isAero(card) && card.type !== "CI" && card.type !== "BA" && !isBuilding(card) && !sealed) {
    const need = s.atmosphere === "vacuum" ? 8 : 10;
    const value = w.roll("breach") + (has(card, "IRA") && w.armored ? 1 : 0) + (quirky(s, "poor-sealing") ? 2 : 0);
    if (value >= need) {
      rolls += 1;
      note(w, "vacuum-breach", `Hull breach: ${String(value)} makes ${String(need)}, a critical hit roll. An Ammo Hit from it may be rolled again.`, "p. 61");
    } else note(w, "vacuum-sealed", `Hull breach check: ${String(value)} against ${String(need)}, the hull holds.`, "p. 61");
  }
  // Hull breach: any damage to a submerged unit is a critical hit chance, two with BAR. Partly submerged, it avoids the breach on
  // 2D6 at its Skill +2 (ASCE pp. 48-49).
  if (s.submerged !== undefined && !sealed) {
    let breach = has(card, "BAR") ? 2 : 1;
    if (s.submerged === "partial") {
      const save = w.roll("breach");
      if (save >= w.skill + 2) {
        breach = 0;
        note(w, "breach-avoided", `Partly submerged: the hull breach roll of ${String(save)} makes ${String(w.skill + 2)}, so no breach check.`, "p. 48");
      }
    }
    if (breach > rolls) note(w, "breach", "Submerged: the damage is a hull breach check, a critical hit roll even without structure damage.", "pp. 48-49");
    rolls = Math.max(rolls, breach);
  }
  // Armored Components: the first critical hit chance of the scenario is struck off, and the ability is spent (ASCE p. 76).
  if (rolls > 0 && has(card, "ARM") && s.armSpent !== true) {
    s.armSpent = true;
    rolls -= 1;
    note(w, "arm-spent", "Armored components: this critical hit chance is ignored, and the ability is spent.", "p. 76");
  }
  for (let i = 0; i < rolls && !s.destroyed; i += 1) rollCrit(w);
  // Exposed Weapon Linkage: any damage may knock out a weapon (Companion p. 65).
  if (follow && !s.destroyed && quirky(s, "exposed-linkage") && w.roll("quirk") >= 10) {
    quirkNote(w, "exposed-linkage", "Exposed Weapon Linkage: the damage also brings a Weapon Hit.");
    critEffect(w, "weapon");
  }
  if (follow && isVehicle(card) && points > 0 && !s.destroyed) {
    const flying = flies(s, card, w.variant);
    const diving = s.submerged === "full" && moving(s, card, w.variant);
    // Armored Motive Systems: -1 on the Motive Systems Damage roll (ASCE p. 76).
    const result = motiveResult(card.move[0]?.mode ?? "", w.roll("motive") - (has(card, "ARS") ? 1 : 0));
    if (result === "minus") s.moveHits.push("motive-2");
    else if (result === "half") s.moveHits.push("motive-half");
    else if (result === "immobile") s.moveHits.push("immobile");
    if (result !== "none") note(w, `motive-${result}`, "The motive system is damaged.", "p. 51");
    if (flying && !flies(s, card, w.variant)) crash(w);
    // A submerged unit left with 0" of Move sinks to the bottom: 1 point of damage, critical hits as usual, immobilized (ASCE p. 51).
    if (diving && !moving(s, card, w.variant)) {
      note(w, "sinks", "Submerged and reduced to 0\" of Move, it sinks to the bottom: 1 point of damage, and it is immobilized.", "p. 51");
      applyDamage(w, 1, false);
    }
  }
}

/** The unit still has some Move, the game's air left out. */
const moving = (s: PlayState, card: AsCard, variant: PlayVariant): boolean => (currentMove({ ...s, atmosphere: undefined }, card, variant)[0]?.inches ?? 0) > 0;

/** A VTOL (v) or WiGE (g) card: a unit that can be in the air or landed (ASCE pp. 35-36). */
export const canFly = (card: Pick<AsCard, "move">): boolean => card.move[0]?.mode === "v" || card.move[0]?.mode === "g";

/** In the air now: a VTOL unless the players have landed it, a WiGE only once it has taken off (it starts on the ground). */
export const isAirborne = (s: PlayState, card: Pick<AsCard, "move">): boolean =>
  card.move[0]?.mode === "v" ? s.airborne !== false : card.move[0]?.mode === "g" ? s.airborne === true : false;

/** Takes off: a VTOL climbs 1"; a WiGE spends 4" of its Move in the turn and then flies 1" up (ASCE pp. 35-36). */
export const takeOff = (s: PlayState): PlayState => ({ ...s, airborne: true });

/**
 * Lands. On ground it may land on (clear or paved for a WiGE; not woods, or water without AMP, for a VTOL) it is simply down.
 * Anywhere else it crashes: 1 point of damage, staged, with critical hits rolled as usual, and it is immobilized (ASCE pp. 35-36).
 */
export function land(s: PlayState, safe: boolean): PlayState {
  if (safe) return { ...s, airborne: false };
  return { ...s, airborne: false, moveHits: [...s.moveHits, "immobile"], staged: [...s.staged, { damage: 1 }] };
}

/** True for a VTOL or WiGE in the air that can still move. The air of the game is left out: a VTOL it grounds has landed, not crashed. */
const flies = (s: PlayState, card: AsCard, variant: PlayVariant): boolean =>
  canFly(card) && isAirborne(s, card) && (currentMove({ ...s, atmosphere: undefined }, card, variant)[0]?.inches ?? 0) > 0;

/**
 * An airborne VTOL or WiGE reduced to 0" of Move by motive damage crashes into the terrain below: 1 point of damage, critical hits
 * rolled as usual, and it is immobilized (ASCE p. 51). A VTOL counts as airborne unless the players landed it. With the Autorotation
 * house rule a VTOL comes down under control, but one that comes down in water ditches, which the players judge, as the table has no map.
 */
function crash(w: Work): void {
  const vtol = w.card.move[0]?.mode === "v";
  w.s.airborne = false;
  note(w, "vtol-crash", `Reduced to 0" of Move in the air, the ${vtol ? "VTOL" : "WiGE"} crashes: 1 point of damage, and it is immobilized.`, "p. 51");
  if (vtol && w.s.autorotation !== undefined) {
    const ditch = w.s.autorotation === "dunker" ? AS_CREW_ROLL.ditchTrained : AS_CREW_ROLL.ditch;
    w.events.push({ id: "autorotation-ditch", text: `Autorotation (house rule): it comes down under control. If it came down in water, it ditches: the unit is lost, and the crew rolls 2D6 to get out of the flooded cabin, needing ${String(ditch)} or more.`, cite: AUTOROTATION_CITE });
  }
  applyDamage(w, 1, false);
}

const AUTOROTATION_CITE = "Salvage Rights Archive Team house rule: autorotation";

/** With the Autorotation house rule, the crew of a VTOL just destroyed rolls to walk away (docs/house-rule-autorotation.md). */
function crewRoll(w: Work): void {
  if (w.s.autorotation === undefined || w.card.move[0]?.mode !== "v") return;
  const value = w.roll("crew");
  const ditch = w.s.autorotation === "dunker" ? AS_CREW_ROLL.ditchTrained : AS_CREW_ROLL.ditch;
  const land = value >= AS_CREW_ROLL.land ? "the crew walks away" : "the crew does not get out";
  const water = value >= ditch ? "gets out" : "does not get out";
  w.events.push({ id: "autorotation-crew", text: `Autorotation (house rule): crew survival roll ${String(value)}. On land it needs ${String(AS_CREW_ROLL.land)}: ${land}. If it came down in water it needs ${String(ditch)}: the crew ${water}.`, cite: AUTOROTATION_CITE });
}

// ---- The turn: staging and the End Phase ---------------------------------------------------------------------------------

/** Records a hit to be applied at the End Phase; nothing on the card changes yet (ASCE p. 49; Aces p. 21). */
export const stage = (state: PlayState, hit: StagedHit): PlayState => ({ ...state, staged: [...state.staged, hit] });

export interface EndPhaseInput {
  /** The 2D6 source for criticals and motive damage. */
  roll: Roll2d6;
  variant?: PlayVariant;
  /** The unit made a weapon attack this turn. */
  attacked?: boolean;
  /** Points of Overheat it used. */
  overheat?: number;
  /** It deliberately overheats ('Mechs only, ASCE p. 53). */
  deliberate?: boolean;
  /** The unit's pilot has Hot Dog: heat 4 does not shut it down, 5 does (ASCE p. 97). */
  hotDog?: boolean;
  /** It stood in water of depth 1 or more. */
  inWater?: boolean;
  /** The unit's Skill, for a partly submerged unit's hull breach roll (ASCE p. 48) and an aerospace Control Roll. Absent: 4. */
  skill?: number;
  /** The pilot's abilities, for the Control Roll. */
  spas?: readonly string[];
  /** What it stands on as the turn ends: fire or magma crust heats it by 1, liquid magma by 1 and burns a unit with no armor, deep snow
   * cools it by 1 more (ASCE pp. 56-60, 166-167). */
  ground?: "fire" | "crust" | "magma" | "snow";
  /** It flushes coolant with its RHS or ECS (ASCE pp. 88-89). */
  flush?: boolean;
  /** The turn now ending, for the damage extreme temperatures do to infantry every fifth turn; and whether it is sheltered from a storm. */
  turn?: number;
  sheltered?: boolean;
}

/** Damage taken outside the attacks, applied at once with its critical and motive rolls: a fall, a skid, a collision, a minefield, an earthquake. */
export function applyHitNow(state: PlayState, card: AsCard, damage: number, roll: Roll2d6, skill = 4, variant: PlayVariant = "asce"): { state: PlayState; events: PlayEvent[] } {
  const events: PlayEvent[] = [];
  const s: PlayState = { ...state, crits: { ...state.crits }, moveHits: [...state.moveHits] };
  applyDamage({ s, card, variant, roll, skill, armored: state.armor > 0, events }, damage, true);
  return { state: s, events };
}

/** The coolant flush (ASCE pp. 88-89): a radical heat sink (RHS) takes 1 heat off from heat 1 up, the emergency system (ECS) 2 at heat 4.
 * 1D6; on a 1 it fails and is struck off, and a failed ECS is an Engine Hit as well. */
function flushCoolant(w: Work): void {
  const { s, card } = w;
  if (s.flushSpent === true) return;
  const ecs = has(card, "ECS") && s.heat >= AS_HEAT.max;
  if (!ecs && !(has(card, "RHS") && s.heat >= 1)) return;
  const die = w.roll("d6");
  if (die > 1) {
    s.heat = Math.max(0, s.heat - (ecs ? 2 : 1));
    note(w, "flush", `Coolant flush: ${String(die)}, heat drops by ${ecs ? "2" : "1"}.`, ecs ? "p. 89" : "p. 88");
    return;
  }
  s.flushSpent = true;
  note(w, "flush-failed", "Coolant flush: a 1, it fails and is struck off.", ecs ? "p. 89" : "p. 88");
  if (ecs) critEffect(w, "engine");
}

/** An aerospace unit in the air as the turn ends: a Control Roll when it took damage, and a fall of one altitude when it fails, is shut down or
 * has no Thrust. From Low altitude the fall is a crash (ASCE pp. 180-188). */
function aeroEnd(w: Work, damaged: boolean, spas: readonly string[]): void {
  const { s, card } = w;
  if (s.destroyed || !isAero(card) || s.altitude === undefined || s.altitude === 0) return;
  let falls = s.shutdown || s.abandoned === true || aeroThrust(s, card) <= 0;
  if (falls) note(w, "unpowered", "No power in the air: it falls one altitude.", "pp. 180-188");
  else if (damaged) {
    const need = controlTarget(s, w.skill, spas);
    const value = w.roll("control");
    falls = value < need;
    note(w, "control", `Control Roll after the damage: ${String(value)} against ${String(need)}, ${falls ? "it falls one altitude" : "it holds its course"}.`, "pp. 180-188");
  }
  if (!falls) return;
  if (s.altitude === 1) {
    s.altitude = 0;
    s.destroyed = true;
    note(w, "aero-crash", "Falling from Low altitude, it crashes and is destroyed.", "pp. 180-188");
  } else s.altitude = (s.altitude - 1) as 1 | 2 | 3;
}

/** A Taser or TSEMP hit among this turn's hits shuts the unit down for the next turn (ASCE p. 90). */
function stopIfHit(w: Work, hits: readonly StagedHit[]): void {
  if (w.s.destroyed || !hits.some((h) => h.stops === true)) return;
  w.s.shutdown = true;
  note(w, "stopped", "The electrical attack shuts it down for the next turn.", "p. 90");
}

/** What the conditions and the ground do as the turn ends; returns the heat they add to the outside heat (ASCE pp. 59, 62-64, 167). */
function surroundings(w: Work, input: EndPhaseInput): number {
  const { s, card } = w;
  const env = s.environment;
  if (card.type === "CI" && env !== undefined && !s.destroyed) {
    if (env.wind === 4 && input.sheltered !== true) {
      note(w, "storm", "Out in storm winds: 1 damage.", "p. 64");
      applyDamage(w, 1, true);
    }
    if (env.temperature !== undefined && input.turn !== undefined && input.turn % 5 === 0) {
      note(w, "exposure", `Extreme ${env.temperature === "cold" ? "cold" : "heat"}: 1 damage every fifth turn.`, "pp. 62-63");
      applyDamage(w, 1, true);
    }
  }
  if (input.ground === "magma" && s.armor === 0 && !s.destroyed) {
    note(w, "magma", "In liquid magma with no armor left: 1 damage (add 1 for every 2\" it moved through it).", "p. 59");
    applyDamage(w, 1, true);
  }
  // Fire: 1 heat, or 1 damage to a unit with no heat scale; fire resistance and a DropShip's hull ignore it.
  if (input.ground !== "fire" || s.destroyed || has(card, "FR") || isDropShip(card)) return 0;
  note(w, "burning", tracksHeat(card) ? "Standing in fire: 1 heat." : "Standing in fire: 1 damage.", "p. 167");
  return 1;
}

/** HarJel II and III: 1 or 2 points of armor back while any armor is left (ASCE p. 83). */
function harjel(w: Work): void {
  const { s, card } = w;
  const heals = has(card, "BHJ3") ? 2 : has(card, "BHJ2") ? 1 : 0;
  if (heals === 0 || s.destroyed || s.armor <= 0 || s.armor >= card.armor) return;
  const before = s.armor;
  s.armor = Math.min(card.armor, s.armor + heals);
  note(w, "harjel", `HarJel repairs ${String(s.armor - before)} armor.`, "p. 83");
}

/**
 * The End Phase for one unit: stun ends, staged damage is applied in order (armor first, then structure), then heat in the order
 * of ASCE p. 53, then the turn's move is cleared. Outside heat (HT) dealt to a unit that does not track heat is damage, 1 per point,
 * with no cap and the usual critical and motive rolls (ASCE p. 52).
 */
export function applyEndPhase(state: PlayState, card: AsCard, input: EndPhaseInput): { state: PlayState; events: PlayEvent[] } {
  const events: PlayEvent[] = [];
  const s: PlayState = { ...state, crits: { ...state.crits }, moveHits: [...state.moveHits], staged: [], moved: null };
  if (s.destroyed || s.escaped) return { state: s, events };
  const w: Work = { s, card, variant: input.variant ?? "asce", roll: input.roll, skill: input.skill ?? 4, armored: state.armor > 0, events };

  s.stunned = false;
  delete s.jammed;
  delete s.paved;
  // Intimidated or enraged: it begins in this End Phase and ends with the next one (ASCE pp. 92-93, errata v7.02).
  delete s.cowed;
  delete s.cowedBy;
  delete s.cowing;
  delete s.cowingBy;
  const spas = input.spas ?? state.spas ?? [];
  if (state.cowing !== undefined) {
    s.cowed = state.cowing;
    if (state.cowingBy !== undefined) s.cowedBy = state.cowingBy;
    note(w, "cowed", state.cowing === "intimidated" ? "Intimidated until the next End Phase: 2\" less Move, 1 less TMM and +1 to attack the unit that did it." : "Enraged until the next End Phase: it must close on the Antagonizer and attack only it.", "pp. 92-93");
  }
  const jams = state.staged.some((h) => h.jams === "move") ? "move" : state.staged.some((h) => h.jams !== undefined) ? "attack" : undefined;
  if (jams) {
    s.jammed = jams;
    note(w, "jammed", `Interference through the next turn: +1 to its attacks${jams === "move" ? " and 2\" less Move" : ""}.`, "pp. 86, 90, 143-150");
  }
  const damaged = state.staged.some((h) => h.damage > 0);
  let external = 0;
  let flaw = 0;
  const flying = flies(state, card, w.variant);
  for (const hit of state.staged) {
    applyDamage(w, hit.damage, true, hit.critCheck === true);
    external += hit.heat ?? 0;
    // Cooling System Flaws: a physical hit, or more than 2 damage from one attack, may open a leak (Companion p. 64).
    if (tracksHeat(card) && !s.destroyed && quirky(s, "cooling-flaws") && s.coolantLeak !== true && hit.damage > 0 && (hit.physical === true || hit.damage > 2) && w.roll("quirk") >= 10) {
      s.coolantLeak = true;
      flaw = 1;
      quirkNote(w, "cooling-flaws", "Cooling System Flaws: 1 heat now, and 1 more in every turn it moves and makes a weapon attack.");
    }
  }
  // Fire Resistant: heat-causing weapons do nothing to it; their damage, already applied above, still counts (ASCE p. 78).
  if (external > 0 && has(card, "FR")) {
    external = 0;
    note(w, "fire-resistant", "Fire resistant: the heat from the attack has no effect.", "p. 78");
  }
  external += surroundings(w, input);
  harjel(w);
  if (!tracksHeat(card)) {
    const began = s.shutdown && s.dead !== true;
    if (external > 0 && !s.destroyed) applyDamage(w, external, true);
    aeroEnd(w, damaged, spas);
    if (began) s.shutdown = false;
    stopIfHit(w, state.staged);
    illegalDesign(w, input.turn);
    // A VTOL shot down out of the air: with the Autorotation house rule its crew rolls to walk away.
    if (flying && s.destroyed) crewRoll(w);
    return { state: s, events };
  }
  external = Math.min(external, AS_HEAT.externalCap);
  if (s.destroyed) return { state: s, events };

  const began = s.shutdown;
  let h = s.heat;
  const attacked = input.attacked === true;
  const over = input.overheat ?? 0;
  // A Combat Computer takes 1 off the heat of an Overheat, down to 1 (Companion p. 62).
  h += quirky(s, "combat-computer") && over > 1 ? over - 1 : over;
  if (s.crits.engine >= 1 && attacked) h += 1;
  const moved = state.moved !== null && state.moved.mode !== "standstill";
  if (attacked && moved && s.coolantLeak === true && flaw === 0) h += 1;
  const temperature = s.environment?.temperature;
  // Extreme heat adds 1 whenever Overheat is used (ASCE p. 63).
  if (temperature === "hot" && (input.overheat ?? 0) > 0) h += 1;
  if (input.inWater) h = Math.max(0, h - 1);
  if (input.ground === "snow") h = Math.max(0, h - 1);
  if (!attacked) h = 0;
  if (began && s.dead !== true) {
    h = 0;
    s.shutdown = false;
    note(w, "restart", "The unit starts up again with no heat.", "p. 53");
  }
  h += external + flaw;
  if (input.deliberate) h += 1;
  if (input.ground === "crust" || input.ground === "magma") h += 1;
  // Extreme cold takes 1 off an overheated unit (ASCE pp. 62-63).
  if (temperature === "cold" && h > 0) h -= 1;
  const top = AS_HEAT.max + (input.hotDog === true || spas.includes("hot-dog") ? 1 : 0);
  s.heat = Math.min(top, Math.max(0, h));
  if (input.flush === true) flushCoolant(w);
  if (s.heat >= top && !s.destroyed) {
    s.shutdown = true;
    note(w, "shutdown", "The unit shuts down.", "p. 53");
  }
  // Poor Life Support: a hot cockpit may stun the crew (Companion p. 66).
  if (!s.destroyed && s.heat > 0 && quirky(s, "poor-life-support")) {
    const level = s.shutdown ? 4 : Math.min(4, s.heat);
    const value = w.roll("quirk") + level;
    if (value >= 11) {
      s.stunned = true;
      quirkNote(w, "poor-life-support", `Poor Life Support: ${String(value)}, the crew is stunned until the next End Phase.`);
    }
  }
  illegalDesign(w, input.turn);
  aeroEnd(w, damaged, spas);
  stopIfHit(w, state.staged);
  return { state: s, events };
}

/** An Illegal Design risks a critical hit at +2 as every sixth turn begins; this End Phase is the last moment before it (Companion p. 65). */
function illegalDesign(w: Work, turn: number | undefined): void {
  if (turn === undefined || (turn + 1) % 6 !== 0 || w.s.destroyed || w.s.escaped || !quirky(w.s, "illegal-design")) return;
  const value = w.roll("quirk");
  if (value > 8) return;
  quirkNote(w, "illegal-design", `Illegal Design: ${String(value)} as turn ${String(turn + 1)} begins, a critical hit roll at +2.`);
  rollCrit(w, 2);
}

/** The unit leaves the table by its home edge (Forced Withdrawal, ASCE p. 126). */
export const escape = (state: PlayState): PlayState => ({ ...state, escaped: true });

// ---- Crippled ------------------------------------------------------------------------------------------------------------

/**
 * Is the unit crippled? (ASCE p. 127; Aces p. 8; Quick-Start p. 12.) Three conditions, any one is enough:
 *  1. no armor left and structure at or below half the starting structure, rounded up (a 1-point structure goes with its armor);
 *  2. every Medium and Long damage value is 0, unless the card began that way;
 *  3. Aces: Move cut below half the card's Move by critical hits alone. ASCE and the Quick-Start: Move cut to 0 by critical hits.
 * An emplacement is crippled when its damage values are all 0 (Aces p. 6). Heat never counts toward 3: it is temporary.
 */
export function crippled(state: PlayState, card: AsCard, variant: PlayVariant = "aces"): boolean {
  const d = currentDamage(state, card);
  if (isBuilding(card)) return isZero(d.s) && isZero(d.m) && isZero(d.l);
  if (state.armor === 0 && state.structure <= Math.ceil(card.structure / 2)) return true;
  if (isZero(d.m) && isZero(d.l) && !(isZero(card.damage.m) && isZero(card.damage.l))) return true;
  const start = card.move[0]?.inches ?? 0;
  if (start <= 0) return false;
  const left = afterCrits(start, state, card, variant, "move");
  return variant === "aces" ? left < start / 2 : left === 0;
}

/** Crippled units under Forced Withdrawal head for their home edge; an emplacement is crippled but has no movement to withdraw with (Aces p. 6). */
export const withdraws = (state: PlayState, card: AsCard, variant: PlayVariant = "aces"): boolean =>
  !state.destroyed && !state.escaped && !isBuilding(card) && crippled(state, card, variant);
