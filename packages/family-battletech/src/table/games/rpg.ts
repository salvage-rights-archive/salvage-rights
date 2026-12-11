// The shared table for the MechWarrior RPG: one scene, two characters and their dice. Both devices run this same
// module, so a table shared between them stays the same on both. The dice come from the state's seed, so the two
// devices agree on every number. Nothing here reads storage or the network.
//
// The six characteristics are A Time of War's core set, at that book's human baseline of 3 on its 1 to 10 scale.
// A check is 2D6 plus the characteristic against the difficulty the table sets, which is the book's base target
// of 8 unless the player picks another one.
import { addLog, randomSeed, rollDice } from "@salvage-rights/shared";
import type { TableActionRequest, TableGame, TableResult, TableSeatView, TableView } from "@salvage-rights/shared";

export type RpgAttribute = "str" | "bod" | "dex" | "rfl" | "int" | "wil";

/** The six characteristics, in the order a sheet lists them. */
export const RPG_ATTRIBUTES: readonly { id: RpgAttribute; label: string; name: string }[] = [
  { id: "str", label: "STR", name: "Strength" },
  { id: "bod", label: "BOD", name: "Body" },
  { id: "dex", label: "DEX", name: "Dexterity" },
  { id: "rfl", label: "RFL", name: "Reflexes" },
  { id: "int", label: "INT", name: "Intelligence" },
  { id: "wil", label: "WIL", name: "Willpower" },
];

/** A Time of War's human baseline: 3 in every characteristic. */
export const RPG_BASELINE = 3;
/** The condition track: five boxes. A character with no boxes left is out of the scene. */
export const RPG_CONDITION = 5;
/** The book's base target for a check. */
export const RPG_BASE_TARGET = 8;
/** The table keeps this many log lines, so a room's state stays small. */
const LOG_LIMIT = 40;

export interface RpgCharacter {
  name: string;
  attributes: Record<RpgAttribute, number>;
  /** The boxes still open. Zero means the character is out of the scene. */
  condition: number;
}

export interface RpgState {
  seed: number;
  /** The newest line is first. */
  log: string[];
  /** The scene's name. */
  scene: string;
  /** The round: it goes up when the first seat acts again. */
  turn: number;
  /** The seat with initiative. */
  active: number;
  /** One character for each seat. */
  characters: RpgCharacter[];
}

const baselineAttributes = (): Record<RpgAttribute, number> => ({
  str: RPG_BASELINE,
  bod: RPG_BASELINE,
  dex: RPG_BASELINE,
  rfl: RPG_BASELINE,
  int: RPG_BASELINE,
  wil: RPG_BASELINE,
});

/** A seat's name, or the seat's number when the player gave no name. */
function seatName(seats: [string, string], index: number): string {
  const name = (seats[index] ?? "").trim();
  return name === "" ? `Player ${String(index + 1)}` : name;
}

