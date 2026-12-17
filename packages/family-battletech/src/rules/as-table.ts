// An Alpha Strike game at the table: one play state per force member, the turn count and what the last End Phase did. Pure; the dice
// are given in (`Roll2d6`) so the page can roll for the player or take what was typed. The unit rules are in as-play.ts.
import { AS_BASIC_KILL_VP, AS_CRIT_EFFECTS, AS_CRIT_TABLE_OF, AS_MOTIVE_MODIFIER, AS_MOTIVE_RESULTS } from "../data/alpha-strike";
import type { CritKind } from "../data/alpha-strike";
import { applyCrit, applyEndPhase, applyHitNow, canFly, critOfRoll, critRollModifier, crippled, feedSpecial, isAero, isAirborne, currentDamage, currentMove, effectiveHeat, fireControlModifier, motiveResult, newPlayState, recordMove, stage, tracksHeat } from "./as-play";
import type { Autorotation, MotiveResult, PlayEvent, PlayState, Roll2d6, StagedHit } from "./as-play";
import { proportionalSchedule } from "./aces-deck";
import { formatDamage } from "./as-unit";
import { cleanEnvironment, environmentParts, type Environment } from "./as-environment";
import type { Atmosphere } from "./atmosphere";
import type { AsCard } from "./as-unit";

export interface TableUnit {
  play: PlayState;
  /** The unit made a weapon attack this turn (a unit that did not sheds its heat). */
  attacked: boolean;
  /** Points of Overheat it used this turn. */
  overheat: number;
  /** Heat dealt to it by other units' attacks this turn (HT); the End Phase keeps at most 2 (ASCE p. 52). */
  external: number;
  /** It chooses to spike its heat by 1 in this End Phase ('Mechs, ASCE p. 53). */
  deliberate: boolean;
  /** It ends the turn in water 1" deep or more, which sheds 1 heat in the End Phase (ASCE p. 53, Cooling Down step 2). */
  inWater?: boolean;
  /** A transformable unit (CONV) now in another mode: that mode's card and name, in place of the force member's own card. */
  mode?: TableMode;
  /** A mode change under way this turn: the unit stays put, makes no attack and uses its old card; the End Phase swaps the card. */
  changing?: TableMode;
  /** Its morale has broken (optional Morale, ASCE pp. 169-170): it withdraws as under Forced Withdrawal until it recovers its nerve. */
  routed?: boolean;
  /** Set by the players this turn: it was hit by Inferno ordnance or a cruise missile, which calls for a morale check with +1 or +2. */
  shaken?: "inferno" | "cruise";
  /** What it stands on as the turn ends, when that matters: fire, magma crust, liquid magma or deep snow (ASCE pp. 56-60, 167). */
  ground?: "fire" | "crust" | "magma" | "snow";
  /** It flushes coolant in this End Phase (RHS, ECS; ASCE pp. 88-89). */
  flush?: boolean;
  /** Infantry sheltered from a storm this turn (ASCE p. 64). */
  sheltered?: boolean;
  /** It used more than its normal Move in low gravity this turn, and how many turns in a row it has (ASCE p. 62). */
  overMoved?: boolean;
  overRun?: number;
  /** A self-destruct: announced for this End Phase, or armed at the last one and due at this one (ASCE p. 162). */
  selfDestruct?: "announced" | "armed";
}

/** One mode of a transformable unit as the table holds it. */
export interface TableMode {
  card: AsCard;
  /** The mode's name, for example "VTOL mode"; empty for the member's own card. */
  name: string;
  /** True when this is the force member's own card, so changing to it clears the stored mode. */
  own?: true;
}

export interface TableState {
  schema: 1;
  forceId: string;
  /** The turn being played, from 1. */
  turn: number;
  /** One per force member, in the force's order. */
  units: TableUnit[];
  /** What the last End Phase did, by member index. */
  last: { index: number; event: PlayEvent }[];
  /** The air the game is played in (rules/atmosphere.ts). Absent: standard. */
  atmosphere?: Atmosphere;
  /** The team's optional Autorotation house rule (docs/house-rule-autorotation.md). Absent: off. */
  autorotation?: Autorotation;
  /** This turn's Initiative, once rolled; ending the turn clears it. */
  initiative?: TableInitiative;
  /** Kill scoring for the game (ASCE p. 127). Absent: basic kills and nothing entered. */
  score?: TableScore;
  /** Optional Engine Explosions (ASCE pp. 161-162): a unit destroyed with 3 or more points to spare rolls 2D6 and explodes on a 12. */
  engineExplosions?: boolean;
  /** The conditions the game is played in (ASCE pp. 58-64). Absent: fair weather, 1 G. */
  environment?: Environment;
  /** Optional Ejection and Abandoning Units (ASCE p. 161) and Intentional Engine Explosions (p. 162). */
  ejection?: boolean;
  /** Optional Morale (ASCE pp. 169-170): morale checks in the End Phase, routed units withdraw until they recover. */
  morale?: boolean;
  /** The units' design quirks count in this game (Alpha Strike Companion pp. 59-67). Absent: they are shown but change nothing. */
  quirks?: boolean;
}

const MODE_CITE = "Salvage Rights Archive Team: Transformable Units, section 10.1";

const fresh = (card: AsCard): TableUnit => ({ play: newPlayState(card), attacked: false, overheat: 0, external: 0, deliberate: false });

