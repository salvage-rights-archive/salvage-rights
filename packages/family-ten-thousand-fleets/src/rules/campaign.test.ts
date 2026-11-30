import { describe, expect, it } from "vitest";
import { createCharacter, derivedStats } from "../data/rpg";
import {
  advanceStory,
  beginFight,
  campaignMission,
  campaignTracks,
  campaignXp,
  currentScene,
  fightRound,
  restCampaign,
  resolveScene,
  selectMission,
  startCampaign,
  type CampaignState,
} from "./campaign";

const hero = createCharacter({
  id: "hero",
  name: "Vee",
  raceId: "human",
  backgroundId: "cadet",
});

const playThrough = (state: CampaignState): CampaignState => {
  let current = state;
  let guard = 0;
  while (!current.finished && guard < 50) {
    guard += 1;
    const scene = currentScene(current);
    if (scene === undefined) break;
    if (scene.kind === "test" && scene.test !== undefined) {
      const result = resolveScene(
        hero,
        current,
        scene.test.skills[0] ?? "athletics",
        () => 0.99,
      );
      if (!result.ok) throw new Error(result.reason);
      current = result.state;
    } else {
      const result = advanceStory(current);
      if (!result.ok) throw new Error(result.reason);
      current = result.state;
    }
  }
  return current;
};

describe("a campaign run", () => {
  it("starts on the first arc's first mission, at a story beat", () => {
    const state = startCampaign(hero.id);
    expect(state.arcId).toBe("hard-burn");
    expect(state.missionId).toBe("jungle-run");
    expect(state.sceneIndex).toBe(0);
    expect(state.finished).toBe(false);
    expect(currentScene(state)?.kind).toBe("story");
  });

  it("moves on from a story beat without rolling anything", () => {
    const result = advanceStory(startCampaign(hero.id));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.sceneIndex).toBe(1);
    expect(result.state.xp).toBe(0);
    expect(result.state.log).toHaveLength(1);
    expect(currentScene(result.state)?.kind).toBe("test");
  });

  it("rolls the character's own check and pays the scene's experience on success", () => {
    const started = advanceStory(startCampaign(hero.id));
    if (!started.ok) throw new Error(started.reason);
    const result = resolveScene(hero, started.state, "athletics", () => 0.99);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.check.success).toBe(true);
    expect(result.check.die).toBe(12);
    expect(result.state.xp).toBe(2);
    expect(result.state.wounds).toBe(0);
    expect(result.state.log.at(-1)?.success).toBe(true);
  });

  it("takes wounds and composure on a failure, capped at the character's tracks", () => {
    const started = advanceStory(startCampaign(hero.id));
    if (!started.ok) throw new Error(started.reason);
    const result = resolveScene(hero, started.state, "athletics", () => 0);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.check.success).toBe(false);
    expect(result.state.xp).toBe(1);
    expect(result.state.wounds).toBe(2);
    const capped = { ...result.state, wounds: 999, composure: 999 };
    expect(campaignTracks(hero, capped).woundsRemaining).toBe(0);
    expect(campaignTracks(hero, capped).out).toBe(true);
  });

  it("refuses an approach the scene does not offer", () => {
    const started = advanceStory(startCampaign(hero.id));
    if (!started.ok) throw new Error(started.reason);
    const refused = resolveScene(hero, started.state, "medicine", () => 0.99);
    expect(refused.ok).toBe(false);
    if (refused.ok) return;
    expect(refused.reason).toContain("Medicine");
  });

  it("finishes a mission, pays its reward and counts the run's experience", () => {
    const finished = playThrough(startCampaign(hero.id));
    expect(finished.finished).toBe(true);
    expect(currentScene(finished)).toBeUndefined();
    // Two test scenes at 2 XP, then the mission's 4.
    expect(campaignXp(finished)).toBe(8);
    expect(campaignMission(finished)?.id).toBe("jungle-run");
    expect(finished.log.at(-1)?.sceneId).toBe("jungle-run:complete");
  });

  it("keeps the run when the table switches mission, and starts the new one at its first scene", () => {
    const finished = playThrough(startCampaign(hero.id));
    const moved = selectMission(finished, "black-queen", "convoy-seven");
    expect(moved.sceneIndex).toBe(0);
    expect(moved.finished).toBe(false);
    expect(moved.xp).toBe(finished.xp);
    expect(moved.arcId).toBe("black-queen");
    expect(currentScene(moved)?.title).toBe("Nine hulls");
  });

  it("patches the character up between missions without losing the run's experience", () => {
    const started = advanceStory(startCampaign(hero.id));
    if (!started.ok) throw new Error(started.reason);
    const hurt = resolveScene(hero, started.state, "athletics", () => 0);
    if (!hurt.ok) throw new Error(hurt.reason);
    const rested = restCampaign(hurt.state);
    expect(rested.wounds).toBe(0);
    expect(rested.composure).toBe(0);
    expect(rested.xp).toBe(hurt.state.xp);
  });

  it("refuses a mission id that is not in the data", () => {
    const bogus = selectMission(
      startCampaign(hero.id),
      "hard-burn",
      "no-such-mission",
    );
    expect(bogus.finished).toBe(true);
    expect(currentScene(bogus)).toBeUndefined();
  });
});

