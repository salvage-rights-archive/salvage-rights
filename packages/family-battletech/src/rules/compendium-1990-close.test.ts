// The close of the Compendium slice (plan task 8): the Clan Arrow IV's FASCAM round fills its bin (p. 117) and has no price in the book's list
// (p. 129), and the book's one BattleArmor point reads its own technology base's SRM 2 row (p. 46). Figures from
// `edition-compendium-1990-audit.md` sections 5 and 6.
import { beforeAll, describe, expect, it } from "vitest";
import { listedUnits, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { suitRowFor } from "./listed-units";
import type { MechRecord } from "./mech";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A Clan 'Mech of the edition with an Arrow IV and a ton of its FASCAM round, both offered at p. 117. */
const fascam = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "clan", year: null, rulesLevel: "standard" }),
  mounts: [mount("arrow", "arrow-iv-clan", "RT", 0), mount("fascam", "ammo-thunder-fascam-artillery-clan", "LT", 0)],
});

describe("the Clan FASCAM round", () => {
  it("fills an Arrow IV bin, so the minimum-ammo check passes instead of throwing", () => {
    expect(() => runChecks(fascam(), catalog)).not.toThrow();
    expect(runChecks(fascam(), catalog).filter((finding) => finding.check === "minimum-ammo")).toEqual([]);
  });

  it("has no price in the book's list, and the panel says so at p. 129", () => {
    const cost = unitCost(fascam(), catalog);
    expect(cost.unpriced.map((item) => [item.id, item.why])).toContainEqual([
      "ammo-thunder-fascam-artillery-clan",
      `${BOOK} prints no price for it (p. 129)`,
    ]);
  });
});

describe("the book's one BattleArmor point", () => {
  it("reads its own technology base's SRM 2 row (p. 46)", () => {
    expect(suitRowFor("srm-2-clan", "inner-sphere", catalog)).toBe("srm-2-is");
    expect(suitRowFor("srm-2-clan", "clan", catalog)).toBe("srm-2-clan");
    // The book gives both bases the same suit, so the entry carries the Clan row and the reader swaps it by the record's base.
    const point = listedUnits(rulesetOf(EDITION))?.suits.entries.find((suit) => suit.id === "elemental");
    expect(point?.options.every((option) => option.weapons.some((weapon) => "row" in weapon && weapon.row === "srm-2-clan"))).toBe(true);
  });
});
