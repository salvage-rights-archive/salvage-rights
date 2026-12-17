import { describe, expect, it } from "vitest";
import { CURRENT_EDITIONS } from "../../data/editions";
import { loadCatalog } from "../../rules/catalog";
import { teamSampleRecordOf } from "../../rules/team-samples";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { EMPLACEMENT_FITTING, TANDEM_VTOL_LAYOUT } from "../doll/vehicle-doll";
import { dollFittings, dollMotive, readSize, sizeAllowed, turretShare } from "./edit";

describe("the hull the paper doll draws a vehicle with", () => {
  const mount = (equipmentId: string | null) => ({ id: "m", equipmentId, name: "item", location: "body" });
  it("is its motive type's, and for a VTOL that mounts the tandem rotor the hull with a rotor fore and aft", () => {
    expect(dollMotive({ motive: "vtol", mounts: [] })).toBe("vtol");
    expect(dollMotive({ motive: "vtol", mounts: [mount("medium-laser-is"), mount(null)] })).toBe("vtol");
    expect(dollMotive({ motive: "vtol", mounts: [mount("tandem-rotor-is")] })).toBe(TANDEM_VTOL_LAYOUT);
    // The item is a VTOL's only: on any other hull it changes nothing.
    expect(dollMotive({ motive: "hover", mounts: [mount("tandem-rotor-is")] })).toBe("hover");
  });

  // The emplacement vehicle (docs/house-rule-lockdown-artillery.md): a tracked or a wheeled vehicle with Conversion Gear and one tube artillery piece.
  it("has outriggers and recoil spades drawn around it where the vehicle is an emplacement vehicle, and nothing more otherwise", () => {
    const gear = mount("conversion-gear-is"), sniper = mount("sniper-artillery-is");
    expect(dollFittings({ motive: "tracked", mounts: [gear, sniper] })).toEqual([EMPLACEMENT_FITTING]);
    expect(dollFittings({ motive: "wheeled", mounts: [mount("long-tom-artillery-is"), gear] })).toEqual([EMPLACEMENT_FITTING]);
    expect(dollFittings({ motive: "tracked", mounts: [gear, mount("thumper-artillery-is")] })).toEqual([EMPLACEMENT_FITTING]);
    // Without the gear, without a tube artillery piece (a missile artillery launcher is none), or on another kind of hull: an ordinary vehicle.
    expect(dollFittings({ motive: "tracked", mounts: [sniper] })).toEqual([]);
    expect(dollFittings({ motive: "tracked", mounts: [gear, mount("medium-laser-is"), mount(null)] })).toEqual([]);
    expect(dollFittings({ motive: "tracked", mounts: [gear, mount("arrow-iv-is")] })).toEqual([]);
    expect(dollFittings({ motive: "hover", mounts: [gear, sniper] })).toEqual([]);
    expect(dollFittings({ motive: "vtol", mounts: [gear, sniper] })).toEqual([]);
  });

  it("draws the gear on the team's Gabion and on none of its other vehicles: those with Conversion Gear change shape with it and carry no tube artillery", async () => {
    const catalog = await loadCatalog(), edition = CURRENT_EDITIONS[0] ?? "";
    const fittingsOf = (id: string): string[] => dollFittings(teamSampleRecordOf(id, edition, catalog) as VehicleRecord);
    expect(fittingsOf("team-gabion-gbn-2s")).toEqual([EMPLACEMENT_FITTING]);
    for (const id of ["team-buttress-bts-1-vehicle", "team-palisade-pls-1-hover", "team-bartizan-btz-1-vtol", "team-barbican-brb-1", "team-moat-dvb-1-hydrofoil"]) expect(fittingsOf(id), id).toEqual([]);
  });
});

describe("the size an item sold by size may be given", () => {
  const cargo = { unit: "tons", min: 0.5, step: 0.5 };
  const tenths = { unit: "tons", min: 0.1, step: 0.1 };
  it("is said as a least and a step where there is no most, and as a range where there is one", () => {
    expect(sizeAllowed(cargo)).toBe("0.5 tons or more, in steps of 0.5");
    expect(sizeAllowed({ unit: "meters", min: 1, max: 100, step: 1 })).toBe("1 to 100 meters, in steps of 1");
  });
  it("takes a size on the step and at least the least, and calls it complete once it has the step's decimals", () => {
    expect(readSize("2.5", cargo)).toEqual({ kind: "size", value: 2.5, complete: true });
    expect(readSize("2", cargo)).toEqual({ kind: "size", value: 2, complete: false });
    expect(readSize("2.", cargo)).toEqual({ kind: "size", value: 2, complete: false });
    expect(readSize("0.3", tenths)).toEqual({ kind: "size", value: 0.3, complete: true });
    expect(readSize("12", { unit: "meters", min: 1, max: 100, step: 1 })).toEqual({ kind: "size", value: 12, complete: true });
  });
  it("refuses a size below the least, off the step, over the most or not a number, naming a number it could read", () => {
    expect(readSize("0.3", cargo)).toEqual({ kind: "refused", typed: 0.3 });
    expect(readSize("0", cargo)).toEqual({ kind: "refused", typed: 0 });
    expect(readSize("2.3", cargo)).toEqual({ kind: "refused", typed: 2.3 });
    expect(readSize("101", { unit: "meters", min: 1, max: 100, step: 1 })).toEqual({ kind: "refused", typed: 101 });
    expect(readSize("abc", cargo)).toEqual({ kind: "refused", typed: undefined });
    expect(readSize("", cargo)).toEqual({ kind: "refused", typed: undefined });
  });
});

describe("the share of a turret's capacity that its weight is", () => {
  it("is said as a tenth for ten and as 1/N of it for any other, never as an ordinal", () => {
    expect(turretShare(10)).toBe("a tenth");
    expect(turretShare(8)).toBe("1/8");
    expect(turretShare(12)).toBe("1/12");
  });
});
