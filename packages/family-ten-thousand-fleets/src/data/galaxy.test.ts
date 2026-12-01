import { describe, expect, it } from "vitest";
import { starById } from "./stars";
import {
  ALL_BODIES,
  GALAXY_SYSTEMS,
  INFODEX,
  LANES,
  POLITY_LABEL,
  bodyByKey,
  bodiesOf,
  systemById,
} from "./galaxy";

describe("the atlas data", () => {
  it("gives every system and body a unique id", () => {
    const systemIds = GALAXY_SYSTEMS.map((system) => system.id);
    expect(new Set(systemIds).size).toBe(systemIds.length);
    const bodyIds = ALL_BODIES.map((entry) => `${entry.system.id}/${entry.body.id}`);
    expect(new Set(bodyIds).size).toBe(bodyIds.length);
  });

  it("puts every system on a real star inside the catalogue", () => {
    for (const system of GALAXY_SYSTEMS) {
      const star = starById(system.starId);
      expect(star, `${system.name} orbits an uncharted star`).toBeDefined();
      if (star === undefined) continue;
      // The chart now runs from 11 ly to 1,194 ly; the logarithmic plate holds all of it.
      expect(star.distanceLy).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(star.ra)).toBe(true);
      expect(Number.isFinite(star.dec)).toBe(true);
    }
  });

  it("gives every system at least one charted body and a blurb", () => {
    for (const system of GALAXY_SYSTEMS) {
      expect(system.bodies.length).toBeGreaterThan(0);
      expect(system.blurb.length).toBeGreaterThan(20);
      expect(POLITY_LABEL[system.polity]).toBeTruthy();
      for (const body of system.bodies) {
        expect(body.blurb.length).toBeGreaterThan(10);
        expect(body.orbit).toBeGreaterThan(0);
        expect(body.orbit).toBeLessThanOrEqual(1);
      }
    }
  });

  it("keeps every lane between two systems, with no self-lane and no duplicate", () => {
    const ids = new Set(GALAXY_SYSTEMS.map((system) => system.id));
    const seen = new Set<string>();
    for (const lane of LANES) {
      expect(ids.has(lane.from)).toBe(true);
      expect(ids.has(lane.to)).toBe(true);
      expect(lane.from).not.toBe(lane.to);
      const key = [lane.from, lane.to].sort().join("-");
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it("gives every strategic value a supply in range and a note", () => {
    for (const entry of ALL_BODIES) {
      const strategic = entry.body.strategic;
      if (strategic === undefined) continue;
      expect(strategic.supply).toBeGreaterThanOrEqual(0);
      expect(strategic.supply).toBeLessThanOrEqual(6);
      expect(strategic.note.length).toBeGreaterThan(10);
    }
  });

  it("finds a system by id and a body under its system or on its own", () => {
    expect(systemById("vidako")?.name).toBe("Vidako");
    expect(systemById("nowhere")).toBeUndefined();
    expect(systemById(undefined)).toBeUndefined();

    expect(bodyByKey("vidako", "vidako-iv")?.body.name).toBe("Vidako IV");
    // A deep link that knows only the body id still resolves it, and says which system it is in.
    expect(bodyByKey(undefined, "pinnacle")?.system.id).toBe("vidako");
    expect(bodyByKey("vidako", "terra")).toBeUndefined();
    expect(bodyByKey("vidako", undefined)).toBeUndefined();
  });

  it("orders a system's bodies by orbit and the infodex by polity", () => {
    const zurah = systemById("zurah");
    if (zurah === undefined) throw new Error("Zurah is missing from the atlas");
    const bodies = bodiesOf(zurah);
    const orbits = bodies.map((body) => body.orbit);
    expect([...orbits].sort((a, b) => a - b)).toEqual(orbits);

    expect(INFODEX).toHaveLength(GALAXY_SYSTEMS.length);
    expect(INFODEX.map((system) => system.id).sort()).toEqual(
      GALAXY_SYSTEMS.map((system) => system.id).sort(),
    );
  });
});
