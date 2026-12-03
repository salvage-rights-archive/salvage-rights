import { describe, expect, it } from "vitest";
import { DEFAULT_EDITION } from "../../data/editions";
import { loadCatalog } from "../catalog";
import { BASE, applyEditToDoc, brokenBy, omniLinkOf } from "../omni-core";
import { vehicleBv } from "./bv";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { newVehicleChassis, turretLoad, vehicleChassisWithDefaults, vehicleOmni, vehiclePodSpace } from "./omni";
import type { VehicleChassis } from "./omni";
import { newVehicleRecord, slotTally, turretTons, vehicleTally, withDefaults } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

const catalog = await loadCatalog();

// The book's Hephaestus (TechManual pp. 99-108, 285; Battle Value v4.1, worked example): a 30-ton Clan hover vehicle, Cruising 8 (rating 240 less the 130 suspension factor = 110, a
// 6-ton engine), lift equipment 3 t, controls 1.5 t, structure 3 t, 5 tons of Clan ferro-fibrous armor (96 points), and a turret of 0.5 t (a tenth of the 5 t it may hold). 11 tons are
// left; Michael fixes a Clan active probe (1 t, 1 slot) and 4 tons of cargo (1 slot) in the body, leaving 6 tons and 8 of the 10 item slots (11 less the armor's 1) for pods. The Prime puts
// 2 Clan medium pulse lasers (4 t, 2 slots) and a Clan TAG (1 t, 1 slot) in the turret, which is at its 5 t, and a Clan ECM suite (1 t, 1 slot) in the body: 6 tons and 4 slots.
const mount = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) });
const FIXED = ["probe", "cargo"];
const hephaestusPrime = (): VehicleRecord => ({
  ...newVehicleRecord({ id: "heph", chassis: "Hephaestus", model: "Prime", year: 3060, motive: "hover", tons: 30, cruise: 8, techBase: "clan" }),
  turret: true,
  armor: { type: "ferro-fibrous-clan", tons: 5, points: { f: 20, l: 20, r: 20, b: 18, t: 18 } },
  mounts: [mount("probe", "active-probe-clan", "body"), mount("cargo", "cargo-standard-clan", "body", 4), mount("l1", "medium-pulse-laser-clan", "t"), mount("l2", "medium-pulse-laser-clan", "t"), mount("tag", "tag-clan", "t"), mount("ecm", "ecm-suite-clan", "body")],
});
const ids = () => {
  let n = 0;
  return () => `c${String(++n)}`;
};
const hephaestus = (): VehicleChassis => vehicleOmni.split(hephaestusPrime(), FIXED, ids(), catalog);
const primeOf = (chassis: VehicleChassis) => vehicleOmni.resolve(chassis, chassis.primaryId)!;
const said = (record: VehicleRecord, check: string) => checkVehicle(record, catalog).filter((f) => f.check === check);
const withPods = (chassis: VehicleChassis, mounts: VehicleMount[], heatSinks?: number): VehicleChassis => ({
  ...chassis,
  configurations: chassis.configurations.map((c, i) => (i === 0 ? { ...c, mounts: [...c.mounts, ...mounts], ...(heatSinks === undefined ? {} : { heatSinks }) } : c)),
});

