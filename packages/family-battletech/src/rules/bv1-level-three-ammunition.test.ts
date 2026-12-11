// Special ammunition in Battle Value 1 at Level Three (Maximum Tech, Revised, FanPro 35013, printed p. 91; plan 9, task 12): each round's multiplier on the ammunition BV a ton of the weapon it is fired from, and the
// per-ton Narc pods. The page does not say which figure a multiplier multiplies: ours is the ton of the weapon the round feeds, as the Artemis-capable round's is (p. 131), and a round whose weapon the record does not settle
// stays unvalued with the reason. Level Two values these rounds as it did.
import { beforeAll, describe, expect, it } from "vitest";
import { bv1AmmoEntry, BV1_LEVEL_THREE } from "../data/bv1";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import type { LocationCode, MechRecord } from "./mech";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const at = (id: string, location: LocationCode, slot = 0) => mount(`${id}-${location}-${String(slot)}`, id, location, slot);
const armed = (mounts: ReturnType<typeof at>[], level: MechRecord["rulesLevel"] = "experimental"): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: level, mounts });
const ammunition = (record: MechRecord) => battleValue1(record, catalog).offensive.ammunition;
const perTon = (id: string) => bv1AmmoEntry(id)?.ammoBv ?? 0;

describe("the multipliers of the Special Ammunition Battle Values table (p. 91)", () => {
  it("is the table's, round by round", () => {
    const rows = BV1_LEVEL_THREE.ammo.rounds.map((r) => [r.stem, r.factor]);
    expect(Object.fromEntries(rows)).toMatchObject({
      "ammo-armor-piercing": 6, "ammo-caseless-ac": 1, "ammo-flechette": 0.5, "ammo-tracer-ac": 1, "ammo-flare-lrm": 0.05, "ammo-fragmentation": 0.5, "ammo-heat-seeking-lrm": 1,
      "ammo-heat-seeking-srm": 1, "ammo-incendiary-lrm": 1, "ammo-semi-guided": 6, "ammo-smoke-lrm": 1, "ammo-smoke-srm": 1, "ammo-swarm-i": 1.5,
    });
    expect([BV1_LEVEL_THREE.ammo.lbxCluster, BV1_LEVEL_THREE.ammo.narcPods]).toEqual([0.75, { "ammo-narc-explosive": 4, "ammo-bola-narc-pods": 1 }]);
  });
});

describe("a 'Mech's special ammunition", () => {
  // Each row: a weapon, a round, what a ton of the round is worth (the book's p. 91 multipliers on the weapon's figure).
  eachRow([
    ["the AC/10's standard ton is 15", () => perTon("ammo-ac-10-is"), 15],
    ["a ton of armor-piercing rounds for an AC/10 is 15 x 6", () => ammunition(armed([at("ac-10-is", "RA"), at("ammo-armor-piercing-is", "RT")])), 90],
    ["the AC/10's standard round on the record is 15", () => ammunition(armed([at("ac-10-is", "RA"), at("ammo-ac-10-is", "RT")])), 15],
    ["caseless as the standard round (x 1)", () => ammunition(armed([at("ac-5-is", "RA"), at("ammo-caseless-ac-is", "RT")])), perTon("ammo-ac-5-is")],
    ["tracer as the standard round (x 1)", () => ammunition(armed([at("ac-5-is", "RA"), at("ammo-tracer-ac-is", "RT")])), perTon("ammo-ac-5-is")],
    ["heat-seeking as the standard round (x 1)", () => ammunition(armed([at("srm-4-is", "RA"), at("ammo-heat-seeking-srm-is", "RT")])), perTon("ammo-srm-4-is")],
    ["smoke as the standard round (x 1)", () => ammunition(armed([at("lrm-15-is", "RA"), at("ammo-smoke-lrm-is", "RT")])), perTon("ammo-lrm-15-is")],
    // Our reading of p. 91: a TAG elsewhere on the side is not on the record.
    ["Semi-Guided without a TAG as the standard round", () => ammunition(armed([at("lrm-10-is", "RA"), at("ammo-semi-guided-is", "RT")])), perTon("ammo-lrm-10-is")],
    ["Semi-Guided with a TAG on the unit at x 6", () => ammunition(armed([at("lrm-10-is", "RA"), at("ammo-semi-guided-is", "RT"), at("tag-is", "LA")])), perTon("ammo-lrm-10-is") * 6],
    ["explosive Narc pods at 4 a ton", () => ammunition(armed([at("narc-missile-beacon-is", "RA"), at("ammo-narc-explosive-is", "RT")])), 4],
    ["bola pods at 1 a ton", () => ammunition(armed([at("narc-missile-beacon-is", "RA"), at("ammo-bola-narc-pods-is", "RT")])), 1],
  ])("values %s", (_label, actual, expected) => {
    expect(actual()).toBe(expected);
  });
  eachRow([
    ["the LB-X cluster round at 0.75 of the weapon's figure", () => ammunition(armed([at("lb-10-x-ac-is", "RA"), at("ammo-lb-10-x-cluster-is", "RT")])), perTon("ammo-lb-10-x-is") * 0.75],
    ["flechette at half", () => ammunition(armed([at("ac-5-is", "RA"), at("ammo-flechette-is", "RT")])), perTon("ammo-ac-5-is") * 0.5],
    ["the Swarm-I at 1.5", () => ammunition(armed([at("lrm-10-is", "RA"), at("ammo-swarm-i-is", "RT")])), perTon("ammo-lrm-10-is") * 1.5],
    ["the flare round at 0.05", () => ammunition(armed([at("lrm-10-is", "RA"), at("ammo-flare-lrm-is", "RT")])), perTon("ammo-lrm-10-is") * 0.05],
  ])("values %s", (_label, actual, expected) => {
    expect(actual()).toBeCloseTo(expected, 6);
  });
  it("leaves a round unvalued, with the reason, when the weapons on the unit give it two figures", () => {
    const found = battleValue1(armed([at("ac-5-is", "RA"), at("ac-10-is", "LA"), at("ammo-armor-piercing-is", "RT")]), catalog);
    expect(found.unvalued.some((u) => u.name.startsWith("ammo-armor-piercing-is"))).toBe(true);
  });
  it("is Level Three's alone: a Level Two 'Mech keeps these rounds as it values them today", () => {
    const low = battleValue1(armed([at("ac-10-is", "RA"), at("ammo-armor-piercing-is", "RT")], "standard"), catalog);
    expect(low.offensive.ammunition).toBe(0);
    expect(low.unvalued.some((u) => u.name.startsWith("ammo-armor-piercing-is"))).toBe(true);
  });
});
