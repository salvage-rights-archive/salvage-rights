// An encounter: one character against the life of a world, a round at a time. The player acts first and the surviving
// creatures answer; a round is one exchange. Attacks use the same 2D6 and the same edge bonus as `personal.ts`, and
// damage is dealt to the character's Wounds and to each creature's own track.
// Side-based order is a deliberate simplification: a table with one player character does not need an initiative
// queue, and a swarm of six flies should not take six turns to say one thing.
import {
  check,
  clampTargetNumber,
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
}

export type EncounterEvent = "hit" | "miss" | "hurt" | "down" | "over";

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
});

/** Builds the encounter from the bestiary. A lifeform that is not in the data is skipped rather than invented. */
export const startEncounter = (spawns: readonly Spawn[]): EncounterState => {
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
  };
};

export const livingEnemies = (state: EncounterState): readonly Enemy[] =>
  state.enemies.filter((enemy) => enemy.wounds > 0);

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
    derivedStats(character).defence - Math.floor(enemy.initiative / 3),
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
 * One exchange: the character strikes one creature, then every creature still standing strikes back. The encounter
 * ends the moment the last creature drops or the character's Wounds are gone, and nothing acts after that.
 */
export const exchange = (
  character: Character,
  state: EncounterState,
  enemyKey: string,
  options: { readonly skill?: AttackSkillId } = {},
  rng: Rng = defaultRng,
): AttackExchange => {
  const enemy = state.enemies.find((entry) => entry.key === enemyKey);
  if (state.over || enemy === undefined || enemy.wounds <= 0) {
    return {
      state,
      check: NO_EXCHANGE,
      damage: 0,
      enemy: enemy ?? state.enemies[0]!,
    };
  }
  // The character's figures are asked once per exchange, not once per creature that answers.
  const derived = derivedStats(character);

  const skillId: AttackSkillId = options.skill ?? "shooting";
  const attack = check(
    targetForEnemy(character, enemy, skillId),
    checkBonus(character, skillId),
    rng,
  );
  const damage = attack.success ? woundsFromMargin(attack.margin) : 0;
  const log: EncounterLogEntry[] = [
    ...state.log,
    {
      round: state.round,
      event: attack.success ? "hit" : "miss",
      text: attack.success
        ? `You hit the ${enemy.name.toLowerCase()} for ${String(damage)} Wounds.`
        : `You miss the ${enemy.name.toLowerCase()}.`,
    },
  ];
  const enemies = state.enemies.map((entry) =>
    entry.key === enemy.key
      ? { ...entry, wounds: Math.max(0, entry.wounds - damage) }
      : entry,
  );
  if (
    damage > 0 &&
    enemies.every((entry) => entry.key !== enemy.key || entry.wounds === 0)
  ) {
    log.push({
      round: state.round,
      event: "down",
      text: `The ${enemy.name.toLowerCase()} is down.`,
    });
  }

  let woundsTaken = state.woundsTaken;
  let composureLost = state.composureLost;
  let over = false;
  let victory = false;

  const survivors = enemies.filter((entry) => entry.wounds > 0);
  if (survivors.length === 0) {
    over = true;
    victory = true;
    log.push({
      round: state.round,
      event: "over",
      text: "The last of them is down. The encounter is over.",
    });
  } else {
    for (const foe of survivors) {
      if (foe.damage <= 0) continue;
      const strike = check(
        clampTargetNumber(derived.defence - Math.floor(foe.initiative / 3)),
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
  readonly enemiesTotal: number;
  readonly victory: boolean;
  readonly over: boolean;
}

export const encounterSummary = (state: EncounterState): EncounterSummary => ({
  rounds: state.round,
  woundsTaken: state.woundsTaken,
  enemiesDown: state.enemies.filter((enemy) => enemy.wounds <= 0).length,
  enemiesTotal: state.enemies.length,
  victory: state.victory,
  over: state.over,
});
