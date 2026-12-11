import { describe, expect, it } from "vitest";
import { DEFAULT_EDITION } from "../../data/editions";
import { loadCatalog } from "../catalog";
import { BASE, applyEditToDoc, brokenBy, omniLinkOf } from "../omni-core";
import { vehicleBv } from "./bv";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { newVehicleChassis, turretLoad, vehicleAllowed, vehicleChassisWithDefaults, vehicleOmni, vehiclePodSpace, vehiclePodSpaceText } from "./omni";
import type { VehicleChassis } from "./omni";
import { newVehicleRecord, slotTally, turretTons, vehicleTally, withDefaults } from "./vehicle";
import { HEPHAESTUS_FIXED, hephaestusChassis, hephaestusPrime, mountOf } from "./fixtures";
import type { VehicleMount, VehicleRecord } from "./vehicle";

const catalog = await loadCatalog();

const ids = () => {
  let n = 0;
  return () => `c${String(++n)}`;
};
const hephaestus = (): VehicleChassis => hephaestusChassis(catalog, ids());
const mount = mountOf;
const FIXED = HEPHAESTUS_FIXED;
const primeOf = (chassis: VehicleChassis) => vehicleOmni.resolve(chassis, chassis.primaryId)!;
const said = (record: VehicleRecord, check: string) => checkVehicle(record, catalog).filter((f) => f.check === check);
const withPods = (chassis: VehicleChassis, mounts: VehicleMount[], heatSinks?: number): VehicleChassis => ({
  ...chassis,
  configurations: chassis.configurations.map((c, i) => (i === 0 ? { ...c, mounts: [...c.mounts, ...mounts], ...(heatSinks === undefined ? {} : { heatSinks }) } : c)),
});

