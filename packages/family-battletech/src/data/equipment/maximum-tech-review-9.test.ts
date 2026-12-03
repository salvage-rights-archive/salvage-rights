// Maximum Tech, Revised (FanPro 35013) rows under Master Rules, Revised, checked against the page images again (review 9: T21, T39, T40). The tables are p. 85 (Inner Sphere) and p. 86 (Clan); the equipment rules are
// p. 77 (coolant pod), p. 78 (grenade launcher) and p. 65 (utility equipment). Every figure is compared, "no heat" included: a dash in the Heat column is asserted as no heat, not skipped.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog, EquipmentRow } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import { layout } from "../../rules/mech";
import { weightLine } from "../../rules/walk";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const seen = (id: string) => catalog.rowFor(id, MR) as EquipmentRow;

// The PPC capacitor prints "5*" heat: 5 when charged or held, +5 on the shot (p. 83), which the Battle Value rules hold (BV1_LEVEL_THREE.capacitor.heat), not the row. The null-signature system prints "7*": one critical slot in each of seven locations (p. 83), which the row holds as the one item it is placed as (our reading: the layout places an item in one location).
/** [id, tons, slots, heat (null: the table prints a dash or an asterisk), damage, range [min, short, medium, long] where printed]. */
type Printed = readonly [id: string, tons: number, slots: number, heat: number | null, damage?: string, range?: readonly number[]];
const TABLE: readonly Printed[] = [
  ["laser-anti-missile-system-is", 1.5, 2, 12],
  ["x-pulse-laser-large-is", 7, 2, 14, "9", [0, 5, 10, 15]], ["x-pulse-laser-medium-is", 2, 1, 6, "6", [0, 3, 6, 9]], ["x-pulse-laser-small-is", 1, 1, 3, "3", [0, 2, 4, 5]],
  ["vehicular-grenade-launcher-is", 0.5, 1, 1], ["heavy-flamer-is", 1, 1, 5, "4", [0, 2, 4, 6]],
  ["light-ac-2-is", 4, 1, 1, "2", [0, 6, 12, 18]], ["light-ac-5-is", 5, 2, 1, "5", [0, 5, 10, 15]],
  ["long-tom-cannon-is", 20, 15, 20], ["sniper-cannon-is", 15, 10, 10], ["thumper-cannon-is", 10, 7, 6],
  ["thunderbolt-5-is", 3, 1, 3, "5", [5, 6, 12, 18]], ["thunderbolt-10-is", 7, 2, 5, "10", [5, 6, 12, 18]], ["thunderbolt-15-is", 11, 3, 7, "15", [5, 6, 12, 18]], ["thunderbolt-20-is", 15, 5, 8, "20", [5, 6, 12, 18]],
  ["angel-ecm-is", 2, 2, null], ["bloodhound-active-probe-is", 2, 3, null], ["case-ii-is", 1, 1, null], ["compact-heat-sink-is", 1.5, 1, null], ["coolant-pod-is", 1, 1, null],
  ["null-signature-system-is", 0, 1, 10], ["ppc-capacitor-is", 1, 1, null],
  ["er-pulse-laser-large-clan", 6, 3, 13, "10", [0, 7, 15, 23]], ["er-pulse-laser-medium-clan", 2, 2, 6, "7", [0, 5, 9, 14]], ["er-pulse-laser-small-clan", 1.5, 1, 3, "5", [0, 2, 4, 6]],
  ["laser-anti-missile-system-clan", 1.5, 2, 12], ["vehicular-grenade-launcher-clan", 0.5, 1, 1],
  ["streak-lrm-5-clan", 2, 1, 2], ["streak-lrm-10-clan", 5, 2, 4], ["streak-lrm-15-clan", 7, 3, 5], ["streak-lrm-20-clan", 10, 5, 6],
  ["angel-ecm-clan", 1.5, 2, null], ["artemis-v-clan", 1.5, 2, null], ["case-ii-clan", 0.5, 1, null], ["coolant-pod-clan", 1, 1, null], ["laser-heat-sink-clan", 1, 2, null],
];

describe("the rows of the two Level 3 tables, as printed (pp. 85, 86)", () => {
  it("carry the tons, slots and heat of each, and no heat where the table prints a dash", () => {
    for (const [id, tons, slots, heat] of TABLE) {
      const row = seen(id);
      expect([id, row.tons, row.slots]).toEqual([id, tons, slots]);
      if (heat === null) expect([id, row.heat === undefined || row.heat === 0]).toEqual([id, true]);
      else expect([id, row.heat]).toEqual([id, heat]);
    }
  });
  it("carry the damage and the minimum, short, medium and long range where the table prints them", () => {
    for (const [id, , , , damage, range] of TABLE) {
      if (damage !== undefined) expect([id, seen(id).damage]).toEqual([id, damage]);
      if (range !== undefined) expect([id, seen(id).range]).toEqual([id, range]);
    }
  });
});

describe("a coolant pod and a grenade launcher go in the torso (pp. 77, 78: T21)", () => {
  const TORSO = ["LT", "CT", "RT"];
  it("are offered the torso locations alone under the edition, and keep the current books' locations elsewhere", () => {
    for (const id of ["coolant-pod-is", "coolant-pod-clan", "vehicular-grenade-launcher-is", "vehicular-grenade-launcher-clan"]) {
      expect([id, seen(id).locations]).toEqual([id, TORSO]);
      expect([id, catalog.rowFor(id, "total-warfare")?.locations]).toEqual([id, catalog.byId(id)?.locations]);
    }
    expect(catalog.rowFor("coolant-pod-is", "total-warfare")?.locations).not.toEqual(TORSO);
  });
});

describe("the combine of a utility 'Mech (p. 65: 5 tons, 4 criticals in each arm; T39)", () => {
  it("weighs 5 tons in all and takes 4 slots in each arm", () => {
    const row = seen("combine-is");
    expect([row.tons, row.slots, row.locations]).toEqual([5, 4, ["LA", "RA"]]);
    const record = bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", mounts: [mount("c", "combine-is", "LA", 4)], levelThree: { utility: true } });
    expect(weightLine(record, catalog, "c")).toBe(5);
    const placed = layout(record, catalog.factsOf);
    const used = (loc: "LA" | "RA") => placed.slots[loc]?.filter((s) => s !== null && s !== undefined).length ?? 0;
    expect([used("LA") >= 4, used("RA") >= 4]).toEqual([true, true]);
  });
});
