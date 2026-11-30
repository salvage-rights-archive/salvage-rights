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
        expect(sampleUnitById(id), `${scenario.id} needs ${id}`).toBeDefined();
      }
    }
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
