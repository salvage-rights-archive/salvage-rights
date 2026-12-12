// The magazine's optional rules in the editor and on the sheet (data/battletechnology-rules.ts): offered in the Alternative rules section beside the earlier books' rules, off until switched on, and named on the record sheet.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "../rules/catalog";
import { loadCatalog } from "../rules/catalog";
import { bipedRecord, mount } from "../rules/fixtures";
import type { MechRecord } from "../rules/mech";
import { alternativeRuleChoices, magazineRuleChoices } from "./editor/AlternativeRulesPanel";
import { sheetFacts } from "./sheet/facts";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the magazine's optional rules in the editor and on the sheet", () => {
  const base = bipedRecord({ editionId: "total-warfare", rulesLevel: "licensed-noncanon" });
  const on: MechRecord = { ...base, alternativeRules: ["bt16-ejection", "bt17-dual-cockpit-combat"], mounts: [...base.mounts, mount("dcc", "dual-combat-cockpit-is", "HD", 3)] };

  it("print nothing on a sheet that has not switched one on, and name the ones in use with their level", () => {
    expect(rulesetOf("total-warfare").game).toBe("classic");
    expect(sheetFacts(base, catalog).alternativeRules).toBeUndefined();
    expect(sheetFacts(on, catalog).alternativeRules?.map((line) => line.short)).toEqual(["Optional rule: ejection (BattleTechnology 16) (Licensed non-canon)", "Optional rule: dual cockpit combat (BattleTechnology 17) (Licensed non-canon)"]);
  });

  it("are offered at the level that reaches them, stay listed once on, and do not join the earlier books' rules", () => {
    expect(magazineRuleChoices(on).map((rule) => rule.id)).toEqual(["bt12-sto-double-heat-sinks", "bt12-sto-improved-tracking", "bt12-sto-heavy-missiles", "bt16-ejection", "bt17-dual-cockpit-combat"]);
    expect(magazineRuleChoices(base).map((rule) => rule.id)).not.toContain("bt17-dual-cockpit-combat");
    expect(magazineRuleChoices({ ...base, rulesLevel: "standard" })).toEqual([]);
    expect(magazineRuleChoices({ ...base, rulesLevel: "standard", alternativeRules: ["bt16-ejection"] }).map((rule) => rule.id)).toEqual(["bt16-ejection"]);
    expect(alternativeRuleChoices(base).map((rule) => rule.id)).toEqual(["rear-armor-own-maximum"]);
  });
});
