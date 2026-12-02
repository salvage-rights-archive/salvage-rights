import { describe, expect, it } from "vitest";
import { buildUnit } from "../rules/construction";
import { sampleUnitById, SAMPLE_UNITS } from "../rules/data";
import type { UnitDesign } from "../rules/types";
import {
  initialCounters,
  playUnitFor,
  spendAmmo,
  spendBattery,
} from "./counters";
import {
  formationsOf,
  FORMATION_SIZE,
  formationName,
  forceRequisition,
} from "./formations";
import {
  blankPilot,
  gToleranceFor,
  meetsSpaceTrack,
  canPilot,
  DEFAULT_SKILL,
  effectiveSkills,
  normalisePilot,
  pilotSummary,
  PILOT_RACES,
  PSYCHIC_POWERS,
  traitsFor,
} from "./pilots";
import {
  DEFAULT_STAR,
  STAR_CLASSES,
  TERRAIN,
  terrainFor,
  tileLight,
} from "./terrain";

const tyro = (): UnitDesign => {
  const found = sampleUnitById("t3-tyro");
  if (!found) throw new Error("Missing Tyro");
  return found;
};

describe("pilots", () => {
  it("starts every pilot with base skills, whether or not the RPG is in play", () => {
    const pilot = blankPilot("p1");
    expect(pilot.skills).toEqual({
      gunnery: DEFAULT_SKILL,
      piloting: DEFAULT_SKILL,
    });
    expect(pilotSummary(pilot)[1]).toBe("Gunnery 4, Piloting 4");
  });

  it("keeps a race to the classes it flies", () => {
    const pilot = blankPilot("p1");
    expect(canPilot({ ...pilot, raceId: "alukan" }, { class: "air" })).toBe(
      false,
    );
    expect(canPilot({ ...pilot, raceId: "alukan" }, { class: "mech" })).toBe(
      true,
    );
    expect(
      canPilot({ ...pilot, raceId: "torean" }, { class: "spacecraft" }),
    ).toBe(true);
    expect(
      canPilot({ ...pilot, raceId: "torean" }, { class: "infantry" }),
    ).toBe(false);
    expect(
      canPilot({ ...pilot, raceId: "leshii" }, { class: "spacecraft" }),
    ).toBe(false);
  });

  it("names the four peoples of the academy rather than placeholders", () => {
    expect(PILOT_RACES.map((race) => race.name)).toEqual([
      "Human",
      "Torean",
      "Alu'kan",
      "LeShaii",
    ]);
    expect(PILOT_RACES.every((race) => !race.provisional)).toBe(true);
  });

  it("gives every people one to three proposal traits", () => {
    const ids = new Set<string>();
    for (const race of PILOT_RACES) {
      expect(race.traits.length).toBeGreaterThanOrEqual(1);
      // The LeShaii carry three: Mindlink, Psionic Interface and the Psycher sense itself (ch. 27).
      expect(race.traits.length).toBeLessThanOrEqual(3);
      for (const trait of race.traits) {
        expect(trait.proposal).toBe(true);
        expect(ids.has(trait.id)).toBe(false);
        ids.add(trait.id);
      }
    }
    expect(traitsFor("torean").map((trait) => trait.name)).toContain(
      "Light Frame",
    );
  });

  it("prints a race trait on the sheet", () => {
    const lines = pilotSummary({ ...blankPilot("p1"), raceId: "alukan" });
    expect(lines.join(" ")).toContain("Amphibious");
  });

  it("keeps a Navigator out of a cockpit and off implants", () => {
    const navigator = normalisePilot({
      ...blankPilot("p1"),
      navigator: true,
      psychic: "foresight",
      cybernetics: ["targeting-eye"],
    });
    expect(navigator.cybernetics).toBeUndefined();
    expect(navigator.psychic).toBe("foresight");
    expect(canPilot(navigator, { class: "spacecraft" })).toBe(false);
    expect(pilotSummary(navigator).join(" ")).toContain("Navigator");
  });

  it("makes psychics and cybernetics exclusive", () => {
    const both = normalisePilot({
      ...blankPilot("p1"),
      psychic: "foresight",
      cybernetics: ["targeting-eye"],
    });
    expect(both.psychic).toBe("foresight");
    expect(both.cybernetics).toBeUndefined();
  });

  it("counts an implant on top of the base skill, not instead of it", () => {
    const pilot = normalisePilot({
      ...blankPilot("p1"),
      cybernetics: ["targeting-eye"],
    });
    expect(pilot.skills.gunnery).toBe(4);
    expect(effectiveSkills(pilot).gunnery).toBe(5);
  });

  it("keeps one power per psychic and names it on the sheet", () => {
    expect(PSYCHIC_POWERS).toHaveLength(3);
    const lines = pilotSummary(
      normalisePilot({ ...blankPilot("p1"), psychic: "mindlink" }),
    );
    expect(lines.join(" ")).toContain("one power per game");
  });
});

