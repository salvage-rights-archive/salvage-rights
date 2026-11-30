import { describe, expect, it } from "vitest";
import { resolveAttack } from "./combat";
import type { Rng } from "./dice";
import { sampleUnitById } from "./data";

const scripted = (values: readonly number[]): Rng => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe("weapon traits", () => {
  it("adds one WR against infantry for an anti-personnel weapon", () => {
    const result = resolveAttack({
      weaponId: "combat-shotgun",
      attackerGunnery: 4,
      distanceKm: 0.05,
      environment: "ground",
      target: sampleUnitById("marine-squad")!,
      facing: "front",
      rng: scripted([0.9, 0.9]),
    });
    expect(result?.effectiveRating).toBe(2);
    expect(result?.penetrated).toBe(true);
  });

  it("reports suppression even when the armour holds", () => {
    const result = resolveAttack({
      weaponId: "squad-automatic",
      attackerGunnery: 4,
      distanceKm: 0.2,
      environment: "ground",
      target: sampleUnitById("t3-tyro")!,
      facing: "front",
      rng: scripted([0.9, 0.9]),
    });
    expect(result?.hit).toBe(true);
    expect(result?.penetrated).toBe(false);
    expect(result?.suppression).toBe(1);
  });

  it("reports an ion drain on a hit", () => {
    const result = resolveAttack({
      weaponId: "heavy-ion-rifle",
      attackerGunnery: 4,
      distanceKm: 3,
      environment: "ground",
      target: sampleUnitById("t3-tyro")!,
      facing: "side",
      rng: scripted([0.9, 0.9, 0.9, 0.9]),
    });
    expect(result?.penetrated).toBe(true);
    expect(result?.ionDrain).toBe(1);
  });
});
