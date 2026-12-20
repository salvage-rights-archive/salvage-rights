// Every vehicle of the old Solaris7 armories that the lists offer is built here as the app builds it: under the book it was designed for, at its tonnage, within its
// weight, with every item known, and with a complete Alpha Strike card exactly where the list says so.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../data/solaris7-units";
import type { Solaris7VehicleFile } from "../data/solaris7-vehicle-files";
import { convertClassicVehicle } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { loadSheets } from "./solaris7-sheets";
import { solaris7VehicleOf } from "./solaris7-vehicles";
import { readDigest } from "./testdata/read-digest";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { checkVehicle } from "./vehicle/checks";
import { vehicleCost } from "./vehicle/cost";
import { armorLocations, vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
const SOLARIS7_VEHICLE_FILES: Record<string, Solaris7VehicleFile> = {};
beforeAll(async () => {
  catalog = await loadCatalog();
  for (const row of SOLARIS7_VEHICLES) Object.assign(SOLARIS7_VEHICLE_FILES, (await loadSheets(row, readDigest)).vehicles);
});
const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
const open = async (id: string, editionId?: string): Promise<VehicleRecord> => {
  const record = await solaris7VehicleOf(`solaris7-vehicle-${id}`, catalog, readDigest, editionId);
  if (record === undefined) throw new Error(id);
  return record;
};
// Weight or armor the designer left unused is no fault in a design.
const faults = (record: VehicleRecord) => checkVehicle(record, catalog).filter((finding) => finding.level === "error" && !/ (?:is|are) not used/.test(finding.message));

describe("the Solaris7 armories' vehicles", () => {
  it("have one build each, ids of their own and no e-mail address", () => {
    const ids = [...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES].map((row) => row[0]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(SOLARIS7_VEHICLE_FILES).sort()).toEqual(SOLARIS7_VEHICLES.map((row) => row[0]).sort());
    expect(JSON.stringify([SOLARIS7_VEHICLES, SOLARIS7_VEHICLE_FILES])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("build at their tonnage under their own book, with a complete card exactly where the list says", async () => {
    for (const [id, chassis, model, tons, by, , card] of SOLARIS7_VEHICLES) {
      const record = await solaris7VehicleOf(id, catalog, readDigest);
      const file = SOLARIS7_VEHICLE_FILES[id];
      if (record === undefined || file === undefined) throw new Error(id);
      const [marks, unused, , , , , edition, build] = file;
      const over = build[10]?.over ?? 0;
      const conversion = convertClassicVehicle(record, catalog);
      const complete = (conversion.unit.card.pv ?? 0) > 0 && !conversion.findings.some((finding) => BLOCKS.includes(finding.code));
      const { total, unknown } = vehicleTally(record, catalog);
      expect([id, record.id, record.editionId, record.name.chassis, record.name.model, record.tons, unknown, complete]).toEqual([id, id, edition, chassis, model, tons, [], card === 1]);
      expect(total, id).toBeCloseTo(tons - unused + over, 6);
      // Armor and items are only where this vehicle has a place for them.
      const places = [...armorLocations(record), "body"];
      expect([id, [...Object.keys(record.armor.points), ...record.mounts.map((mount) => mount.location)].filter((at) => !places.includes(at))]).toEqual([id, []]);
      // The note on a unit must own up to every error the checks will show.
      expect([id, marks.includes("y"), marks.includes("r")]).toEqual([id, record.year === null, faults(record).length > 0]);
      expect([id, record.rulesLevel]).toEqual([id, "fan-made"]);
      if (by !== "") expect(record.notes["notes"]).toContain(`Designed by ${by}.`);
      expect(record.notes["notes"]).toContain("Source: https://web.archive.org/web/");
    }
  }, 120_000);

  it("come to the Battle Value their pages print, under the book each was built for", async () => {
    const printed: readonly (readonly [string, number])[] = [
      // Master Rules, Revised, from the first of 2004 to a late one of 2011.
      ["110", 520], ["124", 1030], ["513", 1287], ["682", 184], ["1580", 380], ["1870", 618], ["1871", 1054], ["1850-prime", 1008], ["1848-prime", 1298],
      // The same with Maximum Tech: fractional accounting, drones and the MASH unit.
      ["531", 2], ["2021", 472], ["382-tag", 6], ["1258", 89], ["411", 13],
      // The current rules.
      ["1417", 284], ["1849", 1043], ["1908", 1392],
    ];
    const ours = await Promise.all(printed.map(async ([id]) => [id, vehicleBattleValue(await open(id), catalog).total]));
    expect(ours).toEqual(printed);
  });

  it("cost what their pages print", async () => {
    expect(vehicleCost(await open("740"), catalog).total).toBe(1_470_000);
    // The page charges nothing for the luxury bay.
    expect(vehicleCost(await open("411"), catalog).total).toBe(185_625);
  });

  it("say when they were posted and by which rules they are built", async () => {
    expect((await open("740")).notes["notes"]).toContain("Posted on 9 July 2005, and built here under Master Rules, Revised.");
    expect((await open("2236-c")).notes["notes"]).toContain("Posted on 14 December 2014, and built here under the current rules.");
  });

  it("open a design that is over its weight as designed, with a note and no error; weight added to it is an error", async () => {
    const tetra = await open("455");
    expect([tetra.overTons, faults(tetra)]).toEqual([6, []]);
    expect(checkVehicle(tetra, catalog).find((finding) => finding.check === "weight")).toMatchObject({ level: "note", message: expect.stringContaining("6 tons over") as string });
    const heavier = { ...tetra, armor: { ...tetra.armor, tons: tetra.armor.tons + 0.5 } };
    expect(faults(heavier).some((finding) => finding.check === "weight")).toBe(true);
  });

  it("is nothing for another id", async () => {
    expect(await solaris7VehicleOf("solaris7-8061", catalog, readDigest)).toBeUndefined();
  });
});
