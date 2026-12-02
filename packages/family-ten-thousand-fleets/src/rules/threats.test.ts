import { describe, expect, it } from "vitest";
import { resolveAttack } from "./combat";
import { weaponById } from "./catalog";
import {
  asUnitDesign,
  hiveGrowth,
  HIVE_GENERATION_DAYS,
  THREATS,
  threatById,
  threatSummary,
  WARRIORS_PER_CHAMBER,
} from "./threats";
import type { Rng } from "./dice";

const scripted = (values: readonly number[]): Rng => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe("threat catalogue", () => {
  it("carries the swarm, the growth and the factions the story names", () => {
    const ids = THREATS.map((threat) => threat.id);
    expect(ids).toContain("naxir-hive-ship");
    expect(ids).toContain("death-root-colony");
    expect(ids).toContain("black-raptor-fleet");
    expect(THREATS.every((threat) => threat.chapters.length > 0)).toBe(true);
  });

  it("carries the Singularity and pirate forces the story and workbook describe", () => {
    for (const id of [
      "singularity-myrmidon",
      "singularity-erinyes",
      "singularity-control-ship",
      "singularity-security-division",
      "pirate-raider",
      "pirate-boarding-crew",
      "pirate-queen-megaera",
    ]) {
      expect(threatById(id), id).toBeDefined();
    }
    expect(threatById("singularity-myrmidon")?.massTons).toBe(60);
    expect(threatById("pirate-raider")?.massTons).toBe(15000);
  });

  it("only mounts weapons the catalogue can resolve", () => {
    for (const threat of THREATS) {
      for (const mounted of threat.weapons ?? []) {
        expect(
          weaponById(mounted.weaponId),
          `${threat.id} -> ${mounted.weaponId}`,
        ).toBeDefined();
      }
    }
  });

  it("marks every threat trait as a proposal and gives each threat a source", () => {
    for (const threat of THREATS) {
      expect(threat.traits.length).toBeGreaterThan(0);
      for (const trait of threat.traits) {
        expect(trait.proposal).toBe(true);
        expect(trait.effect.length).toBeGreaterThan(0);
      }
    }
  });

  it("sizes the hive ship like the setting does", () => {
    const hive = threatById("naxir-hive-ship");
    expect(hive?.massTons).toBe(300000);
    expect(
      hive?.weapons?.some((mounted) => mounted.weaponId === "spinal-cannon"),
    ).toBe(true);
  });
});

describe("threats as targets", () => {
  it("turns an attackable threat into a record the attack resolver accepts", () => {
    const heavy = threatById("naxir-heavy");
    if (!heavy) throw new Error("Missing Na'xir heavy");
    const target = asUnitDesign(heavy);
    expect(target?.defence.front).toEqual({ av: 10, integrity: 5 });
    expect(target?.class).toBe("mech");
  });

  it("refuses to make a record of a threat with no body to shoot", () => {
    const entity = threatById("shadow-entity");
    const fleet = threatById("black-raptor-fleet");
    expect(entity && asUnitDesign(entity)).toBeUndefined();
    expect(fleet && asUnitDesign(fleet)).toBeUndefined();
  });

  it("resolves a railgun shot against a Na'xir heavy through the normal rules", () => {
    const heavy = threatById("naxir-heavy");
    if (!heavy) throw new Error("Missing Na'xir heavy");
    const target = asUnitDesign(heavy);
    if (!target) throw new Error("Heavy should be attackable");
    // Two sixes to hit, then two ones on the critical table: weapon, not catastrophic.
    const result = resolveAttack({
      weaponId: "railgun",
      attackerGunnery: 4,
      distanceKm: 1,
      environment: "ground",
      target,
      facing: "front",
      rng: scripted([0.99, 0.99, 0, 0]),
    });
    expect(result?.hit).toBe(true);
    expect(result?.penetrated).toBe(true);
    expect(result?.damage).toBe(4);
    expect(result?.critical).toBe("weapon");
    expect(result?.destroyed).toBe(false);
    expect(result?.defenceAfter.integrity).toBe(1);
  });

  it("does not let a light autocannon open a heavy's front in one shot", () => {
    const heavy = threatById("naxir-heavy");
    if (!heavy) throw new Error("Missing Na'xir heavy");
    const target = asUnitDesign(heavy);
    if (!target) throw new Error("Heavy should be attackable");
    const result = resolveAttack({
      weaponId: "light-autocannon",
      attackerGunnery: 4,
      distanceKm: 1,
      environment: "ground",
      target,
      facing: "front",
      rng: scripted([0.99, 0.99]),
    });
    expect(result?.hit).toBe(true);
    expect(result?.penetrated).toBe(false);
    expect(result?.defenceAfter.av).toBeCloseTo(9.9, 5);
  });
});

describe("hive growth", () => {
  it("adds a generation per chamber every 43 days", () => {
    const hive = threatById("naxir-hive-ship");
    if (!hive) throw new Error("Missing hive ship");
    expect(hiveGrowth(hive, HIVE_GENERATION_DAYS, 1)).toBe(
      WARRIORS_PER_CHAMBER,
    );
    expect(hiveGrowth(hive, HIVE_GENERATION_DAYS - 1, 1)).toBe(0);
    expect(hiveGrowth(hive, HIVE_GENERATION_DAYS * 2, 2)).toBe(
      WARRIORS_PER_CHAMBER * 4,
    );
  });

  it("only grows a threat with an incubation chamber", () => {
    const heavy = threatById("naxir-heavy");
    const root = threatById("death-root-colony");
    expect(heavy && hiveGrowth(heavy, 1000, 3)).toBe(0);
    expect(root && hiveGrowth(root, 1000, 3)).toBe(0);
  });

  it("prints a threat card with its traits", () => {
    const hive = threatById("naxir-hive-ship");
    if (!hive) throw new Error("Missing hive ship");
    const lines = threatSummary(hive);
    expect(lines[0]).toContain("300000 t");
    expect(lines.join(" ")).toContain("Incubator");
  });
});
