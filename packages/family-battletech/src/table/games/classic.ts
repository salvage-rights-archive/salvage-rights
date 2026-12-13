// The Classic BattleTech table: two players, two 'Mechs each, and a tracker for armour, internal structure, heat and
// movement that both devices agree on. It is a table aid, not the rules: the players say what happened, and the app
// keeps the numbers straight. Everything here is pure, and every roll comes from the state's seed, so the two devices
// show the same dice.
import { addLog, randomSeed, rollDice } from "@salvage-rights/shared";
import type { MapFile } from "../../maps/format";
import type { BoardTurn } from "../../maps/turn";
import type { PlayOptionSelection } from "../../maps/play-options";
import type { BoardUnit } from "../../maps/units";
import type { TableAction, TableActionRequest, TableGame, TableResult, TableStateBase, TableView } from "@salvage-rights/shared";

/** The eleven places a 'Mech takes a hit. The three rear places carry armour of their own. */
export const LOCATIONS = ["H", "CT", "LT", "RT", "CTR", "LTR", "RTR", "LA", "RA", "LL", "RL"] as const;
export type Location = (typeof LOCATIONS)[number];

/** The name a player reads on a button. */
export const LOCATION_SHORT: Record<Location, string> = {
  H: "Head",
  CT: "CT",
  LT: "LT",
  RT: "RT",
  CTR: "Rear CT",
  LTR: "Rear LT",
  RTR: "Rear RT",
  LA: "LA",
  RA: "RA",
  LL: "LL",
  RL: "RL",
};

/** A hit that gets through a rear place's armour reaches the torso behind it, which holds the structure. */
const TORSO_OF: Partial<Record<Location, Location>> = { CTR: "CT", LTR: "LT", RTR: "RT" };

export const HEAT_MAX = 30;
/** Heat lost in the End Phase of the turn. */
export const HEAT_COOLED = 4;
/** The most damage one action can put on a place. */
export const MAX_DAMAGE = 50;

export interface ClassicMech {
  /** The class, not a published design: "Medium 'Mech". */
  name: string;
  /** Walking and running movement points. */
  walk: number;
  run: number;
  /** 0 to 30. */
  heat: number;
  /** Movement points used this turn. */
  spent: number;
  armour: Record<Location, number>;
  /** Internal structure. A rear place holds none: it shares the torso's. */
  structure: Record<Location, number>;
  /** Short lines: "Critical hit". */
  crits: string[];
  destroyed: boolean;
}

export interface ClassicSide {
  name: string;
  mechs: ClassicMech[];
}

export interface ClassicState extends TableStateBase {
  turn: number;
  /** The seat whose turn it is: 0 or 1. */
  active: number;
  sides: ClassicSide[];
  /** The map board the players use, when they play on the map board page. */
  board?: ClassicBoard;
}

/** The map board a table plays on: the map's name, the units on it, and whose turn it is. */
export interface ClassicBoard {
  map: string;
  units: BoardUnit[];
  turn?: BoardTurn;
  /** The edition the board plays under (data/editions.ts): both seats follow its play rules. */
  edition?: string;
  /** The optional rules switched on for this table, with their settings (maps/play-options.ts). Both seats play by them; an option an edition does not offer is kept and read as nothing. */
  options?: PlayOptionSelection;
  /** The id of the scenario (scenarios/library) the board was set up from, so the other seat can show its card and rebuild its map. */
  scenario?: string;
  /** Setting up the forces, or playing. A board kept without it is in play. */
  phase?: "setup" | "play";
  /** Whether each seat has accepted both forces as they stand. */
  accepted?: [boolean, boolean];
  /** A custom map, carried with the board. A sample map is named by `map` alone. */
  mapFile?: MapFile;
  /** What happened, newest last (maps/board-state.ts). */
  log?: string[];
}

interface Blueprint {
  name: string;
  walk: number;
  run: number;
  armour: Record<Location, number>;
  structure: Record<Location, number>;
}

/** A 45-ton medium: five walking, eight running. */
const MEDIUM: Blueprint = {
  name: "Medium 'Mech",
  walk: 5,
  run: 8,
  armour: { H: 9, CT: 20, LT: 16, RT: 16, CTR: 6, LTR: 5, RTR: 5, LA: 12, RA: 12, LL: 16, RL: 16 },
  structure: { H: 3, CT: 14, LT: 11, RT: 11, CTR: 0, LTR: 0, RTR: 0, LA: 7, RA: 7, LL: 10, RL: 10 },
};

