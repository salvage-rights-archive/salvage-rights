// The Aces game record and its setup: two sides of Alpha Strike units whose card values are copied in, a deck for each automated
// unit, the command deck and its start card, objectives, waypoints, support cards, the rules switches and the undo snapshots. Pure;
// nothing here throws on a record it does not understand. Book: the Aces rulebook (printed page = index) pp. 10, 31, 38-39 and the
// Scouring Sands campaign book p. 20 (printed page = PDF index + 1), all read against the page images 2026-11-25 (checked: "page").
import { modeChoices } from "./as-modes";
import type { TableMode } from "./as-table";
import { ACES_LETTERS } from "../data/aces-vocab";
import type { CommandLetter } from "../data/aces-vocab";
import { clampSkill, skillAdjustedPv } from "./as-force";
import type { AsForce } from "./as-force";
import { newPlayState } from "./as-play";
import { quirkIds } from "./as-quirks";
import { spaIds } from "./as-spa";
import type { Atmosphere } from "./atmosphere";
import type { Autorotation } from "./as-play";
import type { PlayState } from "./as-play";
import type { Environment } from "./as-environment";
import type { AsCard, AsUnit } from "./as-unit";
import { unitTitle } from "./as-unit";
import type { AcesCard, CommandCard } from "./aces-card";
import { deckKey, toDeckCard } from "./aces-card";
import { buildDecks } from "./aces-deck";
import type { DeckState } from "./aces-deck";
import { emptySheet } from "./aces-resolve";
import type { SightSheet } from "./aces-resolve";

export const ACES_GAME_CITE = {
  setup: { cite: "Aces pp. 10, 31", checked: "page" },
  decks: { cite: "Aces p. 39; Scouring Sands p. 20", checked: "page" },
  difficulty: { cite: "Aces p. 38", checked: "page" },
  emplacement: { cite: "Aces pp. 6, 31", checked: "page" },
  allies: { cite: "Aces p. 38", checked: "page" },
} as const;

/** What the players say about one unit before the End Phase heat step: it stands in water, overheats on purpose, or flushes coolant. */
export interface HeatChoice {
  inWater?: boolean;
  deliberate?: boolean;
  /** It flushes coolant with its RHS or ECS (ASCE pp. 88-89). */
  flush?: boolean;
}

export interface AcesRules {
  /** The Aces way of moving unequal numbers of units (p. 6); on by default. */
  frontLoaded: boolean;
  /** Alpha Strike's optional Multiple Attack Rolls (Quick-Start p. 21); off by default. */
  multipleAttackRolls: boolean;
  /** Forced withdrawal is a special rule a sortie turns on (p. 16): off, for automated units only, or for both sides. */
  forcedWithdrawal: "none" | "automated" | "both";
  /** -2 Initiative for last turn's winner. Always applies in a campaign sortie; a switch in a single game (p. 32). */
  lastWinnerPenalty: boolean;
  /** The 48" table option for ideal colours (p. 12). */
  bigTable48: boolean;
  /** An Aces game uses the Aces vehicle critical and motive tables (p. 4). */
  acesVehicleTables: true;
  /** The air the game is played in (rules/atmosphere.ts); absent is standard. Copied onto every unit's play state at setup. */
  atmosphere?: Atmosphere;
  /** The conditions the game is played in (ASCE pp. 58-64, rules/as-environment.ts); absent is fair weather. Copied onto every unit at setup. */
  environment?: Environment;
  /** The team's optional Autorotation house rule (docs/house-rule-autorotation.md); absent is off. Copied onto every unit at setup. */
  autorotation?: Autorotation;
  /** Optional Critical Success and Failure (Alpha Strike Companion p. 18): a natural 12 always hits, a natural 2 always misses. Absent is off. */
  criticalRolls?: boolean;
  /**
   * Optional REAR trade (Alpha Strike Companion p. 19): a unit that fires REAR may still attack forward the same turn, its forward damage
   * cut by what the REAR weapons would deal, before Overheat. Absent or off: the Aces way, no forward attack after a REAR attack.
   */
  rearTrade?: boolean;
  /** Optional Extreme range, 42" to 60", and with it Horizon range, beyond 60" for ground units (ASCE p. 163). Absent is off. */
  extremeRange?: boolean;
  horizonRange?: boolean;
  /** Optional Ejection and Abandoning Units, and Intentional Engine Explosions (ASCE pp. 161-162). Absent is off. */
  ejection?: boolean;
  /** Optional earthquakes (ASCE p. 62): the players may roll one before anyone moves. Absent is off. */
  earthquakes?: boolean;
  /** The units' design quirks count (Alpha Strike Companion pp. 59-67). Absent: they are shown but change nothing. */
  quirks?: boolean;
  /** The pilot abilities given in force building count, for both sides (ASCE pp. 92-101). Absent: they do not. */
  pilotAbilities?: boolean;
}

