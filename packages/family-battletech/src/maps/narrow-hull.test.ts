// The fan-made Narrow Hulls (Coalition's article, data/narrow-hull.ts): built, checked, priced, valued, and shot at on the Classic map board.
import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { NARROW_HULLS, type NarrowHullId } from "../data/narrow-hull";
import { slotsFrom } from "./critical";
import { toHitTerms } from "./fire";
import { testMech } from "./test-mech";
import { emptyMap } from "./format";
import { readBoard } from "./units";
import { configurationAvailable } from "../rules/availability";
import { battleValue } from "../rules/bv";
import { battleValue1 } from "../rules/bv1";
import { createCatalog, expand } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import { unitCost } from "../rules/cost";
import { bipedRecord, mount } from "../rules/fixtures";
import { layout, setConfiguration, type MechRecord } from "../rules/mech";
import { mtfBlocked } from "../rules/megamek/mtf-write";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));
const hull = (configuration: NarrowHullId, patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ configuration, rulesLevel: "fan-made", ...patch });
const both = Object.keys(NARROW_HULLS) as NarrowHullId[];
const sizes = (record: MechRecord) => {
  const { slots } = layout(record, catalog.factsOf);
  return [slots.LT?.length, slots.CT?.length, slots.RT?.length, slots.LA?.length, slots.LL?.length];
};

describe("the narrow hull's construction", () => {
  it("moves three or six slots from each side torso to the center torso", () => {
    expect(sizes(hull("narrow-hull"))).toEqual([9, 18, 9, 12, 6]);
    expect(sizes(hull("extreme-narrow-hull"))).toEqual([6, 24, 6, 12, 6]);
  });

  it.each(both)("%s takes a weapon in the slots a standard center torso does not have", (id) => {
    const record = hull(id, { mounts: [mount("ac", "ac-10-is", "CT", 11)] });
    const built = layout(record, catalog.factsOf);
    expect(built.overflow).toEqual([]);
    expect(built.slots.CT?.slice(11, 18).every((cell) => cell.mountId === "ac")).toBe(true);
    expect(runChecks(record, catalog).filter((f) => f.level === "error" && /slot|configuration/i.test(f.message)).map((f) => f.message)).toEqual([]);
  });

  it.each(both)("%s is offered at the Fan-made level only", (id) => {
    const subject = { techBase: "inner-sphere", year: null, era: undefined, unitType: "mech", editionId: bipedRecord().editionId } as const;
    expect(configurationAvailable(id, { ...subject, rulesLevel: "fan-made" })).toBe(true);
    expect(configurationAvailable(id, { ...subject, rulesLevel: "standard" })).toBe(false);
  });

  it("keeps a biped's arms and armor when the hull is chosen in the editor", () => {
    const record = bipedRecord({ rulesLevel: "fan-made" });
    const armor = structuredClone(record.armor);
    setConfiguration(record, "narrow-hull");
    expect(record.armor).toEqual(armor);
  });

  it.each(both)("%s is not sent to MegaMek, which has no such body", (id) => {
    expect(mtfBlocked(hull(id))).toContain("narrow hull");
  });
});

describe("the narrow hull's price and Battle Value", () => {
  it.each(both)("%s multiplies the whole price", (id) => {
    const plain = unitCost(bipedRecord({ rulesLevel: "fan-made" }), catalog).total;
    expect(unitCost(hull(id), catalog).total).toBeCloseTo(plain * NARROW_HULLS[id].costFactor, 0);
  });

  it.each(both)("%s counts 1 in the Target Movement Modifier", (id) => {
    const of = (record: MechRecord) => battleValue(record, catalog);
    expect(of(hull(id)).defensive.targetModifier).toBe(of(bipedRecord({ rulesLevel: "fan-made" })).defensive.targetModifier + 1);
    expect(of(hull(id)).total).toBeGreaterThan(of(bipedRecord({ rulesLevel: "fan-made" })).total);
    const old = (record: MechRecord) => battleValue1({ ...record, editionId: "master-rules-revised" }, catalog);
    expect(old(hull(id)).total).toBeGreaterThan(old(bipedRecord({ rulesLevel: "fan-made" })).total);
  });
});

describe("the narrow hull on the Classic map board", () => {
  const weapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 } as Parameters<typeof toHitTerms>[2];
  const term = (id: NarrowHullId | undefined, column: number, row: number) => {
    const target = testMech({ column: 5, row: 5, facing: 0, ...(id === undefined ? {} : { hull: id }) });
    return toHitTerms(testMech({ column, row }), target, weapon, 3, 0).terms.filter((t) => /hull/i.test(t.label)).map((t) => t.value);
  };

  it("adds to shots from the front and the rear, and the second generation gives 1 back from the sides", () => {
    const around = [[5, 2], [8, 4], [8, 6], [5, 8], [2, 6], [2, 4]] as const;
    expect(new Set(around.flatMap(([c, r]) => term("narrow-hull", c, r)))).toEqual(new Set([1]));
    expect(new Set(around.flatMap(([c, r]) => term("extreme-narrow-hull", c, r)))).toEqual(new Set([2, -1]));
    expect(around.flatMap(([c, r]) => term(undefined, c, r))).toEqual([]);
  });

  it("keeps its hull when a board is saved and read again", () => {
    const read = (unit: unknown) => readBoard(emptyMap("Test", 10, 10), JSON.parse(JSON.stringify({ units: [unit] }))).units[0];
    expect(read(testMech({ hull: "narrow-hull" }))?.hull).toBe("narrow-hull");
    expect(read({ ...testMech(), hull: "wide" })?.name).toBe("Hunchback");
    expect(read({ ...testMech(), hull: "wide" })?.hull).toBeUndefined();
  });

  it("gives the board all the slots of the center torso", () => {
    expect(slotsFrom(hull("extreme-narrow-hull"), catalog)?.CT?.length).toBe(24);
  });
});
