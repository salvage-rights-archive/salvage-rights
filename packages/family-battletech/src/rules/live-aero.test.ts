// The fighters of sites still online: held to the weight and the Battle Value their pages print, with a card each.
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { LIVE_FIGHTERS } from "../data/live-aero";
import { fighterArmorPoints, fighterTally } from "./aero";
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