export function newTable(forceId: string, cards: readonly AsCard[]): TableState {
  return { schema: 1, forceId, turn: 1, units: cards.map(fresh), last: [] };
}

/** A saved table kept to the force as it is now: a member added since gets a fresh state, a removed one drops off the end. */
export function fitTable(table: TableState, cards: readonly AsCard[]): TableState {
  return withEnvironment(withAutorotation(withAtmosphere({ ...table, units: cards.map((card, i) => ({ ...fresh(card), ...table.units[i] })) }, table.atmosphere), table.autorotation), table.environment);
}

/** The table played with the Autorotation house rule or without it: kept on the table and copied onto every unit's play state. */
export function withAutorotation(table: TableState, rule: Autorotation | "off" | undefined): TableState {
  const on = rule === "off" ? undefined : rule;
  const units = table.units.map((u) => {
    const play = { ...u.play };
    if (on === undefined) delete play.autorotation;
    else play.autorotation = on;
    return { ...u, play };
  });
  const next: TableState = { ...table, units };
  if (on === undefined) delete next.autorotation;
  else next.autorotation = on;
  return next;
}

/** The table played with the units' design quirks or without them: `own` holds each member's quirk ids, copied onto its play state while they count. */
export function withQuirks(table: TableState, own: readonly (readonly string[])[], on: boolean): TableState {
  const units = table.units.map((u, index) => {
    const play = { ...u.play };
    const ids = own[index] ?? [];
    if (on && ids.length > 0) play.quirks = [...ids];
    else delete play.quirks;
    return { ...u, play };
  });
  const next: TableState = { ...table, units };
  if (on) next.quirks = true;
  else delete next.quirks;
  return next;
}

/** A roll one quirk asks for at the table (Companion pp. 64, 67): the ammunition feed with a weapon attack, or weak legs after a Death from Above. */
export function quirkRollOn(play: PlayState, card: AsCard, quirk: "ammo-feed" | "weak-legs", value: number): { play: PlayState; event: PlayEvent } {
  const event = (text: string, page: number): PlayEvent => ({ id: `quirk-${quirk}`, text, cite: `Alpha Strike Companion, p. ${String(page)}` });
  if (quirk === "weak-legs") {
    // Weak Legs goes wrong on 8 or more (QUIRK_ROLLS).
    if (value < 8) return { play, event: event(`Weak Legs: ${String(value)}, the legs hold.`, 67) };
    return { play: applyCrit(play, card, "mp").state, event: event(`Weak Legs: ${String(value)}, an MP Hit.`, 67) };
  }
  const special = feedSpecial(card);
  if (value > 4 || special === null || play.feedJam !== undefined) return { play, event: event(`Ammunition feed: ${String(value)}, it ${value > 4 ? "feeds" : "has nothing left to jam"}.`, 64) };
  return { play: { ...play, feedJam: special }, event: event(`Ammunition feed: ${String(value)}, it jams. Half of its ${special} (round up) is off its damage for the rest of the game, this attack included.`, 64) };
}

export function quirkRoll(table: TableState, index: number, card: AsCard, quirk: "ammo-feed" | "weak-legs", value: number): TableState {
  const u = table.units[index];
  if (!u) return table;
  const { play, event } = quirkRollOn(u.play, card, quirk, value);
  return { ...setPlay(table, index, play), last: [{ index, event }] };
}

/** The table played in these conditions: kept on the table and copied onto every unit's play state, where Move and the End Phase read them. */
export function withEnvironment(table: TableState, environment: Environment | undefined): TableState {
  const env = environment === undefined ? undefined : cleanEnvironment(environment);
  const units = table.units.map((u) => {
    const play = { ...u.play };
    if (env === undefined) delete play.environment;
    else play.environment = env;
    return { ...u, play };
  });
  const next: TableState = { ...table, units };
  if (env === undefined) delete next.environment;
  else next.environment = env;
  return next;
}

/** An earthquake's strength in our words. */
export const earthquakeText = (strength: number): string =>
  `Earthquake of strength ${String(strength)}: +${String(Math.floor(strength / 2))} to every attack this turn.${strength === 12 ? " Fissures open: roll 2D6 for each ground unit and building; on a 2 the ground within 2\" drops 1D6 inches and turns to rough, and the units there take 1 damage." : ""}`;

/**
 * An earthquake before the Movement Phase (ASCE p. 62): its 2D6 strength is added to every attack this turn, halved and rounded down; at 8 or
 * more every ground unit takes 1 damage at once, with its critical hits. Fissures (a strength of 12) are for the players to place.
 */
export function earthquake(table: TableState, own: readonly AsCard[], strength: number, roll: Roll2d6, skills: readonly number[] = []): TableState {
  const cards = cardsInPlay(table, own);
  const last: TableState["last"] = [{ index: -1, event: { id: "quake", text: earthquakeText(strength), cite: "ASCE p. 62" } }];
  const units = table.units.map((u, index) => {
    const card = cards[index];
    if (strength < 8 || !card || isAero(card) || u.play.destroyed || u.play.escaped || (canFly(card) && isAirborne(u.play, card))) return u;
    const hit = applyHitNow(u.play, card, 1, roll, skills[index] ?? 4);
    last.push({ index, event: { id: "quake-hit", text: "The quake does 1 damage.", cite: "ASCE p. 62" } }, ...hit.events.map((event) => ({ index, event })));
    return { ...u, play: hit.state };
  });
  return withEnvironment({ ...table, units, last }, { ...(table.environment ?? {}), quake: strength });
}

