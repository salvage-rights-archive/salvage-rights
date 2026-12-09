// Special munitions in MegaMek's files: the line names the launcher, which gives the bin its standard ammunition.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { loadedAsOf, munitionName, standardAmmoOf } from "./munitions";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("ER and HE ATM rounds in an iATM (IO:AE p. 59)", () => {
  it("read the iATM as the launcher, not the ATM", () => {
    const er = catalog.byId("ammo-er-atm-clan")!;
    expect(standardAmmoOf("Clan Ammo iATM-6 ER", er, catalog)?.id).toBe("ammo-improved-atm-6-clan");
    expect(standardAmmoOf("Clan Ammo ATM-6 ER", er, catalog)?.id).toBe("ammo-atm-6-clan");
  });

  it("are loaded as the iATM's ammunition on a unit with one, and written back under the iATM's name", () => {
    const he = catalog.byId("ammo-he-atm-clan")!;
    const standard = loadedAsOf({}, he, { mounts: [{ equipmentId: "improved-atm-9-clan" }] }, catalog);
    expect(standard?.id).toBe("ammo-improved-atm-9-clan");
    expect(munitionName(he, standard!)).toBe("Clan Ammo iATM-9 HE");
  });
});
