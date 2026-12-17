// The Autorotation house rule (docs/house-rule-autorotation.md) and the plain game's engine failure over the ground
// under a VTOL (Total Warfare p. 196).
import { describe, expect, it } from "vitest";
import { AUTOROTATION_ID } from "./options/autorotation";
import { crewSurvivalWith, forcedLandingWith, withOption, withSetting, NO_RULES, type PlayRules } from "./play-options";
import { rulesFor } from "./play-options-registry";
import type { BoardUnit } from "./units";
import { vehicleCritical, vehicleLocations, type FlightGround } from "./vehicles";

const vtol: BoardUnit = {
  id: "v",
  name: "Warrior",
  tons: 20,
  side: 1,
  column: 3,
  row: 3,
  facing: 0,
  role: "vtol",
  move: 8,
  spent: 0,
  locations: vehicleLocations(["f", "l", "r", "b", "rot"], { f: 10, l: 10, r: 10, b: 10, rot: 2 }, 2),
  vehicle: { motive: "vtol", fusion: true, cruise: 8 },
};

const on = rulesFor(withOption({ enabled: [], settings: {} }, AUTOROTATION_ID, true), "total-warfare");
const noCrew = rulesFor(withSetting(withOption({ enabled: [], settings: {} }, AUTOROTATION_ID, true), AUTOROTATION_ID, "crew", 0), "total-warfare");

/** A seed whose critical roll on the left side gives Engine Damage. */
function engineSeed(): number {
  for (let seed = 1; seed < 5000; seed += 1) if (vehicleCritical(vtol, "l", seed).notes.join(" ").includes("engine damage")) return seed;
  throw new Error("no seed gives Engine Damage");
}

const engineFailure = (kind: FlightGround["kind"], rules: PlayRules) => vehicleCritical(vtol, "l", engineSeed(), { kind, rules });

describe("a VTOL whose engine fails in flight, by the ground under it (p. 196)", () => {
  it("may try to set down over clear, paved, rough or building ground at +4, and is destroyed over anything else", () => {
    for (const kind of ["clear", "pavement", "rough", "building", null] as const) expect(forcedLandingWith(vtol, kind, NO_RULES)).toMatchObject({ allowed: true, modifier: 4, outcome: "land" });
    for (const kind of ["woods", "water", "depth-2", "mud", "cliff"] as const) expect(forcedLandingWith(vtol, kind, NO_RULES).allowed).toBe(false);
    const woods = engineFailure("woods", NO_RULES);
    expect(woods.unit.vehicle?.destroyed).toBe(true);
    expect(woods.notes.join(" ")).toMatch(/over woods, where it cannot set down/);
    expect(woods.notes.join(" ")).not.toMatch(/Driving Skill Roll/);
    expect(engineFailure("clear", NO_RULES).notes.join(" ")).toMatch(/over clear \(p\. 196\): Driving Skill Roll/);
  });

  it("is off unless a table switches it on, and is offered only in the current editions", () => {
    expect(rulesFor(withOption({ enabled: [], settings: {} }, AUTOROTATION_ID, true), "master-rules-revised")).toEqual([]);
    expect(crewSurvivalWith(vtol, "engine", NO_RULES)).toBeNull();
  });
});

describe("the Autorotation house rule", () => {
  it("lets it try woods, mud and water, ditching in water, and still not a cliff", () => {
    expect(forcedLandingWith(vtol, "woods", on)).toMatchObject({ allowed: true, modifier: 7, outcome: "land" });
    expect(forcedLandingWith(vtol, "mud", on)).toMatchObject({ allowed: true, modifier: 6, outcome: "land" });
    expect(forcedLandingWith(vtol, "depth-2", on)).toMatchObject({ allowed: true, modifier: 6, outcome: "ditch" });
    expect(forcedLandingWith(vtol, "clear", on)).toMatchObject({ allowed: true, modifier: 4, outcome: "land" });
    expect(forcedLandingWith(vtol, "cliff", on).allowed).toBe(false);
    expect(engineFailure("woods", on).notes.join(" ")).toMatch(/into the trees \(Autorotation house rule\): Driving Skill Roll/);
  });

  it("gives the crew a roll to walk away, 7 after an engine failure and 10 after a rotor loss, unless switched off", () => {
    expect(crewSurvivalWith(vtol, "engine", on)).toBe(7);
    expect(crewSurvivalWith(vtol, "rotor", on)).toBe(10);
    expect(crewSurvivalWith(vtol, "engine", noCrew)).toBeNull();
    // A ditched crew must get out of a cabin that rolls over and floods: 9, or 6 for a crew with the dunker course.
    expect(crewSurvivalWith(vtol, "ditch", on)).toBe(9);
    const dunker = rulesFor(withSetting(withOption({ enabled: [], settings: {} }, AUTOROTATION_ID, true), AUTOROTATION_ID, "dunker", 1), "total-warfare");
    expect(crewSurvivalWith(vtol, "ditch", dunker)).toBe(6);
    expect(engineFailure("cliff", on).notes.join(" ")).toMatch(/crew survival roll \d+ against 7/);
  });
});
