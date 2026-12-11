// The shared Alpha Strike table: two sides, two units each, and the marks a game at the table makes on them. Pure: the dice come
// from the state's own seed, so the two devices that share a table roll the same numbers. The page prints what `view` returns.
import { addLog, randomSeed, rollDice } from "@salvage-rights/shared";
import type { TableAction, TableActionRequest, TableGame, TableResult, TableSeatView, TableStateBase, TableView } from "@salvage-rights/shared";

/** The shutdown level of the heat scale (ASCE p. 53). */
const HEAT_MAX = 4;
/** A regular pilot's Skill (ASCE p. 27). */
const DEFAULT_SKILL = 4;
/** The highest Skill a pilot can have; lower is better. */
const SKILL_MAX = 8;
/** The dice that keep a unit at heat 4 running: the shutdown avoidance check of the table, at 4 or more (our own check). */
const SHUTDOWN_CHECK = 4;
/** The table's history, newest first. */
const LOG_LIMIT = 40;
/** How many points a single hit may carry. */
const MAX_HIT = 20;

/** One unit on the table, with the numbers a card shows. */
export interface AsTableUnit {
  /** A short type name, as the card's type box says. */
  name: string;
  /** The unit type code: only a 'Mech tracks heat. */
  type: "BM" | "CV";
  armor: number;
  armorMax: number;
  structure: number;
  structureMax: number;
  /** 0 to 4; 4 is the shutdown level. */
  heat: number;
  /** 0 to 8. A pilot hit raises it, and a higher Skill is worse. */
  skill: number;
  /** Nothing lands on it again. */
  destroyed: boolean;
  /** It is shut down until its own side's End Phase. */
  shutdown: boolean;
}

export interface AsTableSide {
  name: string;
  units: AsTableUnit[];
}

export interface AlphaStrikeState extends TableStateBase {
  schema: 1;
  turn: number;
  /** The seat whose turn it is. */
  active: 0 | 1;
  sides: [AsTableSide, AsTableSide];
}

/** The two units each side starts with, on the scale of a real card: a medium 'Mech has about 6 armor and 3 structure. */
const STARTING_UNITS: { name: string; type: AsTableUnit["type"]; armor: number; structure: number }[] = [
  { name: "Medium BattleMech", type: "BM", armor: 6, structure: 3 },
  { name: "Light Vehicle", type: "CV", armor: 3, structure: 2 },
];

const sideName = (seats: [string, string], seat: number): string => (seats[seat]?.trim() ?? "") || (seat === 0 ? "Red" : "Blue");

function newSide(name: string): AsTableSide {
  return {
    name,
    units: STARTING_UNITS.map((unit) => ({
      name: unit.name,
      type: unit.type,
      armor: unit.armor,
      armorMax: unit.armor,
      structure: unit.structure,
      structureMax: unit.structure,
      heat: 0,
      skill: DEFAULT_SKILL,
      destroyed: false,
      shutdown: false,
    })),
  };
}

/** A new table, turn 1, the first seat to move. */
export function newTable(seats: [string, string], seed: number = randomSeed()): AlphaStrikeState {
  return {
    schema: 1,
    seed,
    turn: 1,
    active: 0,
    sides: [newSide(sideName(seats, 0)), newSide(sideName(seats, 1))],
    log: [`A new Alpha Strike table: ${sideName(seats, 0)} and ${sideName(seats, 1)}, turn 1.`],
  };
}

const side = (state: AlphaStrikeState, index: number): AsTableSide => state.sides[index === 1 ? 1 : 0];

/** The unit a target names, or null when the target names no unit. */
function target(state: AlphaStrikeState, value: string | undefined): { seat: 0 | 1; index: number; unit: AsTableUnit } | null {
  const match = /^([01]):(\d{1,2})$/.exec(value ?? "");
  if (!match) return null;
  const seat = match[1] === "1" ? 1 : 0;
  const index = Number(match[2]);
  const unit = side(state, seat).units[index];
  return unit ? { seat, index, unit } : null;
}

function replaceUnit(state: AlphaStrikeState, seat: number, index: number, patch: Partial<AsTableUnit>): AlphaStrikeState {
  const sides = state.sides.map((s, i) =>
    i !== seat ? s : { ...s, units: s.units.map((u, j) => (j !== index ? u : { ...u, ...patch })) },
  ) as [AsTableSide, AsTableSide];
  return { ...state, sides };
}

/** The state with new lines in front of its history. The lines go in oldest first. */
function logged(state: AlphaStrikeState, lines: string[]): AlphaStrikeState {
  return { ...state, log: lines.reduce((log, line) => addLog(log, line, LOG_LIMIT), state.log) };
}

const tags = (unit: AsTableUnit): string => `ARM ${String(unit.armor)}/${String(unit.armorMax)}, S ${String(unit.structure)}/${String(unit.structureMax)}`;