/** A 70-ton heavy: four walking, six running. */
const HEAVY: Blueprint = {
  name: "Heavy 'Mech",
  walk: 4,
  run: 6,
  armour: { H: 9, CT: 32, LT: 24, RT: 24, CTR: 8, LTR: 7, RTR: 7, LA: 16, RA: 16, LL: 24, RL: 24 },
  structure: { H: 3, CT: 22, LT: 17, RT: 17, CTR: 0, LTR: 0, RTR: 0, LA: 11, RA: 11, LL: 15, RL: 15 },
};

const freshMech = (blueprint: Blueprint): ClassicMech => ({
  name: blueprint.name,
  walk: blueprint.walk,
  run: blueprint.run,
  heat: 0,
  spent: 0,
  armour: { ...blueprint.armour },
  structure: { ...blueprint.structure },
  crits: [],
  destroyed: false,
});

const copyMech = (mech: ClassicMech): ClassicMech => ({
  ...mech,
  armour: { ...mech.armour },
  structure: { ...mech.structure },
  crits: [...mech.crits],
});

/** The armour points a 'Mech has left, rear places included. */
export const armourLeft = (mech: ClassicMech): number => LOCATIONS.reduce((total, place) => total + (mech.armour[place] ?? 0), 0);

/** The internal structure points a 'Mech has left. A rear place holds none, so it is not counted twice. */
export const structureLeft = (mech: ClassicMech): number => LOCATIONS.reduce((total, place) => total + (mech.structure[place] ?? 0), 0);

