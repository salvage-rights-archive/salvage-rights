// The vessels of the Gauss Bear's and Marauder's sites open as BattleSpace records with the pages' own figures, and none claims to be OFFICIAL.
import { describe, expect, it } from "vitest";
import { GAUSS_BEAR_SHIPS, MARAUDER_SHIPS } from "../data/old-site-ships";
import { checkAero } from "./aero-checks";
import { bsArcTotals, bsTotalHeat } from "./battlespace-section";
import { loadCatalog } from "./catalog";
import { fanAeroOf, isFanAero } from "./fan-aero";
import { readDigest } from "./testdata/read-digest";

describe("the Gauss Bear's BattleSpace vessels", () => {
  it("open with every weapon line, the page's story and its credit", async () => {
    let lines = 0;
    for (const [id, name, designation, , tons] of GAUSS_BEAR_SHIPS) {
      expect(isFanAero(id)).toBe(true);
      const record = await fanAeroOf(id, readDigest);
      expect([id, record?.name.chassis, record?.name.model, record?.tons, record?.editionId, record?.official]).toEqual([id, name, designation, tons, "battlespace", undefined]);
      expect(record?.notes.overview?.length).toBeGreaterThan(1000);
      expect(record?.notes.credit).toContain("Gauss Bear");
      lines += record?.bs?.weapons.length ?? 0;
    }
    expect(lines).toBe(204);
    expect(await fanAeroOf("gaussbear-nothing", readDigest)).toBeUndefined();
  });

  it("keep the figures the pages print", async () => {
    const fury = await fanAeroOf("gaussbear-carmine-fury", readDigest);
    expect([fury?.thrust.safe, fury?.si, fury?.bs?.maxThrust, fury?.bs?.armor, fury?.bs?.marinePoints]).toEqual([4, 52, 6, { Fore: 49, "Fore-Side": 41, "Aft-Side": 41, Aft: 41 }, 5]);
    expect(bsTotalHeat(fury?.bs?.weapons ?? [])).toBe(1401);
    expect(bsArcTotals(fury?.bs?.weapons ?? [])[0]).toMatchObject({ arc: "Nose", heat: 399, s: 92 });
    const recon = await fanAeroOf("gaussbear-tyr-b", readDigest);
    expect([recon?.fuelTons, recon?.bs?.fuelPoints]).toEqual([6, 90]);
    const pachyderm = await fanAeroOf("gaussbear-pachyderm", readDigest);
    expect(pachyderm?.notes.slips).toContain("57");
  });

  it("open for Marauder's Vanguard Naval Group too", async () => {
    let lines = 0;
    for (const [id, name, designation, , tons] of MARAUDER_SHIPS) {
      const record = await fanAeroOf(id, readDigest);
      expect([id, record?.name.chassis, record?.name.model, record?.tons, record?.editionId, record?.official]).toEqual([id, name, designation, tons, "battlespace", undefined]);
      expect(record?.notes.credit).toContain("Marauder");
      lines += record?.bs?.weapons.length ?? 0;
    }
    expect(lines).toBe(92);
    const wolf = await fanAeroOf("marauder-arctic-wolf", readDigest);
    expect([wolf?.thrust.safe, wolf?.si, wolf?.fuelTons, wolf?.crew, wolf?.bs?.armor]).toEqual([2, 85, 1600, 210, { Fore: 108, "Fore-Side": 121, "Aft-Side": 121, Aft: 101 }]);
    expect(bsArcTotals(wolf?.bs?.weapons ?? [])[0]).toMatchObject({ arc: "Nose", heat: 259, s: 32 });
  });

  it("break no rule every BattleSpace craft must keep", async () => {
    const catalog = await loadCatalog();
    for (const [id] of [...GAUSS_BEAR_SHIPS, ...MARAUDER_SHIPS]) {
      const record = await fanAeroOf(id, readDigest);
      expect([id, record === undefined ? ["none"] : checkAero(record, catalog).filter((one) => one.level === "error").map((one) => one.message)]).toEqual([id, []]);
    }
  }, 60_000);
});
