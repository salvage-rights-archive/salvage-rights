// The Combat and End Phases of an Aces game, as plain functions on the game record: who attacks next, an attack worked out for a
// unit the players run, an attack recorded (damage staged, nothing on the card changes until the End Phase), the Edge tokens,
// the six End Phase steps (damage and critical hits, heat, objectives and the end of the game, the commander's strategy decision,
// the next turn with its waypoints) and the summary of a finished game. The page calls these; nothing here draws or touches
// storage, and nothing throws on a record it does not understand.
//
// Book: Aces rulebook pp. 18-21 (Combat Phase, the five steps, target exceptions, physical attacks, strategy decisions), p. 24
// (Edge), p. 32 (the six End Phase steps) and the Alpha Strike Quick-Start Rules, box set third printing, p. 13 (the side that lost
// Initiative resolves all its attacks first), all read against the page images (checked: "page").
//
// Readings we chose:
// - The six steps of p. 32 are for campaign sorties; p. 21 sends a single game to the same End Phase, so every game follows them.
// - A unit that cannot attack (shut down, a stunned crew, sprinted) is not offered to the players; one under the automated force
//   is still settled by its card, which says why it does not fire, and its card is cycled (p. 19).
// - Emplacements, artillery and Battlefield Support cards attack after the units (pp. 20-21); they are not run here.
// - Heat is worked out with the damage: crippled never depends on heat, so the order of steps 2 and 3 changes nothing.
import { blastText, carryDamage, CREW_TEXT, crewLeaves, crewStays, earthquakeText, EJECTION_CITE, ejects, ENGINE_EXPLOSION_CITE, quirkRollOn } from "./as-table";
import { AS_PHYSICAL_TYPES, AS_HIT_LIMITS, AS_HEAT, AS_UNIT_TYPES, asceCite } from "../data/alpha-strike";
import type { AsAttackFlag, AsPhysicalType } from "../data/alpha-strike";
import { cycle, mulberry32, nextCombat, reveal } from "./aces-deck";
import type { Activatable, Pick as NextUnit } from "./aces-deck";
import type { AcesGame, CombatState, EndState, ForceName, GameLogLine, GameUnit, HeatChoice } from "./aces-game";
import { isEmplacement } from "./aces-game";
import { releaseFromDestroyed } from "./aces-special";
import { attackerMoveOf, damageAt, emptySheet, optionalAttack, specialValue, targetMoveOf, weaponBracket } from "./aces-resolve";
import type { CombatContext, StrategyContext, StrategyDecision, TableUnit } from "./aces-resolve";
import { addLog, deckCards, forceOf, isAlly, logLine, otherForce, toTable, topCard, turnStateOf, withTurnState, currentCommand } from "./aces-turn";
import type { TurnRecords } from "./aces-turn";
import { applyEndPhase, applyHitNow, canFly, crippled, feedSpecial, isAero, isImmobile, currentIf, currentSpecials, currentRear, escape, isAirborne, isLarge, stage, tagRange, tracksHeat, withdraws } from "./as-play";
import type { PlayEvent, RollKind } from "./as-play";
import { cardAttackFlags, mimeticOf, myomerDamage, physicalDamage, rangeBracket, targetNumber } from "./as-attack";
import type { AttackResult, RangeId } from "./as-attack";
import { conditionParts } from "./aces-resolve";
import { spaDamage } from "./as-spa";
import { spaActions, spendSpa } from "./as-spa-table";
import type { SpaDamage } from "./as-spa";
import type { AsCard } from "./as-unit";

export const COMBAT_CITE = {
  order: { cite: "Aces p. 18; Alpha Strike Quick-Start Rules, p. 13", checked: "page" },
  steps: { cite: "Aces pp. 18-19", checked: "page" },
  cycle: { cite: "Aces p. 19", checked: "page" },
  physical: { cite: "Aces p. 20", checked: "page" },
  allies: { cite: "Aces p. 38", checked: "page" },
  edge: { cite: "Aces p. 24", checked: "page" },
  support: { cite: "Aces pp. 20-21", checked: "page" },
  end: { cite: "Aces p. 32", checked: "page" },
  strategy: { cite: "Aces p. 21", checked: "page" },
  staged: { cite: "Aces p. 21; Alpha Strike Quick-Start Rules, p. 13", checked: "page" },
} as const;

const inPlay = (u: GameUnit): boolean => !u.play.destroyed && !u.play.escaped;
const freshCombat = (): CombatState => ({ done: {}, pips: [], pntUsed: {}, scanned: {} });
const freshEnd = (): EndState => ({ step: 1, rolls: {}, rerolled: {}, drawn: 0 });

export const combatOf = (game: AcesGame): CombatState => turnStateOf(game).combat ?? freshCombat();
export const withCombat = (game: AcesGame, change: (c: CombatState) => CombatState): AcesGame => withTurnState(game, (t) => ({ ...t, combat: change(t.combat ?? freshCombat()) }));
export const endOf = (game: AcesGame): EndState => turnStateOf(game).end ?? freshEnd();
export const withEnd = (game: AcesGame, change: (e: EndState) => EndState): AcesGame => withTurnState(game, (t) => ({ ...t, end: change(t.end ?? freshEnd()) }));

// ---- Who attacks, and in what order --------------------------------------------------------------------------------------------

/** The force that attacks first is the one that lost Initiative, and it resolves all its attacks before the other starts (p. 18; Quick-Start p. 13). */
export function combatSides(game: AcesGame): { first: ForceName; second: ForceName } {
  const winner = game.initiative?.turn === game.turn ? game.initiative.winner : "player";
  return { first: otherForce(winner), second: winner };
}

// ---- Scanning waypoints --------------------------------------------------------------------------------------------------------

const PROBE_SCAN_RANGES: Record<string, number> = { LPRB: 8, PRB: 12, BH: 16, WAT: 8 };
export const SCAN_BASE_RANGE = 4;
export const SCAN_RANGE_CITE = "Aces p. 24";

/** How far a unit can scan a Waypoint this turn (Aces p. 24): 4 inches, 8 with LPRB or WAT, 12 with PRB, 16 with BH. */
export function scanRange(card: Pick<AsCard, "specials">): number {
  let best = SCAN_BASE_RANGE;
  for (const s of card.specials) {
    const range = PROBE_SCAN_RANGES[s.code];
    if (range !== undefined && range > best) best = range;
  }
  return best;
}

/** Can this unit scan a Waypoint at that distance: not sprinting, and within its scan range (Aces p. 24). */
export const canScanWaypoint = (unit: Pick<GameUnit, "card" | "play">, distance: number): boolean =>
  unit.play.moved?.mode !== "sprint" && Number.isFinite(distance) && distance >= 0 && distance <= scanRange(unit.card);

/** Records a unit scanning a Waypoint within its scan range: one Waypoint a unit a turn, and none while it sprints (Aces p. 24). */
export function scanWaypoint(game: AcesGame, unitId: string, letter: string, distance: number): AcesGame {
  const u = [...game.sides.player.units, ...game.sides.automated.units].find((x) => x.id === unitId);
  const label = letter.trim();
  if (!u || !inPlay(u) || u.flags.mountedIn || label === "" || !canScanWaypoint(u, distance) || combatOf(game).scanned?.[u.id] !== undefined) return game;
  const next = withCombat(game, (c) => ({ ...c, scanned: { ...(c.scanned ?? {}), [u.id]: label } }));
  return addLog(next, logLine(game, `${u.name} scans Waypoint ${label} at ${String(distance)}" (scan range ${String(scanRange(u.card))}").`, SCAN_RANGE_CITE));
}

/** Why a unit cannot attack this turn, in our words; null when it can. */
export function attackBlock(u: GameUnit): string | null {
  if (u.flags.mountedIn) return "it is mounted in a transport";
  if (u.play.abandoned === true) return "its crew has left it";
  if (u.play.shutdown) return "shut down";
  if (u.play.stunned) return "its crew is stunned";
  if (u.play.moved?.mode === "sprint") return "it sprinted";
  if (u.changing) return "it is changing mode";
  return null;
}

const hasDeck = (game: AcesGame, u: GameUnit): boolean => game.decks.decks.some((d) => d.unitId === u.id);
const notDone = (game: AcesGame, u: GameUnit): boolean => combatOf(game).done[u.id] === undefined;

/** Units of a force the players resolve by hand: no deck (the players' own units, or an automated unit whose deck was not chosen), able to attack, not yet done. Automated emplacements wait for the support step (p. 20). */
export const manualAttackers = (game: AcesGame, force: ForceName): GameUnit[] =>
  game.sides[force].units.filter((u) => inPlay(u) && !hasDeck(game, u) && notDone(game, u) && attackBlock(u) === null && !(force === "automated" && isEmplacement(u.card)));

/** Units of a force an Aces card resolves, not yet done: the automated force's, and the players' automated allies (p. 38). */
export const cardAttackers = (game: AcesGame, force: ForceName): GameUnit[] => game.sides[force].units.filter((u) => inPlay(u) && !u.flags.mountedIn && u.play.abandoned !== true && hasDeck(game, u) && notDone(game, u) && (force === "automated" || isAlly(u)));

/** The players' units that cannot attack this turn and why, for a line of explanation. */
export const cannotAttack = (game: AcesGame, force: ForceName): { unit: GameUnit; why: string }[] =>
  game.sides[force].units.flatMap((u) => {
    const why = inPlay(u) && !hasDeck(game, u) && notDone(game, u) && !(force === "automated" && isEmplacement(u.card)) ? attackBlock(u) : null;
    return why ? [{ unit: u, why }] : [];
  });

