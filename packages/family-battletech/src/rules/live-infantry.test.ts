// The infantry of sites still online: held to the weight their sheets print, and the checks find no error in it.
import { describe, expect, it } from "vitest";
import { LIVE_INFANTRY } from "../data/live-infantry";
import { loadCatalog } from "./catalog";
import { checkInfantry } from "./infantry/checks";
import { infantryBv, platoonOf } from "./infantry/platoon";
import { fanInfantryOf } from "./live-infantry";

const catalog = await loadCatalog();

describe("the infantry of sites still online", () => {
  it("passes the checks, weighs what its row says and names its page", () => {
    for (const { id, tons, page } of LIVE_INFANTRY) {
      const record = fanInfantryOf(id);
      if (record === undefined) throw new Error(id);
      expect([id, checkInfantry(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, []]);
      expect([id, platoonOf(record, catalog).weight]).toEqual([id, tons]);
      expect(record.notes).toContain(page);
    }
  });
  it("the 122nd Militia: eight support machine guns, armor divisor 2, and 1 MP lost to its armor, which its sheet forgot (3 MP, Battle Value 153)", () => {
    const record = fanInfantryOf("comstar-122nd-militia");
    if (record === undefined) throw new Error("no militia");
    const platoon = platoonOf(record, catalog);
    expect([platoon.secondaryTroopers, platoon.divisor, platoon.mp, infantryBv(record, catalog).bv]).toEqual([8, 2, 2, 135]);
  });
  it("opens the platoons of the Solaris7 forum too, and no other id", () => {
    expect(fanInfantryOf("solaris7-bay-infantry-hipposaur")?.motive).toBe("beast");
    expect(fanInfantryOf("solaris7-vehicle-1")).toBeUndefined();
  });
});
