// The engines TO:AUE adds to combat vehicles (the large engines, p. 120; fission and fuel cell, pp. 118-120), the vehicular jump jets (pp. 160-161, 223), and what the weight check
// learned from MegaMek's vehicle files: trailers with no engine (TechManual p. 99), laser insulators (TO:AUE p. 134), the weapons that need no heat sinks, Clan armor read from
// the file, an OmniVehicle's fixed turret weights, and ammunition that goes where its weapon goes. The files here are made up, in MegaMek's shape.
import { beforeAll, describe, expect, it } from "vitest";
import { createCatalog, loadCatalog } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { controlTons, crewOf, energyHeat, engineRating, engineSlots, engineWeight, freeHeatSinks, itemFacts, newVehicleRecord, topRating } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const TW = "total-warfare";
const NOW = "2026-12-07T00:00:00.000Z";
const vehicle = (extra: Partial<VehicleRecord> = {}): VehicleRecord => ({ ...newVehicleRecord({ id: "v", motive: "tracked", tons: 50, cruise: 4 }), rulesLevel: "experimental", year: 3080, ...extra }) as VehicleRecord;
const mounts = (...list: [string, string, number?][]): VehicleMount[] => list.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) }));
const errors = (r: VehicleRecord) => checkVehicle(r, catalog).filter((f) => f.level === "error").map((f) => f.message);
const blk = (text: string) => {
  const made = fromBlk(text, catalog, TW, NOW, () => "id");
  if (!made.ok) throw new Error(made.message);
  return made;
};

describe("the large engines on a combat vehicle (TO:AUE p. 120)", () => {
  it("the large engines on a combat vehicle (TO:AUE p. 120)", () => {
    // are rated up to 500 and weigh the large table's figure, shielded as any fusion engine
    {
      const large = vehicle({ tons: 81, cruise: 5, engine: { type: "large" } });
      expect([engineRating(large), topRating(large)]).toEqual([405, 500]);
      expect(engineWeight(large)).toBe(85); // 56.5 x 1.5 = 84.75, up to the half ton
      expect(engineWeight({ ...large, engine: { type: "large-xl" } })).toBe(43); // 56.5 / 2 = 28.25 -> 28.5; x 1.5 = 42.75 -> 43
      expect(engineWeight({ ...large, engine: { type: "large-ice" } })).toBe(113); // twice the standard, unshielded
    }
    // take the slots and free heat sinks of their smaller kinds
    {
      const of = (type: string) => [engineSlots({ engine: { type } }), freeHeatSinks({ engine: { type } })];
      expect([of("large"), of("large-light"), of("large-xl"), of("large-xl-clan"), of("large-xxl"), of("large-xxl-clan"), of("large-ice")]).toEqual([[1, 10], [2, 10], [3, 10], [2, 10], [5, 10], [3, 10], [1, 0]]);
      expect([of("fission"), of("fuel-cell")]).toEqual([[0, 5], [0, 1]]);
    }
    // are named by the check when a standard engine would need a rating over 400
    {
      expect(errors(vehicle({ tons: 81, cruise: 5 })).some((m) => /no vehicle engine is rated above 400\. A large engine \(Large Fusion, Experimental\) is rated up to 500\./.test(m))).toBe(true);
      expect(errors(vehicle({ tons: 81, cruise: 5, engine: { type: "large" } })).filter((m) => /rated|engine/.test(m))).toEqual([]);
    }
    // are read from MegaMek's file, which writes the smaller kind with a rating over 400
    {
      const made = blk(TANK_BLK.replace("Wheeled", "Tracked").replace("<tonnage>\n30.0", "<tonnage>\n81.0").replace("<engine_type>\n1\n", "<engine_type>\n2\n"));
      expect(made.record.engine.type).toBe("large-xl");
    }
    // are priced from TO:AUE p. 219 and an ICE vehicle pays for every heat sink
    {
      const line = (r: VehicleRecord) => vehicleCost(r, catalog).lines.find((l) => l.label === "Engine")?.cost;
      expect(line(vehicle({ tons: 81, cruise: 5, engine: { type: "large" } }))).toBe((10_000 * 405 * 81) / 75);
      expect(line(vehicle({ tons: 81, cruise: 5, engine: { type: "large-light" } }))).toBe((30_000 * 405 * 81) / 75);
    }
  });
});

describe("vehicular jump jets (TO:AUE pp. 160-161, 223)", () => {
  const jets = (n: number) => vehicle({ tons: 30, cruise: 5, mounts: mounts(["body", "vehicular-jump-jets-is", n]) });
  it("vehicular jump jets (TO:AUE pp. 160-161, 223)", () => {
    // weigh as many 'Mech jump jets as the vehicle has, in one item slot
    {
      expect(itemFacts(jets(3).mounts[0]!, jets(3), catalog)).toMatchObject({ tons: 1.5, slots: 1 });
    }
    // cost 200 x tons x Jump MP squared
    {
      expect(vehicleCost(jets(3), catalog).lines.find((l) => /Jump/i.test(l.label))?.cost).toBe(200 * 30 * 9);
    }
    // are read from MegaMek's one line per jet as one item with its count
    {
      const made = blk(TANK_BLK.replace("<Body Equipment>\n", "<Body Equipment>\nVehicleJumpJet\nVehicleJumpJet\nVehicleJumpJet\n"));
      expect(made.record.mounts.filter((m) => m.equipmentId?.startsWith("vehicular-jump-jets-"))).toMatchObject([{ location: "body", amount: 3 }]);
    }
  });
});