/** The force whose attacks are being resolved now, or null when both have finished. */
export function combatForce(game: AcesGame): ForceName | null {
  const { first, second } = combatSides(game);
  const pending = (f: ForceName): boolean => manualAttackers(game, f).length > 0 || cardAttackers(game, f).length > 0;
  return pending(first) ? first : pending(second) ? second : null;
}

/** The deck engine's view of the units an Aces card resolves: the combat priority of the top card (withdrawal and tokens do not count here, p. 19). */
export function combatActivatables(game: AcesGame, force: ForceName, records: TurnRecords): Activatable[] {
  const cards = deckCards(records);
  return cardAttackers(game, force).map((u) => ({ unitId: u.id, pv: u.pv, priority: reveal(game.decks, cards, u.id)?.combatPriority ?? null }));
}

/** Who attacks next among a force's card-driven units: the lowest combat priority, a tie to the lower PV, then the players choose (p. 18). */
export const whoAttacksNext = (game: AcesGame, force: ForceName, records: TurnRecords): NextUnit => nextCombat(combatActivatables(game, force, records));

/** The enemy units still in play that this unit can attack: the other force's, or for an automated ally of the players the automated force's. */
export function enemiesOf(game: AcesGame, u: GameUnit): GameUnit[] {
  const mine = forceOf(game, u.id) ?? "automated";
  const side = isAlly(u) ? "automated" : otherForce(mine);
  return game.sides[side].units.filter((x) => inPlay(x) && !x.flags.mountedIn);
}

/** Opens one automated unit's attack: a fresh sheet, no terrain set. */
export const beginAttack = (game: AcesGame, unitId: string): AcesGame => withCombat({ ...game, sight: emptySheet() }, (c) => ({ ...c, active: { unitId, terrain: {} } }));

/** The terrain the players set for attacks on one enemy (woods, partial cover, hull-down); the resolver re-chooses if it pushes a Target Number to 13. */
export const setTerrain = (game: AcesGame, enemyId: string, flags: AsAttackFlag[]): AcesGame =>
  withCombat(game, (c) => (c.active ? { ...c, active: { ...c.active, terrain: { ...c.active.terrain, [enemyId]: flags } } } : c));

const toTableTerrain = (units: readonly GameUnit[], terrain: Record<string, string[]>, attacked: ReadonlySet<string>): TableUnit[] =>
  units.map((u) => {
    const flags = terrain[u.id] as AsAttackFlag[] | undefined;
    return { ...toTable(u), ...(flags?.length ? { attackFlags: flags } : {}), ...(attacked.has(u.id) ? { attackedByAlly: true as const } : {}) };
  });

/** What the resolver reads for one automated unit's attack: its top card's combat side, the command card, the enemies with their terrain. */
export function combatContext(game: AcesGame, unit: GameUnit, records: TurnRecords): CombatContext {
  const mine = forceOf(game, unit.id) ?? "automated";
  const enemySide = isAlly(unit) ? "automated" : otherForce(mine);
  const behaviour = topCard(game, unit.id, records);
  const command = currentCommand(game, records);
  const terrain = combatOf(game).active?.unitId === unit.id ? combatOf(game).active?.terrain ?? {} : {};
  // Enemies an ally of this unit has already attacked this turn (Aces p. 18).
  const attacked = new Set(
    Object.entries(combatOf(game).done).flatMap(([id, d]) => (id !== unit.id && d.target !== undefined && game.sides[mine].units.some((u) => u.id === id) ? [d.target] : [])),
  );
  return {
    phase: "combat",
    unit: toTable(unit),
    ...(behaviour ? { behaviour } : {}),
    ...(command ? { command } : {}),
    specialOrders: [...records.orders],
    allies: game.sides[mine].units.filter((u) => u.id !== unit.id).map(toTable),
    enemies: toTableTerrain(game.sides[enemySide].units, terrain, attacked),
    ...(game.rules.bigTable48 ? { bigTable48: true } : {}),
    lastDistances: turnStateOf(game).lastDistances,
  };
}

// ---- Dice ----------------------------------------------------------------------------------------------------------------------

/** 2D6 drawn from the game's seed, the turn, and a count that goes up with every draw: the same game gives the same dice. */
export function dice2d6(game: AcesGame, count: number, salt = 0): number {
  const rng = mulberry32((game.seed ^ Math.imul(game.turn + 7, 0x9e3779b1) ^ Math.imul(count + 1, 0x85ebca6b) ^ Math.imul(salt + 3, 0xc2b2ae35)) >>> 0);
  rng();
  return 1 + Math.floor(rng() * 6) + 1 + Math.floor(rng() * 6);
}

/** 1D6 drawn the same way, for a minimal (0*) hit. */
export function dice1d6(game: AcesGame, count: number): number {
  const rng = mulberry32((game.seed ^ Math.imul(game.turn + 7, 0x9e3779b1) ^ Math.imul(count + 1, 0x85ebca6b) ^ Math.imul(99, 0xc2b2ae35)) >>> 0);
  rng();
  return 1 + Math.floor(rng() * 6);
}

/** Counts one more roll of ours this turn; the count is saved with the game so a reload does not roll the same dice twice. */
export const bumpRollCount = (game: AcesGame, by = 1): AcesGame => withTurnState(game, (t) => ({ ...t, rollCount: t.rollCount + by }));

// ---- An attack's figures -------------------------------------------------------------------------------------------------------

export interface WeaponDamage {
  bracket: RangeId | null;
  /** Damage of the card at that range, before OV; 0 for minimal (0*) and beyond Long. */
  base: number;
  minimal: boolean;
  /** Points an Overheat adds at this range: at Short and Medium, and Long with OVL (ASCE p. 53). */
  ovAdds: number;
  /** The most a hit can deal; a minimal hit's own point comes only once its 1D6 roll allows it, and any OV is delivered regardless. */
  total: number;
  /** A hit at a 0* bracket rolls 1D6 for its one point, with or without OV (ASCE p. 48; Quick-Start p. 21). */
  rollsMinimal: boolean;
}

/** One damage figure as a number: 0*, minimal, is 0.5; a missing figure is 0. */
const figure = (d: AsCard["damage"]["s"]): number => (d === null ? 0 : d.minimal ? 0.5 : d.value);

/** A damage bracket from a REAR special's figures, at the range bracket of a distance. */
function rearAt(d: AsCard["damage"] | null, bracket: RangeId | null): number {
  if (!d || !bracket || bracket === "E" || bracket === "H") return 0;
  return figure(bracket === "S" ? d.s : bracket === "M" ? d.m : d.l);
}

/**
 * The heat a successful weapon attack applies with the HT special at this distance (ASCE p. 79), Weapon Hits taken off: 0 with
 * no HT or beyond its reach. It is staged on the target with the hit; a target without a Heat scale takes it as damage instead
 * (ASCE p. 49), which the End Phase does.
 */
export const heatAt = (u: GameUnit, distance: number): number => specialAt(u, "HT", distance);

/** The FLK damage a unit deals at a distance, from its current values (ASCE p. 78); 0 with no FLK there. */
export const flakAt = (u: GameUnit, distance: number): number => specialAt(u, "FLK", distance);