/** The optional rules above, in the order a set-up page lists them. */
export const ACES_OPTIONS = [
  { id: "extremeRange", label: "Extreme range: 42\" to 60\", +6 to hit, 1 less damage than Long (optional, ASCE p. 163)" },
  { id: "horizonRange", label: "Horizon range as well: beyond 60\", +8 to hit, half the Long damage, ground units only (optional, ASCE p. 163)" },
  { id: "ejection", label: "Ejection and self-destruct: a crew may leave its unit or blow it up (optional, ASCE pp. 161-162)" },
  { id: "earthquakes", label: "Earthquakes: you may roll one before anyone moves (optional, ASCE p. 62)" },
  { id: "quirks", label: "Design quirks of the units count (optional, Alpha Strike Companion pp. 59-67)" },
  { id: "pilotAbilities", label: "Pilot abilities given in force building count, for both sides (ASCE pp. 92-101)" },
] as const satisfies readonly { id: keyof AcesRules; label: string }[];
export type AcesOption = (typeof ACES_OPTIONS)[number]["id"];

/** The rules with one of those options on or off. Horizon range needs Extreme range, so they come and go together. */
export function withOption<T extends Partial<AcesRules>>(rules: T, id: AcesOption, on: boolean): T {
  const next = { ...rules };
  if (on) next[id] = true;
  else delete next[id];
  if (id === "horizonRange" && on) next.extremeRange = true;
  if (id === "extremeRange" && !on) delete next.horizonRange;
  return next;
}

export const DEFAULT_RULES: AcesRules = { frontLoaded: true, multipleAttackRolls: false, forcedWithdrawal: "none", lastWinnerPenalty: true, bigTable48: false, acesVehicleTables: true };

/** One unit in the game. `card` is a snapshot of the Alpha Strike card at setup, so a roster edit never touches a running game. */
export interface GameUnit {
  /** Unique within the game (a roster unit can be fielded twice). */
  id: string;
  /** The roster unit it was copied from. */
  unitId: string;
  name: string;
  card: AsCard;
  skill: number;
  /** Fixed at setup. A Skill change made as a difficulty aid does not recalculate it (p. 38). */
  pv: number;
  pilot?: string;
  pilotId?: string;
  edge?: number;
  /** The key of the deck it plays by; absent for a unit without one (an emplacement, a unit on the player's side, a deck not chosen yet). */
  deck?: string;
  play: PlayState;
  /** A transformable (CONV) unit's modes, its own card first, kept from setup so a saved game needs nothing else. */
  modes?: TableMode[];
  /** The mode it plays in now, by name; absent while it is in its own card's mode. */
  mode?: string;
  /** A mode change under way this turn (docs/fan-tro-transformables.md section 10.1); the End Phase swaps the card. */
  changing?: TableMode;
  /** A self-destruct: announced for this End Phase, or armed at the last one and due at this one (ASCE p. 162). */
  selfDestruct?: "announced" | "armed";
  flags: {
    withdrawing?: true;
    fleeing?: true;
    automated?: true;
    /** The sortie names this automated unit as pursuing its movement objective (Aces p. 17). */
    moveObjective?: true;
    /** The sortie names this unit or building as the destroy objective (Aces p. 17). */
    destroyObjective?: true;
    /** Mounted on this transport (game-unit id): out of Initiative, movement and combat until it dismounts (Aces p. 5). */
    mountedIn?: string;
  };
}

