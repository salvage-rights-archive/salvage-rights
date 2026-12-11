// OmniVehicles under BattleTech Master Rules, Revised Edition (FanPro 35000), printed p. 129 (the Omni rules), p. 128 (the turret of a vehicle that is not Omni), p. 127 (the choice of
// Omni or standard, the seven types, and "may not exceed or fall short"), p. 126 (items) and p. 150 (the cost table, which prints no Omni factor). Read on the page images.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../../data/master-rules";
import { rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import type { Finding } from "../checks";
import { BASE, brokenBy } from "../omni-core";
import { vehicleBattleValue } from "./battle-value";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { turretLoad, vehicleAllowed, vehicleChassisFindings, vehicleOmni, vehiclePodSpace } from "./omni";
import type { VehicleChassis } from "./omni";
import { newVehicleRecord, slotTally, turretTons, vehicleTally } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) });
const ids = () => {
  let n = 0;
  return () => `c${String(++n)}`;
};

/** A 50-ton tracked tank at Cruising 3 with a turret of 2 tons (it holds up to 20, the book's own example, p. 129), 5 tons of standard armor and one fixed machine gun in the front. */
function chassisOf(editionId: string): VehicleChassis {
  const record: VehicleRecord = {
    ...newVehicleRecord({ id: "tank", chassis: "Anvil", model: "Prime", editionId, year: editionId === MR ? null : 3060, motive: "tracked", tons: 50, cruise: 3 }),
    turret: true,
    turretTons: 2,
    armor: { type: "standard", tons: 5, points: { f: 20, l: 15, r: 15, b: 15, t: 15 } },
    mounts: [mount("fixed", "machine-gun-is", "f"), mount("p1", "medium-laser-is", "t")],
  };
  return vehicleOmni.split(record, ["fixed"], ids(), catalog);
}
const withPods = (chassis: VehicleChassis, mounts: VehicleMount[], heatSinks?: number): VehicleChassis => ({
  ...chassis,
  configurations: chassis.configurations.map((c, i) => (i === 0 ? { ...c, mounts, ...(heatSinks === undefined ? {} : { heatSinks }) } : c)),
});
const primeOf = (chassis: VehicleChassis) => vehicleOmni.resolve(chassis, chassis.primaryId)!;
/** The findings of one check id; "omni" stands for every Omni finding (their ids all begin with it). */
const said = (record: VehicleRecord, check: string, level?: Finding["level"]) =>
  checkVehicle(record, catalog).filter((f) => (check === "omni" ? f.check.startsWith("omni") : f.check === check) && (level === undefined || f.level === level));