/** Damage taken outside the attacks (a fall, a skid, a collision, a mine), applied to one unit at once; what it did goes in the notes. */
export function hitNow(table: TableState, index: number, card: AsCard, damage: number, roll: Roll2d6, skill = 4): TableState {
  const entry = table.units[index];
  if (!entry || damage < 1) return table;
  const hit = applyHitNow(entry.play, card, damage, roll, skill);
  const last = [{ index, event: { id: "hit-now", text: `${String(damage)} damage applied at once: armor ${String(entry.play.armor)} to ${String(hit.state.armor)}, structure ${String(entry.play.structure)} to ${String(hit.state.structure)}.`, cite: "" } }, ...hit.events.map((event) => ({ index, event }))];
  return { ...setPlay(table, index, hit.state), last };
}

/** The table played in this air: kept on the table and copied onto every unit's play state, where Move reads it. */
export function withAtmosphere(table: TableState, atmosphere: Atmosphere | undefined): TableState {
  const air = atmosphere === "standard" ? undefined : atmosphere;
  const units = table.units.map((u) => {
    const play = { ...u.play };
    if (air === undefined) delete play.atmosphere;
    else play.atmosphere = air;
    return { ...u, play };
  });
  const next: TableState = { ...table, units };
  if (air === undefined) delete next.atmosphere;
  else next.atmosphere = air;
  return next;
}

/** The card a unit plays with now: its current mode's card, or the force member's own. */
export const cardInPlay = (table: TableState, index: number, own: AsCard): AsCard => table.units[index]?.mode?.card ?? own;

/** The cards every unit plays with now, in the force's order. */
export const cardsInPlay = (table: TableState, own: readonly AsCard[]): AsCard[] => own.map((card, index) => cardInPlay(table, index, card));

/**
 * Start a transformable unit's mode change (docs/fan-tro-transformables.md section 10.1): it takes the whole turn, the unit
 * stands still and makes no attack, and it keeps the old card until the End Phase. Where it may change (on the ground, or in
 * water Depth 1+ for a dive boat) is for the players to judge; the table has no map.
 */
export function startModeChange(table: TableState, index: number, to: TableMode, own: AsCard): TableState {
  return withUnit(table, index, (u) => ({
    ...u,
    changing: to,
    attacked: false,
    overheat: 0,
    play: recordMove(u.play, cardInPlay(table, index, own), "standstill", "asce"),
  }));
}

/** Call off a mode change before the End Phase. */
export const cancelModeChange = (table: TableState, index: number): TableState =>
  withUnit(table, index, (u) => {
    const next = { ...u };
    delete next.changing;
    return next;
  });

/**
 * The new mode's card at the end of a change: armor and structure lost carry over as points marked off (armor first, any
 * excess on the structure), and heat, critical and motive hits carry over unchanged. A unit left with no structure is
 * destroyed.
 */
export function carryDamage(play: PlayState, from: AsCard, to: AsCard): PlayState {
  const armorLost = Math.max(0, from.armor - play.armor);
  const structureLost = Math.max(0, from.structure - play.structure) + Math.max(0, armorLost - to.armor);
  const armor = Math.max(0, to.armor - armorLost);
  const structure = Math.max(0, to.structure - structureLost);
  return { ...play, armor, structure, ...(structure === 0 ? { destroyed: true } : {}) };
}

const critsTaken = (play: PlayState): number => play.crits.engine + play.crits.fireControl + play.crits.weapon + play.moveHits.length;

/** Whether a stored value is a table state this code can use. */
export function isTable(v: unknown): v is TableState {
  const t = v as Partial<TableState> | null;
  return typeof t === "object" && t !== null && t.schema === 1 && typeof t.forceId === "string" && typeof t.turn === "number" && Array.isArray(t.units) && Array.isArray(t.last);
}

const withUnit = (table: TableState, index: number, change: (u: TableUnit) => TableUnit): TableState => ({
  ...table,
  units: table.units.map((u, i) => (i === index ? change(u) : u)),
});

/** Stages a hit on one unit; it lands at the End Phase. */
export const stageHit = (table: TableState, index: number, hit: StagedHit): TableState => withUnit(table, index, (u) => ({ ...u, play: stage(u.play, hit) }));

/** Takes back the last staged hit of one unit. */
export const unstageHit = (table: TableState, index: number): TableState => withUnit(table, index, (u) => ({ ...u, play: { ...u.play, staged: u.play.staged.slice(0, -1) } }));

export const setUnit = (table: TableState, index: number, patch: Partial<Omit<TableUnit, "play">>): TableState => withUnit(table, index, (u) => ({ ...u, ...patch }));

/** What the unit stands on as the turn ends; undefined is ordinary ground. */
export const withUnitGround = (table: TableState, index: number, ground: TableUnit["ground"]): TableState =>
  withUnit(table, index, (u) => {
    const next: TableUnit = { ...u };
    if (ground === undefined) delete next.ground;
    else next.ground = ground;
    return next;
  });