describe("g-force tolerance", () => {
  it("gives canon's figures at the baseline and at Cassie's body", () => {
    expect(gToleranceFor(3)).toBe(4.7); // Arc's sheet, ch. 6
    expect(gToleranceFor(5)).toBe(5.5); // Cassie's sheet, ch. 7
  });

  it("gates the space track above five g, not at it", () => {
    expect(meetsSpaceTrack(3)).toBe(false);
    expect(meetsSpaceTrack(4)).toBe(true);
  });

  it("never passes canon's nine-gravity ceiling", () => {
    expect(gToleranceFor(30)).toBe(9);
    expect(gToleranceFor(9, 5)).toBe(9);
  });

  it("prints the body stat and the gate on the pilot sheet", () => {
    const lines = pilotSummary({ ...blankPilot("p1"), fitness: 3 });
    expect(lines.some((line) => line.includes("4.7 g"))).toBe(true);
    expect(lines.some((line) => line.includes("space-track gate"))).toBe(
      true,
    );
  });

  it("treats a record without a body stat as the human baseline", () => {
    expect(gToleranceFor(Number.NaN)).toBe(4.7);
    expect(normalisePilot({ ...blankPilot("p1") }).fitness).toBe(3);
    expect(normalisePilot({ ...blankPilot("p1"), fitness: 7 }).fitness).toBe(7);
  });
});

describe("formations", () => {
  it("forms units in fours and marks an under-strength formation", () => {
    const units = [tyro(), tyro(), tyro(), tyro(), tyro()];
    const made = formationsOf(units);
    expect(made).toHaveLength(2);
    expect(made[0]?.units).toHaveLength(FORMATION_SIZE);
    expect(made[0]?.complete).toBe(true);
    expect(made[1]?.units).toHaveLength(1);
    expect(made[1]?.complete).toBe(false);
  });

  it("names infantry squads and aircraft flights", () => {
    expect(formationName("infantry")).toBe("Squad");
    expect(formationName("air")).toBe("Flight");
    expect(formationName("spacecraft")).toBe("Flight");
  });

  it("prices a force as the sum of its units", () => {
    const units = [tyro(), tyro()];
    expect(forceRequisition(units)).toBeGreaterThan(0);
    expect(forceRequisition(units)).toBeGreaterThan(forceRequisition([tyro()]));
  });
});

describe("counters", () => {
  it("starts a Tyro with its four battery banks and its autocannon ammunition", () => {
    const counters = initialCounters(tyro());
    expect(counters.battery).toBe(4);
    expect(counters.ammo["light-autocannon"]).toBe(1200);
  });

  it("spends a battery's cost per shot and never goes below zero", () => {
    const spent = spendBattery(initialCounters(tyro()), "heavy-laser");
    expect(spent.battery).toBe(0);
    expect(spendBattery(spent, "heavy-laser").battery).toBe(0);
  });

  it("marks a shot off the right weapon only", () => {
    const counters = initialCounters(tyro());
    const after = spendAmmo(counters, "light-autocannon");
    expect(after.ammo["light-autocannon"]).toBe(1199);
    expect(after.battery).toBe(counters.battery);
  });

  it("starts play with every arc the record carries", () => {
    const ship = buildUnit({
      id: "ship",
      name: "Ship",
      class: "spacecraft",
      mass: 100000,
      thrust: 2,
      armourTypeId: "warship",
      armour: {
        fore: 16,
        aft: 8,
        port: 10,
        starboard: 10,
        dorsal: 6,
        ventral: 6,
      },
      arcs: ["fore", "aft", "port", "starboard", "dorsal", "ventral"],
      weapons: [],
      crew: 800,
    });
    expect(Object.keys(playUnitFor(ship).defence)).toHaveLength(6);
    expect(SAMPLE_UNITS.length).toBeGreaterThan(0);
  });
});

describe("terrain and light", () => {
  it("covers the nine ground types and the space types", () => {
    expect(terrainFor("ground")).toHaveLength(9);
    expect(terrainFor("space").length).toBeGreaterThanOrEqual(6);
    expect(TERRAIN.map((terrain) => terrain.id)).toContain("deep-water");
    expect(TERRAIN.map((terrain) => terrain.id)).toContain("asteroid-field");
  });

  it("defaults to a red dwarf, because most suns are not yellow", () => {
    expect(DEFAULT_STAR).toBe("m");
    const shares = STAR_CLASSES.reduce((sum, star) => sum + star.share, 0);
    expect(shares).toBeCloseTo(1, 1);
    expect(STAR_CLASSES[0]?.id).toBe("m");
    expect(tileLight("m", "night")).toContain("Night");
  });

  it("gives every terrain a cover figure and a movement cost", () => {
    for (const terrain of TERRAIN) {
      expect(terrain.cover).toBeGreaterThanOrEqual(0);
      expect(terrain.moveCost).toBeGreaterThan(0);
    }
  });
});