/** The one line a side shows for a unit. */
function unitLine(unit: AsTableUnit): string {
  if (unit.destroyed) return `${unit.name}: destroyed`;
  const heat = unit.type === "BM" ? `, heat ${String(unit.heat)}${unit.shutdown ? " (shut down)" : ""}` : "";
  return `${unit.name}: ${tags(unit)}, skill ${String(unit.skill)}${heat}`;
}

/** Damage soaks armor first, then structure; a unit with no structure left is destroyed (ASCE p. 49). */
function damage(state: AlphaStrikeState, action: TableActionRequest): TableResult<AlphaStrikeState> {
  const at = target(state, action.target);
  if (!at) return { error: "Choose a unit to hit." };
  const points = action.value;
  if (points === undefined || !Number.isInteger(points) || points < 1 || points > MAX_HIT) {
    return { error: `A hit carries 1 to ${String(MAX_HIT)} points of damage.` };
  }
  if (at.unit.destroyed) return { error: `${side(state, at.seat).name}'s ${at.unit.name} is already destroyed.` };
  const toArmor = Math.min(at.unit.armor, points);
  const armor = at.unit.armor - toArmor;
  const structure = Math.max(0, at.unit.structure - (points - toArmor));
  const destroyed = structure === 0;
  const unit = { ...at.unit, armor, structure, destroyed };
  const line = `${side(state, at.seat).name}'s ${unit.name} takes ${String(points)} damage: ${tags(unit)}${destroyed ? " — destroyed" : ""}.`;
  return { state: logged(replaceUnit(state, at.seat, at.index, { armor, structure, destroyed }), [line]) };
}

/** Heat changes by 1 and stays on the 0 to 4 scale; at 4 the unit rolls to stay running. */
function heat(state: AlphaStrikeState, action: TableActionRequest): TableResult<AlphaStrikeState> {
  const at = target(state, action.target);
  if (!at) return { error: "Choose a unit." };
  if (at.unit.destroyed) return { error: "A destroyed unit takes no heat." };
  if (at.unit.type !== "BM") return { error: `${at.unit.name} does not track heat.` };
  if (at.seat !== state.active) return { error: "You track heat on your own units only." };
  const delta = action.value === 1 ? 1 : action.value === -1 ? -1 : null;
  if (delta === null) return { error: "Heat goes up by 1 or down by 1." };
  const value = Math.min(HEAT_MAX, Math.max(0, at.unit.heat + delta));
  const name = `${side(state, at.seat).name}'s ${at.unit.name}`;
  if (value === at.unit.heat) {
    return { state: logged(state, [`${name} stays at heat ${String(value)}.`]) };
  }
  if (value < HEAT_MAX) {
    return { state: logged(replaceUnit(state, at.seat, at.index, { heat: value }), [`${name} is at heat ${String(value)}.`]) };
  }
  const roll = rollDice(state.seed);
  const shut = roll.total < SHUTDOWN_CHECK;
  const line = shut
    ? `${name} reaches heat 4: shutdown check ${String(roll.die[0])}+${String(roll.die[1])} = ${String(roll.total)} — it shuts down.`
    : `${name} reaches heat 4: shutdown check ${String(roll.die[0])}+${String(roll.die[1])} = ${String(roll.total)} — it keeps running.`;
  const next = { ...state, seed: roll.seed };
  return { state: logged(replaceUnit(next, at.seat, at.index, { heat: value, shutdown: shut }), [line]) };
}

/** A pilot hit raises the Skill; the scale runs 0 to 8, and lower is better. */
function skill(state: AlphaStrikeState, action: TableActionRequest): TableResult<AlphaStrikeState> {
  const at = target(state, action.target);
  if (!at) return { error: "Choose a unit." };
  if (at.unit.destroyed) return { error: "A destroyed unit has no pilot." };
  const value = action.value;
  if (value === undefined || !Number.isInteger(value) || value < 0 || value > SKILL_MAX) {
    return { error: `Skill runs from 0 to ${String(SKILL_MAX)}.` };
  }
  const line = `${side(state, at.seat).name}'s ${at.unit.name} is a Skill ${String(value)} pilot now.`;
  return { state: logged(replaceUnit(state, at.seat, at.index, { skill: value }), [line]) };
}

/** A player may shut a unit at heat 4 down on purpose, to restart it with no heat. */
function shutdownUnit(state: AlphaStrikeState, action: TableActionRequest): TableResult<AlphaStrikeState> {
  const at = target(state, action.target);
  if (!at) return { error: "Choose a unit." };
  if (at.unit.destroyed) return { error: "A destroyed unit cannot shut down." };
  if (at.seat !== state.active) return { error: "You shut down only your own units." };
  if (at.unit.heat < HEAT_MAX) return { error: `Only a unit at heat ${String(HEAT_MAX)} shuts down.` };
  if (at.unit.shutdown) return { error: `${at.unit.name} is already shut down.` };
  const line = `${side(state, at.seat).name}'s ${at.unit.name} shuts down at heat 4; it restarts at heat 0 at the end of the turn.`;
  return { state: logged(replaceUnit(state, at.seat, at.index, { shutdown: true }), [line]) };
}

