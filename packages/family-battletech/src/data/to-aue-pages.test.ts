import { describe, expect, it } from "vitest";
import { loadCatalog } from "../rules/catalog";
import { EQUIPMENT_COST } from "./cost";
import { HEAT_SINKS } from "./chassis";
import { eachRow } from "../rules/each-row";

// Tactical Operations: Advanced Units and Equipment, Heavy Weapons and Equipment Construction Data, read on the page images of the seventh
// printing: the table runs over printed pp. 217, 219, 221 and 223 (the combat data faces it on the even pages). Each id below is the page its row is printed on.
const catalog = await loadCatalog();
const priceCitePage = (id: string): number | undefined => EQUIPMENT_COST.find((g) => id in g.prices)?.cite.page;

describe("the pages of the Tactical Operations: AUE construction data table that the code cites", () => {
  eachRow<[number, string[]]>([
    [217, ["armored-component", "armored-motive-system", "modular-armor", "cruise-missile-50", "cruise-missile-120", "aes-arm", "case-ii"]],
    [219, ["cockpit-command-console", "collapsible-command-module", "full-head-ejection-system", "chameleon-lps", "drone-operating-system"]],
    [221, ["null-signature-system", "aquatic-survival-system", "minesweeper", "mobile-field-base", "mobile-hpg", "small-ncss", "naval-tug-adaptor", "space-mine-dispenser", "streak-lrm-protomech-tube"]],
    [223, ["supercharger", "void-signature-system", "vtol-jet-booster", "battlemech-turret-shoulder", "light-scc", "scl-1", "piranha", "hi-res-imager", "vtol-mast-mount", "reusable-vdc-standard"]],
  ])("prices on page %i", (page, ids) => {
    expect(ids.map((id) => [id, priceCitePage(id)])).toEqual(ids.map((id) => [id, page]));
  });

  it("cites the construction data table for the compact and laser heat sinks (page 219) and the rules page for their no-mixing rule (page 128)", () => {
    for (const id of ["compact-heat-sink-is", "laser-heat-sink-clan"]) expect(catalog.byId(id)?.cite?.page).toBe(219);
    for (const type of ["compact", "laser"] as const) {
      expect(HEAT_SINKS.types[type]?.cite?.page).toBe(219);
      expect(HEAT_SINKS.types[type]?.rulesCite?.page).toBe(128);
    }
  });

  it("cites page 223 for the VTOL jet booster", () => {
    expect(["vtol-jet-booster-is", "vtol-jet-booster-clan"].map((id) => catalog.byId(id)?.cite?.page)).toEqual([223, 223]);
  });
});
