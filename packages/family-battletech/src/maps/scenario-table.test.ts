/** Every unit a scenario gives a player to place must be one the table server takes. */
import { describe, expect, it } from "vitest";
import { EDITIONS } from "../data/editions";
import { loadCatalog } from "../rules/catalog";
import { SCENARIOS } from "../scenarios/library";
import { catalogFigures, loadScenario } from "../scenarios/loader";
import { weaponTable } from "../table/weapon-table";
import { checkUnit } from "./board-check";

describe("a scenario's units at a shared table", () => {
  it("are all taken by the server, under every edition", async () => {
    const figures = catalogFigures(await loadCatalog());
    const refused = new Set<string>();
    for (const edition of [null, ...EDITIONS.map((one) => one.id)]) {
      for (const scenario of SCENARIOS) {
        const loaded = loadScenario(scenario, { edition, figures });
        const units = [...loaded.units, ...loaded.held.map((one) => ({ ...one.unit, column: 1, row: 1 }))];
        for (const unit of units) {
          const fault = checkUnit(unit, weaponTable(), scenario);
          if (fault !== null) refused.add(`${scenario.id}: ${fault}`);
        }
      }
    }
    expect([...refused]).toEqual([]);
  }, 60_000);
});