export interface GameSide {
  forceId?: string;
  units: GameUnit[];
  commanderUnitId?: string;
}

export interface Waypoint {
  letter: string;
  turn?: number;
  unitId?: string;
  done: boolean;
}

export interface GameLogLine {
  turn: number;
  text: string;
  cite?: string;
}

export const UNDO_LIMIT = 20;

export type ForceName = "player" | "automated";

/**
 * Where this turn's Initiative and Movement Phases stand. It belongs to one turn: when `turn` is not the game's turn it is read as
 * a fresh one, so the End Phase need only move the turn on (rules/aces-turn.ts keeps it).
 */
export interface TurnState {
  turn: number;
  /** The command card's Initiative orders have been carried out (tokens, withdrawal, the roll's modifier). */
  ordersApplied?: boolean;
  /** Added to the automated force's Initiative roll by the command card's orders. */
  modifier: number;
  /** The 2D6 of each force, rolled by us or typed in; before any modifier. */
  rolls: { player?: number; automated?: number };
  /** How many dice rolls we have made this turn, so each one is a new draw from the game's seed. */
  rollCount: number;
  /** The Movement Phase's order, fixed when it begins; each step is one force moving some units. */
  schedule?: { side: ForceName; count: number }[];
  /** Game-unit ids in the order they moved, by force. */
  moved: { player: string[]; automated: string[] };
  /** The automated unit whose activation is open, and the movement filters the players have ticked off. */
  active?: { unitId: string; ticked: string[] };
  /** The distances typed during the last activation, to prefill the next. */
  lastDistances: Record<string, number>;
  /** The Combat Phase: who has attacked, the open automated attack, Edge pips used (rules/aces-combat.ts). */
  combat?: CombatState;
  /** The End Phase: the step now open and the dice it has used (rules/aces-combat.ts). */
  end?: EndState;
}

/** The Combat Phase of one turn (Aces pp. 18-20). */
export interface CombatState {
  /** Units that have made their attack, or been settled with none, by game-unit id: whether it was a weapon attack and the Overheat used (it cools in the End Phase unless it fired). */
  done: Record<string, { weapon: boolean; ov: number; target?: string }>;
  /** The automated unit whose attack is open, and the terrain the players have set for attacks on each enemy. */
  active?: { unitId: string; terrain: Record<string, string[]> };
  /** Pilots who have added a pip to an attack roll this phase: once a Combat Phase (p. 24). */
  pips: string[];
  /** PNT defensive points spent this turn, by target unit id (ASCE pp. 87-88, errata v7.02). */
  pntUsed?: Record<string, number>;
  /** With the REAR trade: units that fired REAR this turn and keep their forward attack, with the damage that attack loses (Companion p. 19). */
  rearSpent?: Record<string, number>;
  /** Waypoint each unit has scanned this turn, by unit id (Aces p. 24: one Waypoint a turn). */
  scanned?: Record<string, string>;
  /** The support step after the units attack: the Battlefield Support cards played this turn, and whether the players have closed it (pp. 20-21). */
  support?: { resolved: { card: string; target: string; hit: boolean }[]; closed?: boolean };
}

/** The End Phase of one turn: the six steps of p. 32. */
export interface EndState {
  /** The step now open, 1 to 6. */
  step: number;
  /** Rolls typed or rerolled for a unit's critical hit and motive checks, by unit then the check's place in the order they are asked. */
  rolls: Record<string, Record<string, number>>;
  /** The checks an Edge token has already rerolled, by unit (one token a check, p. 24). */
  rerolled: Record<string, number[]>;
  /** Dice we have rolled this phase, so every roll is a new draw from the game's seed. */
  drawn: number;
  /** The heat step's report, kept once the damage has been applied. */
  heat?: { id: string; name: string; from: number; to: number; shutdown: boolean; restarted: boolean }[];
  /** Heat choices the players set before the damage is applied, by unit: it stands in water 1" deep or more (sheds 1 heat), or a
   * 'Mech overheats on purpose by 1 (ASCE p. 53). */
  heatChoices?: Record<string, HeatChoice>;
  /** The players say the sortie's objectives are complete and it ends now. */
  objectivesComplete?: boolean;
  /** The strategy row that held and the card taken, kept when the step is done. */
  strategy?: { row: number | null; letter: string | null };
}

