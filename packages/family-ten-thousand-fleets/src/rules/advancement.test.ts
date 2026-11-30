import { describe, expect, it } from "vitest";
import { createCharacter, RANKS, rankForXp } from "../data/rpg";
import {
  advancementOptions,
  applyAdvancement,
  awardXp,
  characteristicCost,
  EDGE_COST,
  MAX_CHARACTERISTIC,
  MAX_SKILL,
  rankProgress,
  skillCost,
} from "./advancement";

const hero = (xp: number) =>
  createCharacter({
    id: "hero",
    name: "Vee",
    raceId: "human",
    backgroundId: "cadet",
    xp,
  });

describe("ranks", () => {
  it("follows experience up the ladder and stops at the top", () => {
    expect(rankForXp(0).id).toBe("cadet");
    expect(rankForXp(20).id).toBe("ensign");
    expect(rankForXp(49).id).toBe("ensign");
    expect(rankForXp(50).id).toBe("lieutenant");
    expect(rankForXp(99999).id).toBe(RANKS[RANKS.length - 1]?.id);
  });

  it("reports how far the character is from the next rank", () => {
    const progress = rankProgress(hero(35));
    expect(progress.rank.id).toBe("ensign");
    expect(progress.next?.id).toBe("lieutenant");
    expect(progress.into).toBe(15);
    expect(progress.needed).toBe(30);
  });

  it("has no next rank at the top of the ladder", () => {
    const progress = rankProgress(hero(380));
    expect(progress.next).toBeUndefined();
    expect(progress.needed).toBeUndefined();
  });
});

describe("advancement options", () => {
  it("prices a characteristic and a skill off the value being bought", () => {
    expect(characteristicCost(3)).toBe(3);
    expect(characteristicCost(6)).toBe(5);
    expect(characteristicCost(8)).toBe(8);
    expect(skillCost(1)).toBe(2);
    expect(skillCost(3)).toBe(4);
    expect(skillCost(4)).toBe(6);
  });

  it("lists every characteristic, skill and unowned edge, marking what experience cannot cover", () => {
    const options = advancementOptions(hero(1));
    expect(
      options.filter((option) => option.kind === "characteristic"),
    ).toHaveLength(6);
    expect(options.filter((option) => option.kind === "skill")).toHaveLength(
      12,
    );
    expect(options.filter((option) => option.kind === "edge")).toHaveLength(8);
    const fitness = options.find(
      (option) => option.kind === "characteristic" && option.id === "fitness",
    );
    expect(fitness?.cost).toBe(3);
    expect(fitness?.affordable).toBe(false);
    expect(fitness?.blocked).toBe("Needs 3 XP.");
  });

  it("stops offering an edge the character already holds", () => {
    const options = advancementOptions({ ...hero(100), edges: ["steady-aim"] });
    expect(
      options.find(
        (option) => option.kind === "edge" && option.id === "steady-aim",
      ),
    ).toBeUndefined();
  });

  it("closes an option at the ceiling", () => {
    const strong = createCharacter({
      id: "s",
      name: "S",
      raceId: "alukan",
      backgroundId: "cadet",
      xp: 200,
      characteristics: { fitness: MAX_CHARACTERISTIC },
    });
    const option = advancementOptions(strong).find(
      (entry) => entry.kind === "characteristic" && entry.id === "fitness",
    );
    expect(option?.affordable).toBe(false);
    expect(option?.blocked).toContain("maximum");
    expect(skillCost(MAX_SKILL)).toBe(6);
  });
});

describe("spending experience", () => {
  it("raises a characteristic and takes the cost out of the experience", () => {
    const result = applyAdvancement(hero(10), {
      kind: "characteristic",
      id: "fitness",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.character.characteristics.fitness).toBe(4);
    expect(result.character.xp).toBe(7);
  });

  it("raises a skill's bought points, leaving the background's free level alone", () => {
    const result = applyAdvancement(hero(10), { kind: "skill", id: "pilot" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.character.skills.pilot).toBe(1);
    expect(result.character.xp).toBe(8);
  });

  it("buys an edge once, for the edge price", () => {
    const result = applyAdvancement(hero(10), {
      kind: "edge",
      id: "steady-aim",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.character.edges).toEqual(["steady-aim"]);
    expect(result.character.xp).toBe(10 - EDGE_COST);
  });

  it("refuses what the experience cannot cover, and refuses it again after it is bought", () => {
    const poor = applyAdvancement(hero(0), {
      kind: "characteristic",
      id: "fitness",
    });
    expect(poor.ok).toBe(false);
    if (poor.ok) return;
    expect(poor.reason).toContain("XP");

    const twice = applyAdvancement(
      { ...hero(100), edges: ["steady-aim"] },
      { kind: "edge", id: "steady-aim" },
    );
    expect(twice.ok).toBe(false);
  });

  it("never lets experience go negative", () => {
    expect(awardXp(hero(5), -20).xp).toBe(5);
    expect(awardXp(hero(5), 3).xp).toBe(8);
  });
});
