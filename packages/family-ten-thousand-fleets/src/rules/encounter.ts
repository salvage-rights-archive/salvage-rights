// An encounter: one character against the life of a world, a round at a time. The player acts first and the surviving
// creatures answer; a round is one exchange. Attacks use the same 2D6 and the same edge bonus as `personal.ts`, and
// damage is dealt to the character's Wounds and to each creature's own track.
// Side-based order is a deliberate simplification: a table with one player character does not need an initiative
// queue, and a swarm of six flies should not take six turns to say one thing.
// Nerve is the other half of a fight: a reaction roll says how the creatures open, and the first casualty asks the
// survivors whether they stay. A creature that breaks is marked fled and stops acting; the encounter is won when
// nothing is left standing or willing to fight.
import {
  check,
  clampTargetNumber,
  roll2D6,
  type CheckResult,
  type Rng,
  defaultRng,
} from "./dice";
import {
  checkBonus,
  derivedStats,
  skillRating,
  type Character,
} from "../data/rpg";
import { lifeformById, type Lifeform } from "../data/bestiary";
import { woundsFromMargin, type AttackSkillId } from "./personal";
import {
  moraleCheckBonus,
  nextMorale,
  reactionFor,
  REACTION_TEXT,
  type ReactionBand,
  type ReactionResult,
} from "./morale";

export interface Enemy {
  /** Unique within the encounter: "spiked-terror-1". */
  readonly key: string;
  readonly lifeId: string;
  readonly name: string;
  readonly wounds: number;
  readonly maxWounds: number;
  readonly defence: number;
  readonly initiative: number;
  readonly damage: number;
  readonly attackSkill: AttackSkillId;
  /** Modifiers from the bestiary, applied to the opening reaction and the first-casualty morale check. */
  readonly reaction: number;
  readonly morale: number;
  /** Shaken creatures stay in the fight but take one less on their attacks. */
  readonly shaken: boolean;
  /** Broken creatures leave; they are neither a target nor a threat. */
  readonly fled: boolean;
}

export type EncounterEvent =
  | "hit"
  | "miss"
  | "hurt"
  | "down"
  | "flee"
  | "reaction"
  | "over";

export interface EncounterLogEntry {
  readonly round: number;
  readonly event: EncounterEvent;
  readonly text: string;
}

export interface EncounterState {
  readonly round: number;
  readonly enemies: readonly Enemy[];
  /** Wounds the character has taken in this encounter. */
  readonly woundsTaken: number;
  readonly composureLost: number;
  readonly log: readonly EncounterLogEntry[];
  readonly over: boolean;
  readonly victory: boolean;
  /** How the creatures opened. Absent until the table rolls reaction. */
  readonly reaction?: ReactionResult;
  /** What the creatures are doing; `hostile` is the default when no reaction is rolled. */
  readonly stance: ReactionBand;
  /** The first casualty has already asked the survivors for their nerve. */
  readonly moraleTested: boolean;
}

export interface Spawn {
  readonly lifeId: string;
  readonly count: number;
}

const enemyFrom = (form: Lifeform, index: number, total: number): Enemy => ({
  key: `${form.id}-${String(index + 1)}`,
  lifeId: form.id,
  name: total === 1 ? form.name : `${form.name} ${String(index + 1)}`,
  wounds: form.wounds,
  maxWounds: form.wounds,
  defence: form.defence,
  initiative: form.initiative,
  damage: form.attack?.damage ?? 0,
  attackSkill: form.attack?.skill ?? "melee",
  reaction: form.reaction,
  morale: form.morale,
  shaken: false,
  fled: false,
});

/**
 * Builds the encounter from the bestiary. A lifeform that is not in the data is skipped rather than invented. The
 * creatures open hostile unless the table has already rolled a reaction and passes the band in.
 */
export const startEncounter = (
  spawns: readonly Spawn[],
  options: { readonly reaction?: ReactionBand } = {},
): EncounterState => {
  const enemies: Enemy[] = [];
  for (const spawn of spawns) {
    const form = lifeformById(spawn.lifeId);
    if (form === undefined) continue;
    for (let index = 0; index < Math.max(0, spawn.count); index += 1) {
      enemies.push(enemyFrom(form, index, spawn.count));
    }
  }
  return {
    round: 1,
    enemies,
    woundsTaken: 0,
    composureLost: 0,
    log:
      enemies.length === 0
        ? [{ round: 1, event: "over", text: "Nothing here to fight." }]
        : [],
    over: enemies.length === 0,
    victory: false,
    stance: options.reaction ?? "hostile",
    moraleTested: false,
  };
};