/** A whole number kept inside its range. */
function clamp(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function attributeOf(id: string | undefined): { id: RpgAttribute; label: string; name: string } | undefined {
  return RPG_ATTRIBUTES.find((attribute) => attribute.id === id);
}

/** The other character's index. Two seats, so it is the other one. */
function otherSeat(seat: number, count: number): number {
  return (seat + 1) % count;
}

/** The three short lines a seat shows. */
function linesFor(character: RpgCharacter): string[] {
  const line = (attributes: readonly { id: RpgAttribute; label: string }[]): string =>
    attributes.map((attribute) => `${attribute.label} ${String(character.attributes[attribute.id])}`).join(" · ");
  const condition =
    character.condition === 0 ? "Out of the scene" : `Condition ${String(character.condition)} of ${String(RPG_CONDITION)}`;
  return [line(RPG_ATTRIBUTES.slice(0, 3)), line(RPG_ATTRIBUTES.slice(3)), condition];
}

/** What the acting seat may do now. A character out of the scene can only end the turn. */
function actionsFor(state: RpgState, seat: number): TableView["actions"] {
  const acting = state.characters[seat];
  if (acting === undefined) return [];
  if (acting.condition === 0) return [{ id: "endTurn", label: "End the turn" }];
  const other = state.characters[otherSeat(seat, state.characters.length)];
  const checks = RPG_ATTRIBUTES.map((attribute) => ({
    id: "check",
    label: `Check ${attribute.label} against ${String(RPG_BASE_TARGET)}`,
    target: attribute.id,
    value: RPG_BASE_TARGET,
  }));
  const mark = { id: "damage", value: 1 };
  const clear = { id: "heal", value: 1 };
  return [
    ...checks,
    { ...mark, label: `Mark a box on ${acting.name}`, target: String(seat) },
    ...(other === undefined ? [] : [{ ...mark, label: `Mark a box on ${other.name}`, target: String(otherSeat(seat, state.characters.length)) }]),
    { ...clear, label: `Clear a box on ${acting.name}`, target: String(seat) },
    ...(other === undefined ? [] : [{ ...clear, label: `Clear a box on ${other.name}`, target: String(otherSeat(seat, state.characters.length)) }]),
    { id: "endTurn", label: "End the turn" },
  ];
}

export const rpgTable: TableGame<RpgState> & { rename(state: RpgState, seats: [string, string]): RpgState } = {
  id: "mechwarrior-rpg",
  title: "MechWarrior RPG table",
  blurb:
    "One scene, two characters and their dice. Roll a check on a characteristic, mark condition boxes and pass the turn.",

  create(seats, seed = randomSeed()): RpgState {
    const names = [seatName(seats, 0), seatName(seats, 1)];
    const characters: RpgCharacter[] = names.map((name) => ({
      name,
      attributes: baselineAttributes(),
      condition: RPG_CONDITION,
    }));
    return {
      seed,
      log: [`Scene 1 opens. ${names[0] ?? "Player 1"} has initiative.`],
      scene: "Scene 1",
      turn: 1,
      active: 0,
      characters,
    };
  },

  /**
   * The same scene with each character named for its seat. A join calls this, so the players' names appear without a
   * new scene: the condition boxes, the characteristics, the turn and the log stay as they are.
   */
  rename(state, seats): RpgState {
    return {
      ...state,
      characters: state.characters.map((character, index) => ({ ...character, name: seats[index] ?? character.name })),
    };
  },

  view(state, seat): TableView {
    const active = state.characters[state.active];
    const activeName = active?.name ?? "the other player";
    const out = active !== undefined && active.condition === 0;
    const headline = `${state.scene}, turn ${String(state.turn)} — ${
      out ? `${activeName} is out of the scene` : `${activeName} to act`
    }`;
    const seats: TableSeatView[] = state.characters.map((character) => ({
      name: character.name,
      lines: linesFor(character),
    }));
    return {
      headline,
      note:
        seat === state.active
          ? out
            ? "A character out of the scene can only end the turn."
            : "Roll a check, mark or clear a box, or end the turn."
          : `It is ${activeName}'s turn.`,
      seats,
      actions: seat === state.active ? actionsFor(state, seat) : [],
      log: state.log,
    };
  },

  act(state, action: TableActionRequest): TableResult<RpgState> {
    const { seat } = action;
    if (!Number.isInteger(seat) || seat < 0 || seat >= state.characters.length) {
      return { error: "There is no such seat at this table." };
    }
    const acting = state.characters[seat];
    if (acting === undefined) return { error: "That seat has no character." };
    if (seat !== state.active) {
      const holder = state.characters[state.active]?.name ?? "the other player";
      return { error: `It is ${holder}'s turn.` };
    }
    // A character who is out of the scene acts on nothing but the turn itself, so the table cannot stall.
    if (acting.condition === 0 && action.id !== "endTurn") {
      return { error: `${acting.name} is out of the scene and cannot act.` };
    }

    if (action.id === "check") {
      const attribute = attributeOf(action.target);
      if (attribute === undefined) return { error: "That is not one of the six characteristics." };
      const target = clamp(action.value, 2, 12, RPG_BASE_TARGET);
      const roll = rollDice(state.seed);
      const total = roll.total + acting.attributes[attribute.id];
      const success = total >= target;
      const line = `${acting.name} rolls ${attribute.label}: ${String(total)} (${String(roll.die[0])} + ${String(
        roll.die[1],
      )} + ${String(acting.attributes[attribute.id])}) against ${String(target)} — ${success ? "success" : "failure"}.`;
      return { state: { ...state, seed: roll.seed, log: addLog(state.log, line, LOG_LIMIT) } };
    }

    if (action.id === "damage" || action.id === "heal") {
      const index = Number(action.target);
      if (!Number.isInteger(index) || index < 0 || index >= state.characters.length) {
        return { error: "That is not a character at this table." };
      }
      const character = state.characters[index];
      if (character === undefined) return { error: "That is not a character at this table." };
      const boxes = clamp(action.value, 1, RPG_CONDITION, 1);
      if (action.id === "damage") {
        if (character.condition === 0) return { error: `${character.name} is already out of the scene.` };
        const condition = Math.max(0, character.condition - boxes);
        const line =
          condition === 0
            ? `${character.name} is out of the scene.`
            : `${character.name} marks ${String(boxes)} box${boxes === 1 ? "" : "es"}; ${String(condition)} of ${String(
                RPG_CONDITION,
              )} left.`;
        return { state: withCharacter(state, index, { ...character, condition }, line) };
      }
      if (character.condition >= RPG_CONDITION) return { error: `${character.name} has no boxes to clear.` };
      const condition = Math.min(RPG_CONDITION, character.condition + boxes);
      const line = `${character.name} clears ${String(boxes)} box${boxes === 1 ? "" : "es"}; ${String(condition)} of ${String(
        RPG_CONDITION,
      )} left.`;
      return { state: withCharacter(state, index, { ...character, condition }, line) };
    }

    if (action.id === "endTurn") {
      const active = otherSeat(seat, state.characters.length);
      const turn = active === 0 ? state.turn + 1 : state.turn;
      const next = state.characters[active]?.name ?? "the other player";
      const line = `Turn ${String(turn)}: ${next} acts.`;
      return { state: { ...state, active, turn, log: addLog(state.log, line, LOG_LIMIT) } };
    }

    return { error: "This table has no such action." };
  },
};

/** The state with one character changed and a line added to the log. */
function withCharacter(state: RpgState, index: number, character: RpgCharacter, line: string): RpgState {
  const characters = state.characters.map((current, at) => (at === index ? character : current));
  return { ...state, characters, log: addLog(state.log, line, LOG_LIMIT) };
}
