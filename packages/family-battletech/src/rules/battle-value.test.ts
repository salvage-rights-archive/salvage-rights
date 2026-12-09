// The chooser of a 'Mech's Battle Value: BV1 under an edition whose own system is built (Edition.battleValue), BV2 under every other.
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel } from "../data/editions";
import { battleValue } from "./bv";
import { battleValue1 } from "./bv1";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { mordelBiped } from "./fixtures";
import type { MechRecord } from "./mech";
import { fromMordel } from "./mordel";

let catalog: Catalog;
let base: MechRecord;
beforeAll(async () => {
  catalog = await loadCatalog();
  const result = fromMordel(mordelBiped(), catalog, "total-warfare", "2026-01-01T00:00:00Z", () => "bv-choice");
  if (!result.ok) throw new Error(result.message);
  base = result.record;
});
const under = (editionId: string): MechRecord => ({ ...base, editionId });

describe("battleValueOf", () => {
  it("gives BV2's result object unchanged, deep-equal, under every edition without a Battle Value of its own", () => {
    for (const id of ["total-warfare", "bcr-tm", "gothic", "no-such-edition"]) {
      expect(battleValueOf(under(id), catalog), id).toEqual(battleValue(under(id), catalog));
      expect(battleValueOf(under(id), catalog, { gunnery: 2, piloting: 3 }), id).toEqual(battleValue(under(id), catalog, { gunnery: 2, piloting: 3 }));
      expect(battleValueOf(under(id), catalog).cite, id).toBeUndefined();
    }
  });
  it("gives BV1's result under Master Rules, Revised, which is not BV2's", () => {
    const record = under("master-rules-revised");
    expect(battleValueOf(record, catalog)).toEqual(battleValue1(record, catalog));
    expect(battleValueOf(record, catalog, { gunnery: 3, piloting: 4 })).toEqual(battleValue1(record, catalog, { gunnery: 3, piloting: 4 }));
    expect(battleValueOf(record, catalog).baseBv).not.toBe(battleValue(record, catalog).baseBv);
    expect(battleValueOf(record, catalog).cite).toMatchObject({ book: "BattleTech Master Rules, Revised Edition", firstPage: 152, lastPage: 159 });
  });
  it("refuses to work one out for an edition whose book prints none, so no figure stands in its place (Fourth Edition, rulings 16 and 22)", () => {
    expect(bvLabel("fourth-edition", "mech")).toBeUndefined();
    expect(() => battleValueOf(under("fourth-edition"), catalog)).toThrow(/No Battle Value/);
    // The editions that print a figure are unaffected, and so is one the app does not know: each still answers a label.
    for (const id of ["total-warfare", "bcr-tm", "master-rules-1998", "master-rules-revised", "no-such-edition"]) expect([id, bvLabel(id, "mech") !== undefined], id).toEqual([id, true]);
  });
});
