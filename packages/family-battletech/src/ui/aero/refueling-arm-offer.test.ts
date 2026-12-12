// The service refueling arm (BattleTechnology issue 10 p. 29) in the editor's equipment list: offered where its edition and level reach it, hidden elsewhere.
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../../data/aero";
import { MAGAZINE_AERO_DESIGNS } from "../../data/battletechnology-aero";
import { magazineAeroRecord } from "../../rules/aero-ready-made";
import { loadCatalog } from "../../rules/catalog";
import { offeredEquipment } from "./edit";

const catalog = await loadCatalog();
const arm = "service-refueling-arm-is";
const spec = MAGAZINE_AERO_DESIGNS.find((one) => one.model === "AT-1B");
if (spec === undefined) throw new Error("no AT-1B");
const offered = (edition: string, rulesLevel?: "advanced" | "experimental"): boolean => {
  const record = magazineAeroRecord(spec, edition, catalog);
  return offeredEquipment(rulesLevel === undefined ? record : { ...record, rulesLevel }, catalog).some((row) => row.id === arm);
};

describe("the service refueling arm in the equipment list", () => {
  it("is offered in the FASA-era editions that print it and hidden in the Revised edition", () => {
    expect([offered("compendium-1990"), offered("aerotech2"), offered("aerotech2-revised")]).toEqual([true, true, false]);
  });

  it("is offered in the current rules at Licensed non-canon and hidden at the standard levels above it", () => {
    expect([offered(DEFAULT_AERO_EDITION), offered(DEFAULT_AERO_EDITION, "advanced"), offered(DEFAULT_AERO_EDITION, "experimental")]).toEqual([true, false, false]);
  });
});
