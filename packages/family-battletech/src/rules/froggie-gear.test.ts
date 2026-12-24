// The equipment of Froggie's BattleTech Page (data/froggie-gear.ts), against the figures its pages print.
import { describe, expect, it } from "vitest";
import { FROGGIE_GEAR, froggiePage } from "../data/froggie-gear";
import { battleValue } from "./bv";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { Mount } from "./mech";

const catalog = await loadCatalog();
const mech = (...mounts: Mount[]) => bipedRecord({ rulesLevel: "fan-made", year: null, mounts });
const lineOf = (id: string, ...mounts: Mount[]) => battleValue(mech(...mounts), catalog)?.offensive.weapons.find((w) => w.mountId === id);

describe("Froggie's equipment", () => {
  it.each([
    ["continuous-beam-ppc-is", 9, 4, 15, "10", [3, 6, 12, 18], 300_000, 229],
    ["dead-eye-large-laser-is", 6, 3, 8, "8", [0, 5, 10, 15], 200_000, 210],
    ["dead-eye-large-laser-clan", 6, 2, 8, "8", [0, 6, 12, 18], 200_000, 240],
    ["compact-lrm-5-is", 1.5, 1, 4, "1/Msl", [3, 7, 14, 21], 50_000, 52],
    ["compact-lrm-10-is", 3.5, 2, 6, "1/Msl", [3, 7, 14, 21], 125_000, 104],
    ["compact-lrm-15-is", 5.5, 2, 8, "1/Msl", [3, 7, 14, 21], 225_000, 157],
    ["compact-lrm-20-is", 7.5, 4, 10, "1/Msl", [3, 7, 14, 21], 350_000, 210],
  ] as const)("%s has its page's figures", (id, tons, slots, heat, damage, range, price, bv) => {
    const row = catalog.byId(id);
    expect([row?.tons, row?.slots, row?.heat, row?.damage, row?.range, row && priceOf(row)?.price]).toEqual([tons, slots, heat, damage, range, price]);
    expect(lineOf("w", mount("w", id, "RT", 0))?.unmodifiedBv).toBe(bv);
  });

  it("a ton of Compact LRM ammunition has the page's own value, and the shots of an LRM's", () => {
    for (const [n, value] of [[5, 6], [10, 13], [15, 20], [20, 26]] as const) {
      const size = String(n);
      const record = mech(mount("w", `compact-lrm-${size}-is`, "RT", 0), mount("a", `ammo-compact-lrm-${size}-is`, "RT", 5));
      expect([n, battleValue(record, catalog)?.offensive.ammunition]).toEqual([n, value]);
      expect(catalog.byId(`ammo-compact-lrm-${size}-is`)?.shotsPerTon).toBe(catalog.byId(`ammo-lrm-${size}-is`)?.shotsPerTon);
    }
  });

  it.each(["lrm-10-is", "compact-lrm-10-is", "srm-6-is"])("the Athena adds 20 percent to a %s, in both systems, and needs a launcher", (launcher) => {
    const served = [mount("w", launcher, "RT", 0), mount("f", "athena-fcs-is", "RT", 4)];
    const line = lineOf("w", ...served);
    expect(line?.modifiedBv).toBeCloseTo((line?.unmodifiedBv ?? 0) * 1.2);
    expect(JSON.stringify(battleValue1(mech(...served), catalog))).toContain("Athena Fire Control System: x1.2");
    const said = (...mounts: Mount[]) => runChecks(mech(...mounts), catalog).filter((f) => f.level === "error" && /launcher/.test(f.message)).length;
    expect([said(...served), said(mount("f", "athena-fcs-is", "RT", 4)) > 0]).toEqual([0, true]);
  });

  it("a spear does 1 for every 10 tons and is worth 1.8 times that, in both systems", () => {
    const bare = mech();
    const armed = mech(mount("s", "spear-is", "RA", 4));
    // A 50-ton 'Mech: 5 damage, 9 points.
    const gain = (battleValue(armed, catalog)?.offensive.equipment ?? 0) - (battleValue(bare, catalog)?.offensive.equipment ?? 0);
    expect(gain).toBeCloseTo(9);
    expect(battleValue1(armed, catalog).total).toBeGreaterThan(battleValue1(bare, catalog).total);
  });

  it("every item links a page of its own", () => {
    for (const { id } of FROGGIE_GEAR.flatMap((group) => group.items)) expect(froggiePage(id)).toMatch(/\/rgm\/(cb-ppc|dead-eye-laser|compact-lrm|athena-fcs|spear)\.htm$/);
  });
});
