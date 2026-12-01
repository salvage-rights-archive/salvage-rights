import { describe, expect, it } from "vitest";
import type { ContactResult } from "../contact/contract";
import { playUnitFor } from "../data/counters";
import { sampleUnitById } from "../rules/data";
import { applyContactResult, contactSummary } from "./contactResult";
import type { PlayState } from "./storage";

const tyro = sampleUnitById("t3-tyro")!;
const marine = sampleUnitById("marine-squad")!;

const play: PlayState = {
  turn: 3,
  phase: "attack",
  terrainId: "urban",
  starClass: "m",
  units: {
    "t3-tyro": {
      ...playUnitFor(tyro),
      position: { col: 4, row: 3 },
      facing: "front",
    },
    "marine-squad": playUnitFor(marine),
  },
  objectivesDone: {},
  log: [],
  minefields: [],
};

const result: ContactResult = {
  version: 1,
  kind: "contact-result",
  battleId: "battle-1",
  hex: "D4",
  seed: 918273,
  durationSeconds: 214,
  casualties: [{ unitId: "marine-squad", troopersLost: 2, troopersLeft: 2 }],
  damage: [
    {
      unitId: "t3-tyro",
      arc: "front",
      rating: 4,
      integrity: 1,
      criticals: ["sensors"],
      destroyed: false,
    },
  ],
  ammo: [{ unitId: "t3-tyro", weaponId: "light-autocannon", rounds: 30 }],
  objectives: [{ id: "hold", held: true }],
  winner: "blue",
  notes: [],
};

describe("applying a contact result", () => {
  it("marks the arc, the critical, the ammunition and the objective", () => {
    const next = applyContactResult(play, result);

    expect(next.units["t3-tyro"]?.defence.front).toMatchObject({
      rating: 4,
      integrity: 1,
    });
    expect(next.units["t3-tyro"]?.criticals.effects).toContain("sensors");
    expect(next.units["t3-tyro"]?.criticals.destroyed).toBe(false);
    // The Tyro starts with 600 rounds a tonne for each of its two light autocannon.
    expect(next.units["t3-tyro"]?.counters.ammo["light-autocannon"]).toBe(
      1200 - 30,
    );
    expect(next.objectivesDone?.hold).toBe(true);
    expect(next.log?.[0]?.text).toContain("Contact at D4");
    // Everything the result did not name is left alone.
    expect(next.units["t3-tyro"]?.position).toEqual({ col: 4, row: 3 });
    expect(next.turn).toBe(3);
  });

  it("breaks a stand the result says was destroyed", () => {
    const next = applyContactResult(play, {
      ...result,
      damage: [{ ...result.damage[0]!, destroyed: true, integrity: 0 }],
      objectives: [],
    });
    expect(next.units["t3-tyro"]?.criticals.destroyed).toBe(true);
    expect(next.units["t3-tyro"]?.morale).toBe("broken");
    expect(next.objectivesDone?.hold).toBeUndefined();
  });

  it("ignores a stand the battle does not hold", () => {
    const next = applyContactResult(play, {
      ...result,
      damage: [{ ...result.damage[0]!, unitId: "ghost" }],
      ammo: [{ unitId: "ghost", weaponId: "infantry-rifle", rounds: 10 }],
    });
    expect(Object.keys(next.units)).toHaveLength(2);
    expect(next.log?.[0]?.text).toContain("Blue held the field");
  });

  it("summarises casualties and damage for the battle log", () => {
    expect(contactSummary(result)).toContain("2 troopers lost");
    expect(contactSummary(result)).toContain("1 stand damaged");
    expect(contactSummary(result)).toContain("4 min");
  });
});
