// BattleTech Compendium: The Rules of Warfare: vehicles are built from its own Vehicle Table and steps (pp. 107-109), which equal the 1998
// book's. The table's seven rows (p. 108), the hover example (p. 107), the item limits (p. 109), the Vedette's sheet (p. 109) and the three
// CityTech vehicles (CT s.14.3) are the anchors. Figures from `rules-of-warfare-audit-A.md` rows 6, 11, 13-16 and s.4, audit B s.6 and
// `edition-citytech-2nd-1994-audit.md` s.14.3. Plan `rules-of-warfare-plan.md`, task 6.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { MotiveId } from "../data/vehicle";
import { motiveOf } from "../data/vehicle";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { vedette } from "./master-rules-1998-fixtures";
import { engineChoices } from "./vehicle/availability";
import { checkVehicle } from "./vehicle/checks";
import { vehicleAllowed } from "./vehicle/omni";
import { armorPointsFor, baseRating, baseSlots, controlTons, engineRating, engineWeight, newVehicleRecord, slotTally, structureTons, suspensionFactor, turretTons, vehicleTally } from "./vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";

const ROW = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const rules = () => rulesetOf(ROW).rules?.vehicle;
const mountOf = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: equipmentId, location });

/** A vehicle of this book, with no year and no rules level (the book dates nothing). */
function build(fields: { motive: MotiveId; tons: number; cruise: number } & Partial<Omit<VehicleRecord, "mounts">>, mounts: VehicleMount[] = []): VehicleRecord {
  const base = newVehicleRecord({ editionId: ROW, motive: fields.motive, tons: fields.tons, cruise: fields.cruise, year: null, rulesLevel: "standard" });
  return { ...base, ...fields, mounts };
}
const findings = (record: VehicleRecord): Finding[] => checkVehicle(record, catalog);
const errors = (record: VehicleRecord) => findings(record).filter((f) => f.level === "error");
const said = (record: VehicleRecord, check: string) => findings(record).filter((f) => f.check === check);

/** The Condor of CT s.14.3: 50 t hover, 8 / 12, 165 ICE, two medium lasers and an AC/5 in the turret, 96 points: 30 / 15-15 / 14 / 22. */
const condor = () =>
  build(
    {
      motive: "hover", tons: 50, cruise: 8, engine: { type: "ice" }, heatSinks: { count: 6 }, turret: true,
      armor: { type: "standard", tons: 6, points: { f: 30, l: 15, r: 15, b: 14, t: 22 } },
    },
    [mountOf("ml1", "medium-laser-is", "t"), mountOf("ml2", "medium-laser-is", "t"), mountOf("ac5", "ac-5-is", "t"), mountOf("ac5-ammo", "ammo-ac-5-is", "body"), mountOf("mg", "machine-gun-is", "f"), { ...mountOf("mg-ammo", "ammo-machine-gun-is", "body"), amount: 0.5 }],
  );

/** The Hetzer of CT s.14.3: 40 t wheeled, 4 / 6, 140 ICE, an AC/20 in the front, 96 points: 30 / 22-22 / 22. */
const hetzer = () =>
  build(
    { motive: "wheeled", tons: 40, cruise: 4, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 6, points: { f: 30, l: 22, r: 22, b: 22 } } },
    [mountOf("ac20", "ac-20-is", "f"), { ...mountOf("ac20-ammo", "ammo-ac-20-is", "body"), amount: 4 }],
  );

/** The Demolisher of CT s.14.3: 80 t tracked, 3 / 5, 240 ICE, two AC/20 in a 3 t turret, 160 points: 40 / 30-30 / 20 / 40. */
const demolisher = () =>
  build(
    {
      motive: "tracked", tons: 80, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, turret: true,
      armor: { type: "standard", tons: 10, points: { f: 40, l: 30, r: 30, b: 20, t: 40 } },
    },
    [mountOf("ac201", "ac-20-is", "t"), mountOf("ac202", "ac-20-is", "t"), { ...mountOf("ac20-ammo", "ammo-ac-20-is", "body"), amount: 4 }],
  );

describe("the Rules of Warfare's Vehicle Table (p. 108)", () => {
  it("prints the Vehicle Table and rates its examples", () => {
    {
      // has the book's seven motive types and no WiGE
      expect(rules()?.motives).toEqual(["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"]);
      expect(rules()?.motives).not.toContain("wige");
      expect((rules()?.motives ?? []).map((id) => motiveOf(id)?.maxTons)).toEqual([100, 80, 50, 100, 300, 300, 30]);
    }
    {
      // prints the suspension factors the table prints, at the band each weight falls in
      // Tracked has none; wheeled 20; hover 40, 85, 130, 175, 235 up to 10, 20, 30, 40 and 50 tons; hydrofoil 60 to 480; naval
      // and submarine 30; VTOL 50, 95, 140.
      const factor = (motive: string, tons: number) => suspensionFactor({ motive, tons });
      expect([factor("tracked", 50), factor("wheeled", 50), factor("naval", 300), factor("submarine", 300)]).toEqual([0, 20, 30, 30]);
      expect([factor("hover", 10), factor("hover", 20), factor("hover", 30), factor("hover", 40), factor("hover", 50)]).toEqual([40, 85, 130, 175, 235]);
      expect([factor("hydrofoil", 10), factor("hydrofoil", 100), factor("vtol", 30)]).toEqual([60, 480, 140]);
    }
    {
      // rates the book's own hover example at 120, with its printed 110 the slip
      // p. 107: a 25-ton hovercraft at Cruising 10 is 250 less the 21-30 ton factor 130, so 120; the page prints 110 on the same line.
      const hover = build({ motive: "hover", tons: 25, cruise: 10 });
      expect(baseRating(hover)).toBe(120);
      expect(engineRating(hover)).toBe(120);
    }
    {
      // rates the four readout vehicles as their formulas do
      expect([engineRating(vedette({ editionId: ROW })), engineRating(condor()), engineRating(hetzer()), engineRating(demolisher())]).toEqual([250, 165, 140, 240]);
    }
    {
      // limits a vehicle to 5 items plus 1 for every 5 full tons
      expect([baseSlots({ tons: 22 }), baseSlots({ tons: 75 })]).toEqual([9, 20]);
    }
  });

});

