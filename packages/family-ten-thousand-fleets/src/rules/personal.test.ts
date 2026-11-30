import { describe, expect, it } from "vitest";
import { createCharacter, derivedStats } from "../data/rpg";
import {
  personalAttackTargetNumber,
  COVERS,
  isDown,
  nerveCheck,
  personalAttack,
  woundsFromMargin,
} from "./personal";

const shooter = createCharacter({
  id: "s",
  name: "Shooter",
  raceId: "human",
  backgroundId: "marine",
});
const target = createCharacter({
  id: "t",
  name: "Target",
  raceId: "human",
  backgroundId: "cadet",
});

describe("cover", () => {
  it("sits on the defender's side of the target number", () => {
    expect(COVERS.map((cover) => cover.defence)).toEqual([0, 2, 4]);
    expect(personalAttackTargetNumber(shooter, target)).toBe(7);
    expect(
      personalAttackTargetNumber(shooter, target, { cover: "light" }),
    ).toBe(9);
    expect(
      personalAttackTargetNumber(shooter, target, { cover: "heavy" }),
    ).toBe(11);
  });

  it("uses Fitness and Melee for a hand-to-hand attack", () => {
    const brawler = createCharacter({
      id: "b",
      name: "Brawler",
      raceId: "alukan",
      backgroundId: "marine",
      skills: { melee: 1 },
    });
    // The target's Defence is 11, less Fitness 5 and Melee 1.
    expect(
      personalAttackTargetNumber(brawler, target, { skill: "melee" }),
    ).toBe(5);
  });
});

describe("a personal attack", () => {
  it("always hits on a natural 12 and never on a natural 2", () => {
    const hit = personalAttack(shooter, target, {}, () => 0.99);
    expect(hit.hit).toBe(true);
    expect(hit.check.die).toBe(12);
    const miss = personalAttack(shooter, target, {}, () => 0);
    expect(miss.hit).toBe(false);
    expect(miss.wounds).toBe(0);
  });

  it("deals more damage the better the hit", () => {
    expect(woundsFromMargin(0)).toBe(2);
    expect(woundsFromMargin(2)).toBe(2);
    expect(woundsFromMargin(3)).toBe(3);
    expect(woundsFromMargin(5)).toBe(4);
    const clean = personalAttack(shooter, target, {}, () => 0.99);
    expect(clean.wounds).toBe(4);
  });

  it("counts a character down at their Wounds", () => {
    const wounds = derivedStats(target).wounds;
    expect(isDown(target, wounds - 1)).toBe(false);
    expect(isDown(target, wounds)).toBe(true);
  });
});

describe("nerve", () => {
  it("costs no composure on a success and one or two on a failure", () => {
    expect(nerveCheck(target, 0, () => 0.99).composure).toBe(0);
    expect(nerveCheck(target, 0, () => 0).composure).toBe(2);
  });
});