export const livingEnemies = (state: EncounterState): readonly Enemy[] =>
  state.enemies.filter((enemy) => enemy.wounds > 0 && !enemy.fled);

const signed = (value: number): string =>
  value >= 0 ? `+${String(value)}` : `−${String(Math.abs(value))}`;

/**
 * Roll the opening reaction. The first living creature's modifier stands for the group, because a table meets one
 * kind of thing at a time. The result is recorded and the stance follows it, but nothing is decided for the table:
 * an ignored party can still open fire, and a hostile one can still try to talk.
 */
export const rollEncounterReaction = (
  state: EncounterState,
  rng: Rng = defaultRng,
): EncounterState => {
  if (state.over) return state;
  const living = livingEnemies(state);
  const first = living[0];
  if (first === undefined) return state;
  const die = roll2D6(rng);
  const total = die + first.reaction;
  const band = reactionFor(total);
  const reaction: ReactionResult = {
    die,
    modifier: first.reaction,
    total,
    band,
    text: REACTION_TEXT[band],
  };
  return {
    ...state,
    reaction,
    stance: band,
    log: [
      ...state.log,
      {
        round: state.round,
        event: "reaction",
        text: `Reaction ${String(total)} (2D6 ${String(die)} ${signed(first.reaction)}): ${REACTION_TEXT[band]}`,
      },
    ],
  };
};

export const targetForEnemy = (
  attacker: Character,
  enemy: Enemy,
  skill: AttackSkillId = "shooting",
): number =>
  clampTargetNumber(
    enemy.defence -
      attacker.characteristics[skill === "shooting" ? "agility" : "fitness"] -
      skillRating(attacker, skill),
  );

/** What the creature needs to hit the character: the character's Defence, less the creature's speed. */
export const targetForCharacter = (
  character: Character,
  enemy: Enemy,
): number =>
  clampTargetNumber(
    derivedStats(character).defence -
      Math.floor(enemy.initiative / 3) +
      (enemy.shaken ? 1 : 0),
  );

/** What an exchange reports when nothing happens: no die is thrown, because nothing is being asked. */
const NO_EXCHANGE: CheckResult = {
  die: 2,
  modifier: 0,
  total: 2,
  targetNumber: 12,
  success: false,
  margin: -10,
};

export interface AttackExchange {
  readonly state: EncounterState;
  readonly check: CheckResult;
  readonly damage: number;
  readonly enemy: Enemy;
}

/**
 * One exchange: the character strikes one creature, then every creature still standing and willing strikes back.
 * The first time one of them drops, the survivors make a morale check; a bad failure breaks them and they leave.
 * The encounter ends the moment nothing is left standing or willing, and nothing acts after that.
 */