/** A new game with the same units under the same choices: air, conditions and the optional rules. An earthquake ends with the old game. */
export function resetTable(table: TableState, cards: readonly AsCard[]): TableState {
  const env: Environment = { ...(table.environment ?? {}) };
  delete env.quake;
  const next: TableState = { ...newTable(table.forceId, cards), ...(table.engineExplosions ? { engineExplosions: true } : {}), ...(table.morale ? { morale: true } : {}), ...(table.ejection ? { ejection: true } : {}) };
  return withQuirks(withEnvironment(withAutorotation(withAtmosphere(next, table.atmosphere), table.autorotation), env), table.units.map((u) => u.play.quirks ?? []), table.quirks === true);
}

export const setPlay = (table: TableState, index: number, play: PlayState): TableState => withUnit(table, index, (u) => ({ ...u, play }));

/** Our words for a critical roll and the table row it landed on (ASCE p. 50), for a unit of this type; its armor may move the row (CR, IRA). */
export function critRow(card: AsCard, rolled: number, armored = true): { roll: number; kind: CritKind; text: string } {
  const kind = critOfRoll(card, "asce", rolled, armored);
  const modifier = critRollModifier(card, armored);
  const roll = rolled + modifier;
  const table = AS_CRIT_TABLE_OF[card.type];
  const name = table === "mech" ? "'Mech" : table === "proto" ? "ProtoMech" : table === "vehicle" ? "Vehicle" : table === "aerospace" ? "Aerospace" : table === "dropship" ? "DropShip" : "";
  const row = name ? `row ${String(roll)} of the ${name} table` : "every critical is a Weapon Hit";
  const rollText = modifier === 0 ? String(rolled) : `${String(rolled)} ${modifier > 0 ? "+" : "-"} ${String(Math.abs(modifier))} for its armor`;
  return { roll: rolled, kind, text: `Critical roll ${rollText}: ${AS_CRIT_EFFECTS[kind].label} (${row}, p. ${table === "aerospace" || table === "dropship" ? "187" : "50"})` };
}

/** Our words for a Motive Systems Damage roll: the movement letter's modifier, the total and the row (ASCE p. 51). */
export function motiveRow(card: AsCard, roll: number): { roll: number; result: MotiveResult; text: string } {
  const mode = card.move[0]?.mode ?? "";
  const modifier = AS_MOTIVE_MODIFIER[mode.toLowerCase()] ?? 0;
  const result = motiveResult(mode, roll);
  const row = AS_MOTIVE_RESULTS[result === "none" ? 0 : result === "minus" ? 1 : result === "half" ? 2 : 3];
  return { roll, result, text: `Motive roll ${String(roll)} + ${String(modifier)} = ${String(roll + modifier)}: ${row.effect} (p. 51)` };
}

/** A Motive Systems Damage result put on the unit, by hand or from a roll the caller made. */
export function applyMotive(play: PlayState, result: MotiveResult): PlayState {
  const hit = result === "minus" ? "motive-2" : result === "half" ? "motive-half" : result === "immobile" ? "immobile" : null;
  return hit ? { ...play, moveHits: [...play.moveHits, hit] } : play;
}

/** What a weapon attack by this unit adds to its Target Number now: 2 for each Fire Control Hit, its heat level, interference from last turn's
 * hits, and the table's conditions (ASCE pp. 50, 52, 58). A target a light shows up saves the darkness term, which the players judge. */
export const attackModifier = (play: PlayState, card: AsCard, spas: readonly string[] = []): number =>
  fireControlModifier(play) + (tracksHeat(card) ? effectiveHeat(play, spas) : 0) + (play.jammed === undefined ? 0 : 1) + (play.quirks?.includes("sensor-ghosts") === true ? 1 : 0) + environmentParts(play.environment, card, { spas }).reduce((sum, p) => sum + p.value, 0);

export interface CrippleCheck {
  id: "structure" | "damage" | "move";
  text: string;
  met: boolean;
}

const zeroNow = (d: AsCard["damage"]["m"]): boolean => d === null || (d.value === 0 && d.minimal !== true);

/** The Crippling Damage conditions that apply to this unit, each with the numbers behind it (ASCE p. 127; Forced Withdrawal is p. 126). A condition that cannot apply is left out. */
export function crippleChecks(play: PlayState, card: AsCard): CrippleCheck[] {
  const d = currentDamage(play, card);
  if (card.type === "BD") {
    return [{ id: "damage", met: zeroNow(d.s) && zeroNow(d.m) && zeroNow(d.l), text: `Damage now ${formatDamage(d.s)}/${formatDamage(d.m)}/${formatDamage(d.l)}: crippled when every value is 0` }];
  }
  const limit = Math.ceil(card.structure / 2);
  const started = zeroNow(card.damage.m) && zeroNow(card.damage.l);
  const start = card.move[0]?.inches ?? 0;
  // The air is not damage: a VTOL grounded by thin air is not crippled by it.
  const left = currentMove({ ...play, heat: 0, shutdown: false, atmosphere: undefined }, card)[0]?.inches ?? 0;
  const checks: CrippleCheck[] = [
    { id: "structure", met: play.armor === 0 && play.structure <= limit, text: `Armor ${String(play.armor)}, structure ${String(play.structure)}: crippled at no armor and structure ${String(limit)} or less` },
  ];
  if (!started) checks.push({ id: "damage", met: zeroNow(d.m) && zeroNow(d.l), text: `Damage now ${formatDamage(d.m)} at Medium and ${formatDamage(d.l)} at Long: crippled when both are 0` });
  if (start > 0) checks.push({ id: "move", met: left === 0, text: `Move ${String(left)} of ${String(start)} after hits: crippled at 0` });
  return checks;
}