export interface AcesGame {
  schema: 1;
  kind: "aces-game";
  id: string;
  name: string;
  seed: number;
  createdAt: string;
  rules: AcesRules;
  sides: { player: GameSide; automated: GameSide };
  /** The commander's cards sorted A-E and the one on top. Empty when no command deck was chosen. */
  command: { commander?: string; cardIds: string[]; current?: string };
  decks: DeckState;
  supports: { cardId: string; used: boolean }[];
  /** Our own short labels for what the sortie asks of the automated force. */
  objectives: { movement?: string; destroy?: string[] };
  waypoints: Waypoint[];
  turn: number;
  phase: "setup" | "initiative" | "movement" | "combat" | "end" | "over";
  /** The totals (rolls with every modifier) and the winner; `turn` is the turn it was decided in and `previous` the turn before's winner, for the -2. */
  initiative?: { player: number; automated: number; winner: "player" | "automated"; turn?: number; previous?: "player" | "automated" };
  tokens: { moveFirst?: string; moveLast?: string };
  /** The last turn of the sortie, when it has one: it ends when that turn's End Phase is done (p. 32). */
  turnLimit?: number;
  /** Set when the game is over: why, and in which turn. */
  over?: { reason: "turn-limit" | "objectives" | "empty-side" | "ended"; turn: number };
  /** What the players have answered during the open activation or Initiative orders. */
  sight: SightSheet;
  turnState?: TurnState;
  log: GameLogLine[];
  /** Compact snapshots of the game before each change, newest last. */
  undo: string[];
  campaign?: { campaignId: string; sortie: string };
}

// ---- Which deck a unit plays by ---------------------------------------------------------------------------------------------------

export interface DeckChoice {
  /** The key of the deck, null when the unit has none or the players must choose. */
  key: string | null;
  /** `chosen`: the deck the rules point to is recorded; `fallback`: its subtype deck is not, so the role deck stands in; `ask`: nothing recorded fits; `none`: an emplacement. */
  status: "chosen" | "fallback" | "ask" | "none";
  /** The deck the rules point to, recorded or not. */
  wanted: string;
  cite: string;
}

/** An armed building: a BD card or one marked IMMOBILE (Aces p. 6). */
export const isEmplacement = (card: AsCard): boolean => card.type === "BD" || card.specials.some((s) => s.code === "IMMOBILE");

const HOVER_MODES = ["h", "w"];
const HOVER_TYPES = ["CV", "SV", "CI"];
const INFANTRY_TYPES = ["CI", "BA"];

/** The subtype the rules point to for a card, with its page (Aces p. 39; Scouring Sands p. 20). */
function subtypeOf(card: AsCard): { subtype: string; cite: string } | undefined {
  if (HOVER_TYPES.includes(card.type) && card.move.some((m) => HOVER_MODES.includes(m.mode))) return { subtype: "Hover", cite: "Scouring Sands p. 20" };
  if (INFANTRY_TYPES.includes(card.type)) return { subtype: "Infantry", cite: "Aces p. 39" };
  if (card.specials.some((s) => s.code === "JMPS")) return { subtype: "JMPS", cite: "Scouring Sands p. 20" };
  return undefined;
}

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * The default deck for a unit: its role plus the subtype its movement points to (hover or wheeled, infantry, strong jump jets);
 * the role deck when the subtype deck is not recorded; otherwise the players choose. Only decks the player has recorded count
 * (`recorded` holds their keys). An emplacement has no deck (p. 31).
 */
