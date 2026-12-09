import { beforeAll, describe, expect, it } from "vitest";
import { APOCRYPHAL } from "../data/quirks-apocryphal";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord } from "./fixtures";
import type { MechRecord, Mount } from "./mech";
import { quirkRow } from "./quirks";
import { checkVehicle, markVehicleOfficial, vehicleOfficialState } from "./vehicle/checks";
import { hephaestusPrime } from "./vehicle/fixtures";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, quirks: string[]): Mount => ({ id, equipmentId, name: id, techBase: "inner-sphere", location: "RT", slot: null, quirks });
const said = (mounts: Mount[]) => runChecks({ ...bipedRecord(), mounts } as MechRecord, catalog).filter((f) => f.check === "quirks").map((f) => f.message);

describe("found in the review of the quirk work", () => {
  it("quirks do not take a vehicle's Official mark away", () => {
    const record = hephaestusPrime();
    markVehicleOfficial(record, "Technical Readout");
    record.quirks = [{ id: "easy_maintain" }];
    record.customQuirks = [{ id: "custom_a", name: "A", kind: "positive", scope: "unit", effect: "An effect." }];
    const laser = record.mounts.find((m) => m.id === "l1");
    if (laser) laser.quirks = ["imp_cooling"];
    expect(vehicleOfficialState(record)).toEqual({ official: true, book: "Technical Readout" });
    // Anything else still does.
    record.armor.tons += 1;
    expect(vehicleOfficialState(record).official).toBe(false);
  });

  it("warns about a weapon quirk on something that is not a weapon, and not on a weapon or a hatchet", () => {
    expect(said([mount("Heat Sink", "heat-sink-is", ["imp_cooling"])])).toContain("Improved Cooling Jacket is a weapon quirk; Heat Sink is not a weapon.");
    for (const id of ["medium-laser-is", "hatchet-is"]) expect(said([mount("w", id, ["accurate"])]).filter((m) => m.includes("not a weapon")), id).toEqual([]);
  });

  it("keeps the Assassin's rebuilt cockpit apart from the tiring cockpit it shares with the Stinger", () => {
    const shared = quirkRow("apo_long_haul_cockpit", "unit");
    expect(shared?.apocryphal?.designs?.map((d) => d.chassis)).toEqual(["Stinger", "Assassin"]);
    expect(shared?.effect).not.toMatch(/Assassin|ejection/);
    const rebuilt = quirkRow("apo_rebuilt_cockpit", "unit");
    expect(rebuilt?.apocryphal?.designs?.map((d) => d.chassis)).toEqual(["Assassin"]);
    expect(rebuilt?.effect).toMatch(/ejection/);
  });

  // The owner's ruling where the magazine's table and its article differ.
  it("gives the Tek Tru-Trak -2 and no second figure", () => {
    const effect = quirkRow("apo_tts_tek_tru_trak", "unit")?.effect;
    expect(effect).toMatch(/^-2 to hit/);
    expect(effect).not.toContain("-1");
  });

  // The owner's ruling: a targeting system is equipment, whatever unit carries it. A design trait stays the design's.
  it("lets any kind of unit take a magazine targeting system, and only a 'Mech a design trait", () => {
    for (const row of APOCRYPHAL) expect(row.units, row.id).toEqual(row.apocryphal?.equipment ? ["mech", "industrialmech", "vehicle", "fixed-wing", "airship"] : ["mech"]);
    const tank = hephaestusPrime();
    tank.rulesLevel = "licensed-noncanon";
    tank.quirks = [{ id: "apo_tts_sloane_220" }];
    expect(checkVehicle(tank, catalog).filter((f) => f.check === "quirks" && f.level === "warning")).toEqual([]);
  });
});
