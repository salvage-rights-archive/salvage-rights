// Dice, cost helpers and resolution: the engine's arithmetic, checked against figures that can be worked by hand.
import { describe, expect, it } from "vitest";
import { byTable, cumulative, halve, perPoint, threshold, triangular } from "./cost";
import { OPEN_2D10, chanceAtLeast, chanceBeats, d6, diceText, distribution, roll, totalOf } from "./dice";
import { avgDown, characteristic, chance, describe as describeRoll } from "./resolution";

const seq = (...values: number[]): (() => number) => {
  let i = 0;
  return () => values[i++ % values.length] ?? 0;
};
const sum = (m: Map<number, number>): number => [...m.values()].reduce((a, b) => a + b, 0);

describe("dice", () => {
  it("works 2D6 exactly: 36 outcomes, 7 the most likely, 12 one in 36", () => {
    const d = distribution(d6(2));
    expect(sum(d)).toBeCloseTo(1, 12);
    expect(d.get(7)).toBeCloseTo(6 / 36, 12);
    expect(chanceAtLeast(d6(2), 12)).toBeCloseTo(1 / 36, 12);
    expect(chanceAtLeast(d6(2), 8)).toBeCloseTo(15 / 36, 12);
    expect(chanceAtLeast(d6(2, 3), 8)).toBeCloseTo(chanceAtLeast(d6(2), 5), 12);
  });

  it("keeps the lowest two of 3D6: a total of 2 needs two or more ones, 16 in 216", () => {
    const spec = { count: 3, sides: 6 as const, keep: { n: 2, which: "low" as const } };
    const d = distribution(spec);
    expect(sum(d)).toBeCloseTo(1, 12);
    expect(d.get(2)).toBeCloseTo(16 / 216, 12);
    expect(d.get(12)).toBeCloseTo(1 / 216, 12);
    expect(distribution({ ...spec, keep: { n: 2, which: "high" } }).get(12)).toBeCloseTo(16 / 216, 12);
  });

  it("opens 2D10: a 10 rerolls and adds, so a lone die shows 11 one time in 100 and the mean passes 11", () => {
    const one = distribution({ count: 1, sides: 10, explode: { on: 10, depth: 1 } });
    expect(one.get(11)).toBeCloseTo(1 / 100, 12);
    expect(one.has(10)).toBe(false);
    expect(one.get(1)).toBeCloseTo(0.1, 12);
    const open = distribution(OPEN_2D10);
    expect(sum(open)).toBeCloseTo(1, 9);
    const mean = [...open].reduce((a, [t, p]) => a + t * p, 0);
    expect(mean).toBeGreaterThan(12);
    expect(mean).toBeLessThan(13);
  });

  it("rolls with an injected generator, open dice adding their rerolls, and totals a typed roll the same way", () => {
    expect(roll(d6(2, 1), seq(0, 0.99))).toEqual({ dice: [1, 6], total: 8 });
    expect(roll({ count: 1, sides: 10, explode: { on: 10, depth: 4 } }, seq(0.95, 0.05))).toEqual({ dice: [11], total: 11 });
    expect(roll({ count: 3, sides: 6, keep: { n: 2, which: "low" } }, seq(0.99, 0, 0.5)).total).toBe(1 + 4);
    expect(totalOf(d6(2, 2), [3, 4])).toBe(9);
    expect(totalOf({ count: 3, sides: 6, keep: { n: 2, which: "high" } }, [1, 5, 6])).toBe(11);
  });

  it("gives the roller the ties when two rolls meet", () => {
    expect(chanceBeats(d6(2), d6(2))).toBeCloseTo((1 + 146 / 1296) / 2, 12);
  });

  it("names the dice in words", () => {
    expect(diceText(d6(2))).toBe("2D6");
    expect(diceText({ count: 3, sides: 6, keep: { n: 2, which: "low" } })).toBe("3D6 (lowest 2)");
    expect(diceText({ ...OPEN_2D10, plus: 3 })).toBe("2D10 (open) +3");
  });
});

describe("cost helpers", () => {
  it("reads a table, clamping off its ends", () => {
    expect(byTable({ 2: -60, 6: 0, 12: 300 }, 12)).toBe(300);
    expect(byTable({ 2: -60, 6: 0, 12: 300 }, 15)).toBe(300);
    expect(byTable({ 2: -60, 6: 0, 12: 300 }, 0)).toBe(-60);
  });
  it("prices a level as the table's cumulative figure less the free levels", () => {
    const t = [0, 20, 30, 50, 80];
    expect(cumulative(t, 4)).toBe(80);
    expect(cumulative(t, 3, 1)).toBe(30);
    expect(cumulative(t, 99)).toBe(80);
  });
  it("prices by the point, by a threshold, by triangle and by halves", () => {
    expect(perPoint(100, 7, 4)).toBe(300);
    expect(threshold(8, 6, 1, 2)).toBe(10);
    expect(threshold(5, 6, 1, 2)).toBe(5);
    expect([1, 2, 3, 4, 5, 6].map(triangular)).toEqual([1, 3, 6, 10, 15, 21]);
    expect(halve(15)).toBe(7);
    expect(halve(15, "up")).toBe(8);
  });
});

describe("resolution", () => {
  it("describes the three ways a skill is rolled and gives the chance of each", () => {
    expect(describeRoll({ kind: "target", dice: d6(2), target: 8 })).toBe("8+ on 2D6");
    expect(describeRoll({ kind: "bonus-vs-tn", dice: OPEN_2D10, bonus: 5 })).toBe("2D10 (open) +5 vs TN");
    expect(describeRoll({ kind: "bonus-vs-tn", dice: d6(2), bonus: 6, tn: 8 })).toBe("2D6 +6 vs TN 8: 2+ needed on the dice");
    expect(describeRoll({ kind: "bonus-vs-dice", dice: d6(2), bonus: 5, against: [d6(3)] })).toBe("2D6 +5 vs 3D6");
    expect(chance({ kind: "target", dice: d6(2), target: 8 })).toBeCloseTo(15 / 36, 12);
    expect(chance({ kind: "bonus-vs-tn", dice: d6(2), bonus: 2 }, 9)).toBeCloseTo(chanceAtLeast(d6(2), 7), 12);
    expect(chance({ kind: "bonus-vs-tn", dice: d6(2), bonus: 2 })).toBe(0);
    expect(chance({ kind: "bonus-vs-dice", dice: d6(2), bonus: 0, against: [d6(2)] })).toBeCloseTo(chanceBeats(d6(2), d6(2)), 12);
  });
  it("averages scores down and works a characteristic", () => {
    expect(avgDown([9, 6])).toBe(7);
    expect(avgDown([])).toBe(0);
    expect(characteristic(18, 5, 4)).toBe(9);
  });
});
