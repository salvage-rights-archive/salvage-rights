// BattleTech, Second Edition (FASA 1604, 1985) with CityTech (FASA 1608, 1986): CityTech is the edition's second book, and its vehicles are built
// by its own table and steps (pp. 30-33). Figures from `edition-2nd-1985-citytech-1986-audit.md` sections 2.1, 2.3 and 2.9. Plan
// `second-edition-plan.md`, task 3.
import { beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { listedLevel, rulesetOf } from "../data/rulesets";
import type { MotiveId } from "../data/vehicle";
import { motiveOf } from "../data/vehicle";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord } from "./fixtures";
import { checkVehicle } from "./vehicle/checks";
import { armorPointsFor, baseRating, controlTons, structurePoints, suspensionFactor, turretTons } from "./vehicle/vehicle";
import { vehicleCost } from "./vehicle/cost";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { newVehicleRecord } from "./vehicle/vehicle";

const EDITION = "second-edition";
const BOOK = "BattleTech (Second Edition)";
const CITYTECH = "CityTech";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const rules = () => rulesetOf(EDITION).rules?.vehicle;
const mountOf = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: equipmentId, location });

/** A vehicle of CityTech, with no year and no rules level (the book dates nothing and marks none). */
function build(fields: { motive: MotiveId; tons: number; cruise: number } & Partial<Omit<VehicleRecord, "mounts">>, mounts: VehicleMount[] = []): VehicleRecord {
  const base = newVehicleRecord({ editionId: EDITION, motive: fields.motive, tons: fields.tons, cruise: fields.cruise, year: null, rulesLevel: "standard" });
  return { ...base, ...fields, mounts };
}
const findings = (record: VehicleRecord) => checkVehicle(record, catalog);

describe("CityTech's vehicles and the missing price", () => {
  it("have no price at all: no later book's cost table prices them", () => {
    const cost = vehicleCost(build({ motive: "tracked", tons: 60, cruise: 3 }), catalog);
    expect(cost.none).toBe(true);
    expect(cost.lines).toEqual([]);
    expect(cost.unpriced).toEqual([]);
  });
});

