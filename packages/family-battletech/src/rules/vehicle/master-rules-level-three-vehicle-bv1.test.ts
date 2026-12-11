// Battle Value 1 of a combat vehicle with the Level Three rules of Maximum Tech, Revised (FanPro 35013) printed p. 92 (plan 9, task 12): the special additions and what each does to the steps of the Master Rules
// system (pp. 154-155), each with its arithmetic. The base is the Master Rules vehicle BV; a vehicle with none of these items values exactly as before. Trailers (p. 92, a rig of several units) are out of scope.
import { beforeAll, describe, expect, it } from "vitest";
import { VEHICLE_TYPE_MODIFIER } from "../../data/bv1";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { speedFactor1 } from "../bv1";
import { vehicleBattleValue1 } from "./bv1";
import { armorLocations, newVehicleRecord } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Spec = [location: string, id: string, amount?: number];
/** A 20-ton vehicle at Cruising 3 (flank 5), 10 armor points a side and no weapons, by default. */
function tank(motive: string, mounts: Spec[] = [], patch: Partial<VehicleRecord> = {}, level: VehicleRecord["rulesLevel"] = "experimental"): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId: MR, motive: motive as "tracked", tons: 20, cruise: 3, year: null, rulesLevel: level });
  const record = { ...base, ...patch, mounts: mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) })) };
  for (const loc of armorLocations(record)) record.armor.points[loc] = loc === "rot" ? 2 : 10;
  return record;
}
const bv = (record: VehicleRecord) => vehicleBattleValue1(record, catalog);
const line = (record: VehicleRecord, label: string) => bv(record).lines.find((l) => l.label === label)?.value;

// The bare tracked vehicle (p. 154): armor 40 x 1 = 40; structure 20 / 10 = 2 in each of 4 locations = 8, half of it 4; (40 + 4) x 0.8 (tracked) x 1.2 (flank 5, Target Movement Modifier +2) = 42.24; no weapons, so 0 offensive.
const BARE = 42.24;
describe("the bare vehicle", () => {
  it("is 42.24 and 42", () => {
    expect([bv(tank("tracked")).defensive, bv(tank("tracked")).total]).toEqual([BARE, 42]);
  });
});

describe("additions to the Base Weapon Rating (p. 92)", () => {
  it("additions to the Base Weapon Rating (p. 92)", () => {
    // adds 2 for each additional crew member, before the speed factor: two crew are 4
    {
      // Weapons, ammunition and equipment 4 x speed factor 1.00 (5 MP) = 4; 42.24 + 4 = 46.24, 46.
      const crewed = tank("tracked", [["body", "additional-crew-is"], ["body", "additional-crew-is"]]);
      expect(line(crewed, "Weapons, ammunition and equipment")).toBe(4);
      expect([bv(crewed).offensive, bv(crewed).total]).toEqual([4, 46]);
    }
    // adds 10 for a VTOL's mast mount
    {
      const plain = tank("vtol", [], { cruise: 8, tons: 10 });
      const masted = tank("vtol", [["body", "vtol-mast-mount-is"]], { cruise: 8, tons: 10 });
      expect((line(masted, "Weapons, ammunition and equipment") ?? 0) - (line(plain, "Weapons, ammunition and equipment") ?? 0)).toBe(10);
    }
  });
});

describe("additions to the Defensive Battle Rating (p. 92)", () => {
  it("additions to the Defensive Battle Rating (p. 92)", () => {
    // adds 10 for a bulldozer blade, before the type and movement factors: (44 + 10) x 0.96 = 51.84
    {
      expect([bv(tank("tracked", [["f", "bulldozer-is"]])).defensive, bv(tank("tracked", [["f", "bulldozer-is"]])).total]).toEqual([51.84, 52]);
    }
    // adds 30 for a minesweeper: (44 + 30) x 0.96 = 71.04
    {
      expect(bv(tank("tracked", [["f", "minesweeper-is"]])).defensive).toBe(71.04);
    }
    // adds 15 for each coolant system: (44 + 15) x 0.96 = 56.64
    {
      expect(bv(tank("tracked", [["b", "coolant-system-is"]])).defensive).toBe(56.64);
    }
    // adds 5, 10 or 20 for a bridgelayer's light, medium or heavy bridge, after the factors: 42.24 + 10 = 52.24
    {
      const at = (id: string) => bv(tank("tracked", [["f", id]])).defensive;
      expect([at("bridgelayer-light-is"), at("bridgelayer-medium-is"), at("bridgelayer-heavy-is")]).toEqual([47.24, 52.24, 62.24]);
    }
  });
});

