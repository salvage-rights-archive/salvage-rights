import { describe, expect, it } from "vitest";
import { createCharacter, derivedStats } from "../data/rpg";
import { lifeformById } from "../data/bestiary";
import {
  encounterSummary,
  exchange,
  livingEnemies,
  nextRound,
  rollEncounterReaction,
  startEncounter,
  targetForCharacter,
  targetForEnemy,
} from "./encounter";

const shooter = createCharacter({
  id: "s",
  name: "Shooter",
  raceId: "human",
  backgroundId: "marine",
});

describe("building an encounter", () => {
  it("expands a spawn into numbered creatures", () => {
    const state = startEncounter([{ lifeId: "coral-fish", count: 2 }]);
    expect(state.enemies).toHaveLength(2);
    expect(state.enemies.map((enemy) => enemy.name)).toEqual([
      "Coral fish 1",
      "Coral fish 2",
    ]);
    expect(state.round).toBe(1);
    expect(state.over).toBe(false);
  });

  it("skips a creature that is not in the bestiary rather than inventing one", () => {
    const state = startEncounter([{ lifeId: "no-such-beast", count: 3 }]);
    expect(state.enemies).toHaveLength(0);
    expect(state.over).toBe(true);
  });

  it("sets the target numbers from the sheet's figures", () => {
    const cat = startEncounter([{ lifeId: "tree-cat", count: 1 }]).enemies[0];
    const deathRoot = startEncounter([{ lifeId: "death-root", count: 1 }])
      .enemies[0];
    expect(cat).toBeDefined();
    expect(deathRoot).toBeDefined();
    if (cat === undefined || deathRoot === undefined) return;
    // tree cat Defence 13, less Agility 3 and Shooting 1.
    expect(targetForEnemy(shooter, cat)).toBe(9);
    // death root Defence 9, less the same training.
    expect(targetForEnemy(shooter, deathRoot)).toBe(5);
    // the character's Defence, less the creature's speed.
    expect(targetForCharacter(shooter, cat)).toBe(
      11 - Math.floor(cat.initiative / 3),
    );
  });
});

describe("an exchange", () => {
  it("damages the creature and lets the survivors answer", () => {
    const state = startEncounter([{ lifeId: "death-root", count: 1 }]);
    const enemy = state.enemies[0];
    if (enemy === undefined) throw new Error("no death root");
    const result = exchange(shooter, state, enemy.key, {}, () => 0.99);
    expect(result.check.success).toBe(true);
    expect(result.damage).toBe(4);
    expect(result.state.enemies[0]?.wounds).toBe(enemy.maxWounds - 4);
    // With a natural 12 on every die the colony hits back for its damage.
    expect(result.state.woundsTaken).toBe(3);
    expect(result.state.composureLost).toBe(1);
  });

  it("ends in victory when the last creature drops", () => {
    const state = startEncounter([{ lifeId: "coral-fish", count: 1 }]);
    const enemy = state.enemies[0];
    if (enemy === undefined) throw new Error("no coral fish");
    const result = exchange(shooter, state, enemy.key, {}, () => 0.99);
    expect(result.state.over).toBe(true);
    expect(result.state.victory).toBe(true);
    expect(livingEnemies(result.state)).toHaveLength(0);
    expect(encounterSummary(result.state).enemiesDown).toBe(1);
  });

  it("ends in defeat when the character's Wounds are gone", () => {
    const state = startEncounter([{ lifeId: "spiked-terror", count: 1 }]);
    const enemy = state.enemies[0];
    if (enemy === undefined) throw new Error("no terror");
    const nearlyDown = {
      ...state,
      woundsTaken: derivedStats(shooter).wounds - 1,
    };
    const result = exchange(shooter, nearlyDown, enemy.key, {}, () => 0.99);
    expect(result.state.over).toBe(true);
    expect(result.state.victory).toBe(false);
  });

  it("does nothing once the encounter is over", () => {
    const state = {
      ...startEncounter([{ lifeId: "coral-fish", count: 1 }]),
      over: true,
      victory: true,
    };
    const enemy = state.enemies[0];
    if (enemy === undefined) throw new Error("no coral fish");
    const result = exchange(shooter, state, enemy.key, {}, () => 0.99);
    expect(result.damage).toBe(0);
    expect(result.state).toBe(state);
  });

  it("refuses to act on a creature that is already down", () => {
    const state = startEncounter([{ lifeId: "coral-fish", count: 2 }]);
    const first = state.enemies[0];
    if (first === undefined) throw new Error("no coral fish");
    const downed = {
      ...state,
      enemies: state.enemies.map((enemy, index) =>
        index === 0 ? { ...enemy, wounds: 0 } : enemy,
      ),
    };
    const result = exchange(shooter, downed, first.key, {}, () => 0.99);
    expect(result.damage).toBe(0);
  });

  it("moves the round on only while the fight is going", () => {
    const state = startEncounter([{ lifeId: "spiked-terror", count: 1 }]);
    expect(nextRound(state).round).toBe(2);
    expect(nextRound({ ...state, over: true }).round).toBe(1);
  });
});

describe("nerve in an encounter", () => {
  it("records the opening reaction and follows its stance", () => {
    const state = startEncounter([{ lifeId: "coral-fish", count: 1 }]);
    // A natural 12 less the coral fish's -3 is 9: they withdraw.
    const rolled = rollEncounterReaction(state, () => 0.99);
    expect(rolled.reaction?.die).toBe(12);
    expect(rolled.reaction?.total).toBe(9);
    expect(rolled.stance).toBe("withdraws");
    expect(rolled.log.at(-1)?.event).toBe("reaction");
  });

  it("breaks the survivor when the first of its group drops", () => {
    const state = startEncounter([{ lifeId: "coral-fish", count: 2 }]);
    const first = state.enemies[0];
    if (first === undefined) throw new Error("no coral fish");
    // A natural 12 kills the first fish; the survivor rolls snake eyes, less its -2, against 10.
    const values = [0.99, 0.99, 0, 0];
    const rng = () => values.shift() ?? 0.99;
    const result = exchange(shooter, state, first.key, {}, rng);
    const survivor = result.state.enemies[1];
    expect(survivor?.fled).toBe(true);
    expect(result.state.over).toBe(true);
    expect(result.state.victory).toBe(true);
    expect(encounterSummary(result.state).enemiesFled).toBe(1);
    expect(livingEnemies(result.state)).toHaveLength(0);
  });
});

describe("the bestiary's own numbers", () => {
  it("gives the death root a colony that can be fought", () => {
    const root = lifeformById("death-root");
    expect(root?.traits.map((trait) => trait.id)).toContain("colony");
    expect(root?.attack?.damage).toBe(3);
  });
});
