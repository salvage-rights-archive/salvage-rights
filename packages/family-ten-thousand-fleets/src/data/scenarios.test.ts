import { describe, expect, it } from "vitest";
import { sampleUnitById } from "../rules/data";
import {
  SCENARIOS,
  scenarioById,
  scenarioDeployment,
  scenarioTerrain,
} from "./scenarios";

describe("starter scenarios", () => {
  it("gives every scenario a complete rectangular map", () => {
    for (const scenario of SCENARIOS) {
      expect(scenario.map).toHaveLength(
        scenario.mapColumns * scenario.mapRows,
      );
      expect(new Set(scenario.map.map((tile) => `${tile.col},${tile.row}`)).size)
        .toBe(scenario.map.length);
      expect(scenario.objectives.length).toBeGreaterThan(0);
      expect(scenario.blue.length).toBeGreaterThan(0);
      expect(scenario.red.length).toBeGreaterThan(0);
      for (const id of [...scenario.blue, ...scenario.red]) {
        const design =
          scenario.designs?.find((entry) => entry.id === id) ??
          sampleUnitById(id);
        expect(design, `${scenario.id} needs ${id}`).toBeDefined();
      }
    }
  });

  it("seeds the hive scenario with the Na'xir instead of saved units", () => {
    const scenario = scenarioById("hive-breach")!;
    expect(scenario.environment).toBe("ground");
    expect(scenario.red).toContain("threat-naxir-heavy");
    const heavy = scenario.designs?.find(
      (entry) => entry.id === "threat-naxir-heavy",
    );
    expect(heavy?.class).toBe("mech");
    expect(heavy?.defence.front).toMatchObject({ rating: 10, integrity: 5 });
    expect(heavy?.weapons[0]?.weaponId).toBe("organic-lens-laser");
    const warrior = scenario.designs?.find(
      (entry) => entry.id === "threat-naxir-warrior",
    );
    // Chitin: the warrior's front is DR 3, so a rifle (WR 2) strips it and a flechette rifle (WR 3) gets through.
    expect(warrior?.defence.front?.rating).toBe(3);
    expect(warrior?.speedKph).toBeUndefined();
  });

  it("finds terrain and deploys each side without duplicates", () => {
    const scenario = scenarioById("academy-duel")!;
    expect(scenarioTerrain(scenario, { col: 4, row: 3 })).toBe("urban");
    const blue = scenarioDeployment(scenario, "blue", 4);
    const red = scenarioDeployment(scenario, "red", 4);
    expect(blue).toHaveLength(4);
    expect(red).toHaveLength(4);
    expect(new Set([...blue, ...red].map((hex) => `${hex.col},${hex.row}`)).size).toBe(8);
  });
});
