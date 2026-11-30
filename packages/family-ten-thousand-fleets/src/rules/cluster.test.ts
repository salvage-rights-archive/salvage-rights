import { describe, expect, it } from "vitest";
import { weaponById } from "./catalog";
import { resolveAttack } from "./combat";
import {
  CLUSTER_TABLE,
  clusterStrike,
  clustersHit,
  isClusterWeapon,
  rollCluster,
} from "./cluster";
import type { UnitDesign } from "./types";

const target: UnitDesign = {
  id: "test-target",
  name: "Test target",
  class: "mech",
  mass: 20,
  quality: "regular",
  armourTypeId: "light",
  defence: { front: { rating: 1, integrity: 10 } },
  weapons: [],
  crew: 1,
};

describe("the cluster chart", () => {
  it("prints five rows and the salvo sizes a missile uses", () => {
    expect(CLUSTER_TABLE).toHaveLength(5);
    expect(CLUSTER_TABLE[0]?.hits).toHaveLength(5);
  });

  it("rises with the roll and never exceeds the salvo", () => {
    for (const size of [2, 3, 4, 5, 6]) {
      const values = [2, 4, 6, 9, 11].map((roll) => clustersHit(roll, size));
      expect(values).toEqual([...values].sort((a, b) => a - b));
      expect(values[0]).toBeGreaterThanOrEqual(1);
      expect(values.at(-1)).toBe(size);
    }
  });

  it("matches the printed table", () => {
    expect(CLUSTER_TABLE.map((row) => row.roll)).toEqual([
      "2–3",
      "4–5",
      "6–8",
      "9–10",
      "11–12",
    ]);
    expect(CLUSTER_TABLE[2]?.hits).toEqual([2, 2, 3, 4, 4]);
  });

  it("splits the full-salvo damage across the groups that land", () => {
    expect(clusterStrike(3, 1, 3)).toBe(1);
    expect(clusterStrike(3, 2, 3)).toBe(2);
    expect(clusterStrike(3, 3, 3)).toBe(3);
    expect(clusterStrike(6, 1, 3)).toBe(2);
    expect(clusterStrike(6, 2, 3)).toBe(4);
    expect(clusterStrike(6, 3, 3)).toBe(6);
    // A hit still does one point when the salvo is small and rounded down.
    expect(clusterStrike(1, 1, 4)).toBe(1);
  });
});

describe("missiles in an attack", () => {
  it("knows which weapons cluster", () => {
    const lrm = weaponById("long-range-missiles");
    const laser = weaponById("medium-laser");
    expect(lrm && isClusterWeapon(lrm)).toBe(true);
    expect(laser && isClusterWeapon(laser)).toBe(false);
  });

  it("rolls the chart after a penetrating missile hit", () => {
    // Natural 12 to hit, then a 2 on the cluster die: one of three clusters lands.
    const values = [0.99, 0.99, 0, 0];
    const rng = () => values.shift() ?? 0.99;
    const result = resolveAttack({
      weaponId: "long-range-missiles",
      attackerGunnery: 2,
      distanceKm: 1,
      environment: "ground",
      target,
      facing: "front",
      rng,
    });
    expect(result?.penetrated).toBe(true);
    expect(result?.cluster?.hits).toBe(1);
    expect(result?.cluster?.clusters).toBe(3);
    expect(result?.damage).toBe(1);
  });

  it("does full damage when every cluster lands", () => {
    const result = resolveAttack({
      weaponId: "long-range-missiles",
      attackerGunnery: 2,
      distanceKm: 1,
      environment: "ground",
      target,
      facing: "front",
      rng: () => 0.99,
    });
    expect(result?.cluster?.hits).toBe(3);
    expect(result?.damage).toBe(3);
  });

  it("reports the die and the full-salvo damage with the roll", () => {
    const lrm = weaponById("long-range-missiles");
    if (lrm === undefined || !isClusterWeapon(lrm)) throw new Error("no LRM");
    const rolled = rollCluster(lrm, () => 0.99);
    expect(rolled.die).toBe(12);
    expect(rolled.fullDamage).toBe(3);
    expect(rolled.damage).toBe(3);
  });
});