/** The End Phase for every unit, then the next turn: staged damage lands, heat is settled, the per-turn answers are cleared. Every roll made is noted. */
export function endTurn(table: TableState, own: readonly AsCard[], roll: Roll2d6, spas: readonly (readonly string[])[] = [], skills: readonly number[] = []): TableState {
  const last: TableState["last"] = [];
  const cards = cardsInPlay(table, own);
  const units = table.units.map((u, index): TableUnit => {
    const card = cards[index];
    if (!card) return u;
    const noted: PlayEvent[] = [];
    const logged: Roll2d6 = (kind) => {
      const value = roll(kind);
      noted.push({ id: `${kind ?? "roll"}-roll`, text: kind === "motive" ? motiveRow(card, value).text : kind === "crew" ? `Crew survival roll: ${String(value)}.` : kind === "breach" ? `Hull breach roll: ${String(value)}.` : kind === "control" ? `Control Roll: ${String(value)}.` : kind === "quirk" ? `Design quirk roll: ${String(value)}.` : kind === "d6" ? `1D6: ${String(value)}.` : critRow(card, value, u.play.armor > 0).text, cite: "" });
      return value;
    };
    const staged = u.external > 0 ? [...u.play.staged, { damage: 0, heat: u.external }] : u.play.staged;
    const result = applyEndPhase({ ...u.play, staged }, card, { roll: logged, attacked: u.attacked || u.overheat > 0, overheat: u.overheat, deliberate: u.deliberate, hotDog: spas[index]?.includes("hot-dog") === true, inWater: u.inWater === true, skill: skills[index] ?? 4, spas: spas[index] ?? [], turn: table.turn, ...(u.ground ? { ground: u.ground } : {}), ...(u.flush ? { flush: true } : {}), ...(u.sheltered ? { sheltered: true } : {}) });
    for (const event of [...noted, ...result.events]) last.push({ index, event });
    if (table.engineExplosions === true && !u.play.destroyed && result.state.destroyed && canExplode(card, u.play) && overkill(u.play) >= 3) {
      last.push({ index, event: explosionEvent(card, roll()) });
    }
    // Low gravity: a third turn in a row past its normal Move is an MP Hit (ASCE p. 62).
    const overRun = u.overMoved === true ? (u.overRun ?? 0) + 1 : 0;
    if (overRun >= 3 && !result.state.destroyed) {
      const strained = applyCrit(result.state, card, "mp");
      result.state = strained.state;
      last.push({ index, event: { id: "overmove", text: "A third turn in a row of more than its normal Move in low gravity: an MP Hit.", cite: "ASCE p. 62" } });
    }
    // Ejection: the crew of a 'Mech or fighter lost to an Ammo Hit gets out on its own (ASCE p. 161).
    if (table.ejection === true && result.state.destroyed && result.events.some((e) => e.id === "ammo") && ejects(card) && u.play.quirks?.includes("no-ejection") !== true) last.push({ index, event: { id: "auto-eject", text: CREW_TEXT, cite: EJECTION_CITE } });
    // An armed self-destruct goes off now, unless the unit is already lost (ASCE p. 162).
    const armed = u.selfDestruct === "announced" && !result.state.destroyed;
    if (u.selfDestruct === "armed" && !result.state.destroyed && !result.state.escaped && result.state.dead !== true) {
      result.state = { ...result.state, destroyed: true };
      last.push({ index, event: { id: "self-destruct", text: `Self-destruct. ${blastText(card)}`, cite: ENGINE_EXPLOSION_CITE } });
    }
    const routed = table.morale === true ? moraleStep(u, card, result.state, spas[index] ?? [], skills[index] ?? 4, roll, (event) => { last.push({ index, event }); }) : u.routed === true;
    const kept: TableUnit = { play: result.state, attacked: false, overheat: 0, external: 0, deliberate: false, ...(u.mode ? { mode: u.mode } : {}), ...(routed ? { routed: true } : {}), ...(overRun > 0 ? { overRun } : {}), ...(armed ? { selfDestruct: "armed" as const } : {}), ...(u.sheltered ? { sheltered: true } : {}) };
    const to = u.changing;
    if (!to || result.state.destroyed || result.state.escaped) return kept;
    // A critical hit taken during the change fails it: the unit stays in its old mode, and the turn is spent.
    if (critsTaken(result.state) > critsTaken(u.play)) {
      last.push({ index, event: { id: "mode-failed", text: `The mode change failed: a critical hit during the change leaves it in its old mode.`, cite: MODE_CITE } });
      return kept;
    }
    const play = carryDamage(result.state, card, to.card);
    last.push({ index, event: { id: "mode-changed", text: `Changed mode: it now plays with its ${to.name || "own"} card, damage carried over.${play.destroyed ? " The damage carried over leaves it no structure: destroyed." : ""}`, cite: MODE_CITE } });
    const next: TableUnit = { ...kept, play };
    if (to.own) delete next.mode;
    else next.mode = to;
    return next;
  });
  const next: TableState = { ...table, turn: table.turn + 1, units, last };
  delete next.initiative;
  // An earthquake lasts one turn (ASCE p. 62).
  if (next.environment?.quake === undefined) return next;
  const calm: Environment = { ...next.environment };
  delete calm.quake;
  return withEnvironment(next, calm);
}