export function defaultDeck(card: AsCard, recorded: readonly string[]): DeckChoice {
  const have = (key: string): string | undefined => recorded.find((r) => same(r, key));
  if (isEmplacement(card)) return { key: null, status: "none", wanted: "", cite: ACES_GAME_CITE.emplacement.cite };
  const role = card.role?.trim() ?? "";
  if (role === "") return { key: null, status: "ask", wanted: "", cite: ACES_GAME_CITE.decks.cite };
  const sub = subtypeOf(card);
  const wanted = sub ? `${role} (${sub.subtype})` : role;
  const cite = sub ? sub.cite : "Aces p. 39";
  const exact = have(wanted);
  if (exact) return { key: exact, status: "chosen", wanted, cite };
  const plain = have(role);
  if (plain) return { key: plain, status: sub ? "fallback" : "chosen", wanted, cite };
  return { key: null, status: "ask", wanted, cite };
}

/** The keys of the decks a player has recorded, one each, in order. */
export const recordedDecks = (cards: readonly AcesCard[]): string[] => [...new Set(cards.map(deckKey))].sort((a, b) => a.localeCompare(b));

// ---- Setup -------------------------------------------------------------------------------------------------------------------------

export interface SetupUnit {
  unitId: string;
  name: string;
  card: AsCard;
  skill: number;
  /** A campaign pilot's Skill does not change PV (p. 31): give the printed PV here. */
  pv?: number;
  pilot?: string;
  pilotId?: string;
  edge?: number;
  /** An automated ally on the player's side gets a deck too (p. 38). */
  automated?: boolean;
  /** A deck key the players chose, or null for none. Left out, the default decides. */
  deck?: string | null;
  /** A transformable unit's modes (rules/as-modes.ts), its own card first. */
  modes?: TableMode[];
  /** Its design quirks and its pilot's abilities, by id; they reach play only in a game that counts them. */
  quirks?: string[];
  spas?: string[];
}

export interface SetupSide {
  forceId?: string;
  units: SetupUnit[];
  /** Position in `units` of the force commander. */
  commander?: number;
}

export interface GameSetup {
  id: string;
  name: string;
  seed: number;
  at: string;
  player: SetupSide;
  automated: SetupSide;
  /** The player's recorded behaviour cards. */
  cards: readonly AcesCard[];
  /** Command cards of the one commander chosen; any order. */
  commandCards?: readonly CommandCard[];
  /** The card to start on; A unless the sortie says otherwise (pp. 10, 39). */
  startLetter?: CommandLetter;
  supportIds?: readonly string[];
  objectives?: AcesGame["objectives"];
  waypoints?: readonly { letter: string; turn?: number }[];
  rules?: Partial<AcesRules>;
  campaign?: AcesGame["campaign"];
  /** The sortie's last turn, when it names one. */
  turnLimit?: number;
}

/** A force's members as setup units, taking each from the roster (a member whose unit is gone is left out). */
export function unitsFromForce(force: AsForce, roster: ReadonlyMap<string, AsUnit>): SetupUnit[] {
  return force.members.flatMap((m) => {
    const unit = roster.get(m.unitId);
    const modes = unit ? modeChoices(unit, [...roster.values()]) : [];
    return unit ? [{ unitId: unit.id, name: unitTitle(unit), card: unit.card, skill: m.skill, ...(m.pilot ? { pilot: m.pilot } : {}), ...(modes.length > 0 ? { modes } : {}), ...(unit.quirks?.length ? { quirks: quirkIds(unit) } : {}), ...(m.spas?.length ? { spas: spaIds(m.spas) } : {}) }] : [];
  });
}

/** A roster unit picked on the spot. */
export const unitFromRoster = (unit: AsUnit, skill: number = unit.skill, roster: readonly AsUnit[] = []): SetupUnit => {
  const modes = modeChoices(unit, roster);
  return { unitId: unit.id, name: unitTitle(unit), card: unit.card, skill, ...(modes.length > 0 ? { modes } : {}), ...(unit.quirks?.length ? { quirks: quirkIds(unit) } : {}) };
};

