import { describe, expect, it } from "vitest";
import { NO_CRITICALS, playUnitFor } from "../data/counters";
import { sampleUnitById } from "./data";
import { ejectPilot } from "./ejection";
import { scenarioDebrief } from "./debrief";

const tyro = sampleUnitById("t3-tyro")!;
const objectives = [{ id: "take-the-ridge" }, { id: "hold-the-road" }, { id: "extract" }];

describe("the debrief", () => {
  it("counts objectives, turns and wrecks", () => {
    const debrief = scenarioDebrief({
      objectives,
      done: { "take-the-ridge": true, "hold-the-road": true },
      turn: 3,
      turnLimit: 6,
      units: {},
    });

    expect(debrief.met).toBe(2);
    expect(debrief.total).toBe(3);
    expect(debrief.complete).toBe(false);
    expect(debrief.overTime).toBe(false);
    expect(debrief.line).toContain("2 of 3 objectives");
    expect(debrief.line).toContain("turn 3 of 6");
    expect(debrief.line).toContain("Objectives outstanding.");
  });

  it("says so when every objective is met", () => {
    const debrief = scenarioDebrief({
      objectives,
      done: { "take-the-ridge": true, "hold-the-road": true, extract: true },
      turn: 4,
      turnLimit: 6,
      units: {},
    });

    expect(debrief.complete).toBe(true);
    expect(debrief.line).toContain("Every objective met.");
    expect(debrief.line).toContain("0 hulls lost");
  });

  it("holds the score once time is up", () => {
    const debrief = scenarioDebrief({
      objectives,
      done: { "take-the-ridge": true },
      turn: 7,
      turnLimit: 6,
      units: {},
    });

    expect(debrief.overTime).toBe(true);
    expect(debrief.line).toContain("the score stands as it reads");
  });

  it("counts a destroyed hull and an abandoned one as losses", () => {
    const intact = playUnitFor(tyro);
    const wrecked = { ...intact, criticals: { ...NO_CRITICALS, destroyed: true } };
    const abandoned = ejectPilot(playUnitFor(tyro), "morale");

    const debrief = scenarioDebrief({
      objectives,
      done: {},
      turn: 1,
      turnLimit: 6,
      units: { a: intact, b: wrecked, c: abandoned },
    });

    expect(debrief.wrecks).toBe(2);
    expect(debrief.line).toContain("2 hulls lost");
  });

  it("refuses to call a scenario with no objectives", () => {
    const debrief = scenarioDebrief({
      objectives: [],
      done: {},
      turn: 1,
      turnLimit: 6,
      units: {},
    });

    expect(debrief.total).toBe(0);
    expect(debrief.complete).toBe(false);
    expect(debrief.line).toContain("the table calls it");
  });
});
