import { describe, expect, it } from "vitest";
import { bipedRecord, gladiator } from "../rules/fixtures";
import type { MechRecord } from "../rules/mech";
import { vehicleOmni } from "../rules/vehicle/omni";
import { newVehicleRecord } from "../rules/vehicle/vehicle";
import { fromMechFile, fromOmniFile, isMechRecord, isOmniChassis, toMechFile, toOmniFile } from "./storage";
import { fromVehicleFile, toVehicleFile } from "./vehicle/storage";

const QUIRKS = [{ id: "easy_maintain" }, { id: "obsolete", detail: "2900" }];

/** A made-up 'Mech with two unit quirks and a weapon quirk on its first mount. */
function quirked(): MechRecord {
  const record = bipedRecord();
  record.quirks = structuredClone(QUIRKS);
  record.mounts = [{ id: "laser", equipmentId: "medium-laser-is", name: "Medium Laser", techBase: "inner-sphere", location: "RA", slot: 4, quirks: ["accurate"] }];
  return record;
}

const tank = () => {
  const record = newVehicleRecord({ id: "t", editionId: "total-warfare", motive: "tracked", tons: 40 });
  record.quirks = structuredClone(QUIRKS);
  record.mounts = [{ id: "ac", equipmentId: "ac-5-is", name: "AC/5", location: "f", quirks: ["static_feed"] }];
  return record;
};

describe("quirks on a saved 'Mech", () => {
  it("are saved and read with the 'Mech, and a record with unreadable unit quirks is not one", () => {
    const read = fromMechFile(toMechFile(quirked()));
    expect(read.ok && read.record.quirks).toEqual(QUIRKS);
    expect(read.ok && read.record.mounts[0]?.quirks).toEqual(["accurate"]);
    expect(isMechRecord(bipedRecord())).toBe(true);
    expect(isMechRecord({ ...quirked(), quirks: "x" })).toBe(false);
    expect(isMechRecord({ ...quirked(), quirks: [{}] })).toBe(false);
  });

  it("drops a weapon's unreadable quirks on load and keeps the weapon and the 'Mech", () => {
    const bad = quirked();
    (bad.mounts[0] as unknown as { quirks: unknown }).quirks = [7];
    const read = fromMechFile(toMechFile(bad));
    expect(read.ok && read.record.mounts.length).toBe(1);
    expect(read.ok && read.record.mounts[0] && "quirks" in read.record.mounts[0]).toBe(false);
  });
});

describe("quirks on a saved OmniMech", () => {
  const withQuirks = () => {
    const chassis = gladiator();
    chassis.quirks = structuredClone(QUIRKS);
    return chassis;
  };

  it("are saved with the chassis, and unreadable ones are refused", () => {
    const read = fromOmniFile(toOmniFile(withQuirks()));
    expect(read.ok && read.chassis.quirks).toEqual(QUIRKS);
    expect(isOmniChassis({ ...withQuirks(), quirks: [{}] })).toBe(false);
  });
});

describe("quirks on a saved vehicle", () => {
  it("are saved and read, and unreadable ones are left out", () => {
    const read = fromVehicleFile(toVehicleFile(tank()));
    expect(read.ok && "record" in read && read.record.quirks).toEqual(QUIRKS);
    expect(read.ok && "record" in read && read.record.mounts[0]?.quirks).toEqual(["static_feed"]);
    const bad = { ...tank(), quirks: "x", mounts: [{ ...tank().mounts[0], quirks: [7] }] };
    const again = fromVehicleFile({ app: "salvage-rights", kind: "vehicle-unit", version: 1, record: bad });
    expect(again.ok && "record" in again && again.record.quirks).toBeUndefined();
    expect(again.ok && "record" in again && again.record.mounts[0]?.quirks).toBeUndefined();
    expect(again.ok && "record" in again && again.record.mounts.length).toBe(1);
  });

  it("are saved with an OmniVehicle chassis and its pods", () => {
    const chassis = vehicleOmni.split(tank(), [], () => "c", { byId: () => undefined } as never);
    const read = fromVehicleFile(toVehicleFile(chassis));
    expect(read.ok && "chassis" in read && read.chassis.quirks).toEqual(QUIRKS);
    expect(read.ok && "chassis" in read && read.chassis.configurations[0]?.mounts[0]?.quirks).toEqual(["static_feed"]);
  });
});