describe("the book's Hephaestus as an OmniVehicle (TechManual pp. 99-108, 285)", () => {
  it("the book's Hephaestus as an OmniVehicle (TechManual pp. 99-108, 285)", () => {
    // splits with the turret at 0.5 t, the heat sinks it had, the probe and cargo in the base and the rest as the Prime's pods
    {
      const chassis = hephaestus();
      expect(chassis.base.turretTons).toBe(0.5);
      expect(chassis.base.heatSinks.count).toBe(10);
      expect(chassis.base.mounts.map((m) => m.id)).toEqual(FIXED);
      expect(chassis.configurations).toHaveLength(1);
      expect(chassis.configurations[0]).toMatchObject({ code: "Prime" });
      expect(chassis.configurations[0]?.name).toBeUndefined(); // the record's model is the Prime's own code, so it is not said twice
      expect(chassis.configurations[0]?.mounts.map((m) => m.id)).toEqual(["l1", "l2", "tag", "ecm"]);
    }
    // leaves 6 tons, 8 item slots, and 5 tons of them for the turret
    {
      expect(vehiclePodSpace(hephaestus(), catalog)).toEqual({ tons: 6, items: 8, turretTons: 5 });
    }
    // the Prime is a vehicle of 30 tons with no weight finding, of Battle Value 777 (defensive 328.79, offensive 447.93) and 1,995,000 C-bills
    {
      const prime = primeOf(hephaestus());
      expect(vehicleTally(prime, catalog).total).toBe(30);
      expect(said(prime, "weight")).toEqual([]);
      const bv = vehicleBv(prime, catalog);
      expect([bv.total, bv.defensive, bv.offensive, bv.complete]).toEqual([777, 328.79, 447.93, true]);
      expect(vehicleCost(prime, catalog).total).toBe(1_995_000);
    }
    // the base costs 1,255,000 C-bills: 627,500 x 1.25 x (1 + 30 / 50), and is marked as the base, which is no unit
    {
      const base = vehicleOmni.resolve(hephaestus(), BASE)!;
      expect(vehicleCost(base, catalog).total).toBe(1_255_000);
      expect(omniLinkOf(base.omni)).toMatchObject({ isBase: true, code: "Base" });
    }
    // the Prime's turret holds 5 tons against a capacity of 5
    {
      expect(turretLoad(primeOf(hephaestus()), catalog)).toEqual({ tons: 5, capacity: 5 });
    }
    // another Clan medium pulse laser in the turret is over the capacity (TechManual p. 108)
    {
      const over = primeOf(withPods(hephaestus(), [mount("l3", "medium-pulse-laser-clan", "t")]));
      expect(said(over, "omni-turret-capacity")).toMatchObject([{ level: "error", cite: { book: "TechManual", page: 108 } }]);
    }
    // a ton of ammunition in the turret instead is not counted
    {
      const ammo = primeOf(withPods(hephaestus(), [mount("a", "ammo-medium-pulse-laser-clan", "t", 1)]));
      expect(turretLoad(ammo, catalog)?.tons).toBe(5);
      expect(said(ammo, "omni-turret-capacity")).toEqual([]);
    }
    // the turret of a resolved configuration weighs 0.5 t whatever it holds
    {
      const chassis = hephaestus();
      const empty = { ...chassis, configurations: chassis.configurations.map((c) => ({ ...c, mounts: [] })) };
      expect(turretTons(primeOf(chassis), catalog)).toBe(0.5);
      expect(turretTons(primeOf(empty), catalog)).toBe(0.5);
      expect(turretTons(vehicleOmni.resolve(chassis, BASE)!, catalog)).toBe(0.5);
    }
    // the base reports its unused tons as pod space and not as waste
    {
      const found = checkVehicle(vehicleOmni.resolve(hephaestus(), BASE)!, catalog);
      expect(found.filter((f) => f.check === "weight")).toEqual([]);
      expect(found.find((f) => f.check === "omni-pod-space")).toMatchObject({ level: "note", cite: { book: "TechManual", page: 108 } });
      expect(found.find((f) => f.check === "omni-pod-space")?.message).toBe("Pod space: 6 tons, 8 item slots, with up to 5 tons of it in the turret.");
    }
    // a configuration over the pod space says so in pod tons
    {
      const heavy = primeOf(withPods(hephaestus(), [mount("x", "medium-pulse-laser-clan", "f")]));
      expect(said(heavy, "weight").find((f) => f.level === "error")?.message).toBe("The pods weigh 8 tons, which is 2 tons over the pod space of 6 tons.");
    }
  });
  it("takes a fixed turret item off the turret's share of the pod space, but not fixed ammunition (p. 108 leaves ammunition out), and never gives the turret more than the tons left", () => {
    const chassis = hephaestus();
    const withFixed = (...fixed: VehicleMount[]): VehicleChassis => ({ ...chassis, base: { ...chassis.base, mounts: [...chassis.base.mounts, ...fixed] } });
    // The base leaves 6 tons and the 0.5 ton turret holds 5. A fixed 2-ton Clan medium pulse laser in the turret leaves 4 tons, and 3 of the capacity (5 - 2): the turret may take 3 of the 4.
    expect(vehiclePodSpace(withFixed(mount("fixed-laser", "medium-pulse-laser-clan", "t")), catalog)).toEqual({ tons: 4, items: 7, turretTons: 3 });
    // Two tons of fixed ammunition in the turret also leave 4 tons, but the turret's load is no heavier: it may take all 4 (it would be 3 if the ammunition counted).
    expect(vehiclePodSpace(withFixed(mount("fixed-ammo", "ammo-machine-gun-clan", "t", 2)), catalog)).toMatchObject({ tons: 4, turretTons: 4 });
    // A fixed item outside the turret takes tons and no capacity: 2 tons of fixed lasers in the body leave 4 tons, and the turret still has its whole 5, so it may take the 4.
    expect(vehiclePodSpace(withFixed(mount("fixed-body", "medium-pulse-laser-clan", "f")), catalog)).toMatchObject({ tons: 4, turretTons: 4 });
  });
  it("an empty turret of a fixed weight is not remarked on", () => {
    expect(said(vehicleOmni.resolve(hephaestus(), BASE)!, "turret")).toEqual([]);
  });
});

describe("heat sinks in pods (TechManual p. 104)", () => {
  it("heat sinks in pods (TechManual p. 104)", () => {
    // 2 pod heat sinks resolve to the base count plus 2 and take no item
    {
      const chassis = hephaestus();
      const sunk = primeOf(withPods(chassis, [], 2));
      expect(sunk.heatSinks.count).toBe(12);
      expect(slotTally(sunk, catalog).used).toBe(slotTally(primeOf(chassis), catalog).used);
    }
    // an edit that adds sinks to a configuration writes them back as pod sinks, and one to the base changes the base
    {
      const chassis = hephaestus();
      const config = applyEditToDoc(vehicleOmni, chassis, chassis.primaryId, (r) => ({ ...r, heatSinks: { count: 13 } }), catalog) as VehicleChassis;
      expect(config.configurations[0]?.heatSinks).toBe(3);
      expect(config.base.heatSinks.count).toBe(10);
      const base = applyEditToDoc(vehicleOmni, chassis, BASE, (r) => ({ ...r, heatSinks: { count: 12 } }), catalog) as VehicleChassis;
      expect(base.base.heatSinks.count).toBe(12);
      expect(base.configurations[0]?.heatSinks).toBeUndefined();
    }
  });
});

