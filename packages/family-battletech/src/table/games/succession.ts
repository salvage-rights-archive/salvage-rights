/**
 * BattleTech: Succession Wars, as a shared table. Two Great Houses fight along the lanes of a small Inner Sphere
 * map. A turn is one attack, one reinforcement and an end; points pay for both. Our own rules, kept small.
 */
import {
  addLog,
  randomSeed,
  rollDice,
  type TableAction,
  type TableActionRequest,
  type TableGame,
  type TableResult,
  type TableStateBase,
  type TableView,
} from "@salvage-rights/shared";
import { CONTESTED, HOUSES, WORLDS, houseById, lanedWorlds, worldById, type HouseId } from "./succession-worlds";

/** What an attack costs in resource points. The points spent are also added to the dice. */
export const ATTACK_COST = 3;
export const REINFORCE_COST = 2;
export const POINTS_START = 6;
export const POINTS_PER_TURN = 4;
export const POINTS_CEILING = 12;
export const DEFENCE_CEILING = 6;
/** A world that changes hands is easier to hold for a moment, then it is fortified again. */
export const CAPTURED_DEFENCE = 1;

export interface WorldState {
  id: string;
  owner: HouseId;
  defence: number;
}

export interface SuccessionState extends TableStateBase {
  /** Counts the player turns played, so turn 1 is the first seat's first turn. */
  turn: number;
  /** The seat whose turn it is: 0 or 1. */
  active: 0 | 1;
  seats: [string, string];
  points: Record<HouseId, number>;
  worlds: WorldState[];
  /** The House that holds every world, or null while the war goes on. */
  winner: HouseId | null;
}

function houseOfSeat(seat: 0 | 1): HouseId {
  return CONTESTED[seat];
}

function nameOf(house: HouseId): string {
  return houseById(house).name;
}

function worldState(state: SuccessionState, id: string): WorldState | undefined {
  return state.worlds.find((world) => world.id === id);
}

function heldBy(state: SuccessionState, house: HouseId): WorldState[] {
  return state.worlds.filter((world) => world.owner === house);
}

function spend(state: SuccessionState, house: HouseId, amount: number): Record<HouseId, number> {
  const points = { ...state.points };
  points[house] -= amount;
  return points;
}

/** The houses that still hold a world; the table needs at least two for a war. */
function housesInPlay(): HouseId[] {
  return [...new Set(WORLDS.map((world) => world.house))];
}

function create(seats: [string, string], seed: number = randomSeed()): SuccessionState {
  const points = {} as Record<HouseId, number>;
  for (const house of HOUSES) points[house.id] = POINTS_START;
  return {
    seed,
    log: [
      `${nameOf(houseOfSeat(0))} and ${nameOf(houseOfSeat(1))} contest the Inner Sphere: ${String(WORLDS.length)} worlds, ${String(housesInPlay().length)} Houses.`,
    ],
    turn: 1,
    active: 0,
    seats,
    points,
    worlds: WORLDS.map((world) => ({ id: world.id, owner: world.house, defence: world.defence })),
    winner: null,
  };
}

/** A clear refusal, as the page shows it. */
function refuse(error: string): TableResult<SuccessionState> {
  return { error };
}

function attack(state: SuccessionState, targetId: string | undefined): TableResult<SuccessionState> {
  const house = houseOfSeat(state.active);
  const target = targetId === undefined ? undefined : worldState(state, targetId);
  const record = targetId === undefined ? undefined : worldById(targetId);
  if (target === undefined || record === undefined) return refuse("That world is not on this map.");
  if (target.owner === house) return refuse(`You already hold ${record.name}.`);
  const onTheBorder = lanedWorlds(record.id).some((id) => worldState(state, id)?.owner === house);
  if (!onTheBorder) return refuse(`${record.name} is not next to a world you hold.`);
  if (state.points[house] < ATTACK_COST) {
    return refuse(`An attack costs ${String(ATTACK_COST)} resource points, and you have ${String(state.points[house])}.`);
  }
  const roll = rollDice(state.seed);
  const attackTotal = roll.total + ATTACK_COST;
  const defenceTotal = 8 + target.defence;
  const taken = attackTotal >= defenceTotal;
  const worlds = state.worlds.map((world) =>
    world.id === target.id && taken ? { ...world, owner: house, defence: CAPTURED_DEFENCE } : world,
  );
  const line = taken
    ? `${nameOf(house)} takes ${record.name} from ${nameOf(target.owner)}: ${String(roll.total)} + ${String(ATTACK_COST)} against ${String(defenceTotal)}.`
    : `${nameOf(house)} attacks ${record.name} and is held: ${String(roll.total)} + ${String(ATTACK_COST)} against ${String(defenceTotal)}.`;
  const next: SuccessionState = {
    ...state,
    seed: roll.seed,
    points: spend(state, house, ATTACK_COST),
    worlds,
    log: addLog(state.log, line),
  };
  if (next.worlds.every((world) => world.owner === house)) {
    next.winner = house;
    next.log = addLog(next.log, `${nameOf(house)} holds every world. The Succession War is over.`);
  }
  return { state: next };
}

