// What the Master Rules, Revised edition lists: its equipment (data/equipment/master-rules.ts) against the one catalog.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { CLASSIC, MASTER_RULES_REVISED, rowListed } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the Master Rules, Revised equipment list", () => {
  it("names only catalog rows, each once, each with the printed page it is listed on", () => {
    const ids = MASTER_RULES_REVISED_LIST.map(([id]) => id);
    expect(ids.filter((id) => !catalog.byId(id))).toEqual([]);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(MASTER_RULES_REVISED_LIST.filter(([, page]) => page < 115 || page > 129)).toEqual([]);
  });
  it("lists what the book prints and nothing later, and a current edition lists everything", () => {
    expect(rowListed("medium-laser-is", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("ammo-ac-10-is", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("jump-jet-clan", MASTER_RULES_REVISED)).toBe(true);
    expect(rowListed("light-ppc-is", MASTER_RULES_REVISED)).toBe(false);
    expect(rowListed("medium-laser-is", CLASSIC)).toBe(true);
    expect(rowListed("light-ppc-is", CLASSIC)).toBe(true);
  });
  it("offers only listed rows under the edition, whatever the level", () => {
    const offered = catalog.offered(EDITION, { techBase: "inner-sphere", year: null, level: "experimental" }).map((r) => r.id);
    expect(offered).toContain("medium-laser-is");
    expect(offered.filter((id) => !rowListed(id, MASTER_RULES_REVISED))).toEqual([]);
    expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: null, level: "experimental" }).map((r) => r.id)).toContain("light-ppc-is");
  });
  it("reads the artillery damage the book prints, and the current editions keep theirs", () => {
    expect(["thumper-artillery-is", "sniper-artillery-is", "thumper-artillery-clan", "sniper-artillery-clan"].map((id) => catalog.rowFor(id, EDITION)?.damage)).toEqual(["5A", "10A", "5A", "10A"]);
    expect(catalog.rowFor("thumper-artillery-is", "total-warfare")?.damage).toBe("15A");
  });
});
