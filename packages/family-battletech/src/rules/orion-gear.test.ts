// The equipment of Orion Aerospace (data/orion-gear.ts), against the figures its book prints and the Battle Values we worked out.
import { describe, expect, it } from "vitest";
import { battleValue } from "./bv";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { Mount } from "./mech";

const catalog = await loadCatalog();
const mech = (...mounts: Mount[]) => bipedRecord({ rulesLevel: "fan-made", year: null, mounts });

describe("Orion Aerospace's equipment", () => {
  it.each([
    ["laser-cannon-is", 7.5, 4, 375_000],
    ["hawkeye-fcs-is", 0.5, 1, 150_000],
    ["black-knight-ews-is", 0.5, 1, 225_000],
  ] as const)("%s has its weight, slots and price", (id, tons, slots, price) => {
    const row = catalog.byId(id);
    expect([row?.tons, row?.slots, row && priceOf(row)?.price]).toEqual([tons, slots, price]);
  });

  it("the Laser Cannon is worth its damage times its longest range, in both systems", () => {
    const record = mech(mount("w", "laser-cannon-is", "RT", 0));
    const line = battleValue(record, catalog)?.offensive.weapons.find((w) => w.mountId === "w");
    expect([catalog.byId("laser-cannon-is")?.range, line?.unmodifiedBv]).toEqual([[5, 8, 17, 25], 375]);
    expect(battleValue1(record, catalog).total).toBeGreaterThan(battleValue1(mech(), catalog).total);
  });

  it("the Hawkeye adds 30 percent to its launcher, in both systems, and needs one", () => {
    const served = [mount("w", "lrm-10-is", "RT", 0), mount("f", "hawkeye-fcs-is", "RT", 4)];
    const line = battleValue(mech(...served), catalog)?.offensive.weapons.find((w) => w.mountId === "w");
    expect(line?.modifiedBv).toBeCloseTo((line?.unmodifiedBv ?? 0) * 1.3);
    expect(JSON.stringify(battleValue1(mech(...served), catalog))).toContain("Hawkeye FCS: x1.3");
    const said = (...mounts: Mount[]) => runChecks(mech(...mounts), catalog).filter((f) => f.level === "error" && /launcher/.test(f.message)).length;
    expect([said(...served), said(mount("f", "hawkeye-fcs-is", "RT", 4)) > 0]).toEqual([0, true]);
  });

  it("the Black Knight counts on defense, as a Guardian does, at one and a half times its value", () => {
    const more = (id: string) => (battleValue(mech(mount("e", id, "RT", 0)), catalog)?.defensive.equipment ?? 0) - (battleValue(mech(), catalog)?.defensive.equipment ?? 0);
    expect(more("black-knight-ews-is") / more("guardian-ecm-suite-is")).toBeCloseTo(92 / 61);
  });
});
