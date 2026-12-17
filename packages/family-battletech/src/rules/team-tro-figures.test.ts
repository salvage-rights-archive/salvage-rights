// The team's Fan TRO pages print each unit's Battle Value and cost. This test keeps those figures in step with the live builds:
// a one-build unit (a 'Mech build with a mode sheet) prints the 'Mech build's cost; a unit built as two vehicle records prints each.
import { beforeAll, describe, expect, it } from "vitest";
import { SALVAGE_RIGHTS_PUBLISHER } from "../data/fan-tro";
import { TEAM_SAMPLES } from "../data/team-samples";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import type { AeroRecord } from "./aero";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { unitCost } from "./cost";
import type { MechRecord } from "./mech";
import { teamSampleRecordOf } from "./team-samples";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { vehicleCost } from "./vehicle/cost";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

function figures(spec: (typeof TEAM_SAMPLES)[number]): { bv: number; cost: number } {
  const record = teamSampleRecordOf(spec.id, "total-warfare", catalog);
  if (spec.family === "mech") return { bv: battleValueOf(record as MechRecord, catalog).total, cost: unitCost(record as MechRecord, catalog).total };
  if (spec.family === "vehicle") return { bv: vehicleBattleValue(record as VehicleRecord, catalog).total, cost: vehicleCost(record as VehicleRecord, catalog).total };
  return { bv: aeroBattleValue(record as AeroRecord, catalog)?.total ?? Number.NaN, cost: aeroCost(record as AeroRecord, catalog)?.total ?? Number.NaN };
}

const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const field = (unitId: string, label: string) => SALVAGE_RIGHTS_PUBLISHER.units.find((u) => u.id === unitId)?.fields.find((f) => f.label === label)?.value ?? "";

describe("the team's Fan TRO figures", () => {
  const unitIds = [...new Set(TEAM_SAMPLES.map((spec) => spec.unitId))];

  it("prints every mode's live Battle Value", () => {
    for (const unitId of unitIds) {
      const bvText = field(unitId, "Battle Value").replace(/,/g, "");
      for (const spec of TEAM_SAMPLES.filter((s) => s.unitId === unitId)) expect(bvText, spec.id).toMatch(new RegExp(`\\b${String(figures(spec).bv)}\\b`));
    }
  });

  it("prints the live cost: the 'Mech build's for a one-build unit, each record's otherwise", () => {
    for (const unitId of unitIds) {
      const modes = TEAM_SAMPLES.filter((s) => s.unitId === unitId);
      const build = modes.find((s) => s.family === "mech");
      const costText = field(unitId, "Cost");
      for (const spec of build ? [build] : modes) expect(costText, spec.id).toContain(money(figures(spec).cost));
    }
  });
});
