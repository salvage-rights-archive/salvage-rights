// The BattleTech Manual (FASA 1626, 1987): the seven vehicles of its Vehicle Table (pp. 80-81) and the steps that build them. Figures from
// `edition-manual-1987-audit.md` section 6. Plan `manual-1987-plan.md`, task 3.
import { beforeAll, describe, expect } from "vitest";
import { LEGACY_EDITIONS, offeredEditions } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import type { MotiveId } from "../data/vehicle";
import { motiveOf } from "../data/vehicle";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { checkVehicle } from "./vehicle/checks";
import { engineChoices } from "./vehicle/availability";
import { amplifierTons, armorPointsFor, baseRating, controlTons, engineRating, engineWeight, liftTons, newVehicleRecord, structurePoints, structureTons, suspensionFactor, turretTons } from "./vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { eachRow } from "./each-row";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const rules = () => rulesetOf(EDITION).rules?.vehicle;
const mountOf = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: equipmentId, location });

/** A vehicle of this book, with no year and no rules level (the book dates nothing and marks none). */
function build(fields: { motive: MotiveId; tons: number; cruise: number } & Partial<Omit<VehicleRecord, "mounts">>, mounts: VehicleMount[] = []): VehicleRecord {
  const base = newVehicleRecord({ editionId: EDITION, motive: fields.motive, tons: fields.tons, cruise: fields.cruise, year: null, rulesLevel: "standard" });
  return { ...base, ...fields, mounts };
}
const findings = (record: VehicleRecord) => checkVehicle(record, catalog);
const errors = (record: VehicleRecord) => findings(record).filter((finding) => finding.level === "error");

