// What the current editions and Gothic offer and ask of each catalog row, as checksums taken before Master Rules, Revised gained its rules levels
// (plan 9): the rows each offers by level and tech base, the level items of a 'Mech mounting each row, and its lowest level and availability. The
// edition ladder, the lists by level and Maximum Tech's rows must change none of them.
import { createHash } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { equipmentAvailable } from "./availability";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { MAXIMUM_TECH_REVISED_ROWS } from "../data/equipment/maximum-tech";
import { bipedRecord, mount } from "./fixtures";
import { levelItems, lowestLevelFor } from "./levels";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
// The rows the catalog held when the checksums were taken: the rows Maximum Tech adds for Master Rules, Revised alone are new, and a test of their own holds them (master-rules-large-engines.test.ts).
const baseline = () => catalog.all().filter((r) => !MAXIMUM_TECH_REVISED_ROWS.some((group) => group.items.some((item) => item.id === r.id)));
const hash = (lines: string[]) => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);

const LEVELS = ["introductory", "standard", "advanced", "experimental", "licensed-noncanon", "fan-made", "unlimited"] as const;
// Per edition: count and hash of the inner-sphere offer, then of the clan offer, at every level below Unlimited and at Unlimited (Gothic lifts its list there).
type Offer = [number, string, number, string];
const OFFERED: Record<string, { below: Offer; unlimited: Offer }> = {
  "total-warfare": { below: [518, "e8db32a9ace1ab62", 633, "5eb4a40d1617c108"], unlimited: [518, "e8db32a9ace1ab62", 633, "5eb4a40d1617c108"] },
  "bcr-tm": { below: [518, "e8db32a9ace1ab62", 633, "5eb4a40d1617c108"], unlimited: [518, "e8db32a9ace1ab62", 633, "5eb4a40d1617c108"] },
  gothic: { below: [40, "482b97a0fa19b535", 31, "e4886b0e8d762ed5"], unlimited: [519, "cd07ffa1697c90ce", 633, "5eb4a40d1617c108"] },
};
const ITEMS: Record<string, [number, string, number, string]> = {
  "total-warfare": [1608, "cde259fbc66947fd", 6432, "1f4710ef12d885c5"],
  "bcr-tm": [1608, "cde259fbc66947fd", 6432, "1f4710ef12d885c5"],
  gothic: [1608, "4476c60d8a848b0f", 6432, "bf5801823ebe816f"],
};

describe("Master Rules, Revised at Level Two, as it was before the edition had levels", () => {
  it("offers the same rows to a record of each tech base, and finds the same rows available", () => {
    const seen: string[] = [];
    for (const techBase of ["inner-sphere", "clan"] as const) {
      const ids = catalog.offered("master-rules-revised", { techBase, year: null, level: "standard" }).map((r) => r.id).sort();
      seen.push(`offered ${techBase} ${String(ids.length)} ${hash(ids)}`);
      const record = bipedRecord({ editionId: "master-rules-revised", techBase, year: null, rulesLevel: "standard" });
      const avail = baseline().filter((r) => r.techBase === techBase).map((r) => `${r.id} ${String(equipmentAvailable(r, record, catalog))}`);
      seen.push(`available ${techBase} ${String(avail.length)} ${hash(avail)} ${String(avail.filter((a) => a.endsWith("true")).length)}`);
    }
    expect(seen).toEqual([
      "offered inner-sphere 154 ebf02432f633bd56",
      "available inner-sphere 916 af2686a9a01ad0c9 155",
      "offered clan 123 d0b9b1094a1dbef4",
      "available clan 692 b224e51a348be104 124",
    ]);
  });
});

describe("the current editions and Gothic, as they were before Master Rules, Revised had levels", () => {
  for (const edition of Object.keys(OFFERED)) {
    it(`${edition}: the rows offered at every level and tech base`, () => {
      for (const level of LEVELS) {
        for (const [i, techBase] of (["inner-sphere", "clan"] as const).entries()) {
          const ids = catalog.offered(edition, { techBase, year: null, level }).map((r) => r.id).sort();
          const want = OFFERED[edition]![level === "unlimited" ? "unlimited" : "below"];
          expect([level, techBase, ids.length, hash(ids)]).toEqual([level, techBase, want[i * 2], want[i * 2 + 1]]);
        }
      }
    });
    it(`${edition}: the level items, lowest level and availability of a 'Mech mounting each row`, () => {
      const items: string[] = [];
      const lowest: string[] = [];
      for (const row of baseline()) {
        const record = bipedRecord({ editionId: edition, techBase: row.techBase, year: null, rulesLevel: "unlimited", mounts: [mount("m", row.id, "RT", 0)] });
        items.push(`${row.id} ${levelItems(record, catalog).map((i) => `${i.what}:${i.name}:${i.level}`).join(",")}`);
        lowest.push(`${row.id} ${lowestLevelFor(record, catalog)}`);
        for (const level of ["standard", "advanced", "experimental"] as const) lowest.push(`${row.id} ${level} ${String(equipmentAvailable(row, { ...record, rulesLevel: level }, catalog))}`);
      }
      expect([items.length, hash(items), lowest.length, hash(lowest)]).toEqual(ITEMS[edition]);
    });
  }
});
