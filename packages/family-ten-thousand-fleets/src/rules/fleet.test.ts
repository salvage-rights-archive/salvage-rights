import { describe, expect, it } from "vitest";
import type { Rng } from "./dice";
import {
  BREACHES_PER_SECTION,
  CAPITAL_CRITICALS,
  burnThrust,
  capitalCriticalFor,
  capitalHit,
  interceptSalvo,
  sensorLock,
  shipLost,
  squadronFor,
  thrustOf,
  warshipFor,
} from "./fleet";
import { sampleUnitById } from "./data";

const design = (id: string) => {
  const unit = sampleUnitById(id);
  if (unit === undefined) throw new Error(`Missing ${id}`);
  return unit;
};

/** A fixed sequence of dice, so a test reads the rule rather than the luck. */
const dice = (...rolls: number[]): Rng => {
  let index = 0;
  return () => {
    const value = rolls[index % rolls.length] ?? 6;
    index += 1;
    // A D6 of `value` is the fraction (value - 1) / 6.
    return (value - 1) / 6;
  };
};

describe("warships as sections", () => {
  it("gives a hull the arcs its record carries and its own armour value", () => {
    const carrier = warshipFor(design("iss-carrier"));
    const destroyer = warshipFor(design("iss-destroyer"));

    expect(carrier.sections.map((section) => section.arc)).toEqual(["front", "side", "rear"]);
    expect(carrier.sections.map((section) => section.av)).toEqual([16, 12, 8]);
    expect(destroyer.sections.map((section) => section.arc)).toEqual([
      "fore",
      "aft",
      "port",
      "starboard",
      "dorsal",
      "ventral",
    ]);
  });

  it("buys four thrust points a tonne", () => {
    expect(thrustOf(design("iss-carrier"))).toBe(160);
    expect(thrustOf(design("fs3-kestrel"))).toBe((design("fs3-kestrel").fuelTons ?? 0) * 4);
  });

  it("keeps the capital critical table complete from 2 to 12", () => {
    const covered = CAPITAL_CRITICALS.flatMap((row) =>
      Array.from({ length: row.to - row.from + 1 }, (_, offset) => row.from + offset),
    );
    expect(covered).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(capitalCriticalFor(2)).toBe("weapons");
    expect(capitalCriticalFor(12)).toBe("spinal");
  });
});

describe("capital damage", () => {
  it("takes nothing from a hit the armour stops", () => {
    const before = warshipFor(design("iss-destroyer"));
    const after = capitalHit(before, "fore", false, dice(7, 7));
    expect(after.breached).toBe(false);
    expect(after.ship.sections.find((section) => section.arc === "fore")?.breaches).toBe(0);
  });

  it("destroys a section on the third breach and rolls a critical", () => {
    let ship = warshipFor(design("iss-destroyer"));
    const hits = [];
    for (let hit = 0; hit < BREACHES_PER_SECTION; hit += 1) {
      const outcome = capitalHit(ship, "fore", true, dice(4, 4));
      hits.push(outcome);
      ship = outcome.ship;
    }

    expect(hits[0]?.sectionDestroyed).toBe(false);
    expect(hits[2]?.sectionDestroyed).toBe(true);
    expect(ship.sections.find((section) => section.arc === "fore")?.destroyed).toBe(true);
    expect(ship.sections.find((section) => section.arc === "fore")?.breaches).toBe(BREACHES_PER_SECTION);
  });

  it("loses a ship when the reactor or the bridge goes", () => {
    const ship = warshipFor(design("iss-destroyer"));
    const primed = {
      ...ship,
      sections: ship.sections.map((section) =>
        section.arc === "fore" ? { ...section, breaches: 2 } : section,
      ),
    };
    const hit = capitalHit(primed, "fore", true, dice(4, 5));
    expect(hit.critical).toBe("reactor");
    expect(hit.ship.systems.reactor).toBe(1);
    expect(shipLost(hit.ship)).toBe(true);
  });

  it("loses a ship when the fore section and two others are gone", () => {
    const ship = warshipFor(design("iss-destroyer"));
    const withBreaches = (arc: string) => ({
      ...ship,
      sections: ship.sections.map((section) =>
        section.arc === arc ? { ...section, breaches: 3, destroyed: true } : section,
      ),
    });
    const one = withBreaches("fore");
    expect(shipLost(one)).toBe(false);
    const three = {
      ...one,
      sections: one.sections.map((section) =>
        section.arc === "aft" || section.arc === "port"
          ? { ...section, breaches: 3, destroyed: true }
          : section,
      ),
    };
    expect(shipLost(three)).toBe(true);
  });
});

describe("thrust, lock and point defence", () => {
  it("never spends below zero", () => {
    const ship = warshipFor(design("iss-destroyer"));
    expect(burnThrust(ship, 3).thrust).toBe(ship.thrust - 3);
    expect(burnThrust(ship, 9999).thrust).toBe(0);
  });

  it("locks on a 2D6 Piloting test against ECM", () => {
    // Piloting 4 against ECM 0 is a target of 4, so any roll but snake eyes succeeds.
    expect(sensorLock(4, 0, dice(3, 3)).success).toBe(true);
    expect(sensorLock(4, 0, dice(3, 3)).targetNumber).toBe(4);
    // Heavy ECM (8) pushes the same crew to 12, where only a natural 12 lands.
    expect(sensorLock(4, 8, dice(3, 3)).targetNumber).toBe(12);
    expect(sensorLock(4, 8, dice(3, 3)).success).toBe(false);
  });

  it("intercepts a salvo on the turrets' rating, once", () => {
    const carrier = design("iss-carrier");
    const turrets = 8 + carrier.weapons.find((mount) => mount.weaponId === "point-defense")!.count;
    expect(interceptSalvo(turrets, 15, dice(6, 6)).intercepted).toBe(true);
    expect(interceptSalvo(turrets, 15, dice(1, 1)).intercepted).toBe(false);
    // A hull with no turrets cannot stop anything but a miracle.
    expect(interceptSalvo(0, 15, dice(1, 1)).check.targetNumber).toBe(12);
  });
});

describe("squadrons", () => {
  it("puts a flagship and its escorts in one formation without a combat bonus", () => {
    const squadron = squadronFor("home", "Home Fleet", [design("iss-carrier"), design("iss-destroyer")], "screen");
    expect(squadron.ships).toHaveLength(2);
    expect(squadron.formation).toBe("screen");
    expect(squadron.ships[0]?.id).toBe("iss-carrier-0");
  });
});