describe("CityTech, the Second Edition's second book", () => {
  it("names CityTech beside the 1985 book and prints its vehicle tables and rules", () => {
    {
      // is named beside the 1985 book, and its vehicles cite it, not the 1985 book
      const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
      expect(edition?.books.map((row) => [row.role, row.title, row.printing])).toEqual([
        ["play", BOOK, "FASA 1604, 1985"],
        ["construction", BOOK, "FASA 1604, 1985"],
        ["companion", CITYTECH, "FASA 1608, 1986"],
      ]);
      // The type check names the book a finding rests on: a VTOL is not in CityTech's table of three types.
      const vtol = findings(build({ motive: "vtol", tons: 20, cruise: 3 }));
      expect(vtol.find((finding) => finding.check === "type")?.cite).toEqual({ book: CITYTECH, page: 30 });
      // A 'Mech finding still cites the 1985 book.
      const mech = runChecks(
        { ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 30 }), mounts: [] },
        catalog,
      );
      expect(mech.some((finding) => finding.cite?.book === BOOK)).toBe(true);
      expect(mech.some((finding) => finding.cite?.book === CITYTECH)).toBe(false);
    }
    {
      // builds the table's three types, each at the weight its row allows (p. 30)
      expect(rules()?.motives).toEqual(["tracked", "wheeled", "hover"]);
      expect((rules()?.motives ?? []).map((id) => motiveOf(id)?.maxTons)).toEqual([100, 80, 50]);
    }
    {
      // prints the table's suspension factors and a hover's lift bands (p. 30)
      const factor = (motive: string, tons: number) => suspensionFactor({ motive, tons, editionId: EDITION });
      expect([factor("tracked", 50), factor("wheeled", 50)]).toEqual([0, 20]);
      expect([factor("hover", 10), factor("hover", 20), factor("hover", 30), factor("hover", 40), factor("hover", 50)]).toEqual([40, 85, 130, 175, 235]);
    }
    {
      // rates an engine at tonnage x cruising speed less the factor (pp. 30-31)
      // A 25-ton hovercraft at Cruising 10: 250 less the 21-30 ton factor 130.
      expect(baseRating(build({ motive: "hover", tons: 25, cruise: 10 }))).toBe(120);
    }
    {
      // takes 5 percent of the tonnage in controls, a structure box for each 10 tons and sixteen armor points a ton (p. 32)
      expect([controlTons(build({ motive: "tracked", tons: 50, cruise: 5 })), controlTons(build({ motive: "tracked", tons: 30, cruise: 5 }))]).toEqual([2.5, 1.5]);
      expect([structurePoints(build({ motive: "tracked", tons: 50, cruise: 5 })), structurePoints(build({ motive: "tracked", tons: 30, cruise: 5 }))]).toEqual([5, 3]);
      expect([armorPointsFor("standard", 6, EDITION), armorPointsFor("standard", 0.5, EDITION)]).toEqual([96, 8]);
    }
    {
      // weighs a turret at a tenth of its weapons (p. 32)
      expect(turretTons(build({ motive: "tracked", tons: 50, cruise: 5, turret: true }, [mountOf("lrm", "lrm-20-is", "t"), mountOf("bin", "ammo-lrm-20-is", "body")]), catalog)).toBe(1);
    }
    {
      // asks a ton of ammunition for each launcher and a whole ton for the machine gun (p. 32)
      expect(rules()?.ammoLot).toEqual({ tons: 1, machineGunTons: 1, page: 32 });
      const bin = { ...mountOf("bin", "ammo-lrm-5-is", "body"), tons: 1 };
      const two = build({ motive: "tracked", tons: 30, cruise: 4 }, [mountOf("l1", "lrm-5-is", "f"), mountOf("l2", "lrm-5-is", "f"), bin]);
      expect(findings(two).filter((finding) => finding.check === "minimum-ammo")).toHaveLength(1);
      const one = build({ motive: "tracked", tons: 30, cruise: 4 }, [mountOf("l1", "lrm-5-is", "f"), bin]);
      expect(findings(one).filter((finding) => finding.check === "minimum-ammo")).toEqual([]);
    }
  });

  it("prints the placement, engines, autocannon and flamer of CityTech", () => {
    {
      // prints where each type may go, in its own words (p. 30)
      const said = (motive: MotiveId) => findings(build({ motive, tons: 20, cruise: 3 })).filter((finding) => finding.check === "table-limits" && finding.level === "note");
      expect(said("tracked").map((finding) => finding.cite)).toEqual([{ book: CITYTECH, page: 30 }]);
      expect(said("tracked")[0]?.message).toContain("heavy woods or water");
      expect(said("wheeled")[0]?.message).toContain("rough");
      expect(said("hover")[0]?.message).toContain("light or heavy woods");
    }
    {
      // offers internal combustion and the standard fusion engine, standard armor alone, and no OmniVehicle (pp. 31-32)
      expect(rules()?.engines).toEqual(["ice", "standard"]);
      expect(rules()?.armor).toEqual(["standard"]);
      expect(rules()?.omni).toBeUndefined();
      expect(rules()?.checkPages).toMatchObject({ type: 30, weight: 30, engine: 31, armor: 32, heat: 32, turret: 32, "minimum-ammo": 32 });
    }
    {
      // lists CityTech's three autocannon with their bins, in CityTech's pages (p. 34)
      for (const id of ["ac-2-is", "ac-10-is", "ac-20-is", "ammo-ac-2-is", "ammo-ac-10-is", "ammo-ac-20-is"]) {
        expect([id, listedLevel("equipment", id, rulesetOf(EDITION))], id).toEqual([id, { level: "standard", book: CITYTECH, page: 34 }]);
      }
    }
    {
      // weighs the vehicle flamer at the half ton CityTech prints, and the 1987 Manual too (its 5 is a misprint, corrected from the original print)
      expect([catalog.rowFor("vehicle-flamer-is", EDITION)?.tons, catalog.rowFor("vehicle-flamer-is", "manual-1987")?.tons]).toEqual([0.5, 0.5]);
    }
  });

});