function specialAt(u: GameUnit, code: string, distance: number): number {
  const special = currentSpecials(u.play, u.card).find((s) => s.code === code);
  const bracket = rangeBracket(distance);
  if (special === undefined || bracket === null || bracket === "E" || bracket === "H") return 0;
  const value = Number.parseFloat(special.values[bracket === "S" ? 0 : bracket === "M" ? 1 : 2] ?? "0");
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/** A target flak can strike: an aerospace unit, or a VTOL or WiGE in the air (ASCE p. 78). */
export const flakTarget = (u: Pick<GameUnit, "card" | "play">): boolean =>
  AS_UNIT_TYPES.some((t) => t.code === u.card.type && t.aerospace) || (canFly(u.card) && isAirborne(u.play, u.card));

/** The damage a weapon attack deals at a distance with an Overheat, from the unit's current values; a REAR attack uses REAR figures and no OV. */
export function weaponDamage(u: GameUnit, distance: number, ov: number, rear = false, cut = 0): WeaponDamage {
  const bracket = rear ? rangeBracket(distance) : weaponBracket(u, distance);
  const card = rear ? rearAt(currentRear(u.play, u.card), bracket) : damageAt(toTable(u), distance);
  // The REAR trade takes its points off the forward value before any Overheat is added (Alpha Strike Companion p. 19).
  const raw = !rear && cut > 0 ? Math.max(0, card - cut) : card;
  const minimal = raw > 0 && raw < 1;
  const base = minimal ? 0 : raw;
  const ovAdds = !rear && (bracket === "S" || bracket === "M" || (bracket !== null && u.card.specials.some((s) => s.code === "OVL"))) ? Math.max(0, ov) : 0;
  // ASCE p. 48 has the 0* 1D6 rolled every time a successful attack is made at a 0* bracket, and p. 53 has OV add its points on top of the
  // printed value, so a 0* bracket with OV still rolls. Where the books leave it open (p. 174 only names the roll), we do not let a failed
  // 0* roll wipe out the OV: the OV points are delivered either way and the roll decides only the one point of the 0*.
  return { bracket, base, minimal, ovAdds, total: ovAdds + (minimal ? 1 : base), rollsMinimal: minimal };
}

/** The Indirect Fire damage now, Weapon Hits taken off; 0* is minimal (Aces p. 3). */
export function indirectDamage(u: GameUnit): { total: number; rollsMinimal: boolean } {
  const d = currentIf(u.play, u.card);
  return d?.minimal ? { total: 1, rollsMinimal: true } : { total: d?.value ?? 0, rollsMinimal: false };
}

/** The 1D6 of a minimal (0*) hit: 4 or higher delivers a single point, otherwise the hit delivers nothing (ASCE p. 48; Quick-Start p. 21). */
export const minimalDelivers = (roll: number): boolean => roll >= 4;

/** A unit with IF, LRM or SRM makes missile attacks that PNT can engage (ASCE pp. 87-88, errata v7.02). */
export const isMissileAttacker = (card: Pick<AsCard, "specials">): boolean =>
  ["IF", "LRM", "SRM"].some((code) => card.specials.some((s) => s.code === code));

/** The PNT rating: the defensive points it generates each turn. */
export function pointDefensePoints(card: Pick<AsCard, "specials">): number {
  const pnt = card.specials.find((s) => s.code === "PNT");
  return pnt ? Math.max(0, Number.parseInt(pnt.values[0] ?? "0", 10) || 0) : 0;
}

export interface PointDefenseOutcome {
  damage: number;
  spent: number;
  eliminated: boolean;
  /** Target Number modifier the missile attack takes (only for other incoming missiles with 1 point). */
  tn: number;
}

/** Spends PNT defensive damage points against one incoming missile (ASCE pp. 87-88, errata v7.02). */
export function spendPointDefense(rating: number, mode: "weapon" | "other", damage: number, remaining = rating): PointDefenseOutcome {
  const left = Math.max(0, Math.min(rating, remaining));
  if (rating <= 0 || left <= 0 || damage <= 0) return { damage, spent: 0, eliminated: false, tn: 0 };
  if (mode === "weapon") {
    if (damage <= 1) return { damage, spent: 0, eliminated: false, tn: 0 };
    return { damage: Math.max(1, damage - 1), spent: 1, eliminated: false, tn: 0 };
  }
  if (left >= 2) return { damage: 0, spent: 2, eliminated: true, tn: 0 };
  return { damage: Math.floor(damage / 2), spent: 1, eliminated: false, tn: 1 };
}

/** Heat a unit would carry after this attack, for the shutdown hint: current heat, the Overheat, an engine hit and the outside heat staged on it (ASCE p. 53; Aces p. 19). */
export const heatAfterAttack = (u: GameUnit, ov: number): number =>
  u.play.heat + ov + (u.play.crits.engine >= 1 ? 1 : 0) + Math.min(AS_HEAT.externalCap, u.play.staged.reduce((sum, h) => sum + (h.heat ?? 0), 0));

/**
 * The Target Number for an attack the players make by hand, from the same parts the resolver uses for an automated unit: Skill, how
 * both units moved, the range from the inches measured, the target's TMM, heat, Fire Control hits, the terms the attacker's card
 * settles (cardAttackFlags), the target's mimetic armor, and the terrain the players set.
 */
export function attackTn(attacker: GameUnit, target: GameUnit, kind: "weapon" | "physical" | "indirect", distance: number, flags: readonly AsAttackFlag[], physical?: AsPhysicalType, spotter?: GameUnit): AttackResult {
  const t = targetMoveOf(toTable(target));
  const jets = specialValue(target.card, "JMPS") - specialValue(target.card, "JMPW");
  const tag = kind === "indirect" && spotter && spotter.id !== attacker.id ? tagRange(spotter.card) : 0;
  const allFlags: AsAttackFlag[] = [
    ...new Set<AsAttackFlag>([
      ...flags,
      ...cardAttackFlags(attacker.card),
      ...(target.play.hullDown === true ? (["target-hull-down"] as const) : []),
      ...(canFly(target.card) && isAirborne(target.play, target.card) ? (["target-vtol"] as const) : []),
      ...(kind === "indirect" ? (["indirect"] as const) : []),
      ...(tag > 0 && distance <= tag ? (["tag-spotter"] as const) : []),
    ]),
  ];
  const mimetic = mimeticOf(target.card);
  const { cowed, ...optional } = optionalAttack(attacker, target, kind, spotter);
  return targetNumber({
    ...(mimetic > 0 ? { mimetic } : {}),
    ...optional,
    // A REAR attack keeps to the three ranges its figures give.
    ...(flags.includes("rear") ? { extreme: false, horizon: false } : {}),
    skill: attacker.skill,
    attackerType: attacker.card.type,
    attackerMove: attackerMoveOf(toTable(attacker)),
    distance: kind === "physical" ? 0 : distance,
    targetType: target.card.type,
    targetTmm: t.tmm,
    targetMove: t.move,
    ...(t.move === "jump" && jets ? { jumpSpecial: jets } : {}),
    stealth: target.card.specials.some((s) => s.code === "STL"),
    heat: tracksHeat(attacker.card) ? attacker.play.heat : 0,
    fireControlHits: attacker.play.crits.fireControl,
    flags: allFlags,
    ...(kind === "indirect" && spotter ? { spotterMove: attackerMoveOf(toTable(spotter)), spotterType: spotter.card.type } : {}),
    ...(kind === "physical" ? { physical: physical ?? "standard" } : {}),
    extra: [...conditionParts(attacker, kind === "physical"), ...cowed],
    targetLarge: isLarge(target.card),
    attackerLarge: isLarge(attacker.card),
  });
}

/**
 * What the pilots' abilities make of an attack's damage (ASCE pp. 92-101), in a game that counts them; null when none bears on it. A minimal
 * (0*) hit is left as it is. Indirect fire is no standard attack, so the abilities of missile and cannon fire do not count for it.
 */
export function abilityDamage(attacker: GameUnit, target: GameUnit, attack: { kind: "weapon" | "physical" | "indirect"; physical?: AsPhysicalType; distance: number; damage: number; minimal?: boolean }): SpaDamage | null {
  if (attacker.play.spas === undefined && target.play.spas === undefined) return null;
  if (attack.minimal === true || attack.damage <= 0) return null;
  const physical = attack.kind === "physical";
  const range = physical || attack.kind === "indirect" ? null : weaponBracket(attacker, attack.distance);
  const out = spaDamage({
    attacker: attacker.play.spas ?? [],
    target: target.play.spas ?? [],
    attack: physical ? (attack.physical ?? "standard") : "weapon",
    ...(range === null ? {} : { range }),
    base: attack.damage,
    stoodStill: attacker.play.moved === null || attacker.play.moved.mode === "standstill",
    specials: attack.kind === "weapon" && !isAero(attacker.card) ? attacker.card.specials.map((s) => s.code) : [],
    size: attacker.card.size,
    shortDamage: Math.floor(damageAt(attacker, 0)),
    hasMel: attacker.card.specials.some((s) => s.code === "MEL") || (attacker.play.uses?.slugger ?? 0) > 0,
    inBaseContact: physical || attack.distance === 0,
    targetInCover: target.play.stands === "urban",
  });
  return out.notes.length > 0 ? out : null;
}

/**
 * Why this physical attack cannot be made, or null (ASCE pp. 45-47): no physical attack after VTOL, WiGE or aerospace movement;
 * a Charge or Death from Above only against a target that has finished its move, and a Death from Above only with jumping Move;
 * an Anti-'Mech attack never against a VTOL or WiGE in the air. Base-to-base contact the players judge.
 */
export function physicalBlock(attacker: Pick<GameUnit, "card" | "play">, target: Pick<GameUnit, "card" | "play">, kind: AsPhysicalType): string | null {
  const aero = AS_UNIT_TYPES.some((t) => t.code === attacker.card.type && t.aerospace);
  if (aero || (canFly(attacker.card) && isAirborne(attacker.play, attacker.card))) return "A unit that used VTOL, WiGE or aerospace movement this turn makes no physical attack (ASCE p. 45).";
  if ((kind === "charge" || kind === "dfa") && target.play.moved === null && !isImmobile(target.play, target.card, "aces")) return "A Charge or Death from Above is only against a target that has finished its move (ASCE p. 46).";
  if (kind === "dfa" && !attacker.card.move.some((m) => m.mode === "j" && m.inches > 0)) return "Death from Above needs jumping Move (ASCE p. 46).";
  if (kind === "anti-mech" && canFly(target.card) && isAirborne(target.play, target.card)) return "A VTOL or WiGE can only be attacked by infantry when it has landed (ASCE p. 47).";
  return null;
}

/** What a hit by a physical attack deals, and what a Charge or Death from Above costs the attacker (ASCE p. 46). */
export function physicalHit(attacker: GameUnit, target: GameUnit, kind: AsPhysicalType): { toTarget: number; toAttackerOnHit: number; toAttackerOnMiss: number } {
  const short = damageAt(toTable(attacker), 0);
  // ASCE errata v7.02, p. 46: DFA damage +1 with JMPS at 2+, -1 with JMPW at 2+.
  const strong = specialValue(attacker.card, "JMPS") >= 2;
  const weak = specialValue(attacker.card, "JMPW") >= 2;
  const p = physicalDamage({ type: kind, size: attacker.card.size, tmm: attacker.play.moved?.tmm ?? 0, targetSize: target.card.size, shortDamage: short < 1 ? 1 : short, bonus: myomerDamage(attacker.card, tracksHeat(attacker.card) ? attacker.play.heat : 0, kind), ...(strong !== weak ? { jumpJets: strong ? ("strong" as const) : ("weak" as const) } : {}) });
  return { toTarget: p.toTarget, toAttackerOnHit: p.toAttackerOnHit, toAttackerOnMiss: p.toAttackerOnMiss };
}

/**
 * A 2D6 roll against a Target Number: 2 or less always hits, above 12 never; a pip from Edge adds 1 (p. 24). With the optional
 * Critical Success and Failure (Alpha Strike Companion p. 18), a natural 12 hits whatever the Target Number and a natural 2 misses.
 */
export function rollHits(tn: number, roll: number, pip = false, critical = false): boolean {
  if (critical && roll === 12) return true;
  if (critical && roll === 2) return false;
  if (tn <= AS_HIT_LIMITS.autoHit) return true;
  if (tn > AS_HIT_LIMITS.autoMiss) return false;
  return roll + (pip ? 1 : 0) >= tn;
}

// ---- Recording an attack -------------------------------------------------------------------------------------------------------

export interface AttackRecord {
  attackerId: string;
  /** Absent when the unit makes no attack. */
  targetId?: string;
  kind: "weapon" | "physical" | "indirect" | "none";
  physical?: AsPhysicalType;
  tn?: number;
  /** The natural 2D6 roll, before any pip; absent with multiple attack rolls. */
  roll?: number;
  pip?: boolean;
  hit?: boolean;
  /** Damage a hit deals, after OV, the 0* roll and a rear hit. */
  damage?: number;
  /** The 1D6 of a minimal (0*) hit, when there was one. */
  minimalRoll?: number;
  /** The hit struck the target's rear: one more point (Quick-Start p. 21). */
  rear?: boolean;
  /** An area-effect attack (artillery, bombs): a shield does not dampen it (ASCE p. 77). */
  areaEffect?: boolean;
  /** The 1D6 for mechanized battle armor riding the target (ASCE p. 49), when the players rolled it; absent, the game rolls. */
  riderRoll?: number;
  ov?: number;
  /** Multiple attack rolls: rolls made, those that succeeded, and whether a natural 12 was among them. */
  rolls?: number;
  successes?: number;
  natural12?: boolean;
  /** A pilot ability makes the hit a critical check too (Marksman, Sharpshooter, Swordsman, the Human TRO's weak spot). */
  critCheck?: boolean;
  /** Heat a hit applies with the HT special at the attack's range (ASCE p. 79); staged with the hit, or as damage on a target with no Heat scale. */
  heat?: number;
  /** Damage the attacker takes (Charge, Death from Above). */
  attackerDamage?: number;
  /** With the REAR trade on: this is a REAR attack, and its REAR damage value, which the unit's forward attack this turn loses (Companion p. 19). */
  rearTrade?: number;
  /** The attacker's FLK damage at this range: a single-roll weapon attack that misses by 2 or less still deals it to a flak target (ASCE p. 78). */
  flak?: number;
  /** A miss by exactly 1 that still does damage, and the ability or quirk behind it (Weapon Specialist, ASCE p. 101; Accurate Weapon, Companion p. 59). */
  nearMiss?: { damage: number; name: string; cite: string };
  /** Why there is no attack, in our words. */
  reason?: string;
}

const kindWords = (r: AttackRecord): string => (r.kind === "physical" ? `a ${AS_PHYSICAL_TYPES[r.physical ?? "standard"].label.toLowerCase()} attack` : r.kind === "indirect" ? "an indirect attack" : "a weapon attack");

/** The log line for an attack, in our words. */
export function attackLine(game: AcesGame, r: AttackRecord): string {
  const find = (id: string | undefined): GameUnit | undefined => [...game.sides.player.units, ...game.sides.automated.units].find((u) => u.id === id);
  const who = find(r.attackerId)?.name ?? r.attackerId;
  if (r.kind === "none" || !r.targetId) return `${who} makes no attack${r.reason ? `: ${r.reason}` : ""}.`;
  const target = find(r.targetId)?.name ?? r.targetId;
  const heat = r.ov ? `, Overheat ${String(r.ov)}` : "";
  const head = `${who}: ${kindWords(r)} on ${target}, Target Number ${String(r.tn ?? 0)}${heat}`;
  if (r.rolls !== undefined) return `${head}${r.pip ? ", Edge pip" : ""}. ${String(r.successes ?? 0)} of ${String(r.rolls)} rolls succeeded${r.successes ? `${r.minimalRoll === undefined ? "" : `, 0* roll ${String(r.minimalRoll)}`}${r.rear ? ", rear hit" : ""}: ${String(r.damage ?? 0)} damage, staged until the End Phase` : ""}.`;
  const rolled = r.roll === undefined ? "" : `, rolled ${String(r.roll)}${r.pip ? " plus an Edge pip" : ""}`;
  const minimal = r.minimalRoll === undefined ? "" : `, 0* roll ${String(r.minimalRoll)}`;
  const rear = r.rear ? ", rear hit" : "";
  return `${head}${rolled}${minimal}${rear}: ${r.hit ? ((r.damage ?? 0) > 0 ? `hit for ${String(r.damage)}, staged until the End Phase` : "hit, no damage") : "miss"}.`;
}

/** A single-roll weapon attack with FLK that missed a flak target by 2 or less (ASCE p. 78). */
export function nearMissByFlak(r: AttackRecord, target: Pick<GameUnit, "card" | "play"> | undefined): boolean {
  if (r.kind !== "weapon" || r.rolls !== undefined || r.hit === true || (r.flak ?? 0) <= 0 || r.tn === undefined || r.roll === undefined) return false;
  if (target === undefined || !flakTarget(target)) return false;
  return r.tn <= AS_HIT_LIMITS.autoMiss && r.tn - (r.roll + (r.pip === true ? 1 : 0)) <= 2;
}

/**
 * Records an attack: the damage is staged on the target (a natural 12 or an Anti-'Mech hit calls for a critical check at the End
 * Phase, ASCE p. 50), the attacker is marked done, an Edge pip is counted, and an attacker with a deck cycles its card (p. 19).
 * A Charge or Death from Above stages its cost on the attacker too.
 */
export function recordAttack(start: AcesGame, r: AttackRecord): AcesGame {
  // The Edge pip is spent now, with the attack, not before the roll (Aces p. 24).
  const game = r.pip === true ? addPip(start, r.attackerId) : start;
  const attacker = [...game.sides.player.units, ...game.sides.automated.units].find((u) => u.id === r.attackerId);
  const targetUnit = [...game.sides.player.units, ...game.sides.automated.units].find((u) => u.id === r.targetId);
  const hitOnRoll = r.rolls !== undefined ? (r.successes ?? 0) > 0 : r.hit === true;
  const flakHit = !hitOnRoll && nearMissByFlak(r, targetUnit);
  const near = !hitOnRoll && r.nearMiss !== undefined && r.nearMiss.damage > (flakHit ? (r.flak ?? 0) : 0) ? r.nearMiss : undefined;
  const rawDelivered = hitOnRoll || flakHit || near !== undefined;
  let damage = near ? near.damage : flakHit ? (r.flak ?? 0) : rawDelivered ? Math.max(0, r.damage ?? 0) : 0;
  const combat = combatOf(game);
  let pntSpent = 0;
  let pntEliminated = false;
  const lines: GameLogLine[] = [];
  if (near && targetUnit) lines.push(logLine(game, `${near.name}: the miss is by 1, so ${targetUnit.name} still takes ${String(near.damage)}.`, near.cite));
  else if (flakHit && targetUnit) lines.push(logLine(game, `Flak: the miss is by 2 or less, so ${targetUnit.name} still takes ${String(damage)}.`, asceCite(78)));
  if (rawDelivered && damage > 0 && attacker && targetUnit && (r.kind === "weapon" || r.kind === "indirect") && isMissileAttacker(attacker.card) && !targetUnit.play.shutdown) {
    const rating = pointDefensePoints(targetUnit.card);
    const used = combat.pntUsed?.[targetUnit.id] ?? 0;
    const result = spendPointDefense(rating, "weapon", damage, Math.max(0, rating - used));
    if (result.spent > 0) {
      const before = damage;
      damage = result.damage;
      pntSpent = result.spent;
      pntEliminated = result.eliminated;
      lines.push(logLine(game, `${targetUnit.name}: PNT${String(rating)} spends ${String(result.spent)} defensive point${result.spent === 1 ? "" : "s"} against the missile attack; damage ${String(before)} to ${String(result.damage)}${result.eliminated ? " (attack eliminated)" : ""}.`, asceCite("87-88")));
    }
  }
  if (rawDelivered && !pntEliminated && damage > 0 && attacker && targetUnit) {
    // Underwater damage against a completely submerged unit is halved, rounded down, to at least 1; energy (ENE) weapons are exempt (ASCE p. 48).
    if (targetUnit.play.submerged === "full" && (r.kind === "weapon" || r.kind === "indirect") && !attacker.card.specials.some((s) => s.code === "ENE")) {
      const before = damage;
      damage = Math.max(1, Math.floor(damage / 2));
      lines.push(logLine(game, `${targetUnit.name} is completely submerged: the underwater damage is halved (${String(before)} to ${String(damage)}).`, asceCite(48)));
    }
    const turretAms = targetUnit.card.specials.some((s) => s.code === "TUR" && (s.inner ?? []).some((i) => i.code === "AMS"));
    const ams = turretAms || targetUnit.card.specials.some((s) => s.code === "AMS");
    // AMS: 1 point off a missile attack (IF, SRM or LRM) from the front arc, or any arc from a turret; never below 1 (ASCE p. 76).
    if (ams && damage > 1 && (r.kind === "weapon" || r.kind === "indirect") && isMissileAttacker(attacker.card) && (r.rear !== true || turretAms)) {
      damage -= 1;
      lines.push(logLine(game, `${targetUnit.name}: its AMS takes 1 point off the missile attack (${String(damage + 1)} to ${String(damage)}).`, asceCite(76)));
    }
    // A shield takes 1 point off weapon and physical attacks, to 0; not indirect, heat or area-effect attacks (ASCE p. 77).
    if (targetUnit.card.specials.some((s) => s.code === "SHLD") && (r.kind === "weapon" || r.kind === "physical") && r.areaEffect !== true) {
      damage -= 1;
      lines.push(logLine(game, `${targetUnit.name}: its shield takes 1 point off the attack (${String(damage + 1)} to ${String(damage)}).`, asceCite(77)));
    }
  }
  const delivered = rawDelivered && !pntEliminated;
  const critCheck = delivered && damage > 0 && (r.natural12 === true || r.critCheck === true || r.physical === "anti-mech");
  const attackerDamage = r.attackerDamage ?? 0;
  // Mechanized battle armor riding the target: 1D6, on 5-6 it takes the damage instead, any beyond what it has left going to the
  // carrier; area-effect damage skips this (ASCE p. 49).
  const rider = delivered && damage > 0 && targetUnit && r.areaEffect !== true
    ? [...game.sides.player.units, ...game.sides.automated.units].find((u) => u.flags.mountedIn === targetUnit.id && inPlay(u) && u.card.type === "BA" && u.card.specials.some((s) => s.code === "MEC" || s.code === "XMEC"))
    : undefined;
  let riderDamage = 0;
  let rolledRider = false;
  if (rider && targetUnit) {
    const die = r.riderRoll ?? dice1d6(game, turnStateOf(game).rollCount);
    rolledRider = r.riderRoll === undefined;
    if (die >= 5) {
      const left = Math.max(0, rider.play.armor + rider.play.structure - rider.play.staged.reduce((sum, h) => sum + h.damage, 0));
      riderDamage = Math.min(damage, left);
      damage -= riderDamage;
    }
    lines.push(logLine(game, `${targetUnit.name} carries ${rider.name}: 1D6 ${String(die)}, ${die >= 5 ? `the battle armor takes ${String(riderDamage)}${damage > 0 ? `, ${String(damage)} more goes on to the carrier` : ""}` : "the carrier takes the damage"}.`, asceCite(49)));
  }
  // Weak Legs: 2D6 after each Death from Above, hit or miss (Companion p. 67).
  const legs = attacker?.play.quirks?.includes("weak-legs") && r.kind === "physical" && r.physical === "dfa" ? dice2d6(game, turnStateOf(game).rollCount + 1) : undefined;
  const stageOn = (u: GameUnit): GameUnit => {
    const heat = delivered && hitOnRoll && r.kind === "weapon" ? Math.max(0, r.heat ?? 0) : 0;
    if (u.id === r.targetId && delivered && (damage > 0 || heat > 0)) return { ...u, play: { ...u.play, staged: [...u.play.staged, { damage, ...(critCheck && riderDamage === 0 ? { critCheck: true } : {}), ...(heat > 0 ? { heat } : {}), ...(r.kind === "physical" && u.play.quirks?.includes("cooling-flaws") ? { physical: true } : {}) }] } };
    if (rider && u.id === rider.id && riderDamage > 0) return { ...u, play: { ...u.play, staged: [...u.play.staged, { damage: riderDamage, ...(critCheck ? { critCheck: true } : {}) }] } };
    if (u.id === r.attackerId) {
      const play = attackerDamage > 0 ? { ...u.play, staged: [...u.play.staged, { damage: attackerDamage }] } : u.play;
      return legs ? { ...u, play: quirkRollOn(play, u.card, "weak-legs", legs).play } : { ...u, play };
    }
    return u;
  };
  if (legs !== undefined && attacker) {
    const { event } = quirkRollOn(attacker.play, attacker.card, "weak-legs", legs);
    lines.push(logLine(game, `${attacker.name}: ${event.text}`, event.cite));
  }
  const sides = { player: { ...game.sides.player, units: game.sides.player.units.map(stageOn) }, automated: { ...game.sides.automated, units: game.sides.automated.units.map(stageOn) } };
  lines.unshift(logLine(game, attackLine(game, { ...r, damage }), COMBAT_CITE.steps.cite));
  if (game.rules.rearTrade === true && r.rearTrade !== undefined && r.kind === "weapon" && attacker) {
    lines.push(logLine(game, `${attacker.name} fired REAR and may still attack forward this turn, ${String(r.rearTrade)} less damage there.`, "Alpha Strike Companion p. 19"));
  }
  let decks = game.decks;
  if (attacker && game.decks.decks.some((d) => d.unitId === attacker.id)) {
    const cycled = cycle(game.decks, attacker.id, (id) => [...game.sides.player.units, ...game.sides.automated.units].some((u) => u.id === id && inPlay(u)));
    decks = cycled.state;
    if (cycled.reshuffled) lines.push(logLine(game, `${attacker.name}'s deck is reshuffled: every card back to its movement side.`, COMBAT_CITE.cycle.cite));
  }
  const weapon = r.kind === "weapon" || r.kind === "indirect";
  const rollsMade = legs !== undefined ? 2 : rolledRider ? 1 : 0;
  const next: AcesGame = rollsMade > 0 ? bumpRollCount({ ...game, sides, decks }, rollsMade) : { ...game, sides, decks };
  return addLog(
    withCombat({ ...next, sight: emptySheet() }, (c) => {
      const keepsForward = game.rules.rearTrade === true && r.rearTrade !== undefined && r.kind === "weapon";
      const rest = keepsForward
        ? { ...c, rearSpent: { ...(c.rearSpent ?? {}), [r.attackerId]: Math.max(0, r.rearTrade ?? 0) } }
        : { ...c, done: { ...c.done, [r.attackerId]: { weapon: weapon || c.rearSpent?.[r.attackerId] !== undefined, ov: r.ov ?? 0, ...(r.targetId && r.kind !== "none" ? { target: r.targetId } : {}) } } };
      if (pntSpent > 0 && targetUnit) rest.pntUsed = { ...(c.pntUsed ?? {}), [targetUnit.id]: (c.pntUsed?.[targetUnit.id] ?? 0) + pntSpent };
      delete rest.active;
      return rest;
    }),
    ...lines,
  );
}

// ---- Damage by hand and leaving the table --------------------------------------------------------------------------------------

/** Damage from something the page does not run (an emplacement, a support card, indirect fire): staged like any hit, applied in the End Phase (Aces p. 20). */
export function damageByHand(game: AcesGame, unitId: string, amount: number, critCheck: boolean, effect: "" | "jams" | "stops" = ""): AcesGame {
  const u = [...game.sides.player.units, ...game.sides.automated.units].find((x) => x.id === unitId);
  if (!u || !inPlay(u) || !Number.isInteger(amount) || amount < (effect === "" ? 1 : 0)) return game;
  const next = mapUnit(game, unitId, (x) => ({ ...x, play: stage(x.play, { damage: amount, ...(critCheck ? { critCheck: true } : {}), ...(effect === "jams" ? { jams: "attack" as const } : effect === "stops" ? { stops: true } : {}) }) }));
  return addLog(next, logLine(game, `${u.name} takes ${String(amount)} damage entered by hand${critCheck ? ", with a critical hit check" : ""}${effect === "jams" ? ", with interference for the next turn" : effect === "stops" ? ", with a shutdown for the next turn" : ""}, staged until the End Phase.`, COMBAT_CITE.support.cite));
}

/** A unit leaves the table by an escape edge: it is out of play, no longer scheduled to move, no longer a target, and counts toward a side having no units left (Aces pp. 16, 32). */
export function leaveTable(game: AcesGame, unitId: string): AcesGame {
  const u = [...game.sides.player.units, ...game.sides.automated.units].find((x) => x.id === unitId);
  const force = u ? forceOf(game, unitId) : undefined;
  if (!u || !force || !inPlay(u) || isEmplacement(u.card)) return game;
  const tokens = { ...game.tokens };
  if (tokens.moveFirst === unitId) delete tokens.moveFirst;
  if (tokens.moveLast === unitId) delete tokens.moveLast;
  const next = mapUnit({ ...game, tokens }, unitId, (x) => ({ ...x, play: { ...escape(x.play), staged: [] } }));
  // Mid Movement Phase, a unit that leaves before it moved counts as moved so the order of moving does not wait for it.
  const withMoved = withTurnState(next, (t) => (t.moved[force].includes(unitId) ? t : { ...t, moved: { ...t.moved, [force]: [...t.moved[force], unitId] } }));
  const cleared = combatOf(withMoved).active?.unitId === unitId ? withCombat(withMoved, (c) => { const rest = { ...c }; delete rest.active; return rest; }) : withMoved;
  return addLog(cleared, logLine(game, `${u.name} leaves the table.`, "Aces pp. 16, 32"));
}

// ---- Optional rules of Alpha Strike in an Aces game ----------------------------------------------------------------------------

const unitOf = (game: AcesGame, id: string): GameUnit | undefined => [...game.sides.player.units, ...game.sides.automated.units].find((u) => u.id === id);

/** A weapon attack with an Ammunition Feed Problem that has not jammed yet: it rolls 2D6 first (Companion p. 64). */
export const feedRisk = (u: GameUnit): boolean => u.play.quirks?.includes("ammo-feed") === true && u.play.feedJam === undefined && feedSpecial(u.card) !== null;

/** Rolls the ammunition feed of a unit about to fire; a jam counts for this attack already. */
export function rollFeed(game: AcesGame, unitId: string): AcesGame {
  const u = unitOf(game, unitId);
  if (!u || !feedRisk(u)) return game;
  const { play, event } = quirkRollOn(u.play, u.card, "ammo-feed", dice2d6(game, turnStateOf(game).rollCount));
  return addLog(bumpRollCount(mapUnit(game, unitId, (x) => ({ ...x, play }))), logLine(game, `${u.name}: ${event.text}`, event.cite));
}

/** Sets a unit's play state from a rule the page ran (a pilot ability used), with its line in the log. */
export const setUnitPlay = (game: AcesGame, unitId: string, play: GameUnit["play"], text: string, cite: string): AcesGame => {
  const u = unitOf(game, unitId);
  return u ? addLog(mapUnit(game, unitId, (x) => ({ ...x, play })), logLine(game, `${u.name}: ${text}`, cite)) : game;
};

/** Spends one use of a pilot's limited ability and says so in the log; unchanged when it is not ready. */
export function spendAbility(game: AcesGame, unitId: string, abilityId: string): AcesGame {
  const u = unitOf(game, unitId);
  const spas = u?.play.spas ?? [];
  const action = u ? spaActions(u.play, spas, game.turn).find((a) => a.id === abilityId) : undefined;
  return u && action?.ready ? setUnitPlay(game, unitId, spendSpa(u.play, spas, abilityId, game.turn), `${action.name} used.`, action.cite) : game;
}

/** The crew leaves its unit (optional, ASCE p. 161): it stands immobile, makes no attack, and counts as done if it was still to attack. */
export function abandonUnit(game: AcesGame, unitId: string): AcesGame {
  const u = unitOf(game, unitId);
  if (game.rules.ejection !== true || !u || !inPlay(u) || u.play.abandoned === true || u.flags.mountedIn || crewStays(u.play, u.card) !== null) return game;
  let count = turnStateOf(game).rollCount;
  const roll = (): number => dice2d6(game, count++);
  const { play, notes, left, stopped } = crewLeaves(u.play, u.card, u.skill, roll, u.selfDestruct !== undefined);
  const change = (x: GameUnit): GameUnit => {
    const next: GameUnit = { ...x, play };
    if (stopped) delete next.selfDestruct;
    return next;
  };
  let next = bumpRollCount(mapUnit(game, unitId, change), count - turnStateOf(game).rollCount);
  if (left && combatOf(next).active?.unitId === unitId) next = withCombat(next, (c) => { const rest = { ...c }; delete rest.active; return rest; });
  return addLog(next, ...notes.map((e) => logLine(game, `${u.name}: ${e.text}`, e.cite)));
}

/** Announces a self-destruct for this End Phase, or calls it off; it goes off in the End Phase after (optional, ASCE p. 162). */
export function toggleSelfDestruct(game: AcesGame, unitId: string): AcesGame {
  const u = unitOf(game, unitId);
  if (game.rules.ejection !== true || !u || !canSelfDestruct(u)) return game;
  const on = u.selfDestruct === undefined;
  return addLog(
    mapUnit(game, unitId, (x) => {
      const next = { ...x };
      if (on) next.selfDestruct = "announced";
      else delete next.selfDestruct;
      return next;
    }),
    logLine(game, `${u.name}: ${on ? "a self-destruct is announced; it goes off in the End Phase of next turn" : "the self-destruct is called off"}.`, ENGINE_EXPLOSION_CITE),
  );
}

/** A unit whose crew may set its engine to blow: on the ground, with a crew aboard, and not already armed (ASCE p. 162). */
export const canSelfDestruct = (u: GameUnit): boolean =>
  inPlay(u) && !["CI", "BA", "BD"].includes(u.card.type) && !isAero(u.card) && u.play.abandoned !== true && u.selfDestruct !== "armed" && !(canFly(u.card) && isAirborne(u.play, u.card));

/** An earthquake may still be rolled: the rule is on, nobody has moved this turn and none has struck it (ASCE p. 62). */
export function canQuake(game: AcesGame): boolean {
  const moved = turnStateOf(game).moved;
  const struck = [...game.sides.player.units, ...game.sides.automated.units].some((u) => u.play.environment?.quake !== undefined);
  return game.rules.earthquakes === true && (game.phase === "initiative" || game.phase === "movement") && moved.player.length + moved.automated.length === 0 && !struck;
}

/** Rolls an earthquake (optional, ASCE p. 62): its strength is kept on every unit for the turn, and at 8 or more each ground unit takes 1 damage now. */
export function earthquakeNow(game: AcesGame): AcesGame {
  if (!canQuake(game)) return game;
  let count = turnStateOf(game).rollCount;
  const from = count;
  const strength = dice2d6(game, count++);
  const roll = (kind?: RollKind): number => (kind === "d6" ? dice1d6(game, count++) : dice2d6(game, count++));
  const lines: GameLogLine[] = [logLine(game, earthquakeText(strength), asceCite(62))];
  const shake = (u: GameUnit): GameUnit => {
    const play = { ...u.play, environment: { ...(u.play.environment ?? {}), quake: strength } };
    if (strength < 8 || !inPlay(u) || u.flags.mountedIn || isAero(u.card) || (canFly(u.card) && isAirborne(u.play, u.card))) return { ...u, play };
    const hit = applyHitNow(play, u.card, 1, roll, u.skill, "aces");
    lines.push(logLine(game, `${u.name}: the quake does 1 damage.`, asceCite(62)), ...hit.events.map((e) => logLine(game, `${u.name}: ${e.text}`, e.cite)));
    return { ...u, play: hit.state };
  };
  const sides = { player: { ...game.sides.player, units: game.sides.player.units.map(shake) }, automated: { ...game.sides.automated, units: game.sides.automated.units.map(shake) } };
  return addLog(bumpRollCount(releaseFromDestroyed({ ...game, sides }), count - from), ...lines);
}

// ---- Edge (p. 24) --------------------------------------------------------------------------------------------------------------

/** Edge tokens a pilot has left: the pilot's rating at the start of the sortie, less those spent. */
export const edgeLeft = (u: GameUnit): number => u.edge ?? 0;
export const hasPilotEdge = (u: GameUnit): boolean => u.edge !== undefined;

export const mapUnit = (game: AcesGame, id: string, change: (u: GameUnit) => GameUnit): AcesGame => ({
  ...game,
  sides: { player: { ...game.sides.player, units: game.sides.player.units.map((u) => (u.id === id ? change(u) : u)) }, automated: { ...game.sides.automated, units: game.sides.automated.units.map((u) => (u.id === id ? change(u) : u)) } },
});

/** Spends Edge tokens from a unit's pilot for a named purpose; unchanged when the pilot has too few. */
export function spendEdge(game: AcesGame, unitId: string, count: number, purpose: string): AcesGame {
  const u = [...game.sides.player.units, ...game.sides.automated.units].find((x) => x.id === unitId);
  if (!u || count < 1 || edgeLeft(u) < count) return game;
  return addLog(
    mapUnit(game, unitId, (x) => ({ ...x, edge: edgeLeft(x) - count })),
    logLine(game, `${u.name}'s pilot spends ${String(count)} Edge: ${purpose}. ${String(edgeLeft(u) - count)} left.`, COMBAT_CITE.edge.cite),
  );
}

/** Add a pip to an attack roll after it is made: one Edge, once per Combat Phase for each pilot (p. 24). recordAttack spends it with the attack. */
export const canAddPip = (game: AcesGame, u: GameUnit): boolean => edgeLeft(u) >= 1 && !combatOf(game).pips.includes(u.id);

export function addPip(game: AcesGame, unitId: string): AcesGame {
  const u = [...game.sides.player.units, ...game.sides.automated.units].find((x) => x.id === unitId);
  if (!u || !canAddPip(game, u)) return game;
  return withCombat(spendEdge(game, unitId, 1, "an Edge pip on an attack roll"), (c) => ({ ...c, pips: [...c.pips, unitId] }));
}

// ---- The End Phase (p. 32) -----------------------------------------------------------------------------------------------------

export const END_STEPS = [
  { n: 1, title: "End Phase rules of the sortie" },
  { n: 2, title: "Apply damage" },
  { n: 3, title: "Heat" },
  { n: 4, title: "Check objectives and game end" },
  { n: 5, title: "Commander strategy decision" },
  { n: 6, title: "Next turn and waypoints" },
] as const;

/** The End Phase opens: the Combat Phase is closed (p. 32). */
export function startEnd(game: AcesGame): AcesGame {
  return addLog({ ...game, phase: "end", sight: emptySheet() }, logLine(game, "Combat Phase ends. End Phase.", COMBAT_CITE.end.cite));
}

const hashOf = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

export interface EndRoll {
  kind: RollKind | undefined;
  value: number;
  /** The number was typed or rerolled, not drawn from the seed. */
  set: boolean;
}

export interface EndUnitReport {
  id: string;
  name: string;
  /** Damage waiting to be applied. */
  staged: number;
  before: { armor: number; structure: number; heat: number; shutdown: boolean };
  after: { armor: number; structure: number; heat: number; shutdown: boolean; destroyed: boolean };
  events: PlayEvent[];
  rolls: EndRoll[];
  /** The unit is crippled once the damage is applied (and was not before). */
  newlyCrippled: boolean;
  /** Forced withdrawal now applies to it. */
  withdraws: boolean;
  restarted: boolean;
}

/** One unit's End Phase worked out on a copy: the dice are typed or rerolled results by place, else drawn from the seed. */
function endOne(game: AcesGame, u: GameUnit): { state: GameUnit["play"]; events: PlayEvent[]; rolls: EndRoll[] } {
  const end = endOf(game);
  const set = end.rolls[u.id] ?? {};
  const rolls: EndRoll[] = [];
  const roll = (kind?: RollKind): number => {
    const slot = rolls.length;
    const typed = set[String(slot)];
    // One die for prototype CASE and the coolant flushes, 2D6 for everything else.
    const value = kind === "d6" ? Math.min(6, typed ?? dice1d6(game, slot + (hashOf(u.id) % 9973))) : Math.max(2, typed ?? dice2d6(game, slot, hashOf(u.id)));
    rolls.push({ kind, value, set: typed !== undefined });
    return value;
  };
  const done = combatOf(game).done[u.id];
  const choice = end.heatChoices?.[u.id] ?? {};
  const result = applyEndPhase(u.play, u.card, {
    roll,
    variant: "aces",
    skill: u.skill,
    attacked: done?.weapon === true,
    overheat: done?.ov ?? 0,
    ...(choice.inWater === true ? { inWater: true } : {}),
    ...(choice.deliberate === true && canOverheatOnPurpose(u) ? { deliberate: true } : {}),
    ...(choice.flush === true ? { flush: true } : {}),
    turn: game.turn,
  });
  if (game.rules.ejection !== true) return { state: result.state, events: result.events, rolls };
  const events = [...result.events];
  // The crew of a 'Mech or fighter lost to an Ammo Hit gets out on its own (ASCE p. 161).
  if (result.state.destroyed && events.some((e) => e.id === "ammo") && ejects(u.card) && u.play.abandoned !== true && u.play.quirks?.includes("no-ejection") !== true) events.push({ id: "auto-eject", text: CREW_TEXT, cite: EJECTION_CITE });
  if (u.selfDestruct !== "armed" || result.state.destroyed || result.state.escaped || result.state.dead === true) return { state: result.state, events, rolls };
  events.push({ id: "self-destruct", text: `Self-destruct. ${blastText(u.card)} Enter it by hand on the units it reaches.`, cite: ENGINE_EXPLOSION_CITE });
  return { state: { ...result.state, destroyed: true }, events, rolls };
}

/** A 'Mech that tracks heat may overheat on purpose by 1 in the End Phase, to wake its TSM for one (ASCE p. 53). */
export const canOverheatOnPurpose = (u: Pick<GameUnit, "card" | "play">): boolean =>
  (u.card.type === "BM" || u.card.type === "IM") && tracksHeat(u.card) && !u.play.shutdown && !u.play.destroyed;

/** A unit that can still flush coolant: it has RHS or ECS and the system has not failed (ASCE pp. 88-89). */
export const canFlush = (u: Pick<GameUnit, "card" | "play">): boolean => u.play.flushSpent !== true && u.card.specials.some((s) => s.code === "RHS" || s.code === "ECS");

/** Sets a unit's End Phase heat choice (water, deliberate overheat, coolant flush) before the damage and heat are applied. */
export function setHeatChoice(game: AcesGame, unitId: string, choice: HeatChoice): AcesGame {
  return withEnd(game, (e) => {
    const was = e.heatChoices?.[unitId] ?? {};
    const next = { ...was, ...choice };
    const clean = { ...(next.inWater === true ? { inWater: true } : {}), ...(next.deliberate === true ? { deliberate: true } : {}), ...(next.flush === true ? { flush: true } : {}) };
    const rest = { ...(e.heatChoices ?? {}) };
    if (Object.keys(clean).length === 0) delete rest[unitId];
    else rest[unitId] = clean;
    return { ...e, heatChoices: rest };
  });
}

/** Every unit in play as the End Phase would leave it, without changing the game. */
export function previewEnd(game: AcesGame): EndUnitReport[] {
  const rule = game.rules.forcedWithdrawal;
  return (["player", "automated"] as const).flatMap((force) =>
    game.sides[force].units
      .filter(inPlay)
      .map((u) => {
        const { state, events, rolls } = endOne(game, u);
        const was = crippled(u.play, u.card, "aces");
        const now = crippled(state, u.card, "aces");
        const applies = rule === "both" || (rule === "automated" && force === "automated");
        return {
          id: u.id,
          name: u.name,
          staged: u.play.staged.reduce((s, h) => s + h.damage, 0),
          before: { armor: u.play.armor, structure: u.play.structure, heat: u.play.heat, shutdown: u.play.shutdown },
          after: { armor: state.armor, structure: state.structure, heat: state.heat, shutdown: state.shutdown, destroyed: state.destroyed },
          events,
          rolls,
          newlyCrippled: now && !was && !state.destroyed,
          withdraws: applies && withdraws(state, u.card, "aces") && !u.flags.withdrawing,
          restarted: events.some((e) => e.id === "restart"),
        };
      }),
  );
}

/** Types a result for one of a unit's critical hit or motive checks (2 to 12), or clears it to go back to the seeded roll. */
export const setEndRoll = (game: AcesGame, unitId: string, slot: number, value: number | undefined): AcesGame =>
  withEnd(game, (e) => {
    const unitRolls = { ...(e.rolls[unitId] ?? {}) };
    if (value !== undefined && Number.isInteger(value) && value >= 1 && value <= 12) unitRolls[String(slot)] = value;
    else delete unitRolls[String(slot)];
    return { ...e, rolls: { ...e.rolls, [unitId]: unitRolls } };
  });

/** Edge reroll of a critical hit or motive check: one Edge, one reroll for each check; the new result stands (p. 24). */
export function rerollWithEdge(game: AcesGame, unitId: string, slot: number, what: "critical hit" | "motive systems damage" | "crew survival" | "hull breach" | "Control" | "design quirk" | "1D6"): AcesGame {
  const e = endOf(game);
  if ((e.rerolled[unitId] ?? []).includes(slot)) return game;
  const spent = spendEdge(game, unitId, 1, `reroll a ${what} roll`);
  if (spent === game) return game;
  const value = what === "1D6" ? dice1d6(game, e.drawn + (hashOf(`${unitId}:${String(slot)}`) % 9973)) : dice2d6(game, e.drawn, hashOf(`${unitId}:${String(slot)}`));
  return withEnd(spent, (x) => ({ ...x, drawn: x.drawn + 1, rolls: { ...x.rolls, [unitId]: { ...(x.rolls[unitId] ?? {}), [String(slot)]: value } }, rerolled: { ...x.rerolled, [unitId]: [...(x.rerolled[unitId] ?? []), slot] } }));
}

export const setEndStep = (game: AcesGame, step: number): AcesGame => withEnd(game, (e) => ({ ...e, step }));

const critsTaken = (play: GameUnit["play"]): number => play.crits.engine + play.crits.fireControl + play.crits.weapon + play.moveHits.length;

/** The end of a mode change: a critical hit taken in it fails the change; otherwise the new card comes into play with the damage,
 * heat and critical hits carried over (rules/as-table.ts carryDamage), and the unit's name shows its new mode. */
function finishModeChange(game: AcesGame, ended: GameUnit, before: GameUnit, lines: GameLogLine[]): GameUnit {
  const to = before.changing;
  const out: GameUnit = { ...ended };
  delete out.changing;
  if (!to || ended.play.destroyed || ended.play.escaped) return out;
  if (critsTaken(ended.play) > critsTaken(before.play)) {
    lines.push(logLine(game, `${before.name}: the mode change fails; a critical hit during the change leaves it in its old mode.`, MODE_CHANGE_CITE));
    return out;
  }
  const oldName = before.mode ?? before.modes?.find((m) => m.own)?.name ?? "";
  const newName = to.name;
  const name = oldName && before.name.includes(`(${oldName})`) ? before.name.replace(`(${oldName})`, `(${newName})`) : newName ? `${before.name} (${newName})` : before.name;
  const play = carryDamage(ended.play, before.card, to.card);
  lines.push(logLine(game, `${before.name} changes mode: it now plays as ${name}, with its damage carried over.${play.destroyed ? " The damage carried over leaves it no structure: destroyed." : ""}`, MODE_CHANGE_CITE));
  const next: GameUnit = { ...out, card: structuredClone(to.card), name, play };
  if (to.own) delete next.mode;
  else next.mode = newName;
  return next;
}

const MODE_CHANGE_CITE = "Salvage Rights Archive Team: Transformable Units, section 10.1";

/** Step 2 and 3: the staged damage, critical hits and heat are applied to every unit, forced withdrawal is set for crippled units, and the heat report is kept for step 3. */
export function applyEnd(game: AcesGame): AcesGame {
  const reports = previewEnd(game);
  const byId = new Map(reports.map((r) => [r.id, r]));
  const lines: GameLogLine[] = [];
  const apply = (u: GameUnit): GameUnit => {
    const r = byId.get(u.id);
    if (!r) return u;
    const { state } = endOne(game, u);
    const flags = r.withdraws ? { ...u.flags, withdrawing: true as const } : u.flags;
    const ended: GameUnit = { ...u, play: state, flags };
    if (u.selfDestruct !== undefined) {
      if (state.destroyed || state.escaped || state.dead === true) delete ended.selfDestruct;
      else ended.selfDestruct = "armed";
    }
    return u.changing ? finishModeChange(game, ended, u, lines) : ended;
  };
  const sides = { player: { ...game.sides.player, units: game.sides.player.units.map(apply) }, automated: { ...game.sides.automated, units: game.sides.automated.units.map(apply) } };
  for (const r of reports) {
    if (r.staged > 0) lines.push(logLine(game, `${r.name} takes ${String(r.staged)} damage: Armor ${String(r.before.armor)} to ${String(r.after.armor)}, Structure ${String(r.before.structure)} to ${String(r.after.structure)}.`, COMBAT_CITE.staged.cite));
    for (const e of r.events) lines.push(logLine(game, `${r.name}: ${e.text}`, e.cite));
    if (r.after.destroyed && !r.events.some((e) => e.id === "destroyed")) lines.push(logLine(game, `${r.name} is destroyed.`, COMBAT_CITE.staged.cite));
    if (r.newlyCrippled) lines.push(logLine(game, `${r.name} is crippled.`, "Aces p. 8"));
    if (r.withdraws) lines.push(logLine(game, `${r.name} is crippled and the game uses forced withdrawal, so it withdraws.`, COMBAT_CITE.end.cite));
  }
  const heat = reports.filter((r) => !r.after.destroyed).map((r) => ({ id: r.id, name: r.name, from: r.before.heat, to: r.after.heat, shutdown: r.after.shutdown, restarted: r.restarted }));
  return addLog(releaseFromDestroyed(withEnd({ ...game, sides }, (e) => ({ ...e, step: 3, heat }))), ...lines);
}

// ---- Step 4: objectives and game end -------------------------------------------------------------------------------------------

export interface GameEndCheck {
  ended: boolean;
  reasons: { id: NonNullable<AcesGame["over"]>["reason"]; text: string }[];
}

/** Does the sortie end now: the last turn just ended, the players say the objectives are complete, or a side has nothing left on the table (p. 32). */
export function endCheck(game: AcesGame): GameEndCheck {
  const reasons: GameEndCheck["reasons"] = [];
  if (game.turnLimit !== undefined && game.turn >= game.turnLimit) reasons.push({ id: "turn-limit", text: `Turn ${String(game.turn)} was the last turn.` });
  if (endOf(game).objectivesComplete) reasons.push({ id: "objectives", text: "The objectives are complete and the sortie ends now." });
  for (const f of ["player", "automated"] as const) {
    if (game.sides[f].units.length > 0 && !game.sides[f].units.some(inPlay)) reasons.push({ id: "empty-side", text: `${f === "player" ? "Your force" : "The automated force"} has no units left on the table.` });
  }
  return { ended: reasons.length > 0, reasons };
}

export const setObjectivesComplete = (game: AcesGame, on: boolean): AcesGame => withEnd(game, (e) => ({ ...e, objectivesComplete: on }));
export const setTurnLimit = (game: AcesGame, limit: number | undefined): AcesGame => {
  const rest = { ...game };
  delete rest.turnLimit;
  return limit !== undefined && Number.isInteger(limit) && limit >= game.turn ? { ...rest, turnLimit: limit } : rest;
};

/** The game is over: why, in which turn. */
export function finishGame(game: AcesGame, reason: NonNullable<AcesGame["over"]>["reason"]): AcesGame {
  const words = { "turn-limit": "the last turn ended", objectives: "the objectives are complete", "empty-side": "a side has no units left", ended: "the players ended it" } as const;
  return addLog({ ...game, phase: "over", over: { reason, turn: game.turn }, sight: emptySheet() }, logLine(game, `The sortie ends: ${words[reason]}.`, COMBAT_CITE.end.cite));
}

// ---- Step 5: the strategy decision ---------------------------------------------------------------------------------------------

export function strategyContext(game: AcesGame, records: TurnRecords): StrategyContext {
  const command = currentCommand(game, records);
  return {
    phase: "strategy",
    ...(command ? { command } : {}),
    allies: game.sides.automated.units.map(toTable),
    enemies: game.sides.player.units.map(toTable),
    ...(game.rules.bigTable48 ? { bigTable48: true } : {}),
  };
}

/** Takes the command card the strategy decision named and puts it on top; no match keeps the current one (p. 21). Says whether the card was found. */
export function applyStrategy(game: AcesGame, records: TurnRecords, decision: StrategyDecision): { game: AcesGame; found: boolean } {
  const next = (g: AcesGame): AcesGame => withEnd({ ...g, sight: emptySheet() }, (e) => ({ ...e, step: 6, strategy: { row: decision.row, letter: decision.letter } }));
  if (decision.letter === null) return { game: addLog(next(game), logLine(game, "No strategy row holds: the command card stays for another turn.", COMBAT_CITE.strategy.cite)), found: true };
  const card = records.commands.find((c) => game.command.cardIds.includes(c.id) && c.letter === decision.letter);
  if (!card) return { game: addLog(next(game), logLine(game, `Strategy row ${String((decision.row ?? 0) + 1)} holds: take command card ${decision.letter}. It is not recorded here, so put it on top yourself.`, COMBAT_CITE.strategy.cite)), found: false };
  const changed = card.id !== game.command.current;
  const g = { ...game, command: { ...game.command, current: card.id } };
  return { game: addLog(next(g), logLine(game, `Strategy row ${String((decision.row ?? 0) + 1)} holds: ${changed ? `command card ${decision.letter} goes on top` : `command card ${decision.letter} stays on top`}.`, COMBAT_CITE.strategy.cite)), found: true };
}

// ---- Step 6: the next turn -----------------------------------------------------------------------------------------------------

/** The waypoints on the turn track in the space the Initiative token enters, oldest first (p. 32). */
export const waypointsOn = (game: AcesGame, turn: number): AcesGame["waypoints"] => game.waypoints.filter((w) => w.turn === turn && !w.done);

export const markWaypoint = (game: AcesGame, letter: string, done: boolean): AcesGame => ({ ...game, waypoints: game.waypoints.map((w) => (w.letter === letter ? { ...w, done } : w)) });

/** Moves the Initiative token on: the next turn's Initiative Phase, nobody has moved, the tokens are discarded, last turn's winner kept for its -2. */
export function nextTurn(game: AcesGame): AcesGame {
  const turn = game.turn + 1;
  // An earthquake lasts one turn (ASCE p. 62).
  const fresh = (u: GameUnit): GameUnit => {
    const play = { ...u.play, moved: null };
    if (play.environment?.quake !== undefined) {
      const { quake: _quake, ...calm } = play.environment;
      void _quake;
      if (Object.keys(calm).length > 0) play.environment = calm;
      else delete play.environment;
    }
    return { ...u, play };
  };
  return addLog(
    {
      ...game,
      turn,
      phase: "initiative",
      tokens: {},
      sight: emptySheet(),
      sides: { player: { ...game.sides.player, units: game.sides.player.units.map(fresh) }, automated: { ...game.sides.automated, units: game.sides.automated.units.map(fresh) } },
    },
    { turn, text: `Turn ${String(turn)} begins.`, cite: COMBAT_CITE.end.cite },
  );
}

// ---- The finished game ---------------------------------------------------------------------------------------------------------

export interface SideSummary {
  units: number;
  inPlay: number;
  destroyed: number;
  escaped: number;
  crippled: number;
  pvStarted: number;
  pvLost: number;
  pvLeft: number;
}

export interface GameSummary {
  turns: number;
  reason: string;
  player: SideSummary;
  automated: SideSummary;
}

const sideSummary = (units: readonly GameUnit[]): SideSummary => {
  const left = units.filter(inPlay);
  return {
    units: units.length,
    inPlay: left.length,
    destroyed: units.filter((u) => u.play.destroyed).length,
    escaped: units.filter((u) => u.play.escaped).length,
    crippled: left.filter((u) => crippled(u.play, u.card, "aces")).length,
    pvStarted: units.reduce((s, u) => s + u.pv, 0),
    pvLost: units.filter((u) => u.play.destroyed).reduce((s, u) => s + u.pv, 0),
    pvLeft: left.reduce((s, u) => s + u.pv, 0),
  };
};

const OVER_WORDS = { "turn-limit": "The last turn ended.", objectives: "The objectives were complete.", "empty-side": "A side had no units left.", ended: "The players ended the game." } as const;

export const summarize = (game: AcesGame): GameSummary => ({
  turns: game.over?.turn ?? game.turn,
  reason: game.over ? OVER_WORDS[game.over.reason] : "",
  player: sideSummary(game.sides.player.units),
  automated: sideSummary(game.sides.automated.units),
});

/** With the REAR trade: the damage a unit's forward attack loses this turn for the REAR attack it made, or 0. */
export const rearCut = (game: AcesGame, unitId: string): number => combatOf(game).rearSpent?.[unitId] ?? 0;

/** With the REAR trade: the unit already fired REAR this turn and has only its forward attack left. */
export const firedRear = (game: AcesGame, unitId: string): boolean => combatOf(game).rearSpent?.[unitId] !== undefined;
