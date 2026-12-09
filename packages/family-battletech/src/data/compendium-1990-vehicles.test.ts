// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990): the seven vehicles its Vehicle Table and ten construction steps build
// (pp. 123-125), the figures those steps print, the rules it does not print (no item limit, no armor cap) and its costs (p. 130).
// Figures from `edition-compendium-1990-audit.md` section 4.2 and the yardstick audits. Plan `compendium-1990-plan.md`, task 3.
import { beforeAll, describe, expect, it } from "vitest";
import { offeredEditions } from "./editions";
import { rulesetOf } from "./rulesets";
import { motiveOf } from "./vehicle";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { checkVehicle } from "../rules/vehicle/checks";
import { vehicleCost } from "../rules/vehicle/cost";
import { vehicleAllowed } from "../rules/vehicle/omni";
import {
  amplifierTons,
  armorLimit,
  armorLocations,
  armorPointsFor,
  baseRating,
  controlTons,
  engineRating,
  engineWeight,
  liftTons,
  maxArmorPoints,
  newVehicleRecord,
  structurePoints,
  structureTons,
  suspensionFactor,
  turretTons,
} from "../rules/vehicle/vehicle";
import type { MotiveId, VehicleMount, VehicleRecord } from "../rules/vehicle/vehicle";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const rules = () => rulesetOf(EDITION).rules?.vehicle;
const mountOf = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: equipmentId, location });

/** A vehicle of this book, with no year and no rules level (the book dates nothing). */
function build(fields: { motive: string; tons: number; cruise?: number } & Partial<Omit<VehicleRecord, "mounts">>, mounts: VehicleMount[] = []): VehicleRecord {
  const base = newVehicleRecord({ editionId: EDITION, motive: fields.motive as MotiveId, tons: fields.tons, cruise: fields.cruise ?? 4, year: null, rulesLevel: "standard" });
  return { ...base, ...fields, mounts };
}
const findings = (record: VehicleRecord) => checkVehicle(record, catalog);

