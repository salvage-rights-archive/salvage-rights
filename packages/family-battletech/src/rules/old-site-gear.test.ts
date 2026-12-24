// The equipment of Damage Inc. and the Gauss Bear (data/old-site-gear.ts), against the figures their pages print.
import { describe, expect, it } from "vitest";
import { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } from "../data/old-site-gear";
import { battleValue, bvEntryOf } from "./bv";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { Mount } from "./mech";

const catalog = await loadCatalog();
const mech = (...mounts: Mount[]) => bipedRecord({ rulesLevel: "fan-made", year: null, mounts });
const lineOf = (id: string, ...mounts: Mount[]) => battleValue(mech(...mounts), catalog)?.offensive.weapons.find((w) => w.mountId === id);

describe("the gear of two sites that are gone", () => {
  // Tons, slots, heat, damage, range and shots are the page's; the last is our Battle Value.
  it.each([
    ["ultra-gauss-cannon-is", 17, 8, 1, "15/Shot", [2, 7, 15, 22], 8, 512],
    ["ultra-caseless-ac-2-is", 6, 3, 1, "2/Shot", [3, 8, 16, 24], 67, 54],
    ["ultra-caseless-ac-5-is", 8, 5, 1, "5/Shot", [3, 6, 12, 18], 30, 101],
    ["ultra-caseless-ac-10-is", 11, 7, 3, "10/Shot", [0, 5, 10, 15], 15, 175],
    ["ultra-caseless-ac-20-is", 14, 10, 7, "20/Shot", [0, 3, 6, 9], 8, 253],
    ["streak-mrm-10-is", 3, 2, 4, "1/Msl", [0, 3, 8, 15], 24, 84],
    ["streak-mrm-20-is", 7, 3, 6, "1/Msl", [0, 3, 8, 15], 12, 168],
    ["streak-mrm-30-is", 10, 5, 10, "1/Msl", [0, 3, 8, 15], 8, 252],
    ["streak-mrm-40-is", 12, 7, 12, "1/Msl", [0, 3, 8, 15], 6, 336],
    ["pulse-ppc-is", 8, 4, 8, "12", [3, 5, 10, 15], undefined, 238],
    ["er-pulse-ppc-is", 8, 4, 13, "12", [0, 6, 12, 18], undefined, 286],
    ["continuous-wave-large-laser-clan", 6, 2, 12, "10-C", [0, 6, 12, 18], undefined, 150],
    ["star-adder-light-ppc-clan", 3.5, 2, 10, "10", [0, 6, 12, 18], undefined, 176],
    ["anti-personnel-maser-clan", 0.5, 1, 1, "Special", [0, 1, 2, 3], undefined, 5],
  ] as const)("%s has its page's figures, and our Battle Value", (id, tons, slots, heat, damage, range, shots, bv) => {
    const row = catalog.byId(id);
    expect([row?.tons, row?.slots, row?.heat, row?.damage, row?.range, catalog.byId(`ammo-${id}`)?.shotsPerTon]).toEqual([tons, slots, heat, damage, range, shots]);
    expect(lineOf("w", mount("w", id, "RT", 0))?.unmodifiedBv).toBe(bv);
  });

  it("every item has a price and a Battle Value, or adds none of its own", () => {
    for (const row of [...DAMAGE_INC_GEAR, ...GAUSS_BEAR_GEAR].flatMap((group) => (group.defaults.kind === "ammunition" ? [] : group.items)).map(({ id }) => catalog.byId(id))) {
      expect([row?.id, row && priceOf(row) !== undefined, row && bvEntryOf(row.id) !== undefined]).toEqual([row?.id, true, true]);
    }
  });

  it("the anti-missile systems and the improved pod are defensive, in both systems", () => {
    const bare = mech();
    const armed = mech(mount("a", "advanced-ams-is", "RT", 0), mount("b", "ammo-advanced-ams-is", "RT", 1), mount("l", "advanced-laser-ams-is", "LT", 0), mount("p", "improved-a-pods-clan", "RA", 4));
    expect(battleValue(armed, catalog)?.offensive.weapons).toEqual(battleValue(bare, catalog)?.offensive.weapons);
    expect(battleValue(armed, catalog)?.total).toBeGreaterThan(battleValue(bare, catalog)?.total ?? 0);
    expect(battleValue1(armed, catalog).total).toBeGreaterThan(battleValue1(bare, catalog).total);
  });

  it("the two Ultras count their heat twice, and the Streak half", () => {
    const heatOf = (id: string) => lineOf("w", mount("w", id, "RT", 0))?.heat;
    expect(["ultra-gauss-cannon-is", "ultra-caseless-ac-20-is", "streak-mrm-40-is"].map(heatOf)).toEqual([2, 14, 6]);
  });

  it("the Disposable Jump Booster weighs a tenth of its 'Mech and takes no slot; the canister stays in the side torsos", () => {
    const said = (m: Mount) => runChecks(mech(m), catalog).filter((f) => f.level === "error" && f.where?.mountId === "c").length;
    expect([said(mount("c", "compressed-air-canister-clan", "RT", 0)) < said(mount("c", "compressed-air-canister-clan", "RA", 4)), catalog.byId("disposable-jump-booster-clan")?.slots]).toEqual([true, 0]);
  });
});
