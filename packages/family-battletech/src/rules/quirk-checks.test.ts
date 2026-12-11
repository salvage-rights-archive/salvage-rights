import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord } from "./fixtures";
import type { MechRecord, Mount } from "./mech";
import { standardCompliance } from "./official";
import { mechQuirkSubject, quirkTotals, weaponDamage } from "./quirk-checks";
import { checkVehicle } from "./vehicle/checks";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const weapon = (id: string, equipmentId: string, location: Mount["location"], quirks?: string[]): Mount => ({ id, equipmentId, name: id, techBase: "inner-sphere", location, slot: null, ...(quirks ? { quirks } : {}) });
const mech = (quirks: string[], changes: Partial<MechRecord> = {}): MechRecord => ({ ...bipedRecord(), mounts: [], ...(quirks.length > 0 ? { quirks: quirks.map((id) => ({ id })) } : {}), ...changes });
const found = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "quirks");
const warnings = (record: MechRecord) => found(record).filter((f) => f.level === "warning").map((f) => f.message);
const tank = (quirks: string[], changes: Partial<VehicleRecord> = {}): VehicleRecord => ({ ...newVehicleRecord({ id: "t", motive: "tracked", tons: 50, cruise: 4, year: 3070 }), quirks: quirks.map((id) => ({ id })), ...changes });
const tankWarnings = (record: VehicleRecord) => checkVehicle(record, catalog).filter((f) => f.check === "quirks" && f.level === "warning").map((f) => f.message);

describe("weapon damage as the books count it for quirk points", () => {
  it("takes one Damage Value grouping and the whole salvo", () => {
    const damage = (id: string) => weaponDamage(catalog.byId(id));
    expect(damage("medium-laser-is")).toEqual({ group: 5, total: 5 });
    expect(damage("lrm-20-is")).toEqual({ group: 5, total: 20 });
    expect(damage("srm-6-is")).toEqual({ group: 2, total: 12 });
    expect(damage("snub-nose-ppc-is")).toEqual({ group: 10, total: 10 });
  });
});