// ---- Initiative ----------------------------------------------------------------------------------------------------------------

/** The turn's Initiative as typed or rolled: both sides' 2D6 and how many units the other side still has (ASCE pp. 31-32). */
export interface TableInitiative {
  ours: number;
  theirs: number;
  theirUnits: number;
  /** What abilities and quirks add to our roll. */
  bonus?: number;
}

export type TableSide = "us" | "them";

export interface InitiativeOutcome {
  /** The winner, or "tie": both sides roll again (ASCE p. 31). */
  winner: TableSide | "tie";
  /** The Movement Phase in order: the loser moves first, and the side with at least twice as many units moves that many at a time
   * (Unequal Number of Units, ASCE p. 32). Empty on a tie. */
  order: { side: TableSide; count: number }[];
}

/** Our units that still take part: not destroyed and not withdrawn. */
export const unitsInPlay = (table: TableState): number => table.units.filter((u) => !u.play.destroyed && !u.play.escaped).length;

/** Who won the Initiative and the order the units move in. */
export function tableInitiative(table: TableState, roll: TableInitiative): InitiativeOutcome {
  const ours = roll.ours + (roll.bonus ?? 0);
  if (ours === roll.theirs) return { winner: "tie", order: [] };
  const winner: TableSide = ours > roll.theirs ? "us" : "them";
  const loser: TableSide = winner === "us" ? "them" : "us";
  const count = (side: TableSide): number => (side === "us" ? unitsInPlay(table) : Math.max(0, Math.floor(roll.theirUnits)));
  const order = proportionalSchedule(count(loser), count(winner)).map((s) => ({ side: s.side === "loser" ? loser : winner, count: s.count }));
  return { winner, order };
}

/** Keeps this turn's Initiative on the table; ending the turn clears it. */
export const withInitiative = (table: TableState, roll: TableInitiative | undefined): TableState => {
  const next: TableState = { ...table };
  if (roll === undefined) delete next.initiative;
  else next.initiative = roll;
  return next;
};

// ---- Kill scoring (ASCE p. 127) ------------------------------------------------------------------------------------------------

/** Basic kills score a set VP by unit type; Point Value kills score the unit's base PV, with no Skill adjustment. */
export type KillMethod = "basic" | "pv";

/** An enemy unit our side destroyed, as the players enter it: its type, its base PV and whether it destroyed itself (half VP). */
export interface EnemyKill {
  type: string;
  pv: number;
  self?: boolean;
}

export interface TableScore {
  method: KillMethod;
  kills: EnemyKill[];
  /** Our units, by member index, that destroyed themselves: the enemy scores half for them. */
  selfDestroyed?: number[];
}

export interface ScoreSummary {
  /** VP our side scored for the enemy units it destroyed. */
  ours: number;
  /** VP the enemy scored for our destroyed units. */
  theirs: number;
  /** What each of our destroyed units gave the enemy, by member index. */
  losses: { index: number; vp: number }[];
}

/**
 * What one destroyed unit scores (ASCE p. 127): its basic kill VP or its base PV, halved and rounded normally when it destroyed
 * itself. A unit that withdrew gives nothing; the caller leaves it out.
 */
export function killValue(type: string, pv: number, method: KillMethod, self = false): number {
  const full = method === "pv" ? Math.max(0, Math.round(pv)) : (AS_BASIC_KILL_VP[type] ?? 0);
  return self ? Math.round(full / 2) : full;
}

/** Both sides' kill scores: ours from the enemy units entered, theirs from our units destroyed (not withdrawn). */
export function scoreTable(table: TableState, own: readonly AsCard[]): ScoreSummary {
  const score = table.score ?? { method: "basic" as const, kills: [] };
  const self = new Set(score.selfDestroyed ?? []);
  const losses = table.units.flatMap((u, index) => {
    const member = own[index];
    if (!u.play.destroyed || u.play.escaped || member === undefined) return [];
    const card = cardInPlay(table, index, member);
    return [{ index, vp: killValue(card.type, card.pv, score.method, self.has(index)) }];
  });
  return {
    ours: score.kills.reduce((sum, k) => sum + killValue(k.type, k.pv, score.method, k.self === true), 0),
    theirs: losses.reduce((sum, l) => sum + l.vp, 0),
    losses,
  };
}

/** Keeps the kill scoring on the table. */
export const withScore = (table: TableState, score: TableScore): TableState => ({ ...table, score });

// ---- Optional Engine Explosions (ASCE pp. 161-162) -----------------------------------------------------------------------------

export const ENGINE_EXPLOSION_CITE = "ASCE pp. 161-162";

/** Damage beyond what the unit had left, from the hit that destroys it; 0 when no hit destroys it. */
export function overkill(play: PlayState): number {
  let left = play.armor + play.structure;
  for (const hit of play.staged) {
    if (left > 0 && hit.damage >= left) return hit.damage - left;
    left -= hit.damage;
  }
  return 0;
}

/** Any non-infantry unit on the ground can explode; airborne units and aerospace craft cannot. */
export function canExplode(card: AsCard, play: PlayState): boolean {
  if (card.type === "CI" || card.type === "BA") return false;
  if (["AF", "CF", "SC", "DS", "DA", "JS", "WS", "SS"].includes(card.type)) return false;
  return !(canFly(card) && isAirborne(play, card));
}