describe("what a pod may not be (Tactical Operations: Advanced Units and Equipment)", () => {
  const forbidden = (equipmentId: string, location: string, motive: "hover" | "vtol" = "hover") => {
    const chassis = newVehicleChassis({ chassis: "T", motive, tons: 20, cruise: 5, year: 3150, rulesLevel: "experimental", techBase: "inner-sphere" }, DEFAULT_EDITION, "t", ids());
    return primeOf(withPods(chassis, [mount("p1", equipmentId, location)]));
  };
  it("what a pod may not be (Tactical Operations: Advanced Units and Equipment)", () => {
    // an armored motive system as a pod is refused (page 87 bars armor from pods)
    {
      expect(said(forbidden("armored-motive-system-is", "body"), "omni-pod-forbidden")).toMatchObject([{ level: "error", cite: { page: 87 } }]);
    }
    // a VTOL jet booster as a pod is refused (page 162)
    {
      expect(said(forbidden("vtol-jet-booster-is", "body", "vtol"), "omni-pod-forbidden")).toMatchObject([{ level: "error", cite: { page: 162 } }]);
    }
    // a mobile HPG row is barred from pods (page 142), and so is the Blue Shield (page 108)
    {
      expect(catalog.byId("mobile-hpg-is")).toMatchObject({ pod: false, podCite: { page: 142 } });
      expect(catalog.byId("vtol-jet-booster-clan")).toMatchObject({ pod: false, podCite: { page: 162 } });
      expect(catalog.byId("blue-shield-is")).toMatchObject({ pod: false, podCite: { page: 108 } });
    }
  });
  it("the same items as fixed equipment of the base are not refused", () => {
    const chassis = newVehicleChassis({ chassis: "T", motive: "hover", tons: 20, cruise: 5, year: 3150, rulesLevel: "experimental" }, DEFAULT_EDITION, "t", ids());
    const fixed = { ...chassis, base: { ...chassis.base, mounts: [mount("b1", "armored-motive-system-is", "body")] } };
    expect(said(vehicleOmni.resolve(fixed, BASE)!, "omni-pod-forbidden")).toEqual([]);
  });
  it("Make Omni fixes the items the books bar from pods", () => {
    const record: VehicleRecord = { ...forbidden("armored-motive-system-is", "body"), omni: undefined, mounts: [mount("p1", "armored-motive-system-is", "body"), mount("m1", "medium-laser-is", "f")] };
    expect(vehicleOmni.defaultFixed(record, catalog)).toEqual(["p1"]);
  });
});