export function create(seats: [string, string], seed: number = randomSeed()): ClassicState {
  const [red, blue] = seats;
  return {
    seed,
    log: [`Table opened: ${red} against ${blue}. Both sides field a medium and a heavy 'Mech.`],
    turn: 1,
    active: 0,
    sides: [
      { name: red, mechs: [freshMech(MEDIUM), freshMech(HEAVY)] },
      { name: blue, mechs: [freshMech(MEDIUM), freshMech(HEAVY)] },
    ],
  };
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** A target of the form `<side>:<mech>`, with a place when the action names one. */
function readTarget(target: string | undefined, needsPlace: boolean): { side: number; mech: number; place?: Location } | null {
  const parts = (target ?? "").split(":");
  if (parts.length !== (needsPlace ? 3 : 2)) return null;
  const side = Number(parts[0]);
  const mech = Number(parts[1]);
  if (!Number.isInteger(side) || (side !== 0 && side !== 1)) return null;
  if (!Number.isInteger(mech) || mech < 0 || mech > 1) return null;
  if (!needsPlace) return { side, mech };
  const place = parts[2] as Location;
  return (LOCATIONS as readonly string[]).includes(place) ? { side, mech, place } : null;
}

function replaceMech(state: ClassicState, sideIndex: number, mechIndex: number, mech: ClassicMech): ClassicState {
  return {
    ...state,
    sides: state.sides.map((side, i) =>
      i === sideIndex ? { ...side, mechs: side.mechs.map((m, j) => (j === mechIndex ? mech : m)) } : side,
    ),
  };
}

const withLog = (state: ClassicState, lines: string[]): ClassicState => {
  let log = state.log;
  for (const line of lines) log = addLog(log, line);
  return { ...state, log };
};

/** Puts damage on one place: armour first, then the structure behind it. A hit that reaches the structure may roll a
 *  critical (double 1 or double 6). A place at no structure is lost; a lost head or centre torso takes the 'Mech out. */
function damagePlace(state: ClassicState, sideIndex: number, mechIndex: number, place: Location, damage: number): TableResult<ClassicState> {
  const side = state.sides[sideIndex];
  const original = side?.mechs[mechIndex];
  if (!side || !original) return { error: "There is no such 'Mech at this table." };
  if (original.destroyed) return { error: `${side.name}'s ${original.name} is already out of the fight.` };

  const mech = copyMech(original);
  const lines: string[] = [];
  let seed = state.seed;

  const soaked = Math.min(mech.armour[place] ?? 0, damage);
  mech.armour[place] = (mech.armour[place] ?? 0) - soaked;
  const through = damage - soaked;
  const behind = TORSO_OF[place] ?? place;

  lines.push(
    through > 0
      ? `${side.name}'s ${mech.name} takes ${String(damage)} to the ${LOCATION_SHORT[place]}: ${String(soaked)} armour, ${String(through)} to the structure.`
      : `${side.name}'s ${mech.name} takes ${String(damage)} to the ${LOCATION_SHORT[place]}: ${String(soaked)} armour.`,
  );

  if (through > 0) {
    const roll = rollDice(seed);
    seed = roll.seed;
    if (roll.die[0] === roll.die[1] && (roll.die[0] === 1 || roll.die[0] === 6)) {
      mech.heat = clamp(mech.heat + 5, 0, HEAT_MAX);
      mech.crits = [...mech.crits, `Critical hit (${String(roll.total)})`];
      lines.push(`Critical hit on ${side.name}'s ${mech.name} (rolled ${String(roll.total)}): the reactor flares and the 'Mech gains 5 heat.`);
    }

    const before = mech.structure[behind] ?? 0;
    mech.structure[behind] = Math.max(0, before - through);

    if (mech.structure[behind] === 0) {
      if (behind === "H") {
        mech.destroyed = true;
        lines.push(`${side.name}'s ${mech.name} loses its head and is out of the fight.`);
      } else if (behind === "CT") {
        mech.destroyed = true;
        lines.push(`${side.name}'s ${mech.name} loses its centre torso and is out of the fight.`);
      } else {
        mech.crits = [...mech.crits, `${LOCATION_SHORT[behind]} destroyed`];
        lines.push(`${side.name}'s ${mech.name} loses its ${LOCATION_SHORT[behind]}.`);
      }
    }
  }

  return { state: withLog({ ...replaceMech(state, sideIndex, mechIndex, mech), seed }, lines) };
}

function changeHeat(state: ClassicState, sideIndex: number, mechIndex: number, delta: number): TableResult<ClassicState> {
  const side = state.sides[sideIndex];
  const original = side?.mechs[mechIndex];
  if (!side || !original) return { error: "There is no such 'Mech at this table." };

  const mech = copyMech(original);
  mech.heat = clamp(mech.heat + delta, 0, HEAT_MAX);
  const line =
    mech.heat >= HEAT_MAX
      ? `${side.name}'s ${mech.name} is at ${String(mech.heat)} heat: shutdown.`
      : `${side.name}'s ${mech.name} is at ${String(mech.heat)} heat.`;
  return { state: withLog(replaceMech(state, sideIndex, mechIndex, mech), [line]) };
}

function changeSpent(state: ClassicState, sideIndex: number, mechIndex: number, delta: number): TableResult<ClassicState> {
  const side = state.sides[sideIndex];
  const original = side?.mechs[mechIndex];
  if (!side || !original) return { error: "There is no such 'Mech at this table." };

  const mech = copyMech(original);
  mech.spent = clamp(mech.spent + delta, 0, mech.walk);
  return {
    state: withLog(replaceMech(state, sideIndex, mechIndex, mech), [
      `${side.name}'s ${mech.name} has used ${String(mech.spent)} of ${String(mech.walk)} walking movement points.`,
    ]),
  };
}

/** The End Phase: movement is cleared, every 'Mech cools by 4, and the turn passes to the other side. */
function endTurn(state: ClassicState): ClassicState {
  const sides = state.sides.map((side) => ({
    ...side,
    mechs: side.mechs.map((mech) => ({ ...copyMech(mech), spent: 0, heat: Math.max(0, mech.heat - HEAT_COOLED) })),
  }));
  const next = state.active === 0 ? 1 : 0;
  const nextName = sides[next]?.name ?? "the other side";
  return withLog({ ...state, sides, active: next, turn: state.turn + 1 }, [
    `Turn ${String(state.turn + 1)}: ${nextName} moves. Every 'Mech cooled by ${String(HEAT_COOLED)}.`,
  ]);
}

export function act(state: ClassicState, action: TableActionRequest): TableResult<ClassicState> {
  const seat = action.seat;
  if (!Number.isInteger(seat) || (seat !== 0 && seat !== 1)) return { error: "There is no such seat at this table." };
  if (seat !== state.active) return { error: `It is ${state.sides[state.active]?.name ?? "the other side"}'s turn.` };

  if (action.id === "endTurn") return { state: endTurn(state) };

  const place = readTarget(action.target, action.id === "damage");
  if (!place) return { error: "That target is not a place at this table." };

  switch (action.id) {
    case "damage": {
      const value = action.value;
      if (value === undefined || !Number.isInteger(value) || value < 1 || value > MAX_DAMAGE || place.place === undefined) {
        return { error: `Damage must be a whole number from 1 to ${String(MAX_DAMAGE)}.` };
      }
      return damagePlace(state, place.side, place.mech, place.place, value);
    }
    case "heat": {
      const value = action.value;
      if (value === undefined || !Number.isInteger(value) || value < -10 || value > 10) return { error: "Heat changes by a whole number from -10 to 10." };
      return changeHeat(state, place.side, place.mech, value);
    }
    case "spend": {
      const value = action.value;
      if (value === undefined || !Number.isInteger(value) || value < -5 || value > 5) return { error: "Movement changes by a whole number from -5 to 5." };
      return changeSpent(state, place.side, place.mech, value);
    }
    default:
      return { error: "That action is not one of this table's." };
  }
}

function mechLines(mech: ClassicMech): string[] {
  if (mech.destroyed) return [`${mech.name}: out of the fight`, `Criticals: ${mech.crits.join(", ") || "none"}`];
  return [
    `${mech.name}: armour ${String(armourLeft(mech))}, structure ${String(structureLeft(mech))}`,
    `Heat ${String(mech.heat)}, movement ${String(mech.spent)}/${String(mech.walk)}, criticals: ${String(mech.crits.length)}`,
  ];
}

function damageActions(state: ClassicState, seat: number): TableAction[] {
  const enemy = state.sides[seat === 0 ? 1 : 0];
  if (!enemy) return [];
  const actions: TableAction[] = [];
  enemy.mechs.forEach((mech, index) => {
    if (mech.destroyed) return;
    for (const place of LOCATIONS) {
      actions.push({
        id: "damage",
        // The enemy's name, because both sides may field a 'Mech with the same name at the table.
        label: `${enemy.name}'s ${mech.name} ${LOCATION_SHORT[place]} 5`,
        target: `${String(seat === 0 ? 1 : 0)}:${String(index)}:${place}`,
        value: 5,
      });
    }
  });
  return actions;
}

function ownActions(state: ClassicState, seat: number): TableAction[] {
  const own = state.sides[seat];
  if (!own) return [];
  const actions: TableAction[] = [];
  own.mechs.forEach((mech, index) => {
    if (mech.destroyed) return;
    actions.push(
      { id: "heat", label: `${mech.name} heat +1`, target: `${String(seat)}:${String(index)}`, value: 1 },
      { id: "heat", label: `${mech.name} heat -1`, target: `${String(seat)}:${String(index)}`, value: -1 },
      { id: "spend", label: `${mech.name} move 1`, target: `${String(seat)}:${String(index)}`, value: 1 },
      { id: "spend", label: `${mech.name} move back 1`, target: `${String(seat)}:${String(index)}`, value: -1 },
    );
  });
  return actions;
}

export function view(state: ClassicState, seat: number): TableView {
  const activeName = state.sides[state.active]?.name ?? "the other side";
  const seats = state.sides.map((side) => ({
    name: side.name,
    lines: side.mechs.flatMap((mech) => mechLines(mech)),
  }));
  const isSeat = seat === 0 || seat === 1;
  const mine = isSeat && seat === state.active;
  const table: TableView = {
    headline: `Classic BattleTech, turn ${String(state.turn)}: ${activeName} moves.`,
    seats,
    actions: mine ? [...damageActions(state, seat), ...ownActions(state, seat), { id: "endTurn", label: "End turn" }] : [],
    log: state.log,
  };
  if (!isSeat) table.note = "Watching: only the two seats at this table can act.";
  else if (!mine) table.note = `It is ${activeName}'s turn.`;
  return table;
}

/**
 * The same table with the two seats named. The second player joining calls this, so both names appear without a new
 * game: the 'Mechs, their damage, their heat, the turn and the log are left as they are.
 */
export function rename(state: ClassicState, seats: [string, string]): ClassicState {
  return {
    ...state,
    sides: state.sides.map((side, index) => ({ ...side, name: seats[index] ?? side.name })),
  };
}

export const classicTable: TableGame<ClassicState> & { rename: typeof rename } = {
  id: "classic",
  title: "Classic BattleTech",
  blurb: "Two 'Mechs a side, with armour, structure, heat and movement on one shared table.",
  create,
  view,
  act,
  rename,
};
