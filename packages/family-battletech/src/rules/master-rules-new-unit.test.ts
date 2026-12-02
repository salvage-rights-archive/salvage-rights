// A 'Mech started under Master Rules, Revised (what the new-unit form makes) and one built legally from the book's lists.
import { beforeAll, describe, expect, it } from "vitest";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { newRecord } from "./mech";
import type { MechRecord } from "./mech";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton biped from the book's lists: a 200 standard engine, 15 single heat sinks, 80 points of armor, two medium lasers, a large laser, an AC/10 with ammunition and three jump jets. */
function legal(): MechRecord {
  const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" });
  return {
    ...base,
    chassis: { ...base.chassis, heatSinks: { type: "single", count: 15 } },
    mounts: [
      mount("ac", "ac-10-is", "RT", 0),
      mount("ammo", "ammo-ac-10-is", "LT", 0),
      mount("ml-1", "medium-laser-is", "LA", 4),
      mount("ml-2", "medium-laser-is", "RA", 4),
      mount("jj-1", "jump-jet-is", "CT", 10),
      mount("jj-2", "jump-jet-is", "LL", 4),
      mount("jj-3", "jump-jet-is", "RL", 4),
      mount("hs-1", "heat-sink-is", "LL", 5),
      mount("hs-2", "heat-sink-is", "RL", 5),
      mount("hs-3", "heat-sink-is", "LT", 1),
      mount("hs-4", "heat-sink-is", "RT", 7),
      mount("ll", "large-laser-is", "LT", 2),
      mount("hs-5", "heat-sink-is", "LT", 4),
      mount("hs-6", "heat-sink-is", "RT", 8),
      mount("hs-7", "heat-sink-is", "CT", 11),
    ],
  };
}

describe("a 'Mech started under the edition", () => {
  it("is Standard, with no year and no era, and is told what it lacks, not what level it needs", () => {
    const record = newRecord({ chassis: "Digger", model: "", tons: 50, walk: 4, techBase: "inner-sphere", configuration: "biped", year: null }, EDITION, "new-1");
    expect([record.editionId, record.rulesLevel, record.year, record.era]).toEqual([EDITION, "standard", null, undefined]);
    expect(runChecks(record, catalog).filter((f) => f.check === "level" || f.check === "year" || f.check === "era")).toEqual([]);
  });
  it("passes its own checks when it is legal: no error findings", () => {
    expect(runChecks(legal(), catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual([]);
  });
});