describe("the book's Hephaestus as an OmniVehicle (TechManual pp. 99-108, 285)", () => {
  it("splits with the turret at 0.5 t, the heat sinks it had, the probe and cargo in the base and the rest as the Prime's pods", () => {
    const chassis = hephaestus();
    expect(chassis.base.turretTons).toBe(0.5);
    expect(chassis.base.heatSinks.count).toBe(10);
    expect(chassis.base.mounts.map((m) => m.id)).toEqual(FIXED);
    expect(chassis.configurations).toHaveLength(1);
    expect(chassis.configurations[0]).toMatchObject({ code: "Prime" });
    expect(chassis.configurations[0]?.name).toBeUndefined(); // the record's model is the Prime's own code, so it is not said twice
    expect(chassis.configurations[0]?.mounts.map((m) => m.id)).toEqual(["l1", "l2", "tag", "ecm"]);
  });
  it("leaves 6 tons, 8 item slots, and 5 tons of them for the turret", () => {
    expect(vehiclePodSpace(hephaestus(), catalog)).toEqual({ tons: 6, items: 8, turretTons: 5 });
  });
  it("the Prime is a vehicle of 30 tons with no weight finding, of Battle Value 777 (defensive 328.79, offensive 447.93) and 1,995,000 C-bills", () => {
    const prime = primeOf(hephaestus());
    expect(vehicleTally(prime, catalog).total).toBe(30);
    expect(said(prime, "weight")).toEqual([]);
    const bv = vehicleBv(prime, catalog);
    expect([bv.total, bv.defensive, bv.offensive, bv.complete]).toEqual([777, 328.79, 447.93, true]);
    expect(vehicleCost(prime, catalog).total).toBe(1_995_000);
  });
  it("the base costs 1,255,000 C-bills: 627,500 x 1.25 x (1 + 30 / 50), and is marked as the base, which is no unit", () => {
    const base = vehicleOmni.resolve(hephaestus(), BASE)!;
    expect(vehicleCost(base, catalog).total).toBe(1_255_000);
    expect(omniLinkOf(base.omni)).toMatchObject({ isBase: true, code: "Base" });
  });
  it("the Prime's turret holds 5 tons against a capacity of 5", () => {
    expect(turretLoad(primeOf(hephaestus()), catalog)).toEqual({ tons: 5, capacity: 5 });
  });
  it("another Clan medium pulse laser in the turret is over the capacity (TechManual p. 108)", () => {
    const over = primeOf(withPods(hephaestus(), [mount("l3", "medium-pulse-laser-clan", "t")]));
    expect(said(over, "omni-turret-capacity")).toMatchObject([{ level: "error", cite: { book: "TechManual", page: 108 } }]);
  });
  it("a ton of ammunition in the turret instead is not counted", () => {
    const ammo = primeOf(withPods(hephaestus(), [mount("a", "ammo-medium-pulse-laser-clan", "t", 1)]));
    expect(turretLoad(ammo, catalog)?.tons).toBe(5);
    expect(said(ammo, "omni-turret-capacity")).toEqual([]);
  });
  it("the turret of a resolved configuration weighs 0.5 t whatever it holds", () => {
    const chassis = hephaestus();
    const empty = { ...chassis, configurations: chassis.configurations.map((c) => ({ ...c, mounts: [] })) };
    expect(turretTons(primeOf(chassis), catalog)).toBe(0.5);
    expect(turretTons(primeOf(empty), catalog)).toBe(0.5);
    expect(turretTons(vehicleOmni.resolve(chassis, BASE)!, catalog)).toBe(0.5);
  });
  it("the base reports its unused tons as pod space and not as waste", () => {
    const found = checkVehicle(vehicleOmni.resolve(hephaestus(), BASE)!, catalog);
    expect(found.filter((f) => f.check === "weight")).toEqual([]);
    expect(found.find((f) => f.check === "omni-pod-space")).toMatchObject({ level: "note", cite: { book: "TechManual", page: 108 } });
    expect(found.find((f) => f.check === "omni-pod-space")?.message).toBe("Pod space: 6 tons, 8 item slots, with up to 5 tons of it in the turret.");
  });
  it("a configuration over the pod space says so in pod tons", () => {
    const heavy = primeOf(withPods(hephaestus(), [mount("x", "medium-pulse-laser-clan", "f")]));
    expect(said(heavy, "weight").find((f) => f.level === "error")?.message).toBe("The pods weigh 8 tons, which is 2 tons over the pod space of 6 tons.");
  });
});

describe("heat sinks in pods (TechManual p. 104)", () => {
  it("2 pod heat sinks resolve to the base count plus 2 and take no item", () => {
    const chassis = hephaestus();
    const sunk = primeOf(withPods(chassis, [], 2));
    expect(sunk.heatSinks.count).toBe(12);
    expect(slotTally(sunk, catalog).used).toBe(slotTally(primeOf(chassis), catalog).used);
  });
  it("an edit that adds sinks to a configuration writes them back as pod sinks, and one to the base changes the base", () => {
    const chassis = hephaestus();
    const config = applyEditToDoc(vehicleOmni, chassis, chassis.primaryId, (r) => ({ ...r, heatSinks: { count: 13 } }), catalog) as VehicleChassis;
    expect(config.configurations[0]?.heatSinks).toBe(3);
    expect(config.base.heatSinks.count).toBe(10);
    const base = applyEditToDoc(vehicleOmni, chassis, BASE, (r) => ({ ...r, heatSinks: { count: 12 } }), catalog) as VehicleChassis;
    expect(base.base.heatSinks.count).toBe(12);
    expect(base.configurations[0]?.heatSinks).toBeUndefined();
  });
});

