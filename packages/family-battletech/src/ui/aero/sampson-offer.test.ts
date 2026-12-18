// The fighter picker offers Sampson's cloak and Ultra PPC: by level in the current rules, and in every older AeroTech book with a weapon list,
// which keep no levels (owner ruling 13: Fan-made work goes to every edition). BattleSpace lists no weapons yet.
import { beforeAll, describe, expect, it } from "vitest";
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { SAMPSON_FIGHTERS } from "../../data/sampson-aero";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { sampsonFighterRecord } from "../../rules/sampson-aero";
import { offeredEquipment } from "./edit";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const SITE_IDS = new Set(ARCHAEOLOGY_SITES.find((site) => site.id === "sampson")?.itemIds ?? []);
const fighter = (name: string, edition?: string) => {
  const spec = SAMPSON_FIGHTERS.find((one) => one.name === name);
  if (spec === undefined) throw new Error(`no fighter ${name}`);
  return sampsonFighterRecord(spec, catalog, edition);
};

describe("Sampson's gear in the fighter picker", () => {
  it("offers a fighter the cloak and the Ultra PPC: by level in the current rules, and in every AeroTech book with a weapon list, which keeps no levels", () => {
    const ids = (edition: string, level?: "fan-made" | "unlimited" | "standard") => {
      const record = fighter("Arrow II AV-RO3", edition);
      const at = { ...record };
      if (level === undefined) delete at.rulesLevel;
      else at.rulesLevel = level;
      return offeredEquipment(at, catalog).map((row) => row.id).filter((id) => SITE_IDS.has(id));
    };
    expect(ids("tw-tm-so", "standard")).toEqual([]);
    expect(ids("tw-tm-so", "fan-made")).toEqual(["stealth-cloak-is"]);
    expect(ids("tw-tm-so", "unlimited").sort()).toEqual(["stealth-cloak-is", "ultra-ppc-is"]);
    for (const edition of ["aerotech2", "aerotech2-revised"]) expect([edition, ids(edition).sort()]).toEqual([edition, ["stealth-cloak-is", "ultra-ppc-is"]]);
    expect(ids("battlespace")).toEqual([]);
  });
});
