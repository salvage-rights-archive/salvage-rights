// Maximum Tech, Revised (FanPro 35013) rows under Master Rules, Revised, checked against the page images again (review 9: T21, T39, T40). The tables are p. 85 (Inner Sphere) and p. 86 (Clan); the equipment rules are
// p. 77 (coolant pod), p. 78 (grenade launcher) and p. 65 (utility equipment). Every figure is compared, "no heat" included: a dash in the Heat column is asserted as no heat, not skipped.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { ammoBinPrice, ammoPriceOf } from "../../rules/cost";
import { listedLevel, MASTER_RULES_REVISED } from "../rulesets";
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

describe("the items Maximum Tech lists that the catalog holds (review 9 T4)", () => {
  const listed = (id: string) => listedLevel("equipment", id, MASTER_RULES_REVISED);
  const MAXIMUM = "Maximum Tech, Revised";
  // [id, page] as the book gives each: the mechanical jump boosters and the improved single-shot launchers p. 81, the caseless and tracer rounds pp. 76-77, the heat-seeking and smoke missiles p. 82, the Narc bola pods p. 83.
  const ITEMS: readonly (readonly [string, number])[] = [
    ["mechanical-jump-booster-is", 81], ["lrm-10-ios-is", 81], ["srm-4-ios-is", 81],
    ["ammo-caseless-ac-is", 76], ["ammo-caseless-ac-clan", 76], ["ammo-tracer-ac-is", 77], ["ammo-tracer-ac-clan", 77],
    ["ammo-heat-seeking-lrm-is", 82], ["ammo-heat-seeking-srm-is", 82], ["ammo-smoke-lrm-is", 82], ["ammo-smoke-srm-is", 82],
    ["ammo-heat-seeking-lrm-clan", 82], ["ammo-smoke-srm-clan", 82], ["ammo-bola-narc-pods-is", 83],
  ];
  it("are on Maximum Tech's list at Level Three, on the page of their rule, and offered from Level Three only", () => {
    for (const [id, page] of ITEMS) expect([id, listed(id)]).toEqual([id, { level: "experimental", book: MAXIMUM, page }]);
  });
  it("are priced as the Weapon and Equipment Prices print them (p. 87): caseless and tracer 1.5 times the standard round, heat-seeking 2, smoke 1.5, bola pods 2,000 a ton", () => {
    const price = (id: string) => ammoPriceOf(seen(id), MR)?.price;
    expect([price("ammo-caseless-ac-is"), price("ammo-tracer-ac-is"), price("ammo-heat-seeking-lrm-is"), price("ammo-smoke-srm-is"), price("ammo-bola-narc-pods-is")]).toEqual([{ times: 1.5 }, { times: 1.5 }, { times: 2 }, { times: 1.5 }, { perTon: 2_000 }]);
    expect(ammoPriceOf(seen("ammo-caseless-ac-is"), MR)?.cite).toEqual({ book: MAXIMUM, page: 87 });
  });
  it("hold twice the rounds a ton of caseless ammunition (p. 76)", () => {
    expect((seen("ammo-caseless-ac-is").shotsFactor)).toBe(2);
  });
  it("weigh a launcher's weight less half a ton as an improved single-shot launcher (p. 81)", () => {
    expect([seen("lrm-10-ios-is").tons, seen("lrm-10-is").tons]).toEqual([(seen("lrm-10-is").tons as number) - 0.5, seen("lrm-10-is").tons]);
  });
});

describe("inferno flamer fuel and Artemis V ammunition (Maximum Tech pp. 75, 78, 85, 87; review 9 T4 leftovers)", () => {
  const MAXIMUM = "Maximum Tech, Revised";
  const FUEL = ["ammo-inferno-fuel-vehicle-flamer-is", "ammo-inferno-fuel-vehicle-flamer-clan", "ammo-inferno-fuel-heavy-flamer-is", "ammo-inferno-fuel-heavy-flamer-clan"] as const;
  it("are on Maximum Tech's list at Level Three: the fuel on p. 78, the Artemis V rounds on p. 75 (the Clans' system)", () => {
    for (const id of FUEL) expect([id, listedLevel("equipment", id, MASTER_RULES_REVISED)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 78 }]);
    expect(listedLevel("equipment", "ammo-artemis-v-capable-clan", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 75 });
  });
  it("are rows of this edition alone, but for the Artemis V rounds, which TO:AUE prints too (p. 227) and the catalog keeps as one row", () => {
    for (const id of FUEL) expect([id, seen(id).onlyEditions]).toEqual([id, [MR]]);
    expect(seen("ammo-artemis-v-capable-clan").onlyEditions).toBeUndefined();
  });
  it("are a ton in a slot, the vehicle flamer's fuel at the shots of its standard fuel and the heavy flamer's at the shots of its own (p. 85 prints 10), as our reading of pp. 78 and 87 (they print no shots for the fuel)", () => {
    expect([seen("ammo-inferno-fuel-vehicle-flamer-is").shotsPerTon, seen("ammo-vehicle-flamer-is").shotsPerTon]).toEqual([20, 20]);
    expect([seen("ammo-inferno-fuel-heavy-flamer-is").shotsPerTon, seen("ammo-heavy-flamer-is").shotsPerTon]).toEqual([10, 10]);
    for (const id of [...FUEL, "ammo-artemis-v-capable-clan"]) expect([id, seen(id).tons, seen(id).slots]).toEqual([id, 1, 1]);
  });
  it("say in the row's note that the shots are our reading, with the page", () => {
    for (const id of FUEL) {
      const note = seen(id).by?.mech?.note ?? "";
      expect([id, /our reading/.test(note), /p\. (75|78)/.test(note)]).toEqual([id, true, true]);
    }
  });
  it("load into the vehicle and heavy flamers as the book says (not the energy flamer), and the Artemis V rounds into LRM and SRM launchers", () => {
    expect(seen("ammo-artemis-v-capable-clan").feeds).toEqual(["lrm", "srm"]);
    expect(seen("ammo-artemis-v-capable-clan").shotsPerTon).toBeUndefined();
    for (const id of FUEL) expect([id, seen(id).units]).toEqual([id, ["mech", "industrialmech", "vehicle"]]);
  });
  it("are priced as p. 87 prints: the fuel twice the standard (2,000 a ton for the vehicle flamer's, 4,000 for the heavy flamer's, whose fuel is 2,000), the Artemis V rounds 5 times normal", () => {
    const price = (id: string) => ammoPriceOf(seen(id), MR)?.price;
    expect([price("ammo-inferno-fuel-vehicle-flamer-is"), price("ammo-inferno-fuel-heavy-flamer-clan"), price("ammo-artemis-v-capable-clan")]).toEqual([{ perTon: 2_000 }, { perTon: 4_000 }, { times: 5 }]);
    expect(ammoPriceOf(seen("ammo-heavy-flamer-is"), MR)?.price).toEqual({ perTon: 2_000 });
  });
  it("cost five times the LRM 10 round a ton of Artemis V rounds is bought for: 5 x 30,000 = 150,000 (p. 87)", () => {
    const bin = ammoBinPrice(seen("ammo-artemis-v-capable-clan"), 1, MR, [{ row: seen("lrm-10-clan") }], catalog);
    expect(typeof bin === "string" ? bin : bin.cost).toBe(150_000);
  });
});