describe("a trailer (TechManual pp. 98-99)", () => {
  const trailer = (engine: string) => vehicle({ motive: "wheeled", tons: 10, cruise: 0, engine: { type: engine }, mounts: mounts(["f", "trailer-hitch-is"]) });
  it("a trailer (TechManual pp. 98-99)", () => {
    // built with no engine has no engine, control systems or crew, and the check accepts its 0 Cruising MP
    {
      const r = trailer("none");
      expect([engineRating(r), engineWeight(r), controlTons(r), crewOf(r)]).toEqual([0, 0, 0, 0]);
      expect(errors(r).filter((m) => /engine|Cruising/.test(m))).toEqual([]);
    }
    // that lists an engine has it at the least rating, with its controls
    {
      const r = trailer("ice");
      expect([engineRating(r), controlTons(r)]).toEqual([10, 0.5]);
      expect(errors(r).filter((m) => /Cruising/.test(m))).toEqual([]);
    }
    // is the only vehicle with no engine
    {
      expect(errors(vehicle({ engine: { type: "none" } }))).toContain("Only a trailer has no engine: a tracked or wheeled vehicle with a trailer hitch and a Cruising MP of 0.");
    }
    // is read from MegaMek's engine code 8
    {
      const made = blk(TANK_BLK.replace("<cruiseMP>\n5\n", "<cruiseMP>\n0\n").replace("<engine_type>\n1\n", "<engine_type>\n8\n").replace("<Front Equipment>\n", "<Front Equipment>\nHitch\n"));
      expect(made.record.engine.type).toBe("none");
      expect([engineWeight(made.record), controlTons(made.record)]).toEqual([0, 0]);
    }
  });
});

describe("heat a vehicle's sinks must take", () => {
  it("heat a vehicle's sinks must take", () => {
    // is a laser's heat less 1 for each laser insulator in its location, to a minimum of 1 (TO:AUE p. 134)
    {
      const heat = (...list: [string, string][]) => energyHeat(vehicle({ mounts: mounts(...list) }), catalog);
      expect(heat(["f", "medium-laser-is"], ["f", "medium-laser-is"], ["f", "laser-insulator-is"])).toBe(5);
      expect(heat(["f", "medium-laser-is"], ["t", "laser-insulator-is"])).toBe(3);
      expect(heat(["f", "small-laser-is"], ["f", "laser-insulator-is"])).toBe(1);
    }
    // holds a Nova CEWS's 2 heat against the sinks, as the unit does not track heat (IO errata v1.21, p. 66)
    {
      const heat = (...list: [string, string][]) => energyHeat(vehicle({ techBase: "clan", mounts: mounts(...list) }), catalog);
      expect(heat(["f", "nova-cews-clan"])).toBe(2);
      expect(heat(["f", "nova-cews-clan"], ["f", "er-medium-laser-clan"])).toBe(7);
    }
    // leaves out the vehicle flamer (TechManual p. 218) and the chemical lasers (TO:AUE p. 131)
    {
      const heat = (id: string) => energyHeat(vehicle({ engine: { type: "ice" }, techBase: "clan", mounts: mounts(["f", id]) }), catalog);
      expect([heat("vehicle-flamer-is"), heat("chemical-laser-medium-clan")]).toEqual([0, 0]);
    }
  });
});

describe("what MegaMek's vehicle file carries besides its items", () => {
  it("reads a Clan armor from armor_tech_level", () => {
    const made = blk(TANK_BLK.replace("<armor>\n", "<armor_type>\n1\n</armor_type>\n\n<armor_tech_level>\n2\n</armor_tech_level>\n\n<armor>\n"));
    expect(made.record.armor.type).toBe("ferro-fibrous-clan");
  });
  it("gives an OmniVehicle's base its fixed turret weight, and keeps it through the import", () => {
    const omni = TANK_BLK.replace("<armor>\n", "<omni>\n1\n</omni>\n\n<baseChassisTurretWeight>\n2.5\n</baseChassisTurretWeight>\n\n<armor>\n");
    expect(blk(omni).record.turretTons).toBe(2.5);
    expect(blk(TANK_BLK.replace("<armor>\n", "<baseChassisTurretWeight>\n2.5\n</baseChassisTurretWeight>\n\n<armor>\n")).record.turretTons).toBeUndefined();
  });
});

describe("ammunition goes where its weapon goes (TechManual p. 341 on: the unit columns are on the weapon's line)", () => {
  it("takes its weapon's units when it names none, and keeps its own or the default otherwise", () => {
    const row = (id: string, kind: EquipmentRow["kind"], units?: EquipmentRow["units"]) => ({ id, name: id, aliases: [], kind, techBase: "inner-sphere", tons: 1, slots: 1, ...(units === undefined ? {} : { units }) }) as unknown as EquipmentRow;
    const made = createCatalog([row("gun-is", "weapon", ["mech", "vehicle"]), row("ammo-gun-is", "ammunition"), row("ammo-lone-is", "ammunition"), row("ammo-kept-is", "ammunition", ["mech"])]);
    expect(["ammo-gun-is", "ammo-lone-is", "ammo-kept-is"].map((id) => made.byId(id)?.units)).toEqual([["mech", "vehicle"], undefined, ["mech"]]);
  });
});
