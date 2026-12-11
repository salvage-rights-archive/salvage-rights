// One answer to "which unit families does an edition build": `Edition.unitTypes[].ready`. The unit-type check, the type choices, the level of a type, the copy and the
// new-unit form all read it, so flipping one flag moves every one of them together, and nothing keeps a second list.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { buildsUnitType, familyOffered, rulesetOf } from "../data/rulesets";
import { typeAvailable } from "./availability";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition, fitToEdition } from "./copy-edition";
import { bipedRecord } from "./fixtures";
import { newVehicleRecord } from "./vehicle/vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
const FAMILIES = ["mech", "omnimech", "industrialmech", "primitive-mech", "vehicle", "infantry"];
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("which families an edition builds", () => {
  it("lists the families an edition builds", () => {
    {
      // is the edition's own ready list: Master Rules, Revised builds the BattleMech, the OmniMech, the combat vehicle, the ProtoMech, infantry and battle armor
      expect(["mech", "omnimech", "industrialmech", "vehicle", "protomech", "infantry", "battlearmor"].map((id) => buildsUnitType(MR, id))).toEqual([true, true, false, true, true, true, true]);
    }
    {
      // is every 'Mech type and each listed family for the current editions, one 'Mech for Gothic, and Classic's for an edition it does not know
      for (const id of [TW, "bcr-tm", undefined, "no-such-edition"]) expect(FAMILIES.map((u) => buildsUnitType(id, u)), String(id)).toEqual(Array(FAMILIES.length).fill(true));
      expect([buildsUnitType("gothic", "mech"), buildsUnitType("gothic", "omnimech"), buildsUnitType("gothic", "vehicle")]).toEqual([true, false, false]);
    }
    {
      // is true for every family the new-unit form offers where the edition keeps no list of its own, and familyOffered is the same answer
      const offered = ["mech", "omnimech", "industrialmech", "primitive-mech", "vehicle", "support-vehicle", "aero", "protomech", "battlearmor", "infantry"];
      for (const id of [TW, "bcr-tm"]) {
        expect(offered.map((u) => buildsUnitType(id, u)), id).toEqual(Array(offered.length).fill(true));
        expect(offered.map((u) => familyOffered(id, u)), id).toEqual(Array(offered.length).fill(true));
      }
      // Under an edition with a list of its own the list is the answer, and the new-unit form follows it.
      for (const u of offered) expect(familyOffered(MR, u), u).toBe(buildsUnitType(MR, u));
      expect(["protomech", "aero", "battlearmor"].map((u) => familyOffered(MR, u))).toEqual([true, false, true]);
    }
    {
      // offers each family's copy to both current editions
      for (const family of ["aero", "support-vehicle"]) {
        expect(copyTargets(TW, family).map((e) => e.id), family).toEqual(["bcr-tm"]);
        expect(copyTargets("bcr-tm", family).map((e) => e.id), family).toEqual([TW]);
      }
      // Battle armor is a unit type of Master Rules, Revised too (its book lists the suits), so it may be copied there.
      expect(copyTargets(TW, "battlearmor").map((e) => e.id)).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990"]);
      expect(copyTargets("bcr-tm", "battlearmor").map((e) => e.id)).toEqual([TW, MR, "master-rules-1998", "rules-of-warfare", "compendium-1990"]);
    }
    {
      // has no second list on the ruleset
      expect(Object.keys(rulesetOf(MR))).not.toContain("unitTypes");
      expect(Object.keys(rulesetOf(TW))).not.toContain("unitTypes");
    }
  });
});

describe("one flag moves every reader", () => {
  const infantry = LEGACY_EDITIONS[0]?.unitTypes.find((u) => u.id === "infantry");
  const omni = LEGACY_EDITIONS[0]?.unitTypes.find((u) => u.id === "omnimech");
  afterEach(() => {
    if (infantry) infantry.ready = true;
    if (omni) omni.ready = true;
  });
  it("the new-unit form and the copy list follow a family's flag", () => {
    expect([familyOffered(MR, "infantry"), copyTargets(TW, "infantry").map((e) => e.id)]).toEqual([true, ["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]]);
    expect(copyTargets("rules-of-warfare", "infantry").map((e) => e.id)).toContain(MR);
    infantry!.ready = false;
    // Master Rules (1998) declares its own readiness when it is derived from this edition's (diff.notReady), so the flip made here is Master Rules, Revised's alone.
    // Master Rules (1998) and the Rules of Warfare declare their own readiness, so the flip made here is Master Rules, Revised's alone.
    expect([familyOffered(MR, "infantry"), copyTargets(TW, "infantry").map((e) => e.id)]).toEqual([false, ["bcr-tm", "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]]);
  });
  it("the unit-type check, the type choice and the copy's list of what is missing follow an OmniMech's flag", () => {
    const record = bipedRecord({ editionId: MR, unitType: "omnimech", techBase: "inner-sphere", year: null, rulesLevel: "standard" });
    const typeFindings = () => runChecks(record, catalog).filter((f) => f.check === "unit-type" && f.level === "error").length;
    const lacksOmni = () => copyToEdition({ ...record, editionId: TW }, MR, catalog).lacks.some((l) => l.what === "OmniMech");
    expect([typeFindings(), typeAvailable("omnimech", record), lacksOmni()]).toEqual([0, true, false]);
    omni!.ready = false;
    expect([typeFindings(), typeAvailable("omnimech", record), lacksOmni()]).toEqual([1, false, true]);
  });
});

describe("where a unit may be copied", () => {
  it("offers a unit's copies and fits a record to its edition", () => {
    {
      // offers only the editions that build the unit's family
      const ids = (from: string, family: string) => copyTargets(from, family).map((e) => e.id);
      // Master Rules (1998) builds the 'Mech and the OmniMech too (plan 1998, task 10), the vehicle too (task 11) and infantry and battle armor too (task 12).
      expect(ids(TW, "mech")).toEqual(["bcr-tm", MR, "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
      expect(ids(TW, "omnimech")).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990"]);
      expect(ids(MR, "mech")).toEqual(["bcr-tm", TW, "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
      expect(ids("master-rules-1998", "mech")).toEqual(["bcr-tm", TW, MR, "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
      expect(ids(TW, "vehicle")).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]);
      expect(ids(MR, "vehicle")).toEqual(["bcr-tm", TW, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]);
      // Its fixed infantry and battle armor are families too, so both editions offer the copy of theirs.
      expect(ids(TW, "infantry")).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990", "manual-1987", "second-edition"]);
      expect(ids(TW, "battlearmor")).toEqual(["bcr-tm", MR, "master-rules-1998", "rules-of-warfare", "compendium-1990"]);
    }
    {
      // takes a vehicle: no year, no era and a level its ladder has (Advanced reads as Level Three) where the edition names none, and a current-edition vehicle untouched
      const under = newVehicleRecord({ editionId: MR, motive: "tracked", tons: 50, year: 3060, era: "clan-invasion", rulesLevel: "advanced" });
      const fitted = fitToEdition(under);
      expect(fitted).toBe(under);
      expect([fitted.year, fitted.era, fitted.rulesLevel]).toEqual([null, undefined, "experimental"]);
      const current = newVehicleRecord({ editionId: TW, motive: "tracked", tons: 50, year: 3060, era: "clan-invasion", rulesLevel: "advanced" });
      const before = structuredClone(current);
      expect(fitToEdition(current)).toEqual(before);
    }
  });
});

