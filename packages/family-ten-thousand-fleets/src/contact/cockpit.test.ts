import { describe, expect, it } from "vitest";
import { playUnitFor } from "../data/counters";
import { sampleUnitById } from "../rules/data";
import { groundArcFor, presentArc } from "../rules/los";
import type { Hex } from "../rules/hex";
import { ejectPilot } from "../rules/ejection";
import {
  TWIST_LIMIT_DEG,
  bearingBetween,
  cockpitFor,
  hullHeadingDeg,
  relativeBearing,
  targetFacing,
  twistBy,
  twistTo,
} from "./cockpit";

const tyro = sampleUnitById("t3-tyro")!;
const marine = sampleUnitById("marine-squad")!;

describe("torso twist", () => {
  it("stops at the limit either way", () => {
    expect(twistTo(0)).toBe(0);
    expect(twistTo(60)).toBe(60);
    expect(twistTo(120)).toBe(TWIST_LIMIT_DEG);
    expect(twistTo(-120)).toBe(-TWIST_LIMIT_DEG);
    expect(twistBy(50, 15)).toBe(60);
    expect(twistBy(-50, -15)).toBe(-60);
  });

  it("moves the bearing the target sits at, and nothing else", () => {
    expect(relativeBearing(0, 0, 0)).toBe(0);
    expect(relativeBearing(0, 0, 30)).toBe(-30);
    expect(relativeBearing(90, 0, 0)).toBe(90);
    expect(relativeBearing(270, 0, 0)).toBe(-90);
  });
});

describe("the arc a bearing presents", () => {
  it("uses the table's own band boundaries", () => {
    const origin: Hex = { col: 0, row: 0 };
    const ahead: Hex = { col: 3, row: 0 };
    expect(targetFacing(origin, ahead, 0, 0, 1)).toMatchObject({
      arc: "front",
      hexes: 3,
      distanceKm: 3,
    });
    // 45° off the nose is still the front, 46° is the side, 135° is the side, 136° the rear.
    expect(groundArcFor(45)).toBe("front");
    expect(groundArcFor(46)).toBe("side");
    expect(groundArcFor(-135)).toBe("side");
    expect(groundArcFor(136)).toBe("rear");
    // The table asks the same question of the target's heading, and answers with the same bands.
    expect(presentArc(0, ahead, origin)).toBe("rear");
  });

  it("turns the presented arc to the side and then the rear", () => {
    const origin: Hex = { col: 0, row: 0 };
    const ahead: Hex = { col: 3, row: 0 };
    expect(targetFacing(origin, ahead, 0, 60, 1).arc).toBe("side");
    expect(targetFacing(origin, { col: -3, row: 0 }, 0, 0, 1).arc).toBe("rear");
  });

  it("measures the bearing east at zero and the hull heading from its index", () => {
    expect(bearingBetween({ col: 0, row: 0 }, { col: 2, row: 0 })).toBeCloseTo(0, 5);
    expect(hullHeadingDeg(0)).toBe(0);
    expect(hullHeadingDeg(3)).toBe(180);
  });
});

describe("the instrument panel", () => {
  it("counts batteries, rounds and live mounts from the record", () => {
    const unit = playUnitFor(tyro);
    const cockpit = cockpitFor(tyro, unit);

    expect(cockpit.batteries.total).toBe(tyro.batteries);
    expect(cockpit.batteries.charged).toBe(unit.counters.battery);
    expect(cockpit.batteries.cells).toHaveLength(tyro.batteries ?? 0);
    expect(cockpit.weapons.map((weapon) => weapon.weaponId)).toContain("light-autocannon");
    expect(cockpit.weapons.every((weapon) => weapon.live)).toBe(true);
    expect(cockpit.gunnery).toBe(4);
  });

  it("shows a knocked-out mount and a dead arc as dead panels", () => {
    const unit = {
      ...playUnitFor(tyro),
      defence: {
        ...playUnitFor(tyro).defence,
        front: { av: 5, integrity: 0 },
      },
      criticals: {
        ...playUnitFor(tyro).criticals,
        effects: ["weapon" as const],
        // Both autocannon mounts are out, which is what puts the panel on the dead list; one of two still fires.
        disabledWeapons: { "light-autocannon": 2 },
      },
    };
    const cockpit = cockpitFor(tyro, unit);

    expect(cockpit.weapons.find((weapon) => weapon.weaponId === "light-autocannon")?.disabled).toBe(2);
    expect(cockpit.weapons.find((weapon) => weapon.weaponId === "light-autocannon")?.live).toBe(false);
    expect(cockpit.panels.find((panel) => panel.id === "armour-front")?.dead).toBe(true);
    expect(cockpit.panels.some((panel) => panel.dead && panel.label.includes("Autocannon"))).toBe(true);
    expect(cockpit.status.join(" ")).toMatch(/weapon/i);
  });

  it("keeps the pilot's gunnery through a sensor critical", () => {
    const unit = {
      ...playUnitFor(marine),
      criticals: { ...playUnitFor(marine).criticals, effects: ["sensors" as const] },
    };
    const cockpit = cockpitFor(marine, unit, { gunnery: 5 });

    expect(cockpit.gunnery).toBe(4);
  });
});

describe("the seat in the centre torso", () => {
  it("prints the centre torso with the pilot in it, and marks it dead once they are out", () => {
    const cockpit = cockpitFor(tyro, playUnitFor(tyro));
    const panel = cockpit.panels.find((entry) => entry.id === "centre-torso");

    expect(panel?.label).toContain("Centre torso");
    expect(panel?.dead).toBe(false);
    expect(cockpit.ejection.available).toBe(true);
    expect(cockpit.ejection.location).toBe("centreTorso");

    const out = cockpitFor(tyro, ejectPilot(playUnitFor(tyro), "manual"));
    expect(out.ejection.ejected).toBe(true);
    expect(out.panels.find((entry) => entry.id === "centre-torso")?.dead).toBe(true);
    expect(out.status).toContain("Pilot out — the machine cannot move or fire");
  });
});
