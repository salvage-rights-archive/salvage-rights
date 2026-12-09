import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { createCatalog, expand } from "./catalog";
import { copyToEdition } from "./copy-edition";
import { bipedRecord, gladiator } from "./fixtures";
import type { MechRecord } from "./mech";
import { changedSinceImport, importOmniSingle } from "./mordel";
import { designKey } from "./official";
import { BASE, applyBaseEdit, applyConfigurationEdit, resolveBase, resolveConfiguration } from "./omni";
import { isUnitQuirks } from "./quirks";
import { vehicleOmni } from "./vehicle/omni";
import { newVehicleRecord } from "./vehicle/vehicle";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER]));
let counter = 0;
const ids = () => `q-${String(++counter)}`;
const QUIRKS = [{ id: "easy_maintain" }, { id: "obsolete", detail: "2900" }];

/** A made-up 'Mech with two unit quirks and a weapon quirk on its first mount. */
function quirked(): MechRecord {
  const record = bipedRecord();
  record.quirks = structuredClone(QUIRKS);
  record.mounts = [{ id: "laser", equipmentId: "medium-laser-is", name: "Medium Laser", techBase: "inner-sphere", location: "RA", slot: 4, quirks: ["accurate"] }];
  return record;
}

describe("quirks on a record", () => {
  it("are an array of codes, each with an optional detail", () => {
    expect(isUnitQuirks(undefined)).toBe(true);
    expect(isUnitQuirks(QUIRKS)).toBe(true);
    expect(isUnitQuirks("x")).toBe(false);
    expect(isUnitQuirks([{}])).toBe(false);
    expect(isUnitQuirks([{ id: "obsolete", detail: 2900 }])).toBe(false);
  });

  it("follow a copy to another edition", () => {
    const copy = copyToEdition(quirked(), "bcr-tm", catalog).record;
    expect(copy.quirks).toEqual(QUIRKS);
    expect(copy.mounts[0]?.quirks).toEqual(["accurate"]);
  });

  it("count as a change since import, and stay out of the key behind the Official mark", () => {
    const record = quirked();
    const { name, notes, tons, year, techBase, configuration, chassis, armor, mounts, quirks } = structuredClone(record);
    record.source = { kind: "mordel", unitType: "bm", id: 1, designer: "x", fetchedAt: "2026-01-01", original: {}, values: {}, baseline: { name, notes, tons, year, techBase, configuration, chassis, armor, mounts, quirks } };
    expect(changedSinceImport(record).has("quirks")).toBe(false);
    record.quirks = [];
    expect(changedSinceImport(record).has("quirks")).toBe(true);
    expect(designKey(quirked())).toBe(designKey({ ...quirked(), quirks: [] }));
  });
});

describe("quirks on an OmniMech", () => {
  const withQuirks = () => {
    const chassis = gladiator();
    chassis.quirks = structuredClone(QUIRKS);
    const pod = chassis.configurations[0]?.mounts[0];
    if (pod) pod.quirks = ["accurate"];
    return chassis;
  };

  it("sit on the chassis and show on the base and every configuration; a pod keeps its own", () => {
    const chassis = withQuirks();
    expect(resolveBase(chassis).quirks).toEqual(QUIRKS);
    const prime = resolveConfiguration(chassis, "prime");
    expect(prime?.quirks).toEqual(QUIRKS);
    expect(prime?.mounts.find((m) => m.pod)?.quirks).toEqual(["accurate"]);
  });

  it("are changed by editing the base, not a configuration", () => {
    const chassis = withQuirks();
    const base = resolveBase(chassis);
    base.quirks = [{ id: "hard_pilot" }];
    expect(applyBaseEdit(chassis, base).quirks).toEqual([{ id: "hard_pilot" }]);
    delete base.quirks;
    expect(applyBaseEdit(chassis, base).quirks).toBeUndefined();
    const prime = resolveConfiguration(chassis, "prime") as MechRecord;
    prime.quirks = [{ id: "hard_pilot" }];
    expect(applyConfigurationEdit(chassis, "prime", prime).quirks).toEqual(QUIRKS);
    expect(applyBaseEdit(chassis, resolveConfiguration(chassis, BASE) as MechRecord).quirks).toEqual(QUIRKS);
  });

  it("move to the chassis when one variant is imported alone", () => {
    const { chassis } = importOmniSingle(quirked(), catalog, ids, "why", []);
    expect(chassis.quirks).toEqual(QUIRKS);
    expect(chassis.configurations[0]?.mounts[0]?.quirks).toEqual(["accurate"]);
  });
});

describe("quirks on a vehicle", () => {
  const tank = () => {
    const record = newVehicleRecord({ id: "t", editionId: "total-warfare", motive: "tracked", tons: 40 });
    record.quirks = structuredClone(QUIRKS);
    record.mounts = [{ id: "ac", equipmentId: "ac-5-is", name: "AC/5", location: "f", quirks: ["static_feed"] }];
    return record;
  };

  it("move to the chassis of an OmniVehicle, and resolve onto it", () => {
    const chassis = vehicleOmni.split(tank(), [], ids, catalog);
    expect(chassis.quirks).toEqual(QUIRKS);
    const prime = vehicleOmni.resolve(chassis, chassis.primaryId);
    expect(prime?.quirks).toEqual(QUIRKS);
    expect(prime?.mounts[0]?.quirks).toEqual(["static_feed"]);
  });
});