/** The card values as a plain copy. The Alpha Strike card holds only the printed figures, so no source mark (such as OFFICIAL) comes with it. */
const copyCard = (card: AsCard): AsCard => structuredClone(card);

function gameUnit(side: "player" | "automated", index: number, s: SetupUnit): GameUnit {
  const card = copyCard(s.card);
  const skill = clampSkill(s.skill);
  return {
    id: `${side === "player" ? "p" : "a"}${String(index + 1)}`,
    unitId: s.unitId,
    name: s.name,
    card,
    skill,
    pv: s.pv ?? skillAdjustedPv(card.pv, skill),
    ...(s.pilot ? { pilot: s.pilot } : {}),
    ...(s.pilotId ? { pilotId: s.pilotId } : {}),
    ...(s.edge === undefined ? {} : { edge: s.edge }),
    play: newPlayState(card),
    ...(s.modes && s.modes.length > 0 && !s.automated ? { modes: structuredClone(s.modes) } : {}),
    flags: s.automated ? { automated: true } : {},
  };
}

const byLetter = (a: CommandCard, b: CommandCard): number => ACES_LETTERS.indexOf(a.letter) - ACES_LETTERS.indexOf(b.letter);

/** Builds the game record: card values copied, a deck for each automated unit (emplacements none), the command deck sorted A-E. */
export function newAcesGame(setup: GameSetup): AcesGame {
  const recorded = recordedDecks(setup.cards);
  const sides = {
    player: sideOf("player", setup.player),
    automated: sideOf("automated", setup.automated),
  };
  const air = setup.rules?.atmosphere;
  if (air !== undefined && air !== "standard") for (const unit of [...sides.player.units, ...sides.automated.units]) unit.play.atmosphere = air;
  const conditions = setup.rules?.environment;
  if (conditions !== undefined) for (const unit of [...sides.player.units, ...sides.automated.units]) unit.play.environment = conditions;
  const rotor = setup.rules?.autorotation;
  if (rotor !== undefined) for (const unit of [...sides.player.units, ...sides.automated.units]) unit.play.autorotation = rotor;
  const reach = setup.rules?.horizonRange ? "H" : setup.rules?.extremeRange ? "E" : undefined;
  if (reach !== undefined) for (const unit of [...sides.player.units, ...sides.automated.units]) unit.play.reach = reach;
  for (const which of ["player", "automated"] as const) {
    setup[which].units.forEach((s, i) => {
      const play = sides[which].units[i]!.play;
      if (setup.rules?.quirks && s.quirks?.length) play.quirks = [...s.quirks];
      if (setup.rules?.pilotAbilities && s.spas?.length) play.spas = [...s.spas];
    });
  }
  const decked: GameUnit[] = [];
  for (const [which, side] of [["player", setup.player], ["automated", setup.automated]] as const) {
    side.units.forEach((s, i) => {
      const unit = sides[which].units[i]!;
      if (which === "player" && !unit.flags.automated) return;
      const key = s.deck === undefined ? defaultDeck(unit.card, recorded).key : s.deck;
      if (key === null || isEmplacement(unit.card)) return;
      unit.deck = key;
      decked.push(unit);
    });
  }
  const decks = buildDecks(
    decked.map((u) => ({ unitId: u.id, deckKey: u.deck!, pv: u.pv })),
    setup.cards.map(toDeckCard),
    setup.seed,
  );
  const cmd = [...(setup.commandCards ?? [])].sort(byLetter);
  const start = cmd.find((c) => c.letter === (setup.startLetter ?? "A")) ?? cmd[0];
  const commander = cmd[0]?.commander;
  return {
    schema: 1,
    kind: "aces-game",
    id: setup.id,
    name: setup.name,
    seed: setup.seed,
    createdAt: setup.at,
    rules: { ...DEFAULT_RULES, ...setup.rules, acesVehicleTables: true },
    sides,
    command: { ...(commander ? { commander } : {}), cardIds: cmd.map((c) => c.id), ...(start ? { current: start.id } : {}) },
    decks,
    supports: (setup.supportIds ?? []).map((cardId) => ({ cardId, used: false })),
    objectives: structuredClone(setup.objectives ?? {}),
    waypoints: (setup.waypoints ?? []).map((w) => ({ letter: w.letter, ...(w.turn === undefined ? {} : { turn: w.turn }), done: false })),
    turn: 1,
    phase: "setup",
    tokens: {},
    ...(setup.turnLimit === undefined ? {} : { turnLimit: setup.turnLimit }),
    sight: emptySheet(),
    log: [{ turn: 0, text: "Game set up.", cite: ACES_GAME_CITE.setup.cite }],
    undo: [],
    ...(setup.campaign ? { campaign: { ...setup.campaign } } : {}),
  };
}