describe("the Compendium's Vehicle Table and steps (pp. 123-125)", () => {
  it("has the book's seven motive types and no WiGE (p. 124)", () => {
    expect(rules()?.motives).toEqual(["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"]);
    expect(rules()?.motives).not.toContain("wige");
    expect((rules()?.motives ?? []).map((id) => motiveOf(id)?.maxTons)).toEqual([100, 80, 50, 100, 300, 300, 30]);
  });

  it("prints the suspension factors its table prints, at the band each weight falls in (p. 124)", () => {
    const factor = (motive: string, tons: number) => suspensionFactor({ motive, tons });
    expect([factor("tracked", 50), factor("wheeled", 50), factor("naval", 300), factor("submarine", 300)]).toEqual([0, 20, 30, 30]);
    expect([factor("hover", 10), factor("hover", 20), factor("hover", 30), factor("hover", 40), factor("hover", 50)]).toEqual([40, 85, 130, 175, 235]);
    expect([factor("hydrofoil", 10), factor("hydrofoil", 100), factor("vtol", 30)]).toEqual([60, 480, 140]);
  });

  it("rates the engine as tonnage x Cruising MP less the factor, rounds to five and holds 10 to 400 (p. 123)", () => {
    // The table's 25-ton hovercraft at Cruising 10: 250 less the 21-30 ton factor 130, so 120.
    expect(engineRating(build({ motive: "hover", tons: 25, cruise: 10 }))).toBe(120);
    expect(baseRating(build({ motive: "hover", tons: 25, cruise: 10 }))).toBe(120);
    expect(engineRating(build({ motive: "tracked", tons: 50, cruise: 5 }))).toBe(250);
    expect(engineRating(build({ motive: "tracked", tons: 5, cruise: 1 }))).toBe(10);
  });

  it("weighs ICE twice the plant, a fusion engine one and a half times it and an XL half of that (pp. 123-124)", () => {
    const tank = (engine: string) => build({ motive: "tracked", tons: 50, cruise: 5, engine: { type: engine } });
    // The 250-rating engine: the table's 12.5 tons; ICE 25, standard fusion 18.75 up to 19, XL 9.375 up to 9.5.
    expect([engineWeight(tank("ice")), engineWeight(tank("standard")), engineWeight(tank("xl"))]).toEqual([25, 19, 9.5]);
    expect(rules()?.engines).toEqual(["ice", "standard", "xl", "xl-clan"]);
    expect(rules()?.engineShare).toEqual({ xl: 0.5, "xl-clan": 0.5 });
  });

  it("weighs controls at a twentieth and lift, rotors or dive equipment at a tenth, up to the half ton (p. 124)", () => {
    expect([controlTons({ tons: 50 }), controlTons({ tons: 25 })]).toEqual([2.5, 1.5]);
    expect([liftTons({ motive: "hover", tons: 50 }), liftTons({ motive: "vtol", tons: 30 }), liftTons({ motive: "tracked", tons: 50 })]).toEqual([5, 3, 0]);
    expect([structureTons({ tons: 50 }), structureTons({ tons: 25 })]).toEqual([5, 2.5]);
    expect(structurePoints({ tons: 50 })).toBe(5);
    expect(armorLocations({ motive: "tracked", turret: true })).toEqual(["f", "l", "r", "b", "t"]);
  });

  it("takes sixteen armor points a ton, a half ton at a time, and sets no total cap (p. 124)", () => {
    expect([armorPointsFor("standard", 1, EDITION), armorPointsFor("standard", 0.5, EDITION)]).toEqual([16, 8]);
    expect([armorPointsFor("ferro-fibrous", 0.5, EDITION), armorPointsFor("ferro-fibrous-clan", 0.5, EDITION)]).toEqual([9, 10]);
    expect(rules()?.armor).toEqual(["standard", "ferro-fibrous", "ferro-fibrous-clan"]);
    // The book prints no total cap: 3.5 x tons + 40 is the current edition's figure, and 120 points on a 20-ton tank is no error here.
    expect([armorLimit({ tons: 20, editionId: EDITION }), maxArmorPoints({ tons: 20 })]).toEqual([null, 110]);
    const thick = build(
      { motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 8, points: { f: 30, l: 30, r: 30, b: 30 } } },
    );
    expect(findings(thick).filter((finding) => finding.check === "armor" && finding.level === "error")).toEqual([]);
    // The cap the book does print stays: a VTOL's rotor holds at most 2 points (p. 124).
    const flyer = (rotor: number) => build({ motive: "vtol", tons: 20, cruise: 5, armor: { type: "standard", tons: 3, points: { f: 6, l: 3, r: 3, b: 3, rot: rotor } } });
    expect(findings(flyer(3)).map((finding) => finding.message)).toContain("A rotor holds at most 2 armor points; this one has 3.");
    expect(findings(flyer(2)).filter((finding) => finding.check === "armor" && finding.level === "error")).toEqual([]);
  });

  it("weighs a turret a tenth of its weapons, up to the half ton, and gives a VTOL none (p. 124)", () => {
    const tank = build(
      { motive: "tracked", tons: 80, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, turret: true },
      [mountOf("a", "ac-20-is", "t"), mountOf("b", "ac-20-is", "t")],
    );
    expect(turretTons(tank, catalog)).toBe(3);
    // The other equipment in the turret adds nothing: a tenth of the weapons alone.
    const gear = build({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 }, turret: true }, [mountOf("e", "guardian-ecm-suite-is", "t")]);
    expect(turretTons(gear, catalog)).toBe(0);
    expect(turretTons(build({ motive: "vtol", tons: 30, cruise: 5, turret: true }), catalog)).toBe(0);
  });

  it("gives an ICE engine a whole ton of power amplifiers for every 10 tons of energy weapons (p. 124)", () => {
    const laser = (id: string) => mountOf(id, "medium-laser-is", "f");
    const one = build({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 } }, [laser("l")]);
    const three = build({ motive: "tracked", tons: 25, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 } }, [laser("a"), laser("b"), laser("c")]);
    expect([amplifierTons(one, catalog), amplifierTons(three, catalog)]).toEqual([1, 1]);
    expect(rules()?.amplifierStep).toBe(1);
  });

  it("sells ammunition by the ton and machine gun ammunition by the half ton (p. 112)", () => {
    expect(rules()?.ammoLot).toEqual({ tons: 1, machineGunTons: 0.5, page: 112 });
    expect(rules()?.ammoItems).toBe("per-class");
  });

  it("sets no limit on the items a vehicle carries (pp. 123-125)", () => {
    expect(rules()?.itemLimit).toBe(false);
    const rack = build({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 } }, Array.from({ length: 12 }, (_, i) => mountOf(`ml-${String(i)}`, "medium-laser-is", "f")));
    // Twelve one-slot items on a vehicle with nine of the current edition's item slots: no finding, since the book prints no limit.
    expect(findings(rack).filter((finding) => finding.message.includes("item slots"))).toEqual([]);
  });

  it("prices its vehicles by the book's component prices, ICE formula and motive multiplier (p. 130)", () => {
    // A 50-ton tracked tank at Cruising 5 with a 250 ICE, six tons of standard armor and an AC/5 with a ton of ammunition.
    const tank = build(
      {
        motive: "tracked", tons: 50, cruise: 5, engine: { type: "ice" }, heatSinks: { count: 0 },
        armor: { type: "standard", tons: 6, points: { f: 30, l: 22, r: 22, b: 22 } },
      },
      [mountOf("ac5", "ac-5-is", "f"), mountOf("ammo", "ammo-ac-5-is", "body")],
    );
    const cost = vehicleCost(tank, catalog);
    // Structure 5 t and controls 2.5 t at 10,000 a ton, the ICE at (1,250 x 250 x 50) / 75, six tons of armor at 10,000, the AC/5 at 125,000
    // and its ton at 4,500: 472,833.33, times the tracked multiplier 1 + 50 / 100.
    expect(cost.multiplier).toBe(1.5);
    expect(cost.total).toBe(709_250);
    expect(cost.lines.find((line) => line.label === "Engine")?.how).toBe("1,250 x 250 x 50 / 75");
    expect(cost.lines.find((line) => line.label === "Final cost multiplier")?.how).toBe("(1 + 50 / 100)");
    expect(cost.unpriced).toEqual([]);
  });

  it("cites its own page for a weapon out of place, and loses no finding's cite", () => {
    const misplaced = build({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 0 } }, [mountOf("m", "medium-laser-is", "body")]);
    const out = findings(misplaced).filter((finding) => finding.check === "equipment");
    expect(out.map((finding) => finding.message)).toContain("medium-laser-is is a weapon in the body, which has no firing arc; put it in a side, the rear, the front or the turret.");
    for (const finding of out) expect(finding.cite, finding.message).toEqual({ book: BOOK, page: 124 });
  });

  it("offers the vehicle family, refuses an OmniVehicle, and cites its own pages (pp. 123-125)", () => {
    expect(offeredEditions().find((edition) => edition.id === EDITION)?.unitTypes.map((row) => [row.id, row.ready])).toContainEqual(["vehicle", true]);
    expect(rulesetOf(EDITION).rules?.typePages.vehicle).toBe(123);
    expect(vehicleAllowed({ motive: "tracked", editionId: EDITION })).toEqual({
      ok: false,
      why: `${BOOK} has no OmniVehicle rules; a vehicle is built as a standard one`,
      cite: { book: BOOK, page: 124 },
    });
    expect(rules()?.checksOff).toEqual(["time", "omni"]);
    expect(rules()?.checkPages).toMatchObject({
      type: 124, "type-vtol-turret": 124, weight: 123, equipment: 124, engine: 123, "engine-table": 114, armor: 124, heat: 124, turret: 124,
    });
  });
});