/** Blast damage at a distance in inches: the Size (x2 LG, x3 VLG, x4 SLG) within 2", half to 4", a quarter to 6", rounded down. */
export function explosionDamage(card: AsCard, distance: number): number {
  const has = (code: string): boolean => card.specials.some((s) => s.code === code);
  const size = card.size * (has("SLG") ? 4 : has("VLG") ? 3 : has("LG") ? 2 : 1);
  if (distance <= 2) return size;
  if (distance <= 4) return Math.floor(size / 2);
  if (distance <= 6) return Math.floor(size / 4);
  return 0;
}

function explosionEvent(card: AsCard, value: number): PlayEvent {
  if (value !== 12) return { id: "explosion-roll", text: `Engine explosion roll: ${String(value)}. Destroyed without a fireball.`, cite: ENGINE_EXPLOSION_CITE };
  return { id: "explosion", text: `Engine explosion roll: 12. ${blastText(card)}`, cite: ENGINE_EXPLOSION_CITE };
}

/** The blast of an engine, in our words. */
export function blastText(card: AsCard): string {
  const [near, mid, far] = [explosionDamage(card, 2), explosionDamage(card, 4), explosionDamage(card, 6)];
  return `The engine explodes: every unit, structure and terrain within 2" takes ${String(near)}, from 2" to 4" ${String(mid)}, from 4" to 6" ${String(far)}, as area-effect damage regardless of cover.`;
}

// ---- Optional ejection and self-destruct (ASCE pp. 161-162) ----------------------------------------------------------------------

export const EJECTION_CITE = "ASCE p. 161";
export const CREW_TEXT = "The crew ejects. Put a foot infantry unit by the wreck: armor 0, structure 1, Move at most 2\" on the ground.";

/** 'Mechs (an IndustrialMech only with an ejection seat) and fighters eject; every other crew bails out (ASCE p. 161). */
export const ejects = (card: AsCard): boolean => card.type === "BM" || card.type === "AF" || card.type === "CF" || card.specials.some((s) => s.code === "ES");

/** Why the crew may not leave now, or null: never underwater, and in vacuum only from an aerospace unit (ASCE p. 161). */
export function crewStays(play: PlayState, card: AsCard): string | null {
  if (card.type === "CI" || card.type === "BA" || card.type === "BD") return "This unit has no crew to bail out.";
  if (play.quirks?.includes("no-ejection") === true && ejects(card)) return "It has no ejection system (a design quirk): the crew stays aboard.";
  if (play.submerged !== undefined) return "The crew cannot leave underwater.";
  if ((play.atmosphere === "vacuum" || play.atmosphere === "trace") && !isAero(card)) return "The crew cannot leave without air.";
  return null;
}

/**
 * The crew leaves the unit (ASCE p. 161): it stays on the table, immobile and without attacks. With a self-destruct running, 2D6 against the
 * Skill: on a miss the explosion fails and the unit is shut down for the rest of the game (p. 162).
 */
export function crewLeaves(from: PlayState, card: AsCard, skill: number, roll: Roll2d6, selfDestruct: boolean): { play: PlayState; notes: PlayEvent[]; left: boolean; stopped: boolean } {
  const notes: PlayEvent[] = [];
  // Difficult Ejection: 2D6 against the Skill, or the crew stays aboard (Companion p. 65).
  if (from.quirks?.includes("difficult-ejection") === true && ejects(card)) {
    const value = roll();
    const out = value >= skill;
    notes.push({ id: "quirk-difficult-ejection", text: `Difficult Ejection: ${String(value)} against ${String(skill)}, ${out ? "the seat fires" : "the crew stays aboard"}.`, cite: "Alpha Strike Companion, p. 65" });
    if (!out) return { play: from, notes, left: false, stopped: false };
  }
  notes.push({ id: "left", text: ejects(card) ? CREW_TEXT : CREW_TEXT.replace("ejects", "bails out"), cite: EJECTION_CITE });
  const play: PlayState = { ...from, abandoned: true };
  if (!selfDestruct) return { play, notes, left: true, stopped: false };
  const value = roll();
  const runs = value >= skill;
  notes.push({ id: "self-destruct-check", text: `Self-destruct after leaving: ${String(value)} against ${String(skill)}, ${runs ? "it runs on" : "it fails, and the unit is shut down for the rest of the game"}.`, cite: ENGINE_EXPLOSION_CITE });
  return { play: runs ? play : { ...play, dead: true, shutdown: true }, notes, left: true, stopped: !runs };
}

/** The same at the table: the unit's answers for the turn go with its crew. */
export function leaveUnit(table: TableState, index: number, card: AsCard, skill: number, roll: Roll2d6): TableState {
  const u = table.units[index];
  if (!u || crewStays(u.play, card) !== null) return table;
  const { play, notes, left, stopped } = crewLeaves(u.play, card, skill, roll, u.selfDestruct !== undefined);
  const unit: TableUnit = left ? { ...u, attacked: false, overheat: 0, play } : u;
  if (stopped) delete unit.selfDestruct;
  return { ...withUnit(table, index, () => unit), last: notes.map((event) => ({ index, event })) };
}

/** Announces a self-destruct for this End Phase, or takes it back; it goes off in the End Phase after (ASCE p. 162). */
export const setSelfDestruct = (table: TableState, index: number, on: boolean): TableState =>
  withUnit(table, index, (u) => {
    const { selfDestruct: _old, ...rest } = u;
    void _old;
    return on ? { ...rest, selfDestruct: "announced" } : rest;
  });

