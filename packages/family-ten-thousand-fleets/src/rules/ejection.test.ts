import { describe, expect, it } from "vitest";
import { NO_CRITICALS, playUnitFor } from "../data/counters";
import { SAMPLE_UNITS, sampleUnitById } from "./data";
import { applyCritical } from "./critical";
import {
  autoEjectionFor,
  canAct,
  EJECTION_LOCATION,
  EJECTION_NOTE,
  ejectionFor,
  ejectionLine,
  ejectPilot,
  isAbandoned,
} from "./ejection";

const mech = () => {
  const found = sampleUnitById("t3-tyro");
  if (!found) throw new Error("Missing sample mech");
  return found;
};

const vehicle = () => {
  const found = SAMPLE_UNITS.find((unit) => unit.class === "vehicle");
  if (!found) throw new Error("Missing sample vehicle");
  return found;
};

describe("the seat", () => {
  it("sits in the centre torso and is armed on a mech", () => {
    const state = ejectionFor("mech", NO_CRITICALS);
    expect(state.available).toBe(true);
    expect(state.ejected).toBe(false);
    expect(state.location).toBe("centreTorso");
    expect(state.locationLabel).toBe("Centre torso");
    expect(EJECTION_LOCATION).toBe("centreTorso");
  });

  it("cannot fire twice, or from a wreck, or from a class that has no centre-torso cockpit", () => {
    expect(ejectionFor("mech", { ...NO_CRITICALS, pilotEjected: "manual" })).toMatchObject({
      available: false,
      ejected: true,
    });
    expect(ejectionFor("mech", { ...NO_CRITICALS, destroyed: true })).toMatchObject({
      available: false,
      ejected: false,
    });
    expect(ejectionFor(vehicle().class, NO_CRITICALS).available).toBe(false);
  });

  it("fires on its own when the cockpit is hit or the pilot's nerve breaks", () => {
    expect(autoEjectionFor({ morale: "steady", critical: "crew" })).toBe("cockpit");
    expect(autoEjectionFor({ morale: "broken" })).toBe("morale");
    expect(autoEjectionFor({ morale: "shaken" })).toBeUndefined();
    expect(autoEjectionFor({ morale: "steady", critical: "sensors" })).toBeUndefined();
    // A catastrophic hit leaves nothing to eject from.
    expect(autoEjectionFor({ morale: "broken", critical: "catastrophic" })).toBeUndefined();
  });

  it("leaves an abandoned machine on the table with the pilot out", () => {
    const unit = ejectPilot(playUnitFor(mech()), "morale");
    expect(isAbandoned(unit)).toBe(true);
    expect(unit.criticals.destroyed).toBe(false);
    expect(ejectionLine(ejectionFor("mech", unit.criticals), unit)).toBe(
      EJECTION_NOTE.morale,
    );
  });

  it("leaves an abandoned machine inert: no move, no fire, still a target", () => {
    const unit = playUnitFor(mech());
    expect(canAct(unit)).toBe(true);

    const out = ejectPilot(unit, "manual");
    expect(canAct(out)).toBe(false);
    expect(out.criticals.destroyed).toBe(false);
    expect(canAct({ ...out, criticals: { ...out.criticals, destroyed: true } })).toBe(false);
  });

  it("takes the pilot out when a critical reaches the cockpit", () => {
    const design = mech();
    const unit = playUnitFor(design);
    const hit = applyCritical(unit, design, "crew");
    expect(hit.criticals.pilotEjected).toBe("cockpit");
    expect(isAbandoned(hit)).toBe(true);
    // A sensor hit is the head, not the cockpit, so the pilot stays in.
    const sensors = applyCritical(unit, design, "sensors");
    expect(sensors.criticals.pilotEjected).toBeUndefined();
  });
});