describe("quirk findings", () => {
  it("raises the general quirk findings", () => {
    {
      // says nothing of a record with none
      expect(found(mech([]))).toEqual([]);
    }
    {
      // warns of a code it does not know and an edition with no quirks
      expect(warnings(mech(["not_a_real_quirk"]))).toContain('The quirk "not_a_real_quirk" is not one this tool knows; it is kept as it came.');
      expect(warnings(mech(["easy_maintain"], { editionId: "master-rules-revised" }))).toHaveLength(1);
    }
    {
      // warns of a quirk this kind of unit may not take
      expect(warnings(mech(["power_reverse"]))).toContain("Power Reverse cannot be taken by this kind of unit.");
      expect(tankWarnings(tank(["ext_twist"]))).toContain("Extended Torso Twist cannot be taken by this kind of unit.");
    }
    {
      // warns once of two quirks that exclude each other
      expect(warnings(mech(["battle_computer", "command_mech"])).filter((m) => m.includes("cannot be combined"))).toEqual(["Battle Computer cannot be combined with Command 'Mech."]);
    }
  });

  it("holds the restrictions the books state", () => {
    {
      // holds the 'Mech restrictions the books state
      expect(warnings(mech(["nimble_jumper"], { tons: 70 }))).toContain("Nimble Jumper is for light and medium 'Mechs with at least as much Jumping MP as Walking MP.");
      expect(warnings(mech(["compact_mech"], { tons: 40 }))).toContain("Compact 'Mech needs Narrow/Low Profile and no more than 55 tons.");
      expect(warnings(mech(["compact_mech", "low_profile"], { tons: 40 }))).toEqual([]);
      expect(warnings(mech(["oversized"], { tons: 55 }))).toContain("Oversized is for units of 60 tons or more.");
      expect(warnings(mech(["cramped_cockpit"], { chassis: { ...bipedRecord().chassis, cockpit: "small" } }))).toContain("Cramped Cockpit cannot be taken with a small cockpit, an interface cockpit or a VRPP-modified torso-mounted cockpit.");
      // IO:AE errata v3.01 (p. 110): an interface cockpit bars Cramped Cockpit, and the Rumble Seat is no longer named.
      const interfaceMech = (id: string) => mech([id], { chassis: { ...bipedRecord().chassis, cockpit: "interface" } });
      expect(warnings(interfaceMech("cramped_cockpit"))).toContain("Cramped Cockpit cannot be taken with a small cockpit, an interface cockpit or a VRPP-modified torso-mounted cockpit.");
      expect(warnings(interfaceMech("rumble_seat"))).not.toContain("Cramped Cockpit cannot be taken with a small cockpit, an interface cockpit or a VRPP-modified torso-mounted cockpit.");
      // IO:AE p. 110: the VRPP-modified torso-mounted cockpit bars Cramped Cockpit (a separate sentence the errata did not touch); the Rumble Seat it also names is a vehicle quirk, which no Mech may take.
      const vrppMech = (id: string) => mech([id], { chassis: { ...bipedRecord().chassis, cockpit: "vrpp" } });
      expect(warnings(vrppMech("cramped_cockpit"))).toContain("Cramped Cockpit cannot be taken with a small cockpit, an interface cockpit or a VRPP-modified torso-mounted cockpit.");
      expect(warnings(mech(["directional_torso_mount_360"]))).toContain("The 360-degree Directional Torso Mount is for quad 'Mechs only.");
      expect(warnings(mech(["barrel_fists_la"]))).toContain("Barrel Fist (left arm) needs an arm with a lower arm actuator and no hand.");
      expect(warnings(mech(["barrel_fists_la"], { arms: { LA: { lowerArm: true, hand: false } } }))).toEqual([]);
      expect(warnings(mech(["battle_fists_la"], { arms: { LA: { lowerArm: true, hand: false } } }))).toContain("Battlefists (left hand) needs a hand actuator in that arm.");
      expect(warnings(mech(["gas_hog"]))).toContain("Gas Hog cannot be taken by a fusion or fission powered ground or naval unit.");
      expect(warnings(mech(["low_arms"]))).toContain("Low-Mounted Arms needs a weapon in an arm.");
      expect(warnings(mech(["overhead_arms"]))).toContain("Overhead Arms needs a direct-fire weapon in an arm.");
      expect(warnings(mech(["em_inter_whole"], { mounts: [weapon("a", "medium-laser-is", "RA")] }))).toContain("EM Interference of the whole unit needs more than one energy weapon.");
      expect(warnings(mech(["good_rep_1"], { techBase: "clan" }))).toContain("Good Reputation is not for Clan machines, and adds nothing to this one's cost.");
    }
    {
      // holds the weapon quirk restrictions
      const three = ["a", "b", "c"].map((id) => weapon(id, "medium-laser-is", "RA", ["jettison_capable"]));
      expect(warnings(mech([], { mounts: three }))).toContain("A 'Mech may carry no more than two jettison-capable weapons.");
      expect(warnings(mech([], { mounts: [weapon("a", "medium-laser-is", "RA", ["static_feed"])] }))).toContain("Static Ammo Feed is for a weapon that uses ammunition; a is not one.");
      expect(warnings(mech([], { mounts: [weapon("a", "ac-5-is", "RA", ["em_interference"])] }))).toContain("EM Interference is for an energy weapon; a is not one.");
      expect(warnings(mech([], { mounts: [weapon("a", "ac-5-is", "RA", ["exposed_linkage"]), weapon("b", "ac-10-is", "LA", ["exposed_linkage"])] }))).toContain("Exposed Weapon Linkage can be taken for one weapon type only.");
    }
    {
      // holds the vehicle restrictions
      expect(tankWarnings(tank(["scout_bike"]))).toContain("Scout Bike is for hover and wheeled vehicles of up to 10 tons.");
      expect(tankWarnings(tank(["power_reverse"]))).toEqual([]);
      expect(tankWarnings(tank(["power_reverse"], { motive: "hover" }))).toContain("Power Reverse is for tracked and wheeled vehicles only.");
      expect(tankWarnings(tank(["vtol_rotor_dual"]))).toContain("Dual Rotors is for VTOLs only.");
      expect(tankWarnings(tank(["fragile_fuel"]))).toContain("Fragile Fuel Tank is for vehicles with a combustion engine.");
    }
  });

  it("notes the points, prices by damage, and keeps a warned unit from being verified", () => {
    {
      // notes positive points over negative ones, and is never an error
      const record = mech(["easy_pilot", "difficult_maintain"]);
      expect(found(record)).toEqual([expect.objectContaining({ level: "note", message: "Positive quirks are worth 2 points and negative ones 1. The book recommends balancing them, and leaves it to the group." })]);
      expect(found(mech(["easy_maintain", "hard_pilot"]))).toEqual([]);
      const bad = mech(["not_a_real_quirk", "battle_computer", "command_mech", "oversized", "good_rep_1"], { techBase: "clan", rulesLevel: "unlimited" });
      expect(found(bad).some((f) => f.level === "error")).toBe(false);
    }
    {
      // prices a quirk by damage in the totals
      const record = mech(["anti_air"], { mounts: [weapon("a", "lrm-20-is", "RT", ["accurate"]), weapon("b", "medium-laser-is", "RA")] });
      expect(quirkTotals(mechQuirkSubject(record, catalog))).toEqual({ positive: 4 + 1, negative: 0 });
    }
    {
      // keeps a unit with a warning from being verified
      const record = mech(["not_a_real_quirk"]);
      const verdict = standardCompliance(record, catalog);
      expect(verdict.verified).toBe(false);
      expect(!verdict.verified && verdict.reasons.some((r) => r.text.includes("not_a_real_quirk"))).toBe(true);
    }
  });

});