function sideOf(which: "player" | "automated", s: SetupSide): GameSide {
  const units = s.units.map((u, i) => gameUnit(which, i, u));
  const commander = s.commander === undefined ? undefined : units[s.commander];
  return { ...(s.forceId ? { forceId: s.forceId } : {}), units, ...(commander ? { commanderUnitId: commander.id } : {}) };
}

// ---- Difficulty aids (Aces p. 38) -------------------------------------------------------------------------------------------------

export interface DifficultyAids {
  /** The automated force's PV as a share of the player's, in per cent; null with no player PV. */
  ratio: number | null;
  /** A force worth about 80% of the player's (a less challenging game). */
  easierPv: number;
  /** A force worth about 120% of the player's (a more challenging game). */
  harderPv: number;
}

/** The suggestions of p. 38: they are shown, never applied. */
export function difficultyAids(playerPv: number, automatedPv: number): DifficultyAids {
  return { ratio: playerPv > 0 ? Math.round((automatedPv / playerPv) * 100) : null, easierPv: Math.round(playerPv * 0.8), harderPv: Math.round(playerPv * 1.2) };
}

/** Easier: Skill rating number up by 1 (Skill 4 becomes 5). Harder: down by 1. PV is not recalculated (p. 38). */
export function shiftSkill<T extends { skill: number }>(units: readonly T[], change: "easier" | "harder"): T[] {
  return units.map((u) => ({ ...u, skill: clampSkill(u.skill + (change === "easier" ? 1 : -1)) }));
}

// ---- Undo --------------------------------------------------------------------------------------------------------------------------

/** Keeps the game as it is now, for Undo, before a change is made. Only the last 20 are kept. */
export const withSnapshot = (game: AcesGame): AcesGame => ({ ...game, undo: [...game.undo, JSON.stringify({ ...game, undo: [] })].slice(-UNDO_LIMIT) });

/** Goes back one change; undefined when there is nothing to undo or the snapshot cannot be read. */
export function undoLast(game: AcesGame): AcesGame | undefined {
  const last = game.undo.at(-1);
  if (last === undefined) return undefined;
  try {
    const before = JSON.parse(last) as Omit<AcesGame, "undo">;
    return { ...before, undo: game.undo.slice(0, -1) };
  } catch {
    return undefined;
  }
}

// ---- Shape check -------------------------------------------------------------------------------------------------------------------

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Enough shape to open the game without throwing; the rest is read defensively where it is used. */
export function isAcesGame(v: unknown): v is AcesGame {
  if (!isObject(v) || v.kind !== "aces-game" || v.schema !== 1) return false;
  const sides = v.sides;
  const sideOk = (s: unknown): boolean => isObject(s) && Array.isArray(s.units) && s.units.every((u) => isObject(u) && typeof u.id === "string" && isObject(u.card) && isObject(u.play));
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.turn === "number" &&
    typeof v.phase === "string" &&
    isObject(sides) &&
    sideOk(sides.player) &&
    sideOk(sides.automated) &&
    isObject(v.decks) &&
    Array.isArray(v.decks.decks) &&
    isObject(v.rules) &&
    isObject(v.command) &&
    Array.isArray(v.log) &&
    Array.isArray(v.undo)
  );
}