describe("what a pod may not be (Tactical Operations: Advanced Units and Equipment)", () => {
  const forbidden = (equipmentId: string, location: string, motive: "hover" | "vtol" = "hover") => {
    const chassis = newVehicleChassis({ chassis: "T", motive, tons: 20, cruise: 5, year: 3150, rulesLevel: "experimental", techBase: "inner-sphere" }, DEFAULT_EDITION, "t", ids());
    return primeOf(withPods(chassis, [mount("p1", equipmentId, location)]));
  };
  it("an armored motive system as a pod is refused (page 87 bars armor from pods)", () => {
    expect(said(forbidden("armored-motive-system-is", "body"), "omni-pod-forbidden")).toMatchObject([{ level: "error", cite: { page: 87 } }]);
  });
  it("a VTOL jet booster as a pod is refused (page 162)", () => {
    expect(said(forbidden("vtol-jet-booster-is", "body", "vtol"), "omni-pod-forbidden")).toMatchObject([{ level: "error", cite: { page: 162 } }]);
  });
  it("the same items as fixed equipment of the base are not refused", () => {
    const chassis = newVehicleChassis({ chassis: "T", motive: "hover", tons: 20, cruise: 5, year: 3150, rulesLevel: "experimental" }, DEFAULT_EDITION, "t", ids());
    const fixed = { ...chassis, base: { ...chassis.base, mounts: [mount("b1", "armored-motive-system-is", "body")] } };
    expect(said(vehicleOmni.resolve(fixed, BASE)!, "omni-pod-forbidden")).toEqual([]);
  });
  it("a mobile HPG row is barred from pods (page 142), and so is the Blue Shield (page 108)", () => {
    expect(catalog.byId("mobile-hpg-is")).toMatchObject({ pod: false, podCite: { page: 142 } });
    expect(catalog.byId("vtol-jet-booster-clan")).toMatchObject({ pod: false, podCite: { page: 162 } });
    expect(catalog.byId("blue-shield-is")).toMatchObject({ pod: false, podCite: { page: 108 } });
  });
  it("Make Omni fixes the items the books bar from pods", () => {
    const record: VehicleRecord = { ...forbidden("armored-motive-system-is", "body"), omni: undefined, mounts: [mount("p1", "armored-motive-system-is", "body"), mount("m1", "medium-laser-is", "f")] };
    expect(vehicleOmni.defaultFixed(record, catalog)).toEqual(["p1"]);
  });
});

describe("what is checked of an OmniVehicle", () => {
  it("a support-vehicle motive marked Omni is refused", () => {
    const record: VehicleRecord = { ...newVehicleRecord({ id: "s", motive: "tracked", tons: 20 }), motive: "airship", omni: {} };
    expect(said(record, "omni-unit-type")).toMatchObject([{ level: "error", cite: { book: "TechManual", page: 20 } }]);
  });
  it("a turret weight set on a record that is on no chassis is refused", () => {
    const record: VehicleRecord = { ...hephaestusPrime(), turretTons: 0.5 };
    expect(said(record, "omni-turret-fixed")).toMatchObject([{ level: "error" }]);
  });
  it("a turret on a base that has no weight set is an error to fix", () => {
    const chassis = hephaestus();
    const unset = { ...chassis, base: { ...chassis.base, turretTons: undefined } };
    expect(said(primeOf(unset), "omni-turret-weight")).toHaveLength(1);
  });
  it("a configuration with fewer heat sinks than its base is refused", () => {
    const prime = { ...primeOf(hephaestus()), heatSinks: { count: 9 } };
    expect(said(prime, "omni-heat-sinks")).toMatchObject([{ level: "error", cite: { page: 104 } }]);
  });
  it("Omni technology is dated 3052 (Inner Sphere) and 2856 (Clan) (TechManual p. 292, Interstellar Operations: Alternate Eras p. 45)", () => {
    expect(said(primeOf(hephaestus()), "omni-technology")).toEqual([]);
    const early = { ...primeOf(hephaestus()), year: 2800 };
    expect(said(early, "omni-technology")).toMatchObject([{ level: "warning" }]);
  });
  it("is allowed for a combat vehicle motive and refused for any other", () => {
    expect(vehicleOmni.allowed(hephaestusPrime())).toEqual({ ok: true });
    expect(vehicleOmni.allowed({ ...hephaestusPrime(), motive: "airship" })).toMatchObject({ ok: false, cite: { book: "TechManual", page: 20 } });
  });
  it("is not offered under an edition whose book has its own vehicle rules", () => {
    expect(vehicleOmni.allowed({ ...hephaestusPrime(), editionId: "master-rules-revised" })).toMatchObject({ ok: false });
  });
  it("asks for an Alternate under TechManual and says so with its page", () => {
    expect(vehicleOmni.alternateCite(DEFAULT_EDITION)).toEqual({ book: "TechManual", page: 20 });
    expect(vehicleOmni.alternateCite("master-rules-revised")).toBeUndefined();
  });
});