describe("a fight scene", () => {
  const scripted = (values: readonly number[]): (() => number) => {
    let index = 0;
    return () => {
      const value = values[index % values.length] ?? 0.5;
      index += 1;
      return value;
    };
  };

  it("starts from the bestiary, runs rounds, and settles the scene on a victory", () => {
    const atSnarl = selectMission(
      startCampaign(hero.id),
      "hard-burn",
      "the-snarl",
    );
    const story = advanceStory(atSnarl);
    if (!story.ok) throw new Error(story.reason);
    const scene = currentScene(story.state);
    expect(scene?.kind).toBe("fight");

    const begun = beginFight(hero, story.state);
    expect(begun.ok).toBe(true);
    if (!begun.ok) return;
    expect(begun.state.encounter?.enemies).toHaveLength(1);

    let running = begun.state;
    let guard = 0;
    while (running.encounter !== undefined && guard < 40) {
      guard += 1;
      const target = running.encounter.enemies.find(
        (enemy) => enemy.wounds > 0,
      );
      if (target === undefined) break;
      const round = fightRound(hero, running, target.key, scripted([0.99, 0]));
      if (!round.ok) throw new Error(round.reason);
      running = round.state;
    }

    expect(guard).toBeGreaterThan(1);
    expect(running.encounter).toBeUndefined();
    expect(running.sceneIndex).toBe(2);
    expect(running.log.some((entry) => entry.title === "The colony")).toBe(
      true,
    );
    expect(running.xp).toBeGreaterThan(0);
  });

  it("refuses a fight round when the scene is not a fight", () => {
    const started = startCampaign(hero.id);
    const refused = fightRound(hero, started, "death-root-1", () => 0.99);
    expect(refused.ok).toBe(false);
  });

  it("refuses to begin a fight twice", () => {
    const atSnarl = selectMission(
      startCampaign(hero.id),
      "hard-burn",
      "the-snarl",
    );
    const story = advanceStory(atSnarl);
    if (!story.ok) throw new Error(story.reason);
    const begun = beginFight(hero, story.state);
    if (!begun.ok) throw new Error(begun.reason);
    const again = beginFight(hero, begun.state);
    expect(again.ok).toBe(false);
  });
});

describe("the tracks", () => {
  it("reports remaining wounds and composure against the character's own figures", () => {
    const derived = derivedStats(hero);
    const state = { ...startCampaign(hero.id), wounds: 5, composure: 3 };
    const tracks = campaignTracks(hero, state);
    expect(tracks.wounds).toBe(derived.wounds);
    expect(tracks.woundsRemaining).toBe(derived.wounds - 5);
    expect(tracks.composureRemaining).toBe(derived.composure - 3);
    expect(tracks.out).toBe(false);
  });
});