function reinforce(state: SuccessionState, targetId: string | undefined): TableResult<SuccessionState> {
  const house = houseOfSeat(state.active);
  const target = targetId === undefined ? undefined : worldState(state, targetId);
  const record = targetId === undefined ? undefined : worldById(targetId);
  if (target === undefined || record === undefined) return refuse("That world is not on this map.");
  if (target.owner !== house) return refuse(`You do not hold ${record.name}.`);
  if (target.defence >= DEFENCE_CEILING) return refuse(`${record.name} is already as strong as its works allow.`);
  if (state.points[house] < REINFORCE_COST) {
    return refuse(`A reinforcement costs ${String(REINFORCE_COST)} resource points, and you have ${String(state.points[house])}.`);
  }
  const defence = target.defence + 1;
  return {
    state: {
      ...state,
      points: spend(state, house, REINFORCE_COST),
      worlds: state.worlds.map((world) => (world.id === target.id ? { ...world, defence } : world)),
      log: addLog(state.log, `${nameOf(house)} reinforces ${record.name}: defence ${String(target.defence)} to ${String(defence)}.`),
    },
  };
}

function endTurn(state: SuccessionState): TableResult<SuccessionState> {
  const ending = houseOfSeat(state.active);
  const active: 0 | 1 = state.active === 0 ? 1 : 0;
  const starting = houseOfSeat(active);
  const points = { ...state.points };
  points[starting] = Math.min(POINTS_CEILING, points[starting] + POINTS_PER_TURN);
  return {
    state: {
      ...state,
      active,
      turn: state.turn + 1,
      points,
      log: addLog(
        state.log,
        `${nameOf(ending)} ends the turn. ${nameOf(starting)} takes ${String(POINTS_PER_TURN)} resource points, and holds ${String(points[starting])}.`,
      ),
    },
  };
}

function act(state: SuccessionState, action: TableActionRequest): TableResult<SuccessionState> {
  if (action.seat !== 0 && action.seat !== 1) return refuse("There is no such seat at this table.");
  if (state.winner !== null) return refuse(`${nameOf(state.winner)} already holds every world.`);
  if (action.seat !== state.active) return refuse(`It is ${nameOf(houseOfSeat(state.active))}'s turn.`);
  switch (action.id) {
    case "attack":
      return attack(state, action.target);
    case "reinforce":
      return reinforce(state, action.target);
    case "endTurn":
      return endTurn(state);
    default:
      return refuse("That is not an action at this table.");
  }
}

/** The buttons the acting seat may press now: only the ones it can pay for. */
function actionsFor(state: SuccessionState, seat: number): TableAction[] {
  if (state.winner !== null || seat !== state.active) return [];
  const house = houseOfSeat(state.active);
  const points = state.points[house];
  const actions: TableAction[] = [];
  if (points >= ATTACK_COST) {
    const border = state.worlds
      .filter((world) => world.owner !== house && lanedWorlds(world.id).some((id) => worldState(state, id)?.owner === house))
      .map((world) => ({ world, record: worldById(world.id) }))
      .filter((row): row is { world: WorldState; record: NonNullable<ReturnType<typeof worldById>> } => row.record !== undefined)
      .sort((a, b) => a.record.name.localeCompare(b.record.name));
    for (const row of border) {
      actions.push({ id: "attack", target: row.world.id, label: `Attack ${row.record.name} (${String(ATTACK_COST)} RP)` });
    }
  }
  if (points >= REINFORCE_COST) {
    const weak = heldBy(state, house)
      .filter((world) => world.defence < DEFENCE_CEILING)
      .map((world) => ({ world, record: worldById(world.id) }))
      .filter((row): row is { world: WorldState; record: NonNullable<ReturnType<typeof worldById>> } => row.record !== undefined)
      .sort((a, b) => a.record.name.localeCompare(b.record.name));
    for (const row of weak) {
      actions.push({ id: "reinforce", target: row.world.id, label: `Reinforce ${row.record.name} (${String(REINFORCE_COST)} RP)` });
    }
  }
  actions.push({ id: "endTurn", label: "End turn" });
  return actions;
}

function view(state: SuccessionState, seat: number): TableView {
  const activeHouse = houseOfSeat(state.active);
  const seats = ([0, 1] as const).map((index) => {
    const house = houseOfSeat(index);
    const record = houseById(house);
    const held = heldBy(state, house).length;
    const own = WORLDS.filter((world) => world.house === house).length;
    return {
      name: state.seats[index],
      lines: [
        `${record.name} (${record.realm})`,
        `${String(state.points[house])} resource points`,
        `${String(held)} of ${String(WORLDS.length)} worlds${held < own ? `, ${String(own - held)} of its own lost` : ""}`,
      ],
    };
  });
  const headline =
    state.winner === null
      ? `Succession Wars — turn ${String(state.turn)}, ${nameOf(activeHouse)}`
      : `Succession Wars — ${nameOf(state.winner)} holds the Inner Sphere`;
  const note =
    state.winner !== null
      ? `${nameOf(state.winner)} holds every world.`
      : seat !== state.active
        ? `It is ${nameOf(activeHouse)}'s turn.`
        : state.points[activeHouse] < ATTACK_COST
          ? `You need ${String(ATTACK_COST)} resource points to attack. An end of turn brings ${String(POINTS_PER_TURN)}.`
          : `An attack costs ${String(ATTACK_COST)} points. A reinforcement costs ${String(REINFORCE_COST)}.`;
  return {
    headline,
    ...(note === undefined ? {} : { note }),
    seats,
    actions: actionsFor(state, seat),
    log: state.log,
  };
}

/**
 * The same war with the two seats named. A join calls this, so the players' names appear without a new game: the
 * Houses, the worlds, the resource points, the turn and the log stay as they are.
 */
export function rename(state: SuccessionState, seats: [string, string]): SuccessionState {
  return { ...state, seats };
}

export const successionTable: TableGame<SuccessionState> & { rename: typeof rename } = {
  id: "succession-wars",
  title: "Succession Wars",
  blurb: "Two Great Houses fight for the worlds of the Inner Sphere, one border at a time.",
  create,
  view,
  act,
  rename,
};
