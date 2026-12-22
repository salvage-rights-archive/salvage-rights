// Pleiades Mechworks' Amphisbaena DropShip (data/pleiades-aero.ts), figure for figure with its record sheet: the thrust, fuel, heat sinks, armor and arcs'
// heat it prints, the weight its parts come to with the quarters the leftover buys, where it is offered and how it opens.
import { describe, expect, it } from "vitest";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { PLEIADES_AERO } from "../data/pleiades-aero";
import { craftFuelPoints, craftHeat, craftMaxThrust, craftTally, heatByArc, vessel } from "./aero";
import { checkAero } from "./aero-checks";
import { aeroReadyMadeBuilder } from "./aero-ready-made";
import { convertAero } from "./as-convert-aero";
import { loadCatalog } from "./catalog";
import { pleiadesAeroListFor, pleiadesAeroOf } from "./pleiades-aero";

const catalog = await loadCatalog();
const ID = "pleiades-amphisbaena";
const ship = () => {
  const record = pleiadesAeroOf(ID, catalog);
  if (record === undefined) throw new Error("no Amphisbaena");
  return record;
};

describe("the Amphisbaena", () => {
  it("is the sheet's ship: 8,000 tons, Safe Thrust 3 and Max 5, 10,500 fuel points, 166 heat sinks, 1,340 armor points on 90 tons", () => {
    const record = ship();
    expect([record.tons, record.unitType, record.shape, record.si, record.rulesLevel, record.official]).toEqual([8000, "dropship", "aerodyne", 20, "fan-made", undefined]);
    expect([record.thrust.safe, craftMaxThrust(record), craftFuelPoints(record), craftHeat(record)?.total]).toEqual([3, 5, 10500, 166]);
    expect(vessel(record, catalog)?.armor).toMatchObject({ allocated: 1340, available: 1340, over: 0, tonsOver: 0 });
  });

  it("makes the heat the sheet prints in each arc, the wing guns that fire aft counted apart", () => {
    const record = ship();
    const heat = Object.fromEntries(heatByArc(record, catalog).map((one) => [one.arc, one.heat]));
    expect(heat).toMatchObject({ NO: 90, AF: 41 });
    expect(record.mounts.filter((mount) => mount.aft === true && mount.arc === "LW").map((mount) => mount.name)).toEqual(["Large Laser", "Large Laser", "Machine Gun", "Machine Gun", "SRM 6"]);
    expect(record.mounts.filter((mount) => mount.equipmentId === "lifeboat-aerospace-is" || mount.equipmentId === "escape-pod-aerospace-is")).toHaveLength(102);
  });

  it("weighs 8,000 tons with the 530 tons the sheet leaves spent on quarters, and its hull gear sits in the hull", () => {
    const record = ship();
    const tally = craftTally(record, catalog);
    expect([tally.total, tally.unknown]).toEqual([8000, []]);
    expect(tally.lines.find((line) => line.label === "Quarters")?.tons).toBe(530);
    const findings = checkAero(record, catalog);
    expect(findings.filter((finding) => finding.level === "error")).toEqual([]);
    expect(findings.filter((finding) => finding.check === "vessel-arcs")).toEqual([]);
  });

  it("has a complete Alpha Strike card: an aerodyne DropShip, size 2", () => {
    const { unit, complete } = convertAero(ship(), catalog);
    expect([unit.card.type, unit.card.size, unit.card.thrust, complete, (unit.card.pv ?? 0) > 0]).toEqual(["DA", 2, 3, true, true]);
  });

  it("is offered by the current rules alone, Fan-made under its post, and their list builds it", () => {
    expect(pleiadesAeroListFor(DEFAULT_AERO_EDITION).map((row) => [row.id, row.name, row.section, row.fanMade, row.official])).toEqual([[ID, "Amphisbaena", "DropShips", true, false]]);
    expect(pleiadesAeroListFor("aerotech2-revised")).toEqual([]);
    expect(aeroReadyMadeBuilder(DEFAULT_AERO_EDITION)?.(ID, catalog).id).toBe(ID);
    expect(PLEIADES_AERO.map((spec) => spec.bv)).toEqual([6173]);
  });
});
