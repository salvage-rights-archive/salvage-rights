// The old Solaris7 site's Custom Weaponry as the board fires it (rules/solaris7-weapons.test.ts holds the rest).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { readWeapons } from "./weapons";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the Custom Weaponry on the board", () => {
  const board = (id: string) => readWeapons([{ equipmentId: id }], (one) => catalog.byId(one))[0];

  it("fires the Multihead Rocket Launcher as a Streak, all six missiles, and the MicroMissile LRMs as LRMs", () => {
    expect(board("multihead-rocket-launcher-6-is")).toMatchObject({ damage: 2, missiles: 6, streak: true, minimum: 4, long: 16 });
    expect(board("micromissile-lrm-20-is")).toMatchObject({ damage: 1, missiles: 20, minimum: 6, long: 21 });
    expect(board("micromissile-lrm-20-is")?.streak).toBeUndefined();
    expect(board("l-srm-6-is")).toMatchObject({ damage: 3, missiles: 6 });
  });
});
