// The items an audit found left out of BattleTechnology issues 18 to 21 and the owner asked for: the Battlemaster-K footnote (issue 18, p. 30) and the Arrow IV Miser row (issue 21, p. 47).
import { beforeAll, describe, expect, it } from "vitest";
import { magazineDesignId, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec } from "../data/battletechnology-designs";
import { DESIGNS } from "../data/bt16-21/group-e";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { priceOf } from "./cost";
import { runChecks } from "./checks";
import { weights } from "./mech";
import type { MechRecord } from "./mech";
import { officialState } from "./official";
import { magazineDesignOf } from "./battletechnology-designs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const K = DESIGNS[0] as MagazineMechSpec;
const kIn = (edition: string): MechRecord => magazineDesignOf(magazineDesignId(K), edition, catalog) as MechRecord;

describe("the Battlemaster-K (issue 18, p. 30)", () => {
  it("is the BattleMaster with the machine guns, their rounds and the rear lasers out, two large lasers for the PPC and a third ton of SRM 6 rounds", () => {
    const unit = kIn("master-rules-1998");
    const ids = unit.mounts.map((mount) => mount.equipmentId);
    expect(ids.filter((id) => id === "large-laser-is")).toHaveLength(2);
    expect(ids.filter((id) => id === "medium-laser-is")).toHaveLength(4);
    expect(unit.mounts.filter((mount) => mount.equipmentId === "medium-laser-is").some((mount) => mount.rear === true)).toBe(false);
    for (const gone of ["ppc-is", "machine-gun-is", "ammo-machine-gun-is"]) expect(ids, gone).not.toContain(gone);
    expect(unit.mounts.filter((mount) => mount.equipmentId === "ammo-srm-6-is")).toHaveLength(3);
    expect([unit.tons, unit.chassis.heatSinks.count]).toEqual([85, 18]);
  });

  it("is never OFFICIAL, is Licensed non-canon, and says in its slips that it was completed from the rules", () => {
    const unit = kIn("master-rules-1998");
    expect(officialState(unit).official).toBe(false);
    expect(unit.rulesLevel).toBe("licensed-noncanon");
    expect(K.slips?.[0]).toMatch(/^Completed from the rules/);
    expect(weights(unit, catalog.factsOf).total).toBe(85);
  });

  it("is offered by the books of 1992 and after and by none before, and reports only its weight", () => {
    for (const edition of ["manual-1987", "compendium-1990"]) expect(magazineListFor(edition).some((one) => one.id === magazineDesignId(K)), edition).toBe(false);
    for (const edition of ["master-rules-1998", "total-warfare"]) {
      expect(magazineListFor(edition).some((one) => one.id === magazineDesignId(K)), edition).toBe(true);
      const found = runChecks(kIn(edition), catalog).filter((finding) => finding.level !== "note").map((finding) => finding.check);
      expect(found.filter((check) => check !== "weight"), edition).toEqual([]);
    }
    expect(weights(kIn("master-rules-1998"), catalog.factsOf).total).toBeGreaterThan(0);
  });
});

describe("the Arrow IV Miser (issue 21, p. 47)", () => {
  it("is the page's weapon row, found by its short name, with the Arrow IV's figures marked inferred, and a reload row", () => {
    const row = catalog.byId("arrow-iv-miser-is");
    expect([row?.name, row?.aliases.includes("AMMAS"), row?.cite]).toEqual(["Arrow IV Miser Missile Artillery System", true, { book: "BattleTechnology Issue 21", page: 47 }]);
    const arrow = catalog.byId("arrow-iv-is");
    expect([row?.tons, row?.slots, row?.heat, row?.damage, row?.tonsInferred]).toEqual([arrow?.tons, arrow?.slots, arrow?.heat, arrow?.damage, true]);
    expect(catalog.byId("ammo-arrow-iv-miser-is")?.kind).toBe("ammunition");
  });

  it("is priced 450,000 C-bills, and its rounds carry the printed reload price and salvage rule as a note", () => {
    const row = catalog.byId("arrow-iv-miser-is");
    if (row === undefined) throw new Error("the Miser row is missing");
    expect(priceOf(row)).toMatchObject({ price: 450_000, cite: { book: "BattleTechnology Issue 21", page: 47 } });
    expect(catalog.byId("ammo-arrow-iv-miser-is")?.printedNote).toMatch(/18,000.*200 C-bills/);
  });

  it("holds the page's rules as data the play code can read: 80% of the missed rounds salvaged at 200 C-bills a ton, a reload at 18,000 a ton, and hits that start no fire and make no rubble", () => {
    const weapon = catalog.byId("arrow-iv-miser-is");
    const rounds = catalog.byId("ammo-arrow-iv-miser-is");
    const arrow = catalog.byId("arrow-iv-is");
    const rounds4 = catalog.byId("ammo-arrow-iv-is");
    expect([rounds?.missSalvage, rounds?.reloadCostPerTon, weapon?.hitEffects]).toEqual([{ share: 0.8, costPerTon: 200 }, 18_000, { fires: false, rubble: false }]);
    // The standard Arrow IV's weight, slots, heat, damage and rounds, and none of the rules above on it.
    expect([weapon?.tons, weapon?.slots, weapon?.heat, weapon?.damage, rounds?.shotsPerTon]).toEqual([arrow?.tons, arrow?.slots, arrow?.heat, arrow?.damage, rounds4?.shotsPerTon]);
    expect([arrow?.hitEffects, rounds4?.missSalvage, rounds4?.reloadCostPerTon]).toEqual([undefined, undefined, undefined]);
  });

  it("is listed by the books of 1994 and after, not before", () => {
    expect(rulesetOf("master-rules-1998").equipment?.get("arrow-iv-miser-is")).toEqual({ level: "standard", book: "BattleTechnology Issue 21", page: 47 });
    expect(rulesetOf("compendium-1990").equipment?.has("arrow-iv-miser-is")).toBe(false);
  });
});