describe("what is checked of an OmniVehicle", () => {
  it("what is checked of an OmniVehicle", () => {
    // a support-vehicle motive marked Omni is refused
    {
      const record: VehicleRecord = { ...newVehicleRecord({ id: "s", motive: "tracked", tons: 20 }), motive: "airship", omni: {} };
      expect(said(record, "omni-unit-type")).toMatchObject([{ level: "error", cite: { book: "TechManual", page: 20 } }]);
    }
    // says only that, for a unit the books do not allow: no note that Make Omni keeps the factor, since Make Omni is not offered
    {
      const record: VehicleRecord = { ...newVehicleRecord({ id: "s", motive: "tracked", tons: 20 }), motive: "airship", omni: {} };
      expect(omniFindings(record).map((f) => [f.check, f.level])).toEqual([["omni-unit-type", "error"]]);
    }
    // asks the one shared answer, so a WiGE marked Omni under Master Rules, Revised is refused with that book's own reason and page
    {
      const wige: VehicleRecord = { ...newVehicleRecord({ id: "w", editionId: "master-rules-revised", motive: "wige", tons: 20, year: null }), omni: {} };
      const found = omniFindings(wige);
      expect(found.map((f) => [f.check, f.level])).toEqual([["omni-unit-type", "error"]]);
      const answer = vehicleAllowed(wige);
      expect(answer.ok).toBe(false);
      expect(found[0]?.message).toBe(`${answer.ok ? "" : answer.why}. Use "Remove the Omni mark" to clear it.`);
      expect(found[0]?.message).toContain("Master Rules, Revised does not build this type of vehicle");
      expect(found[0]?.cite).toEqual({ book: "BattleTech Master Rules, Revised Edition", page: 127 });
      // Under the current rules the same WiGE may be Omni, and being marked on no chassis is only a note.
      expect(omniFindings({ ...wige, editionId: DEFAULT_EDITION, year: 3060 }).map((f) => f.check)).toEqual(["omni-detached"]);
    }
    // a turret weight set on a record that is on no chassis is refused
    {
      const record: VehicleRecord = { ...hephaestusPrime(), turretTons: 0.5 };
      expect(said(record, "omni-turret-fixed")).toMatchObject([{ level: "error" }]);
    }
    // says the pod space in one sentence for the finding and the screen, and leaves the turret out of it where no turret weight is set
    {
      const chassis = hephaestus();
      const weighed = vehiclePodSpace(chassis, catalog);
      expect(vehiclePodSpaceText(weighed)).toBe("Pod space: 6 tons, 8 item slots, with up to 5 tons of it in the turret");
      expect(said(vehicleOmni.resolve(chassis, BASE)!, "omni-pod-space")[0]?.message).toBe(`${vehiclePodSpaceText(weighed)}.`);
      // The same base with a turret and no weight set: nothing is said of "up to 0 tons in the turret".
      const unweighed = { ...chassis, base: { ...chassis.base } };
      delete unweighed.base.turretTons;
      const space = vehiclePodSpace(unweighed, catalog);
      expect("turretTons" in space).toBe(false);
      expect(vehiclePodSpaceText(space)).toBe("Pod space: 6.5 tons, 8 item slots");
      expect(vehiclePodSpaceText(space)).not.toMatch(/turret/);
    }
    // a configuration with fewer heat sinks than its base is refused
    {
      const prime = { ...primeOf(hephaestus()), heatSinks: { count: 9 } };
      expect(said(prime, "omni-heat-sinks")).toMatchObject([{ level: "error", cite: { page: 104 } }]);
    }
    // Omni technology is dated 3052 (Inner Sphere) and 2856 (Clan) (TechManual p. 292, Interstellar Operations: Alternate Eras p. 45)
    {
      expect(said(primeOf(hephaestus()), "omni-technology")).toEqual([]);
      const early = { ...primeOf(hephaestus()), year: 2800 };
      expect(said(early, "omni-technology")).toMatchObject([{ level: "warning" }]);
    }
    // is allowed for a combat vehicle motive and refused for any other
    {
      expect(vehicleOmni.allowed(hephaestusPrime())).toEqual({ ok: true });
      expect(vehicleOmni.allowed({ ...hephaestusPrime(), motive: "airship" })).toMatchObject({ ok: false, cite: { book: "TechManual", page: 20 } });
    }
    // is offered under an edition whose book has its own vehicle rules, for the types that book builds (Master Rules, Revised p. 127, 129)
    {
      expect(vehicleOmni.allowed({ ...hephaestusPrime(), editionId: "master-rules-revised" })).toEqual({ ok: true });
      expect(vehicleOmni.allowed({ ...hephaestusPrime(), motive: "wige", editionId: "master-rules-revised" })).toMatchObject({ ok: false, cite: { book: "BattleTech Master Rules, Revised Edition", page: 127 } });
    }
    // asks for an Alternate under TechManual and says so with its page
    {
      expect(vehicleOmni.alternateCite(DEFAULT_EDITION)).toEqual({ book: "TechManual", page: 20 });
      expect(vehicleOmni.alternateCite("master-rules-revised")).toBeUndefined();
    }
  });
  const omniFindings = (record: VehicleRecord) => checkVehicle(record, catalog).filter((f) => f.check.startsWith("omni"));
  it("a fixed turret of 0 tons says what an empty turret says (TechManual p. 107): it weighs nothing and the vehicle may go without it; one of a real weight says nothing", () => {
    const chassis = hephaestus();
    const base = (turretTons: number) => vehicleOmni.resolve({ ...chassis, base: { ...chassis.base, turretTons } }, BASE)!;
    expect(said(base(0), "turret").map((f) => [f.level, f.cite])).toEqual([["note", { book: "TechManual", page: 107 }]]);
    expect(said(base(0.5), "turret")).toEqual([]);
  });
  it("a turret on a base that has no weight set is an error to fix", () => {
    const chassis = hephaestus();
    const unset = { ...chassis, base: { ...chassis.base, turretTons: undefined } };
    expect(said(primeOf(unset), "omni-turret-weight")).toHaveLength(1);
  });
});