describe("the Vedette of the book's own sheet (p. 109)", () => {
  it("builds the book's own vehicles", () => {
    {
      // weighs 50 tons with the turret at the rule's 1.0 ton
      const tank = vedette({ editionId: ROW });
      expect(engineWeight(tank)).toBe(25);
      expect([controlTons(tank), structureTons(tank), turretTons(tank, catalog)]).toEqual([2.5, 5, 1]);
      expect(armorPointsFor("standard", 6, ROW)).toBe(96);
      expect(vehicleTally(tank, catalog).total).toBe(50);
      expect(errors(tank)).toEqual([]);
    }
    {
      // builds the Condor to 49.7 tons, its printed 0.3 ton shortfall a note
      const tank = condor();
      expect(engineWeight(tank)).toBe(12);
      expect(vehicleTally(tank, catalog).total).toBe(49.7);
      expect(errors(tank)).toEqual([]);
      // The book says only that the total may not exceed the tonnage (p. 107): the 0.3 tons are a note, never an error.
      expect(said(tank, "weight").map((f) => f.level)).toEqual(["note"]);
      expect(rules()?.checkPages.weight).toBe(107);
    }
    {
      // builds the Hetzer to 40 tons and the Demolisher to 80, both clean
      expect(vehicleTally(hetzer(), catalog).total).toBe(40);
      expect(vehicleTally(demolisher(), catalog).total).toBe(80);
      expect(errors(hetzer())).toEqual([]);
      expect(errors(demolisher())).toEqual([]);
    }
  });
});

describe("the engines and armor the book builds vehicles with (pp. 108, 116, 122)", () => {
  it("offers the engines and armor the book builds vehicles with, and its restrictions", () => {
    {
      // offers internal combustion and the standard, XL and Clan XL engines, and no Light engine
      expect(rules()?.engines).toEqual(["ice", "standard", "xl", "xl-clan"]);
      expect(rules()?.engineShare).toEqual({ xl: 0.5, "xl-clan": 0.5 });
      expect(engineChoices(vedette({ editionId: ROW })).map(([id]) => id)).toEqual(["ice", "standard", "xl"]);
    }
    {
      // offers standard and ferro-fibrous armor, the ferro taking 2 items for the Inner Sphere and 1 for the Clan
      expect(rules()?.armor).toEqual(["standard", "ferro-fibrous", "ferro-fibrous-clan"]);
    }
    {
      // counts the vehicle flamer as a ballistic weapon, so an ICE vehicle needs no sinks for it
      expect(rules()?.ballistic).toEqual(["vehicle-flamer"]);
      const flamer = build(
        { motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 2, points: { f: 10, l: 5, r: 5, b: 5 } } },
        [mountOf("vf", "vehicle-flamer-is", "f"), mountOf("vf-ammo", "ammo-vehicle-flamer-is", "body")],
      );
      expect(said(flamer, "heat").filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // bars the double heat sink from a vehicle (p. 117)
      const tank = build(
        { motive: "tracked", tons: 20, cruise: 3, engine: { type: "standard" }, heatSinks: { count: 10 }, armor: { type: "standard", tons: 2, points: { f: 10, l: 5, r: 5, b: 5 } } },
        [mountOf("dhs", "double-heat-sink-is", "f")],
      );
      expect(errors(tank).map((f) => f.message).join(" ")).toMatch(/BattleMechs only/);
    }
    {
      // counts an Artemis IV as one item, however many launchers it serves (ruling 33)
      const tank = build(
        { motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 2, points: { f: 10, l: 5, r: 5, b: 5 } } },
        [mountOf("l1", "lrm-5-is", "f"), mountOf("l2", "lrm-5-is", "f"), mountOf("a", "artemis-iv-is", "f"), mountOf("ammo", "ammo-lrm-5-is", "body")],
      );
      // Two launchers, the Artemis and the one ammunition class: four items, none of them doubled.
      expect(slotTally(tank, catalog).used).toBe(4);
    }
    {
      // refuses an OmniVehicle: the book has no OmniVehicle rules
      expect(rules()?.omni).toBeUndefined();
      const refused = vehicleAllowed({ motive: "tracked", editionId: ROW });
      expect(refused.ok).toBe(false);
      expect(refused.ok ? {} : refused.why).toMatch(/OmniVehicle/);
      // The Vehicle Table is where the book lists the types a vehicle may be; it has no OmniVehicle rule to cite.
      expect(refused.ok ? {} : refused.cite).toEqual({ book: BOOK, page: 108 });
    }
  });

});
