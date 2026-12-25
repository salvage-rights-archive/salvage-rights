// The metallic smoke of Stardate Vol. 3 No. 6 (data/metallic-smoke.ts): which books list the rounds, how many shots a ton carries and what they are worth.
import { beforeAll, describe, expect, it } from "vitest";
import { METALLIC_SMOKE_AMMO, METALLIC_SMOKE_CITE } from "../data/metallic-smoke";
import { rulesetOf } from "../data/rulesets";
import { battleValue } from "./bv";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { choicesFor } from "./munitions";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("metallic smoke", () => {
  it("is listed in the books of 1987 on for SRMs, LRMs and autocannons, a ton and a slot each", () => {
    for (const stem of METALLIC_SMOKE_AMMO) {
      for (const edition of ["manual-1987", "compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"]) expect(rulesetOf(edition).equipment?.get(`${stem}-is`), `${edition} ${stem}`).toMatchObject(METALLIC_SMOKE_CITE);
      expect(catalog.byId(`${stem}-is`), stem).toMatchObject({ tons: 1, slots: 1, rulesLevel: "licensed-noncanon", cite: METALLIC_SMOKE_CITE });
    }
  });

  it("is a load of the vehicular grenade launcher, never a part of its own", () => {
    expect(choicesFor(catalog.byId("vehicular-grenade-launcher-is"), catalog, "total-warfare").map((row) => row.id)).toContain("grenade-metallic-smoke-is");
    expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: null, level: "licensed-noncanon" }).some((row) => row.id === "grenade-metallic-smoke-is")).toBe(false);
  });

  it("is worth a ton of the launcher's standard ammunition", () => {
    const value = (ammo: string) => battleValue({ ...bipedRecord(), rulesLevel: "licensed-noncanon", mounts: [mount("w", "lrm-10-is", "LT", 0), mount("a", ammo, "RT", 0)] }, catalog).total;
    expect(value("ammo-metallic-smoke-lrm-is")).toBe(value("ammo-lrm-10-is"));
  });
});