describe("a vehicle already marked Omni, on no chassis", () => {
  const legacy = (): VehicleRecord => ({ ...hephaestusPrime(), omni: {} });
  it("a vehicle already marked Omni, on no chassis", () => {
    // keeps its present cost, 1,995,000
    {
      expect(vehicleCost(legacy(), catalog).total).toBe(1_995_000);
    }
    // is told it is not on a chassis, and what Make Omni does
    {
      expect(said(legacy(), "omni-detached")).toMatchObject([{ level: "note" }]);
      expect(said(legacy(), "omni-detached")[0]?.message).toMatch(/Make Omni/);
    }
    // still bars hardened armor
    {
      const hardened = { ...legacy(), armor: { type: "hardened", tons: 5, points: { f: 20, l: 20, r: 20, b: 18, t: 18 } } };
      expect(checkVehicle(hardened, catalog).some((f) => f.check === "armor" && f.level === "error" && /OmniVehicles/.test(f.message))).toBe(true);
    }
    // a plain vehicle with no mark has none of these
    {
      expect(checkVehicle(hephaestusPrime(), catalog).filter((f) => f.check.startsWith("omni"))).toEqual([]);
    }
  });
});

describe("the chassis", () => {
  it("the chassis", () => {
    // a new chassis has an empty base and an empty Prime
    {
      const chassis = newVehicleChassis({ chassis: "New", motive: "tracked", tons: 40, cruise: 4 }, DEFAULT_EDITION, "n", ids());
      expect(chassis).toMatchObject({ id: "n", tons: 40, primaryId: "c1", configurations: [{ id: "c1", code: "Prime", mounts: [] }] });
      expect(chassis.base).toMatchObject({ motive: "tracked", cruise: 4, turret: false, mounts: [] });
      expect(chassis.base.turretTons).toBeUndefined();
    }
    // reads a chassis with keys it does not know, and nothing that is not a chassis
    {
      const read = vehicleChassisWithDefaults({ ...hephaestus(), later: { a: 1 }, configurations: [{ id: "p", code: "Prime", mounts: [{ id: "m", location: "t", extra: 1 }], laterToo: true }] });
      expect(read).toMatchObject({ later: { a: 1 }, configurations: [{ laterToo: true, mounts: [{ id: "m", equipmentId: null, location: "t", extra: 1 }] }] });
      expect(vehicleChassisWithDefaults({ schema: 1 })).toBeUndefined();
      expect(vehicleChassisWithDefaults({ schema: 2, id: "x", base: {}, configurations: [] })).toBeUndefined();
      expect(vehicleChassisWithDefaults("text")).toBeUndefined();
    }
    // an unknown configuration resolves to nothing
    {
      expect(vehicleOmni.resolve(hephaestus(), "nope")).toBeUndefined();
    }
    // an edit to a configuration cannot change the base, and an edit to the base leaves the pods
    {
      const chassis = hephaestus();
      const edited = applyEditToDoc(vehicleOmni, chassis, chassis.primaryId, (r) => ({ ...r, cruise: 3, armor: { ...r.armor, tons: 1 }, mounts: r.mounts.filter((m) => m.id !== "ecm") }), catalog) as VehicleChassis;
      expect(edited.base).toEqual(chassis.base);
      expect(edited.configurations[0]?.mounts.map((m) => m.id)).toEqual(["l1", "l2", "tag"]);
      const wider = applyEditToDoc(vehicleOmni, chassis, BASE, (r) => ({ ...r, cruise: 5 }), catalog) as VehicleChassis;
      expect(wider.base.cruise).toBe(5);
      expect(wider.configurations).toEqual(chassis.configurations);
    }
    // a base edit that makes a pod too heavy is named by the configuration it breaks
    {
      const chassis = hephaestus();
      const heavier = { ...chassis, base: { ...chassis.base, armor: { ...chassis.base.armor, tons: 8 } } };
      expect(brokenBy(vehicleOmni, chassis, heavier, catalog).map((b) => b.code)).toEqual(["Prime"]);
    }
    // a configuration resolves to a plain vehicle record, so the rest of the app reads it unchanged
    {
      const prime = primeOf(hephaestus());
      expect(withDefaults(JSON.parse(JSON.stringify(prime)))).toEqual(prime);
      expect(prime.name).toEqual({ chassis: "Hephaestus", model: "Prime" });
    }
  });
});