/** The End Phase: the side that just moved cools by 1, its shut-down units restart at heat 0, and the other side moves next. */
function endTurn(state: AlphaStrikeState): TableResult<AlphaStrikeState> {
  const ending = state.active;
  const next = ending === 0 ? 1 : 0;
  const lines: string[] = [];
  const cooled = state.sides.map((s, i) => {
    if (i !== ending) return s;
    return {
      ...s,
      units: s.units.map((unit) => {
        if (unit.destroyed) return unit;
        if (unit.shutdown) {
          lines.push(`${s.name}'s ${unit.name} restarts at heat 0.`);
          return { ...unit, heat: 0, shutdown: false };
        }
        const heat = Math.max(0, unit.heat - 1);
        if (heat !== unit.heat) lines.push(`${s.name}'s ${unit.name} cools to heat ${String(heat)}.`);
        return { ...unit, heat };
      }),
    };
  }) as [AsTableSide, AsTableSide];
  const turn = state.turn + 1;
  return {
    state: logged({ ...state, turn, active: next, sides: cooled }, [...lines, `Turn ${String(turn)}: ${side(state, next).name} moves.`]),
  };
}

export function act(state: AlphaStrikeState, action: TableActionRequest): TableResult<AlphaStrikeState> {
  if (action.seat !== state.active) {
    return { error: `It is ${side(state, state.active).name}'s turn, not yours.` };
  }
  switch (action.id) {
    case "damage":
      return damage(state, action);
    case "heat":
      return heat(state, action);
    case "skill":
      return skill(state, action);
    case "shutdown":
      return shutdownUnit(state, action);
    case "endTurn":
      return endTurn(state);
    default:
      return { error: `This table has no action called "${action.id}".` };
  }
}

/** What one seat may do now: hit the other side's units, and look after its own heat, pilots and shutdowns. */
function actionsFor(state: AlphaStrikeState, seat: number): TableAction[] {
  if (seat !== state.active) return [];
  const actions: TableAction[] = [];
  for (let other = 0; other < 2; other += 1) {
    if (other === seat) continue;
    const otherSide = side(state, other);
    otherSide.units.forEach((unit, index) => {
      if (unit.destroyed) return;
      const who = `${otherSide.name}'s ${unit.name}`;
      for (const points of [1, 2, 3]) {
        actions.push({ id: "damage", target: `${String(other)}:${String(index)}`, value: points, label: `Hit ${who} for ${String(points)}` });
      }
    });
  }
  const own = side(state, seat).units;
  own.forEach((unit, index) => {
    if (unit.destroyed) return;
    const target = `${String(seat)}:${String(index)}`;
    const who = unit.name;
    if (unit.type === "BM") {
      if (unit.heat < HEAT_MAX) actions.push({ id: "heat", target, value: 1, label: `${who}: fire, heat +1` });
      if (unit.heat > 0) actions.push({ id: "heat", target, value: -1, label: `${who}: cool, heat -1` });
      if (unit.heat >= HEAT_MAX && !unit.shutdown) actions.push({ id: "shutdown", target, label: `${who}: shut down` });
    }
    if (unit.skill < SKILL_MAX) actions.push({ id: "skill", target, value: unit.skill + 1, label: `${who}: pilot hit, Skill ${String(unit.skill + 1)}` });
    if (unit.skill > 0) actions.push({ id: "skill", target, value: unit.skill - 1, label: `${who}: pilot heals, Skill ${String(unit.skill - 1)}` });
  });
  actions.push({ id: "endTurn", label: "End the turn" });
  return actions;
}

export function view(state: AlphaStrikeState, seat: number): TableView {
  const active = side(state, state.active);
  const seats: TableSeatView[] = state.sides.map((s, i) => ({
    name: i === state.active ? `${s.name} (moving)` : s.name,
    lines: s.units.map(unitLine),
  }));
  const mine = seat === 0 || seat === 1;
  return {
    headline: `Alpha Strike — turn ${String(state.turn)}, ${active.name}`,
    ...(mine && seat === state.active ? {} : { note: mine ? `It is ${active.name}'s turn. You can still read the table.` : "You are watching this table." }),
    seats,
    actions: mine ? actionsFor(state, seat) : [],
    log: state.log,
  };
}

/**
 * The same table with the two sides named. A join calls this, so the players' names appear without a new game:
 * the units, their armour, their heat, the turn and the log stay as they are.
 */
export function rename(state: AlphaStrikeState, seats: [string, string]): AlphaStrikeState {
  const sides = state.sides.map((side, index) => ({ ...side, name: seats[index] ?? side.name })) as [AsTableSide, AsTableSide];
  return { ...state, sides };
}

export const alphaStrikeTable: TableGame<AlphaStrikeState> & { rename: typeof rename } = {
  id: "alpha-strike",
  title: "Alpha Strike",
  blurb: "Two sides of two units: armor, structure, heat and pilots on one shared table.",
  create: newTable,
  view,
  act,
  rename,
};