describe("additions to the Vehicle Type Modifier (p. 92)", () => {
  it("adds 0.1 for amphibious equipment and 0.05 for a dune buggy or a snowmobile: (44) x 0.9 x 1.2 = 47.52 for the amphibious tank", () => {
    const tracked = VEHICLE_TYPE_MODIFIER.values["tracked"] ?? 0;
    const wheeled = VEHICLE_TYPE_MODIFIER.values["wheeled"] ?? 0;
    expect(line(tank("tracked", [["motive", "amphibious-equipment-is"]]), "Vehicle type modifier")).toBeCloseTo(tracked + 0.1, 6);
    expect(line(tank("wheeled", [["motive", "dune-buggy-equipment-is"]]), "Vehicle type modifier")).toBeCloseTo(wheeled + 0.05, 6);
    expect(line(tank("tracked", [["motive", "snowmobile-equipment-is"]]), "Vehicle type modifier")).toBeCloseTo(tracked + 0.05, 6);
    expect(bv(tank("tracked", [["motive", "amphibious-equipment-is"]])).defensive).toBeCloseTo(44 * (tracked + 0.1) * 1.2, 6);
  });
});

describe("movement (p. 92)", () => {
  it("adds the jump MP to the flank MP for the speed factor: flank 5 and 2 jets make 7", () => {
    const jumper = tank("tracked", [["l", "vehicle-jump-jets-is", 2]]);
    expect(line(jumper, "Speed factor")).toBe(speedFactor1(7));
    expect(bv(jumper).lines.find((l) => l.label === "Speed factor")?.note).toBe("7 MP, flanking and jumping");
    expect(line(tank("tracked"), "Speed factor")).toBe(speedFactor1(5));
  });
});

describe("what falls to its side, and what counts nothing", () => {
  it("what falls to its side, and what counts nothing", () => {
    // shows a mobile HQ's 100 or 200 as a note, not in the figure, with its page: 3 to 6 tons is a field HQ, 7 or more a mobile HQ
    {
      const basic = bv(tank("tracked", [["b", "mobile-hq-is", 4]]));
      const advanced = bv(tank("tracked", [["b", "mobile-hq-is", 7]]));
      expect(basic.total).toBe(42);
      expect((basic.noBv ?? []).join(" ")).toMatch(/its side adds 100/);
      expect((advanced.noBv ?? []).join(" ")).toMatch(/its side adds 200/);
      expect((advanced.noBv ?? []).join(" ")).toContain("Maximum Tech, Revised p. 92");
    }
    // counts every other Level Three item that has no rule as nothing, and says p. 90 gives it none (the supercharger has a rule, p. 91, and CASE II is for Mechs alone, p. 77: neither is one of these)
    {
      for (const id of ["mash-core-unit-is", "drone-remote-equipment-is", "drone-sensor-equipment-is"]) {
        const found = bv(tank("tracked", [id.startsWith("drone-sensor") ? ["body", id, 0.5] : ["body", id]]));
        expect([id, found.unvalued]).toEqual([id, []]);
        expect([id, (found.noBv ?? []).some((n) => /Maximum Tech, Revised p\. 90/.test(n))]).toEqual([id, true]);
        expect([id, found.total]).toEqual([id, 42]);
      }
    }
    // leaves a Level Two vehicle as it was
    {
      expect(bv(tank("tracked", [], {}, "standard")).total).toBe(42);
    }
  });
});
