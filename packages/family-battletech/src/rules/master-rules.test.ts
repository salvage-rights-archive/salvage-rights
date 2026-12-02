// What the Master Rules, Revised edition lists: its equipment (data/equipment/master-rules.ts) against the one catalog.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { CLASSIC, MASTER_RULES_REVISED, partListed, rowListed } from "../data/rulesets";
import { configurationChoices, partChoices } from "./availability";
import type { PartKind } from "./availability";
import { bipedRecord } from "./fixtures";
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

describe("the Master Rules, Revised chassis parts", () => {
  const record = (techBase: "inner-sphere" | "clan") => bipedRecord({ editionId: EDITION, techBase, year: null, rulesLevel: "experimental" });
  const keys = (kind: PartKind, techBase: "inner-sphere" | "clan") => partChoices(kind, record(techBase), "").map(([key]) => key).sort();
  it("lists the parts the book has and not the later ones, and a current edition lists every part", () => {
    expect(partListed("engine", "xl", MASTER_RULES_REVISED)).toBe(true);
    expect(partListed("gyro", "xl", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("engine", "compact", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("configuration", "quad", MASTER_RULES_REVISED)).toBe(true);
    expect(partListed("configuration", "tripod", MASTER_RULES_REVISED)).toBe(false);
    expect(partListed("gyro", "xl", CLASSIC)).toBe(true);
  });
  it("offers an Inner Sphere 'Mech only the book's parts, even at the highest level", () => {
    expect(keys("engine", "inner-sphere")).toEqual(["light", "standard", "xl"]);
    expect(keys("gyro", "inner-sphere")).toEqual(["standard"]);
    expect(keys("cockpit", "inner-sphere")).toEqual(["standard"]);
    expect(keys("structure", "inner-sphere")).toEqual(["endo-steel", "standard"]);
    expect(keys("armor", "inner-sphere")).toEqual(["ferro-fibrous", "standard", "stealth"]);
    expect(keys("heatSink", "inner-sphere")).toEqual(["double", "single"]);
    expect(configurationChoices(record("inner-sphere"), "").map(([key]) => key).sort()).toEqual(["biped", "quad"]);
  });
  it("offers a Clan 'Mech the Clan makes of them", () => {
    // The Inner Sphere XL engine is still offered to a Clan 'Mech here: the current rule that lends the Clans Star League technology. The
    // book keeps each base to its own equipment (p. 115); that rule is the construction checks' to change, not this list's.
    const kinds: PartKind[] = ["engine", "gyro", "cockpit", "structure", "armor", "heatSink"];
    for (const kind of kinds) expect(keys(kind, "clan").filter((key) => !partListed(kind, key, MASTER_RULES_REVISED))).toEqual([]);
    expect(keys("engine", "clan")).toContain("xl-clan");
    expect(keys("structure", "clan")).toContain("endo-steel-clan");
    expect(keys("armor", "clan")).toContain("ferro-fibrous-clan");
    expect(keys("heatSink", "clan")).toContain("double-clan");
  });
});
