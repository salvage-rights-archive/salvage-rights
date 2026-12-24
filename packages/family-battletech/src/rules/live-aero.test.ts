// The fighters of sites still online: held to the weight and the Battle Value their pages print, with a card each.
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { LIVE_FIGHTERS } from "../data/live-aero";
import { LIVE_SHIPS, LIVE_SHIPS_PAGE } from "../data/live-ships";
import { capitalHeat, capitalTally, fighterArmorPoints, fighterTally, jumpSail, kfDrive } from "./aero";
import { aeroBattleValue } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { convertAero } from "./as-convert-aero";
import { loadCatalog } from "./catalog";
import { fanAeroOf, isFanAero } from "./fan-aero";

const catalog = await loadCatalog();
const noDigest = () => Promise.reject(new Error("a live fighter needs no digest"));

describe("the fighters of sites still online", () => {
  it("weigh what they should, pass the checks, have the Battle Value and the armor their pages print, and make a card", async () => {
    expect(LIVE_FIGHTERS).toHaveLength(9);
    for (const { id, tons, bv, page, by, armor, edition } of LIVE_FIGHTERS) {
      expect(isFanAero(id), id).toBe(true);
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      expect([id, checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, []]);
      expect([id, fighterTally(record, catalog).total, aeroBattleValue(record, catalog)?.total]).toEqual([id, tons, bv]);
      expect([id, Object.values(armor.points).reduce((sum, one) => sum + one, 0)]).toEqual([id, fighterArmorPoints(armor.type, armor.tons, edition)]);
      expect(record.mounts.every((mount) => mount.name !== mount.equipmentId), id).toBe(true);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(page);
      expect(record.notes.notes).toContain(by);
      expect(convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog).unit.card.pv, id).toBeGreaterThan(0);
    }
  });
});

describe("the WarShips of sites still online", () => {
  it("have the drive, the heat sinks, the weapons and the tons left that their page prints, break no rule and make a card", async () => {
    // [K-F drive integrity, sail integrity, heat sinks, weapons and ammunition, tons left for food, life boats and escape pods]
    const page: Readonly<Record<string, readonly number[]>> = {
      "btbooks-gato": [8, 3, 1600, 20352, 671],
      "btbooks-naga-dystopia": [12, 4, 620, 44363, 1540],
      "btbooks-naga-dystopia-2": [12, 4, 2600, 68903, 1540],
    };
    expect(LIVE_SHIPS).toHaveLength(3);
    for (const { id, bv } of LIVE_SHIPS) {
      expect(isFanAero(id), id).toBe(true);
      const record = await fanAeroOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      const tally = capitalTally(record, catalog);
      const tons = (label: string) => tally.lines.find((line) => line.label === label)?.tons ?? 0;
      expect([id, kfDrive(record)?.integrity, jumpSail(record)?.integrity, capitalHeat(record)?.total, tons("Weapons and equipment") + tons("Ammunition"), tally.remaining]).toEqual([id, ...(page[id] ?? [])]);
      expect([id, aeroBattleValue(record, catalog)?.total, checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, bv, []]);
      expect(record.official, id).toBeUndefined();
      expect(record.notes.notes).toContain(LIVE_SHIPS_PAGE);
      const { findings, unit } = convertAero({ ...record, editionId: DEFAULT_AERO_EDITION }, catalog);
      expect([id, findings.filter((f) => ["no-table-row", "no-ammunition-row", "unknown-mount", "pv-needs-card", "damage-blocked"].includes(f.code)).map((f) => f.message)]).toEqual([id, []]);
      expect(unit.card.pv, id).toBeGreaterThan(0);
    }
  });
});
