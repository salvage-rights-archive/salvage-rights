// What our Custom levels (Fan-made and Unlimited) allow a BattleMech beyond its book: the claw and the internal combustion engine, together (owner, 2026-12-23).
import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { partChoices } from "./availability";
import { battleValue1 } from "./bv1";
import { createCatalog, expand } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { freeHeatSinks, weights, type MechRecord } from "./mech";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));
const base = bipedRecord();
const ice = (type: string, patch: Partial<MechRecord> = {}): MechRecord =>
  bipedRecord({ rulesLevel: "fan-made", year: 3067, chassis: { ...base.chassis, engine: { ...base.chassis.engine, type } }, mounts: [mount("claw", "claws-is", "RA", 4), mount("laser", "medium-laser-is", "LA", 4)], ...patch });
const errors = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.level === "error").map((f) => f.message).filter((m) => /claw|combustion/i.test(m));

describe("claws and a combustion engine at the Custom levels", () => {
  it.each(["fan-made", "unlimited"] as const)("are allowed together at %s, under the current rules and Master Rules, Revised", (rulesLevel) => {
    expect(errors(ice("ice", { rulesLevel }))).toEqual([]);
    expect(errors(ice("ice-low-tech", { rulesLevel, editionId: "master-rules-revised" }))).toEqual([]);
  });

  it("are not allowed below them", () => {
    expect(errors(ice("ice", { rulesLevel: "experimental" })).join(" ")).toContain("printed for IndustrialMechs");
    expect(errors(ice("ice-low-tech", { rulesLevel: "experimental", editionId: "master-rules-revised" })).join(" ")).toContain("not in");
  });

  it("offers the engine in the editor at the Custom levels only", () => {
    const offered = (rulesLevel: "fan-made" | "standard") => partChoices("engine", ice("ice", { rulesLevel }), "standard").map(([id]) => id);
    expect(offered("fan-made")).toContain("ice");
    expect(offered("standard")).not.toContain("ice");
  });

  it("gives no free heat sinks, and weighs power amplifiers", () => {
    expect(freeHeatSinks(ice("ice"))).toBe(0);
    expect(weights(ice("ice"), catalog.factsOf).lines.find((l) => l.label === "Power amplifiers")?.tons).toBe(0.5);
    expect(freeHeatSinks(bipedRecord({ rulesLevel: "fan-made" }))).toBe(10);
    // The heavy flamer burns fuel, as the vehicle flamer does, so it wants none.
    expect(weights(ice("ice", { mounts: [mount("flamer", "heavy-flamer-is", "LA", 4)] }), catalog.factsOf).lines.find((l) => l.label === "Power amplifiers")).toBeUndefined();
  });

  it("counts the claw in the old Battle Value", () => {
    const record = ice("ice-low-tech", { editionId: "master-rules-revised" });
    const without = { ...record, mounts: record.mounts.filter((m) => m.id !== "claw") };
    expect(battleValue1(record, catalog).total).toBeGreaterThan(battleValue1(without, catalog).total);
    expect(battleValue1(record, catalog).unvalued.map((u) => u.name)).not.toContain("Claws");
  });
});