/** Turns the optional ejection and self-destruct rules on or off; off calls off every self-destruct. */
export const withEjection = (table: TableState, on: boolean): TableState => {
  const next: TableState = { ...table };
  if (on) next.ejection = true;
  else {
    delete next.ejection;
    next.units = table.units.map((u) => {
      const { selfDestruct: _old, ...rest } = u;
      void _old;
      return rest;
    });
  }
  return next;
};

/** Turns the optional Engine Explosions on or off. */
export const withEngineExplosions = (table: TableState, on: boolean): TableState => {
  const next: TableState = { ...table };
  if (on) next.engineExplosions = true;
  else delete next.engineExplosions;
  return next;
};

// ---- Optional Morale (ASCE pp. 169-170) ----------------------------------------------------------------------------------------

export const MORALE_CITE = "ASCE pp. 169-170";

const INFANTRY = ["CI", "BA"];
const AIRCRAFT = ["AF", "CF", "SC", "DS", "DA", "JS", "WS", "SS"];

/** Units that never make a morale check: Large units and mobile structures, aircraft and large craft, VTOLs in the air, drones, and units with no Move. */
export function moraleExempt(card: AsCard, play: PlayState): boolean {
  const has = (code: string): boolean => card.specials.some((s) => s.code === code);
  if (["LG", "VLG", "SLG", "DRO", "RBT", "SDCS"].some(has) || card.type === "MS" || card.type === "BD") return true;
  if (AIRCRAFT.includes(card.type) || (canFly(card) && isAirborne(play, card))) return true;
  return (card.move[0]?.inches ?? 0) <= 0;
}

/** A demoralizing condition now: crippled for a non-infantry unit, half its armor and structure gone for infantry (ASCE p. 169). */
export function demoralized(card: AsCard, play: PlayState): boolean {
  if (INFANTRY.includes(card.type)) return (play.armor + play.structure) * 2 <= card.armor + card.structure;
  return crippled(play, card, "asce");
}

/** The morale check's Target Number: Skill plus the Morale Check Table terms the table knows (ASCE p. 170). */
export function moraleTarget(card: AsCard, skill: number, opts: { routed?: boolean; shaken?: "inferno" | "cruise"; ironWill?: boolean }): number {
  const byType: Record<string, number> = { BM: -2, PM: -2, IM: 0, CV: 0, SV: 3, BA: -1, CI: 2 };
  return skill + (byType[card.type] ?? 0) + (opts.routed ? 3 : 0) + (opts.shaken === "inferno" ? 1 : opts.shaken === "cruise" ? 2 : 0) + (opts.ironWill ? -2 : 0);
}

/**
 * One unit's morale in the End Phase: a unit already routed rolls to recover its nerve; one that took damage this turn while
 * demoralized (or was hit by Inferno or a cruise missile) checks, and routs on a miss. Returns whether it is routed now.
 */
function moraleStep(u: TableUnit, card: AsCard, after: PlayState, spas: readonly string[], skill: number, roll: Roll2d6, note: (event: PlayEvent) => void): boolean {
  if (after.destroyed || after.escaped || moraleExempt(card, after)) return false;
  const ironWill = spas.includes("iron-will");
  const shaken = u.shaken;
  if (u.routed === true) {
    const tn = moraleTarget(card, skill, { routed: true, ...(shaken ? { shaken } : {}), ironWill });
    const value = roll();
    const back = value >= tn;
    note({ id: "morale-recover", text: `Recovering nerve: 2D6 ${String(value)} against ${String(tn)}${back ? ": it recovers and fights on." : ": still routed, it keeps withdrawing."} Friendly commanders, routed units, 'Mechs, vehicles or fire in sight change this number; adjust by hand.`, cite: MORALE_CITE });
    return !back;
  }
  const tookDamage = u.play.staged.some((h) => h.damage > 0);
  if (shaken === undefined && !(tookDamage && demoralized(card, after))) return false;
  const tn = moraleTarget(card, skill, { ...(shaken ? { shaken } : {}), ironWill });
  const value = roll();
  const holds = value >= tn;
  note({ id: "morale-check", text: `Morale check: 2D6 ${String(value)} against ${String(tn)}${holds ? ": it holds." : ": its morale breaks. Routed, it withdraws as under Forced Withdrawal (ASCE p. 126) from its next Movement Phase."}`, cite: MORALE_CITE });
  return !holds;
}

/** Turns the optional Morale rules on or off; off clears every routed mark. */
export const withMorale = (table: TableState, on: boolean): TableState => {
  const next: TableState = { ...table };
  if (on) next.morale = true;
  else {
    delete next.morale;
    next.units = table.units.map((u) => {
      const { routed: _r, shaken: _s, ...rest } = u;
      void _r;
      void _s;
      return rest;
    });
  }
  return next;
};

/** Marks a unit hit this turn by Inferno ordnance or a cruise missile (a morale check at the End Phase), or clears the mark. */
export const setShaken = (table: TableState, index: number, shaken: "inferno" | "cruise" | undefined): TableState =>
  withUnit(table, index, (u) => {
    const { shaken: _old, ...rest } = u;
    void _old;
    return shaken ? { ...rest, shaken } : rest;
  });