export const exchange = (
  character: Character,
  state: EncounterState,
  enemyKey: string,
  options: { readonly skill?: AttackSkillId } = {},
  rng: Rng = defaultRng,
): AttackExchange => {
  const enemy = state.enemies.find((entry) => entry.key === enemyKey);
  if (
    state.over ||
    enemy === undefined ||
    enemy.wounds <= 0 ||
    enemy.fled
  ) {
    return {
      state,
      check: NO_EXCHANGE,
      damage: 0,
      enemy: enemy ?? state.enemies[0]!,
    };
  }
  // The character's figures are asked once per exchange, not once per creature that answers.
  const derived = derivedStats(character);

  const log: EncounterLogEntry[] = [...state.log];
  // A party that was watching, withdrawing or ignoring is provoked by the first shot.
  let stance = state.stance;
  if (stance !== "hostile") {
    stance = "hostile";
    log.push({
      round: state.round,
      event: "reaction",
      text: "The shot settles it; they turn to fight.",
    });
  }

  const skillId: AttackSkillId = options.skill ?? "shooting";
  const attack = check(
    targetForEnemy(character, enemy, skillId),
    checkBonus(character, skillId),
    rng,
  );
  const damage = attack.success ? woundsFromMargin(attack.margin) : 0;
  log.push({
    round: state.round,
    event: attack.success ? "hit" : "miss",
    text: attack.success
      ? `You hit the ${enemy.name.toLowerCase()} for ${String(damage)} Wounds.`
      : `You miss the ${enemy.name.toLowerCase()}.`,
  });
  let enemies = state.enemies.map((entry) =>
    entry.key === enemy.key
      ? { ...entry, wounds: Math.max(0, entry.wounds - damage) }
      : entry,
  );
  const dropped =
    damage > 0 &&
    enemies.every((entry) => entry.key !== enemy.key || entry.wounds === 0);
  if (dropped) {
    log.push({
      round: state.round,
      event: "down",
      text: `The ${enemy.name.toLowerCase()} is down.`,
    });
  }

  let moraleTested = state.moraleTested;
  if (dropped && !moraleTested) {
    moraleTested = true;
    const before = enemies.filter(
      (entry) => entry.wounds > 0 && !entry.fled,
    ).length;
    const pressure =
      enemies.length > 0 && before * 2 <= enemies.length ? 2 : 0;
    const checks = new Map<string, ReturnType<typeof moraleCheckBonus>>();
    for (const foe of enemies) {
      if (foe.wounds <= 0 || foe.fled) continue;
      checks.set(foe.key, moraleCheckBonus(foe.morale, pressure, rng));
    }
    enemies = enemies.map((foe) => {
      const test = checks.get(foe.key);
      if (test === undefined) return foe;
      const nerve = nextMorale(foe.shaken ? "shaken" : "steady", test);
      if (nerve === "broken") {
        log.push({
          round: state.round,
          event: "flee",
          text: `The ${foe.name.toLowerCase()} breaks and runs.`,
        });
        return { ...foe, fled: true, shaken: false };
      }
      return { ...foe, shaken: nerve === "shaken" };
    });
  }

  let woundsTaken = state.woundsTaken;
  let composureLost = state.composureLost;
  let over = false;
  let victory = false;

  const survivors = enemies.filter(
    (entry) => entry.wounds > 0 && !entry.fled,
  );
  if (survivors.length === 0) {
    over = true;
    victory = true;
    const broke = enemies.some((entry) => entry.fled);
    log.push({
      round: state.round,
      event: "over",
      text: broke
        ? "The rest break and run. The encounter is over."
        : "The last of them is down. The encounter is over.",
    });
  } else {
    // An exchange is the character attacking, so by now the stance is hostile.
    for (const foe of survivors) {
      if (foe.damage <= 0) continue;
      const strike = check(
        clampTargetNumber(
          derived.defence -
            Math.floor(foe.initiative / 3) +
            (foe.shaken ? 1 : 0),
        ),
        0,
        rng,
      );
      if (!strike.success) {
        log.push({
          round: state.round,
          event: "miss",
          text: `The ${foe.name.toLowerCase()} misses you.`,
        });
        continue;
      }
      woundsTaken += foe.damage;
      composureLost += 1;
      log.push({
        round: state.round,
        event: "hurt",
        text: `The ${foe.name.toLowerCase()} hits you for ${String(foe.damage)} Wounds.`,
      });
      if (woundsTaken >= derived.wounds) {
        over = true;
        victory = false;
        log.push({
          round: state.round,
          event: "over",
          text: "You are out of Wounds. The encounter is over.",
        });
        break;
      }
    }
  }

  return {
    state: {
      ...state,
      enemies,
      woundsTaken,
      composureLost,
      log,
      over,
      victory,
      stance,
      moraleTested,
      round: state.round,
    },
    check: attack,
    damage,
    enemy,
  };
};

/** Moves to the next round when the encounter is still going. */
export const nextRound = (state: EncounterState): EncounterState =>
  state.over ? state : { ...state, round: state.round + 1 };

export interface EncounterSummary {
  readonly rounds: number;
  readonly woundsTaken: number;
  readonly enemiesDown: number;
  readonly enemiesFled: number;
  readonly enemiesTotal: number;
  readonly victory: boolean;
  readonly over: boolean;
}

export const encounterSummary = (state: EncounterState): EncounterSummary => ({
  rounds: state.round,
  woundsTaken: state.woundsTaken,
  enemiesDown: state.enemies.filter((enemy) => enemy.wounds <= 0).length,
  enemiesFled: state.enemies.filter((enemy) => enemy.fled).length,
  enemiesTotal: state.enemies.length,
  victory: state.victory,
  over: state.over,
});
