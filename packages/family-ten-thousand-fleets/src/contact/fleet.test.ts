import { describe, expect, it } from "vitest";
import {
  FLEET_KM,
  burn,
  createFleetAction,
  fireLaser,
  fleetRng,
  launchSalvo,
  lockOn,
  pointDefenceRating,
  returnFire,
} from "./fleet";
import { sampleUnitById } from "../rules/data";

const galba = "iss-carrier-blue";
const ark = "torean-ark-red";

const foreBreaches = (state: ReturnType<typeof createFleetAction>, id: string): number =>
  state.ships.find((ship) => ship.id === id)?.ship.sections[0]?.breaches ?? -1;

/** Fire on the ark until a seed lands a hit; the rule is what matters, not which seed does it. */
const landALaserHit = () => {
  const base = createFleetAction();
  for (let seed = 1; seed < 500; seed += 1) {
    const rng = fleetRng(seed);
    const locked = lockOn(base, galba, ark, rng);
    if (locked.locks[galba] !== ark) continue;
    const fired = fireLaser(locked, galba, ark, rng);
    if (foreBreaches(fired, ark) > 0) return fired;
  }
  throw new Error("No seed landed a laser hit");
};

describe("the fleet action", () => {
  it("starts with the Home Fleet's carrier group and a Torean ark at long range", () => {
    const state = createFleetAction();
    expect(state.ships.map((ship) => ship.name)).toEqual(["Galba", "Verina", "Torean ark"]);
    expect(state.ships.every((ship) => ship.ship.sections.length >= 3)).toBe(true);
    expect(state.over).toBe(false);
    expect(FLEET_KM).toBe(150_000);
  });

  it("counts point defence as the turrets' rating plus extra mounts", () => {
    const carrier = sampleUnitById("iss-carrier");
    const arkDesign = sampleUnitById("torean-ark");
    expect(carrier === undefined || arkDesign === undefined).toBe(false);
    expect(pointDefenceRating(carrier!)).toBe(16);
    expect(pointDefenceRating(arkDesign!)).toBe(18);
  });

  it("will not fire without a lock", () => {
    const state = fireLaser(createFleetAction(), galba, ark, fleetRng(7));
    expect(state.log[0]).toContain("no lock");
    expect(foreBreaches(state, ark)).toBe(0);
  });

  it("takes a lock and then breaches the target's fore section", () => {
    const fired = landALaserHit();
    expect(foreBreaches(fired, ark)).toBeGreaterThan(0);
    expect(fired.log[0]).toContain("fore section");
  });

  it("puts a capital salvo through point defence only on a failed intercept", () => {
    const results = [];
    for (let seed = 1; seed < 200; seed += 1) {
      const rng = fleetRng(seed);
      const locked = lockOn(createFleetAction(), galba, ark, rng);
      if (locked.locks[galba] !== ark) continue;
      results.push(launchSalvo(locked, galba, ark, rng));
    }
    expect(results.some((state) => state.log[0]?.includes("Point defence"))).toBe(true);
    expect(results.some((state) => state.log[0]?.includes("salvo"))).toBe(true);
  });

  it("burns the tank down and says how much is left", () => {
    const state = burn(createFleetAction(), galba, 4);
    expect(state.ships.find((ship) => ship.id === galba)?.ship.thrust).toBe(156);
    expect(state.log[0]).toContain("156 points left");
  });
});

describe("the ark answers", () => {
  it("keeps a lock between shots", () => {
    const rng = fleetRng(11);
    const locked = lockOn(createFleetAction(), galba, ark, rng);
    if (locked.locks[galba] !== ark) return;
    const fired = fireLaser(locked, galba, ark, rng);
    expect(fired.locks[galba]).toBe(ark);
  });

  it("fires back once per order it is given", () => {
    const answers = Array.from({ length: 60 }, (_, index) =>
      returnFire(createFleetAction(), fleetRng(index + 1)),
    );
    const lines = answers.filter((state) => !state.over).map((state) => state.log[0] ?? "");
    // A run of hits can end the action, and then the verdict is the newest line; the answer lines are what this checks.
    // Every order draws an answer from the ark, and the answer is one of the real outcomes.
    expect(lines.every((line) => line.includes("Torean ark"))).toBe(true);
    expect(lines.some((line) => line.includes("section"))).toBe(true);
    expect(lines.some((line) => line.includes("cannot find the range"))).toBe(true);
  });
});