describe("the edition's Omni rules are data on its vehicle rules (p. 129)", () => {
  it("the edition's Omni rules are data on its vehicle rules (p. 129)", () => {
    // name the page, the turret's tenfold capacity, and no cost factor
    {
      expect(rulesetOf(MR).rules?.vehicle?.omni).toEqual({ page: 129, turretCapacity: 10, turretCountsAmmo: false, costFactor: false });
      expect(MASTER_RULES_REVISED_RULES.vehicle?.omni?.page).toBe(129);
    }
    // offer an OmniVehicle of each of the seven types the book builds, and of no other
    {
      for (const motive of ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"]) expect(vehicleAllowed({ motive, editionId: MR }).ok, motive).toBe(true);
      const wige = vehicleAllowed({ motive: "wige", editionId: MR });
      expect(wige.ok).toBe(false);
      expect(vehicleAllowed({ motive: "wige", editionId: TW }).ok).toBe(true);
      expect(vehicleAllowed({ motive: "hover", editionId: TW }).ok).toBe(true);
    }
    // leave a support vehicle out under the edition as under the others
    {
      expect(vehicleAllowed({ motive: "support-wheeled", editionId: MR }).ok).toBe(false);
    }
  });
});

describe("the turret of an OmniVehicle (p. 129)", () => {
  it("the turret of an OmniVehicle (p. 129)", () => {
    // weighs what the base set, whatever it holds, and a 2 ton turret holds up to 20 tons of equipment
    {
      const prime = primeOf(withPods(chassisOf(MR), [mount("a", "large-laser-is", "t"), mount("b", "large-laser-is", "t"), mount("c", "large-laser-is", "t"), mount("d", "large-laser-is", "t")]));
      expect(turretTons(prime, catalog)).toBe(2);
      expect(turretLoad(prime, catalog)).toEqual({ tons: 20, capacity: 20 });
      expect(said(prime, "omni", "error")).toEqual([]);
    }
    // gives an error for 20.5 tons of equipment in it, citing p. 129
    {
      const over = primeOf(withPods(chassisOf(MR), [mount("a", "large-laser-is", "t"), mount("b", "large-laser-is", "t"), mount("c", "large-laser-is", "t"), mount("d", "large-laser-is", "t"), mount("e", "machine-gun-is", "t")]));
      expect(turretLoad(over, catalog)).toEqual({ tons: 20.5, capacity: 20 });
      expect(said(over, "omni", "error").map((f) => [f.message.slice(0, 22), f.cite, f.where])).toEqual([["The turret holds 20.5 ", { book: BOOK, page: 129 }, { field: "turret" }]]);
    }
    // leaves ammunition out of the load (our reading of p. 129: it says 'equipment' and puts no number on rounds)
    {
      const full = primeOf(withPods(chassisOf(MR), [mount("a", "large-laser-is", "t"), mount("b", "large-laser-is", "t"), mount("c", "large-laser-is", "t"), mount("d", "large-laser-is", "t"), mount("ac", "ac-5-is", "body"), mount("am", "ammo-ac-5-is", "t", 3)]));
      expect(turretLoad(full, catalog)).toEqual({ tons: 20, capacity: 20 });
      expect(said(full, "omni", "error")).toEqual([]);
    }
    // is the same ten times under TechManual, with its own page
    {
      const over = primeOf(withPods(chassisOf(TW), [mount("a", "large-laser-is", "t"), mount("b", "large-laser-is", "t"), mount("c", "large-laser-is", "t"), mount("d", "large-laser-is", "t"), mount("e", "machine-gun-is", "t")]));
      expect(said(over, "omni", "error").map((f) => f.cite)).toEqual([{ book: "TechManual", page: 108 }]);
    }
  });
});

describe("a configuration's weight (p. 127: the weights may not fall short, and p. 129: the pods fit the pod space)", () => {
  const space = (chassis: VehicleChassis) => vehiclePodSpace(chassis, catalog).tons;
  const cargo = (tons: number) => mount("cargo", "cargo-standard-is", "body", tons);
  it("a configuration's weight (p. 127: the weights may not fall short, and p. 129: the pods fit the pod space)", () => {
    // gives an error for a configuration that leaves 1 ton unused (our reading of p. 127 for an Omni unit, as for any unit in this edition)
    {
      const chassis = chassisOf(MR);
      const prime = primeOf(withPods(chassis, [cargo(space(chassis) - 1)]));
      expect(vehicleTally(prime, catalog).total).toBe(49);
      expect(said(prime, "weight").map((f) => [f.level, f.cite?.book, f.cite?.page])).toEqual([["error", BOOK, 127]]);
    }
    // is clean when the pods fill the pod space exactly
    {
      const chassis = chassisOf(MR);
      const prime = primeOf(withPods(chassis, [cargo(space(chassis))]));
      expect(said(prime, "weight")).toEqual([]);
    }
    // says pod tons for a configuration that is over, citing p. 129
    {
      const chassis = chassisOf(MR);
      const prime = primeOf(withPods(chassis, [cargo(space(chassis) + 1)]));
      const over = said(prime, "weight", "error");
      expect(over).toHaveLength(1);
      expect(over[0]?.message).toMatch(/pods weigh/);
      expect(over[0]?.cite).toEqual({ book: BOOK, page: 129 });
    }
    // is only a note under TechManual, where unused tons may be cargo or waste
    {
      const chassis = chassisOf(TW);
      const prime = primeOf(withPods(chassis, [cargo(space(chassis) - 1)]));
      expect(said(prime, "weight").map((f) => f.level)).toEqual(["note"]);
    }
    // never calls the base's unused tons waste: they are pod space, said with p. 129
    {
      const chassis = chassisOf(MR);
      const base = vehicleOmni.resolve(chassis, BASE)!;
      expect(said(base, "weight")).toEqual([]);
      const space = said(base, "omni", "note");
      expect(space).toHaveLength(1);
      expect(space[0]?.message).toMatch(/^Pod space: /);
      expect(space[0]?.cite).toEqual({ book: BOOK, page: 129 });
    }
  });
});

describe("minimum ammunition and an OmniVehicle's base (pp. 120 and 129)", () => {
  it("asks nothing of the base, whose ammunition goes in pods, and still asks a configuration", () => {
    const chassis = chassisOf(MR);
    // The fixed machine gun has no bin: the base is not a unit, so it is not asked; the Prime is.
    expect(said(vehicleOmni.resolve(chassis, BASE)!, "minimum-ammo")).toEqual([]);
    expect(said(primeOf(chassis), "minimum-ammo", "error")).toHaveLength(1);
  });
});

describe("pod heat sinks (our reading of p. 126, where heat sinks are no item; p. 129's slot rule is written for 'Mechs)", () => {
  it("add to the base's and take no item", () => {
    const chassis = chassisOf(MR);
    const none = primeOf(withPods(chassis, [mount("m", "medium-laser-is", "t")]));
    const three = primeOf(withPods(chassis, [mount("m", "medium-laser-is", "t")], 3));
    expect(three.heatSinks.count).toBe(none.heatSinks.count + 3);
    expect(slotTally(three, catalog).used).toBe(slotTally(none, catalog).used);
  });
});

describe("what a configuration and the base cost and are worth", () => {
  it("what a configuration and the base cost and are worth", () => {
    // has no 1.25 on the base or the Prime: p. 150 prints no Omni factor
    {
      const chassis = withPods(chassisOf(MR), [mount("m", "medium-laser-is", "t")]);
      for (const id of [BASE, chassis.primaryId]) {
        const record = vehicleOmni.resolve(chassis, id)!;
        const plain = { ...record };
        delete plain.omni;
        expect(vehicleCost(record, catalog).total, id).toBe(vehicleCost(plain, catalog).total);
        expect(vehicleCost(record, catalog).multiplier).toBe(1.5);
      }
    }
    // works out BV1 for the Prime
    {
      const prime = primeOf(withPods(chassisOf(MR), [mount("m", "medium-laser-is", "t")]));
      const bv = vehicleBattleValue(prime, catalog);
      expect(bv.total).toBeGreaterThan(0);
    }
  });
});

describe("the stand-in note and the chassis", () => {
  it("the stand-in note and the chassis", () => {
    // is gone: no finding says the Omni side is not worked out
    {
      const prime = primeOf(withPods(chassisOf(MR), [mount("m", "medium-laser-is", "t")]));
      expect(checkVehicle(prime, catalog).filter((f) => /not work out|not checked|yet/.test(f.message))).toEqual([]);
    }
    // asks for no Alternate: a chassis with one configuration has no note about it
    {
      const one = chassisOf(MR);
      expect(one.configurations).toHaveLength(1);
      expect(vehicleChassisFindings(one).filter((f) => f.check === "omni-configurations")).toEqual([]);
      expect(vehicleChassisFindings(chassisOf(TW)).filter((f) => f.check === "omni-configurations").map((f) => f.level)).toEqual(["note"]);
    }
    // tells which configurations a base change breaks, as for the other editions
    {
      const chassis = withPods(chassisOf(MR), [mount("m", "large-laser-is", "t")]);
      const bigger = { ...chassis, base: { ...chassis.base, armor: { ...chassis.base.armor, tons: 12 } } };
      expect(brokenBy(vehicleOmni, chassis, bigger, catalog).map((b) => b.id)).toEqual([chassis.primaryId]);
    }
  });
});

describe("an OmniVehicle's Level Three construction options are its chassis' (Maximum Tech pp. 65-66, review 9 T13)", () => {
  const withOptions = (): VehicleRecord => {
    const chassis = chassisOf(MR);
    const prime = vehicleOmni.resolve(chassis, chassis.primaryId) as VehicleRecord;
    return { ...prime, rulesLevel: "experimental", levelThree: { turrets: { second: true } } };
  };
  it("are kept on the base when the base is edited, and are on every configuration read from it", () => {
    const chassis = chassisOf(MR);
    const base = vehicleOmni.resolve(chassis, BASE) as VehicleRecord;
    const edited = vehicleOmni.applyBaseEdit(chassis, { ...base, rulesLevel: "experimental", levelThree: { turrets: { second: true } } });
    expect(edited.base.levelThree).toEqual({ turrets: { second: true } });
    expect((vehicleOmni.resolve(edited, edited.primaryId) as VehicleRecord).levelThree).toEqual({ turrets: { second: true } });
    expect(withOptions().levelThree).toEqual({ turrets: { second: true } });
  });
});
