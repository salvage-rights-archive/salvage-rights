// The battle armor of sites still online: held to the Battle Value its pages print, and the checks find no error in it.
import { describe, expect, it } from "vitest";
import { LIVE_SUITS } from "../data/live-suits";
import { battleValue } from "./battlearmor/bv";
import { checkBa } from "./battlearmor/checks";
import { build } from "./battlearmor/construct";
import { loadCatalog } from "./catalog";
import { fanSuitOf } from "./fan-suits";

const catalog = await loadCatalog();
const noDigest = () => Promise.reject(new Error("a live suit needs no digest"));

describe("the battle armor of sites still online", () => {
  it("passes the checks, has the Battle Value its page prints, and names its page and designer", async () => {
    expect(LIVE_SUITS).toHaveLength(16);
    for (const { id, bv, page, by } of LIVE_SUITS) {
      const record = await fanSuitOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      expect([id, checkBa(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, []]);
      expect([id, battleValue(record, catalog).total]).toEqual([id, bv]);
      expect(record.mounts.every((mount) => mount.name !== mount.equipmentId), id).toBe(true);
      expect(record.notes.notes).toContain(page);
      expect(record.notes.notes).toContain(by);
    }
  });
  it("fills each suit to the last kilogram: 1,000 for a medium suit, 400 for a PA(L)", async () => {
    for (const { id, weightClass } of LIVE_SUITS) {
      const record = await fanSuitOf(id, noDigest);
      if (record === undefined) throw new Error(id);
      expect([id, build(record, catalog).totalKg]).toEqual([id, weightClass === "pal" ? 400 : 1000]);
    }
  });
});
