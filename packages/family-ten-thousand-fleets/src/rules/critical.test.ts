import { describe, expect, it } from "vitest";
import { playUnitFor } from "../data/counters";
import { sampleUnitById } from "./data";
import {
  applyCritical,
  disabledCount,
  gunneryPenalty,
  moralePenalty,
  mpPenalty,
} from "./critical";

const tyro = () => sampleUnitById("t3-tyro")!;

describe("critical effects", () => {
  it("disables a mount, then the next one, for weapon criticals", () => {
    let track = playUnitFor(tyro());
    track = applyCritical(track, tyro(), "weapon", "light-laser");
    expect(disabledCount(track, "light-laser")).toBe(1);
    track = applyCritical(track, tyro(), "weapon", "light-laser");
    expect(disabledCount(track, "light-laser")).toBe(2);
    track = applyCritical(track, tyro(), "weapon", "light-laser");
    expect(disabledCount(track, "light-laser")).toBe(2);
  });

  it("turns sensors, mobility and crew hits into lasting penalties", () => {
    let track = playUnitFor(tyro());
    track = applyCritical(track, tyro(), "sensors");
    track = applyCritical(track, tyro(), "mobility");
    track = applyCritical(track, tyro(), "crew");
    expect(gunneryPenalty(track)).toBe(1);
    expect(mpPenalty(track)).toBe(1);
    expect(moralePenalty(track)).toBe(1);
  });

  it("drains a battery for power and destroys the unit on a catastrophic", () => {
    const start = playUnitFor(tyro());
    const powered = applyCritical(start, tyro(), "power");
    expect(powered.counters.battery).toBe(start.counters.battery - 1);
    const dead = applyCritical(powered, tyro(), "catastrophic");
    expect(dead.criticals.destroyed).toBe(true);
    expect(dead.morale).toBe("broken");
  });
});
