// Coalition's Heavier Internal Structure and DeadFish's Falcon missiles, from the old Solaris7 site (data/heavier-structure.ts, data/solaris7-mech-gear.ts).
import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { SOLARIS7_MECH_GEAR } from "../data/solaris7-mech-gear";
import { damageTerms } from "./pilot";
import { testMech } from "./test-mech";
import { battleValue } from "../rules/bv";
import { battleValue1 } from "../rules/bv1";
import { createCatalog, expand } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import { unitCost } from "../rules/cost";
import { bipedRecord, mount } from "../rules/fixtures";
import { lowestLevelFor } from "../rules/levels";
import { layout, maxArmor, structurePoints, weights, type MechRecord } from "../rules/mech";
import { mtfBlocked } from "../rules/megamek/mtf-write";
import { setHeavierStructure, setPartType } from "../rules/part-mounts";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER, ...SOLARIS7_MECH_GEAR]));
const built = (percent: number, patch: Partial<MechRecord> = {}): MechRecord => {
  const record = bipedRecord({ rulesLevel: "fan-made", ...patch });
  if (percent > 0) setHeavierStructure(record, percent);
  return record;
};
const structure = (record: MechRecord) => weights(record, catalog.factsOf).lines.find((line) => line.label === "Structure")?.tons;
const parts = (record: MechRecord, part: "structure" | "armor") => record.mounts.filter((m) => m.part === part).length;

describe("the Heavier Internal Structure", () => {
  it.each([[1, 20], [2, 35], [3, 45], [4, 50]])("at %i%% of the tonnage raises every armor maximum but the head's by %i%%", (percent, gain) => {
    const plain = maxArmor(built(0));
    const more = maxArmor(built(percent));
    for (const [loc, most] of Object.entries(plain)) expect(more[loc as keyof typeof more]).toBe(loc === "HD" ? most : Math.floor((most * (100 + gain)) / 100));
    expect(structurePoints(built(percent))).toEqual(structurePoints(built(0)));
  });

  it("weighs its share of the tonnage, rounded up to half a ton with the rest", () => {
    for (const [tons, percent, more] of [[100, 1, 1], [100, 4, 4], [50, 1, 0.5], [55, 1, 1]] as const) {
      expect((structure(built(percent, { tons })) ?? 0) - (structure(built(0, { tons })) ?? 0)).toBe(more);
    }
  });

  it("takes two more slots for a structure and an armor that take any, and gives them back", () => {
    const record = built(0);
    setPartType(record, "structure", "endo-steel");
    setPartType(record, "armor", "ferro-fibrous");
    const before = [parts(record, "structure"), parts(record, "armor")];
    setHeavierStructure(record, 2);
    expect([parts(record, "structure"), parts(record, "armor")]).toEqual(before.map((n) => n + 2));
    for (const part of layout(record, catalog.factsOf).partSlots) expect(part.present).toBe(part.needed);
    setHeavierStructure(record, 0);
    expect([parts(record, "structure"), parts(record, "armor")]).toEqual(before);
    expect(record.heavierStructure).toBeUndefined();
    expect(parts(built(4), "structure")).toBe(0);
  });

  it("adds no slots to stealth armor, whose slots have fixed places", () => {
    const record = built(0);
    setPartType(record, "armor", "stealth");
    const before = parts(record, "armor");
    setHeavierStructure(record, 1);
    expect(parts(record, "armor")).toBe(before);
    expect(layout(record, catalog.factsOf).partSlots.find((part) => part.part === "armor")?.needed).toBe(before);
  });

  it("is Fan-made, noted by the check, and refused past 4%", () => {
    expect(lowestLevelFor(built(1), catalog)).toBe("fan-made");
    const said = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.message.includes("Heavier Internal Structure"));
    expect(said(built(1)).filter((f) => f.check === "armor").map((f) => f.level)).toEqual(["note"]);
    expect(said(built(5)).filter((f) => f.check === "armor").map((f) => f.level)).toEqual(["error"]);
    expect(maxArmor(built(5))).toEqual(maxArmor(built(0)));
  });

  it("costs a tenth more structure for each percent, and does not go to MegaMek", () => {
    const line = (record: MechRecord) => unitCost(record, catalog).lines.find((one) => one.label.startsWith("Internal structure"))?.cost ?? 0;
    expect(line(built(3))).toBeCloseTo(line(built(0)) * 1.3, 2);
    expect(mtfBlocked(built(1))).toContain("Heavier Internal Structure");
  });

  it("adds 1 to the piloting rolls on the map board", () => {
    const sum = (heavyFrame: boolean) => damageTerms(testMech(heavyFrame ? { heavyFrame } : {})).reduce((n, term) => n + term.value, 0);
    expect(sum(true) - sum(false)).toBe(1);
  });
});

describe("the Falcon missiles", () => {
  it.each([["arrow-iv-is", "ammo-arrow-iv-falcon-is", "ammo-arrow-iv-is"], ["thunderbolt-5-is", "ammo-thunderbolt-5-falcon-is", "ammo-thunderbolt-5-is"]])("count for the %s as its standard rounds do, under both systems", (weapon, falcon, standard) => {
    const total = (ammo: string, old: boolean) => {
      const record = bipedRecord({ rulesLevel: "fan-made", mounts: [mount("w", weapon, "RT", 0), mount("a", ammo, "LT", 0)] });
      return old ? battleValue1({ ...record, editionId: "master-rules-revised" }, catalog).total : battleValue(record, catalog).total;
    };
    for (const old of [false, true]) expect(total(falcon, old)).toBe(total(standard, old));
  });
});