describe("the Manual's Vehicle Table (pp. 80-81)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["has the book's seven motive types, each with the weight its row allows", () => {
      expect(rules()?.motives).toEqual(["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"]);
      expect((rules()?.motives ?? []).map((id) => motiveOf(id)?.maxTons)).toEqual([100, 80, 50, 100, 300, 300, 30]);
    }],

    ["prints the table's suspension and lift factors, at the weight band each falls in", () => {
      const factor = (motive: string, tons: number) => suspensionFactor({ motive, tons, editionId: EDITION });
      expect([factor("tracked", 50), factor("wheeled", 50), factor("naval", 300), factor("submarine", 300)]).toEqual([0, 20, 30, 30]);
      expect([factor("hover", 10), factor("hover", 20), factor("hover", 30), factor("hover", 40), factor("hover", 50)]).toEqual([40, 85, 130, 175, 235]);
      expect([factor("hydrofoil", 10), factor("hydrofoil", 100), factor("vtol", 30)]).toEqual([60, 480, 140]);
    }],

    ["rates an engine at tonnage x cruising speed less the factor (p. 80)", () => {
      // A 25-ton hovercraft at Cruising 10: 250 less the 21-30 ton factor 130.
      const hover = build({ motive: "hover", tons: 25, cruise: 10 });
      expect(baseRating(hover)).toBe(120);
      expect(engineRating(hover)).toBe(120);
    }],

    ["weighs an ICE at twice its fusion plant, and a fusion plant with its shielding (p. 80)", () => {
      // A 50-ton tracked vehicle at Cruising 5 has a 250 engine: 12.5 tons in the table, 18.75 shielded (19, rounded up to the half ton), 25 as an
      // ICE plant.
      expect(engineWeight(build({ motive: "tracked", tons: 50, cruise: 5, engine: { type: "standard" } }))).toBe(19);
      expect(engineWeight(build({ motive: "tracked", tons: 50, cruise: 5, engine: { type: "ice" } }))).toBe(25);
    }],

    ["takes 5 percent of the tonnage in controls and one structure box for each 10 tons (pp. 80-81)", () => {
      expect([controlTons(build({ motive: "tracked", tons: 50, cruise: 5 })), controlTons(build({ motive: "tracked", tons: 30, cruise: 5 }))]).toEqual([2.5, 1.5]);
      expect([structurePoints(build({ motive: "tracked", tons: 50, cruise: 5 })), structurePoints(build({ motive: "tracked", tons: 30, cruise: 5 }))]).toEqual([5, 3]);
      expect(structureTons(build({ motive: "tracked", tons: 50, cruise: 5 }))).toBe(5);
    }],

    ["buys armor sixteen points a ton, and holds a rotor to two points (p. 81)", () => {
      expect([armorPointsFor("standard", 6, EDITION), armorPointsFor("standard", 0.5, EDITION)]).toEqual([96, 8]);
      const vtol = build(
        { motive: "vtol", tons: 30, cruise: 5, armor: { type: "standard", tons: 1, points: { f: 6, l: 3, r: 3, b: 3, rot: 3 } } },
      );
      const rotor = errors(vtol).filter((finding) => finding.message.includes("rotor"));
      expect(rotor.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 81 }]);
    }],

    ["fits power amplifiers a ton for each 10 tons of energy weapons (p. 81)", () => {
      // An ICE vehicle with a 7-ton PPC needs one ton of amplifiers; the machine gun's vehicle flamer does not count.
      const tank = build({ motive: "tracked", tons: 20, cruise: 4, engine: { type: "ice" } }, [mountOf("ppc", "ppc-is", "f"), mountOf("ammo", "ammo-machine-gun-is", "body")]);
      expect(amplifierTons(tank, catalog)).toBe(1);
    }],

    ["weighs a turret at a tenth of its weapons, and bars one from a VTOL (p. 81)", () => {
      expect(turretTons(build({ motive: "tracked", tons: 50, cruise: 5, turret: true }, [mountOf("lrm", "lrm-20-is", "t"), mountOf("bin", "ammo-lrm-20-is", "body")]), catalog)).toBe(1);
      const vtol = build({ motive: "vtol", tons: 30, cruise: 5, turret: true });
      expect(findings(vtol).some((finding) => /turret/i.test(finding.message))).toBe(true);
    }],

    ["gives a hover, a hydrofoil, a submarine and a VTOL their lift or diving equipment (pp. 80-81)", () => {
      expect([
        liftTons(build({ motive: "hover", tons: 50, cruise: 5 })),
        liftTons(build({ motive: "hydrofoil", tons: 100, cruise: 5 })),
        liftTons(build({ motive: "submarine", tons: 300, cruise: 3 })),
        liftTons(build({ motive: "vtol", tons: 30, cruise: 5 })),
      ]).toEqual([5, 10, 30, 3]);
    }],

    ["prints where each type may go, as a note on the unit (pp. 80-81)", () => {
      // Tracked: no heavy woods or water; wheeled: no rough, light or heavy woods or water; hover: no light or heavy woods; the water
      // craft: depth 1 or deeper water only; the VTOL's row prints none.
      const said = (motive: MotiveId) => findings(build({ motive, tons: 20, cruise: 3 })).filter((finding) => finding.check === "table-limits" && finding.level === "note");
      expect(said("tracked").map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 80 }]);
      expect(said("tracked")[0]?.message).toContain("heavy woods or water");
      expect(said("wheeled")[0]?.message).toContain("rough terrain");
      expect(said("hover")[0]?.message).toContain("light or heavy woods");
      expect(said("submarine")[0]?.message).toContain("depth 1 or deeper");
      expect(said("vtol")).toEqual([]);
    }],

    ["weighs a hovercraft's engine at a fifth of the craft, the table's least (p. 80)", () => {
      // A 15 engine would weigh a couple of tons; the craft weighs it at the 10 tons its 20 percent asks for, and a larger engine at its own weight.
      const weight = (cruise: number) => engineWeight(build({ motive: "hover", tons: 50, cruise, engine: { type: "standard" } }));
      expect(weight(5)).toBe(10);
      expect(weight(12)).toBeGreaterThan(10);
    }],

    ["offers internal combustion and the standard fusion engine, standard armor alone, and no OmniVehicle (pp. 80-81)", () => {
      expect(rules()?.engines).toEqual(["ice", "standard"]);
      expect(rules()?.armor).toEqual(["standard"]);
      expect(rules()?.omni).toBeUndefined();
      expect(engineChoices(build({ motive: "tracked", tons: 50, cruise: 5 })).map(([id]) => id)).toEqual(["ice", "standard"]);
    }],

    ["cites each finding to the book's own pages", () => {
      expect(rules()?.checkPages).toMatchObject({ type: 80, weight: 80, engine: 80, armor: 81, heat: 81, turret: 81, "minimum-ammo": 79 });
      expect(rulesetOf(EDITION).rules?.typePages.vehicle).toBe(80);
    }],

    ["offers the vehicle beside the BattleMech, both ready", () => {
      const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
      expect(edition?.unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["vehicle", true], ["infantry", true]]);
      expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    }],
  ])("the Manual's Vehicle Table (pp. 80-81): %s", (_name, run) => run());
});