describe("a vehicle already marked Omni, on no chassis", () => {
  const legacy = (): VehicleRecord => ({ ...hephaestusPrime(), omni: {} });
  it("keeps its present cost, 1,995,000", () => {
    expect(vehicleCost(legacy(), catalog).total).toBe(1_995_000);
  });
  it("is told it is not on a chassis, and what Make Omni does", () => {
    expect(said(legacy(), "omni-detached")).toMatchObject([{ level: "note" }]);
    expect(said(legacy(), "omni-detached")[0]?.message).toMatch(/Make Omni/);
  });
  it("still bars hardened armor", () => {
    const hardened = { ...legacy(), armor: { type: "hardened", tons: 5, points: { f: 20, l: 20, r: 20, b: 18, t: 18 } } };
    expect(checkVehicle(hardened, catalog).some((f) => f.check === "armor" && f.level === "error" && /OmniVehicles/.test(f.message))).toBe(true);
  });
  it("a plain vehicle with no mark has none of these", () => {
    expect(checkVehicle(hephaestusPrime(), catalog).filter((f) => f.check.startsWith("omni"))).toEqual([]);
  });
});

describe("the chassis", () => {
  it("a new chassis has an empty base and an empty Prime", () => {
    const chassis = newVehicleChassis({ chassis: "New", motive: "tracked", tons: 40, cruise: 4 }, DEFAULT_EDITION, "n", ids());
    expect(chassis).toMatchObject({ id: "n", tons: 40, primaryId: "c1", configurations: [{ id: "c1", code: "Prime", mounts: [] }] });
    expect(chassis.base).toMatchObject({ motive: "tracked", cruise: 4, turret: false, mounts: [] });
    expect(chassis.base.turretTons).toBeUndefined();
  });
  it("reads a chassis with keys it does not know, and nothing that is not a chassis", () => {
    const read = vehicleChassisWithDefaults({ ...hephaestus(), later: { a: 1 }, configurations: [{ id: "p", code: "Prime", mounts: [{ id: "m", location: "t", extra: 1 }], laterToo: true }] });
    expect(read).toMatchObject({ later: { a: 1 }, configurations: [{ laterToo: true, mounts: [{ id: "m", equipmentId: null, location: "t", extra: 1 }] }] });
    expect(vehicleChassisWithDefaults({ schema: 1 })).toBeUndefined();
    expect(vehicleChassisWithDefaults({ schema: 2, id: "x", base: {}, configurations: [] })).toBeUndefined();
    expect(vehicleChassisWithDefaults("text")).toBeUndefined();
  });
  it("an unknown configuration resolves to nothing", () => {
    expect(vehicleOmni.resolve(hephaestus(), "nope")).toBeUndefined();
  });
  it("an edit to a configuration cannot change the base, and an edit to the base leaves the pods", () => {
    const chassis = hephaestus();
    const edited = applyEditToDoc(vehicleOmni, chassis, chassis.primaryId, (r) => ({ ...r, cruise: 3, armor: { ...r.armor, tons: 1 }, mounts: r.mounts.filter((m) => m.id !== "ecm") }), catalog) as VehicleChassis;
    expect(edited.base).toEqual(chassis.base);
    expect(edited.configurations[0]?.mounts.map((m) => m.id)).toEqual(["l1", "l2", "tag"]);
    const wider = applyEditToDoc(vehicleOmni, chassis, BASE, (r) => ({ ...r, cruise: 5 }), catalog) as VehicleChassis;
    expect(wider.base.cruise).toBe(5);
    expect(wider.configurations).toEqual(chassis.configurations);
  });
  it("a base edit that makes a pod too heavy is named by the configuration it breaks", () => {
    const chassis = hephaestus();
    const heavier = { ...chassis, base: { ...chassis.base, armor: { ...chassis.base.armor, tons: 8 } } };
    expect(brokenBy(vehicleOmni, chassis, heavier, catalog).map((b) => b.code)).toEqual(["Prime"]);
  });
  it("a configuration resolves to a plain vehicle record, so the rest of the app reads it unchanged", () => {
    const prime = primeOf(hephaestus());
    expect(withDefaults(JSON.parse(JSON.stringify(prime)))).toEqual(prime);
    expect(prime.name).toEqual({ chassis: "Hephaestus", model: "Prime" });
  });
});
