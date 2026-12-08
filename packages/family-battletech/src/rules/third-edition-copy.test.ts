// Copying a unit to and from BattleTech, Third Edition (design 8; plan `third-edition-plan.md`, task 4). The box prints no Battle Value and no balance
// method of any kind (audit s. 7), marks no item with a level, dates nothing, and builds 'Mechs alone: a copy into it reports each row and part outside
// its lists, the year, a level above Standard and the Battle Value it does not print, and keeps a rear torso mount, its p. 13 giving the firing arcs.
// A copy out of it drops the typed Combat Value and says so, and the target prices the borrowed cost itself. Figures from
// `edition-3rd-1992-audit.md` sections 7 and 9.
import { beforeAll, describe, expect, it } from "vitest";
import { buildsUnitType, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition, importLacks } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { levelRow } from "./levels";
import type { MechRecord } from "./mech";

const EDITION = "third-edition";
const MR98 = "master-rules-1998";
const ROW = "rules-of-warfare";
const TW = "total-warfare";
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

describe("a 'Mech copied into the Third Edition", () => {
  it("names each thing the book lacks once, the Battle Value included", () => {
    const source = mech(TW, { year: 3050, rulesLevel: "experimental" });
    source.mounts = [mount("sw", "sword-is", "RA", 0), mount("er", "er-large-laser-is", "LT", 0), mount("dhs", "double-heat-sink-is", "LT", 3)];
    const copy = copyToEdition(source, EDITION, catalog);
    const named = whats(copy.lacks);
    expect(named).toContain("Sword");
    expect(named).toContain("ER Large Laser");
    expect(named).toContain("Double Heat Sink");
    expect(named).toContain("Year");
    expect(named).toContain(`${levelRow("experimental").label} level`);
    // The box prints no Battle Value and no stand-in for one (audit s. 7): the copy is not valued, and says so in this book's own terms.
    expect(named).toContain("Battle Value");
    expect(whyOf(copy.lacks, "Battle Value")).toBe("The copy is not valued; BattleTech (Third Edition) prints no Battle Value.");
    expect(new Set(named).size).toBe(named.length);
    expect(copy.record.editionId).toBe(EDITION);
  });

  it("keeps a rear-mounted torso weapon: its p. 13 gives the firing arcs", () => {
    const source = mech(TW);
    source.mounts = [{ ...mount("ml", "medium-laser-is", "LT", 0), rear: true }];
    const copy = copyToEdition(source, EDITION, catalog);
    expect(copy.record.mounts[0]?.rear).toBe(true);
    expect(whyOf(copy.lacks, "Rear-mounted weapon")).toBeUndefined();
  });

  it("names Mixed technology and an OmniMech, the box building one kind of 'Mech", () => {
    expect(whats(copyToEdition(mech(TW, { techBase: "mixed", year: 3050 }), EDITION, catalog).lacks)).toContain("Mixed technology");
    const omni = mech(TW, {
      year: 3050,
      unitType: "omnimech",
      omni: { chassisId: "c-1", configurationId: "prime", code: "Prime", baseMountIds: [], baseHeatSinks: 10 },
    });
    expect(whats(copyToEdition(omni, EDITION, catalog).lacks)).toContain("OmniMech");
  });

  it("is offered to a 'Mech alone: no vehicle, OmniMech or other family is copied into it", () => {
    for (const family of ["vehicle", "omnimech", "infantry", "battlearmor", "aero"]) expect([family, buildsUnitType(EDITION, family)], family).toEqual([family, false]);
    expect(buildsUnitType(EDITION, "mech")).toBe(true);
    expect(copyTargets(TW, "mech").map((edition) => edition.id)).toContain(EDITION);
    expect(copyTargets(TW, "vehicle").map((edition) => edition.id)).not.toContain(EDITION);
  });
});

describe("a 'Mech copied out of the Third Edition", () => {
  it("drops the typed Combat Value and says so, and the target prices the borrowed cost itself", () => {
    const ten = mech(EDITION, { tons: 30, combatValue: 1234 });
    expect(unitCost(ten, catalog).borrowed?.book).toBe("BattleTech Master Rules");
    const out = copyToEdition(ten, MR98, catalog);
    expect(out.record.combatValue).toBeUndefined();
    expect(whyOf(out.lacks, "Combat Value")).toContain("prints none");
    // The 1998 book prices its own records: no borrowing note on the copy.
    expect(unitCost(out.record, catalog).borrowed).toBeUndefined();
    expect(unitCost(out.record, catalog).total).toBe(unitCost({ ...ten, editionId: MR98, combatValue: undefined }, catalog).total);
  });

  it("prices a copy into it with the borrowed note, which the 1998 record does not carry", () => {
    const source = mech(MR98, { tons: 30 });
    const copy = copyToEdition(source, EDITION, catalog);
    expect(unitCost(copy.record, catalog).borrowed?.book).toBe("BattleTech Master Rules");
    expect(unitCost(source, catalog).borrowed).toBeUndefined();
  });
});

describe("a Mordel import into the Third Edition", () => {
  it("is fitted to the edition, each lack named once", () => {
    const imported = mech(EDITION);
    imported.mounts = [mount("sw", "sword-is", "RA", 0), mount("ml", "medium-laser-is", "LT", 0)];
    const named = whats(importLacks(imported, catalog));
    expect(named).toContain("Sword");
    expect(named).toContain("Battle Value");
    expect(named).not.toContain("BattleMech");
    expect(new Set(named).size).toBe(named.length);
    // The box prints no balance figure, so nothing is worked out or typed for the imported unit.
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
    expect(rulesetOf(ROW).rules?.balance).toEqual({ kind: "combat-value", page: 102 });
  });
});
