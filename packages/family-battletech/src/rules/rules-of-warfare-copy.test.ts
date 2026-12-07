// BattleTech Compendium: The Rules of Warfare prints a Combat Value and a Cost line on its record sheets and no Battle Value anywhere
// (audit C s.4). A copy into it reports a Battle Value, a rear flag, Mixed technology, an Inner Sphere OmniMech and each row it lacks; a
// copy out of it drops the typed Combat Value and says so, and a 10-ton 'Mech arrives at Licensed non-canon (owner ruling 12). Figures
// from `rules-of-warfare-audit-C.md` sections 4 and 8; plan `rules-of-warfare-plan.md`, task 5.
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyToEdition, importLacks } from "./copy-edition";
import { bipedRecord, mount } from "./fixtures";
import { levelRow } from "./levels";
import type { MechRecord } from "./mech";

const ROW = "rules-of-warfare";
const MR98 = "master-rules-1998";
const TW = "total-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 'Mech of an edition's own building: an Inner Sphere biped with one medium laser, undated. */
const mech = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((lack) => lack.what);
const whyOf = (lacks: { what: string; why?: string }[], what: string) => lacks.find((lack) => lack.what === what)?.why;

describe("the Rules of Warfare's balance line", () => {
  it("is the Combat Value the book prints on its sheets, on the page that sends the player to them (p. 102)", () => {
    expect(rulesetOf(ROW).rules?.balance).toEqual({ kind: "combat-value", page: 102 });
    // No label of any kind, so no screen prints a figure or a stand-in for one under this edition.
    expect(bvLabel(ROW, "mech")).toBeUndefined();
    expect(rulesetOf(ROW).rules?.book).toBe(BOOK);
  });
});

describe("a 'Mech copied into the Rules of Warfare", () => {
  it("names each thing the book lacks once", () => {
    const source = mech(TW, { year: 3050, rulesLevel: "experimental" });
    source.mounts = [mount("s", "sword-is", "RA", 0), { ...mount("ml", "medium-laser-is", "LT", 0), rear: true }];
    const copy = copyToEdition(source, ROW, catalog);
    const named = whats(copy.lacks);
    expect(named).toContain("Sword");
    expect(named).toContain("Rear-mounted weapon");
    expect(named).toContain("Year");
    expect(named).toContain(`${levelRow("experimental").label} level`);
    expect(named).toContain("Battle Value");
    expect(new Set(named).size).toBe(named.length);
    expect(copy.record.editionId).toBe(ROW);
    // The book's own line starts blank: nothing is worked out for it.
    expect(copy.record.combatValue).toBeUndefined();
  });

  it("says the rear flag goes, that the book has no rear mounting", () => {
    const source = mech(TW, {});
    source.mounts = [{ ...mount("ml", "medium-laser-is", "LT", 0), rear: true }];
    const copy = copyToEdition(source, ROW, catalog);
    expect(whyOf(copy.lacks, "Rear-mounted weapon") ?? "").toContain("rear mounting");
  });

  it("names Mixed technology and an Inner Sphere OmniMech, the book building Omnis for Clan 'Mechs only (p. 99)", () => {
    const mixed = copyToEdition(mech(TW, { techBase: "mixed", year: 3050 }), ROW, catalog);
    expect(whats(mixed.lacks)).toContain("Mixed technology");

    const omni = copyToEdition(
      mech(TW, {
        year: 3050,
        unitType: "omnimech",
        omni: { chassisId: "c-1", configurationId: "prime", code: "Prime", baseMountIds: [], baseHeatSinks: 10 },
      }),
      ROW,
      catalog,
    );
    expect(whats(omni.lacks)).toContain("Inner Sphere OmniMech");
  });
});

describe("a 'Mech copied out of the Rules of Warfare", () => {
  it("drops the typed Combat Value and says so", () => {
    const axman = mech(ROW, { tons: 65, combatValue: 4094 });
    const out = copyToEdition(axman, MR98, catalog);
    expect(out.record.combatValue).toBeUndefined();
    const why = whyOf(out.lacks, "Combat Value") ?? "";
    expect(why).toContain("The copy leaves it off");
    expect(why).toContain("prints none");
    expect(out.lacks.some((lack) => lack.what === "Battle Value")).toBe(false);
  });

  it("offers a 10-ton 'Mech to the 1998 book at Licensed non-canon (ruling 12)", () => {
    // The copy reports the 10 tons the 1998 book does not build at Level Two, as the Fourth Edition's 15 tons are reported, and the weight is a
    // lack no longer once the level is raised to the switch that admits what older books had.
    const atTwo = copyToEdition(mech(ROW, { tons: 10 }), MR98, catalog);
    expect(whats(atTwo.lacks)).toContain("10 tons");
    const licensed = copyToEdition(mech(ROW, { tons: 10, rulesLevel: "licensed-noncanon" }), MR98, catalog);
    expect(licensed.record.rulesLevel).toBe("licensed-noncanon");
    expect(whats(licensed.lacks)).not.toContain("10 tons");
  });
});

describe("a Mordel import under the Rules of Warfare", () => {
  it("is fitted to the edition, with the rows it lacks reported", () => {
    const imported = mech(ROW, {});
    imported.mounts = [mount("s", "sword-is", "RA", 0), mount("ml", "medium-laser-is", "LT", 0)];
    expect(whats(importLacks(imported, catalog))).toContain("Sword");
  });
});
