// The turrets of the current rules (TO:AUE pp. 158-160): a dual turret's second turret, sponson turrets and a VTOL's chin turret, given by their turret items, read
// from made-up .blk files: locations, weight, price, Battle Value arcs and checks.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { armorLocations, itemFacts, mountLocations, vehicleTally } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const read = (text: string) => {
  const made = fromBlk(text, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", () => "id");
  if (!made.ok) throw new Error(made.message);
  return made;
};
const ONE_TURRET = "<Turret Equipment>\nISMG\nFrobnicator 9000\n</Turret Equipment>\n";
// MegaMek writes the rear turret first, in the blocks and in the armor list.
const DUAL = TANK_BLK.replace(ONE_TURRET, "<Rear Turret Equipment>\nISLargeLaser\n</Rear Turret Equipment>\n\n<Front Turret Equipment>\nISMG\n</Front Turret Equipment>\n").replace(
  "<armor>\n20\n14\n14\n10\n12",
  "<armor>\n20\n14\n14\n10\n9\n12",
);
const VTOL_CHIN = TANK_BLK.replace("Wheeled", "VTOL").replace(ONE_TURRET, "<Turret Equipment>\nISMediumLaser\n</Turret Equipment>\n").replace("<armor>\n20\n14\n14\n10\n12", "<armor>\n20\n14\n14\n10\n2\n8");
const SPONSONS = TANK_BLK.replace("<Left Equipment>\n", "<Left Equipment>\nISMediumLaser (ST)\n").replace("<Right Equipment>\n", "<Right Equipment>\nISMediumLaser (ST)\n");
const tonsOf = (record: VehicleRecord, stem: string) => itemFacts(record.mounts.find((m) => (m.equipmentId ?? "").startsWith(stem))!, record, catalog).tons;

describe("the turrets of the current rules", () => {
  it("reads a dual turret: the front turret as the first, the rear as the second, with their own armor and the dual turret item", () => {
    const made = read(DUAL);
    const { record } = made;
    expect(record.mounts.map((m) => `${m.equipmentId ?? "?"}@${m.location}`)).toEqual(expect.arrayContaining(["machine-gun-is@t", "large-laser-is@t2", "dual-turret-is@body"]));
    expect(record.armor.points).toMatchObject({ t: 12, t2: 9 });
    expect(armorLocations(record)).toContain("t2");
    expect(made.notes.join(" ")).not.toMatch(/dual|turret/i);
    // The second turret weighs a tenth of the large laser (5 t), up to the half ton; the first a tenth of the machine gun.
    expect(tonsOf(record, "dual-turret-")).toBe(0.5);
    expect(vehicleCost(record, catalog).lines.find((l) => l.label === "Dual Turret (Vehicular)")?.cost).toBe(2_500);
    expect(vehicleTally(record, catalog).lines.map((l) => l.label)).not.toContain("Second turret");
  });

  it("reads a VTOL's turret as its chin turret, and items marked (ST) as the sponsons on their sides", () => {
    const chin = read(VTOL_CHIN).record;
    expect(chin.mounts.map((m) => `${m.equipmentId ?? "?"}@${m.location}`)).toEqual(expect.arrayContaining(["medium-laser-is@ch", "vtol-chin-turret-is@body"]));
    expect(chin.armor.points).toMatchObject({ rot: 2, ch: 8 });
    expect(tonsOf(chin, "vtol-chin-turret-")).toBe(0.5);
    const sponson = read(SPONSONS).record;
    expect(sponson.mounts.map((m) => `${m.equipmentId ?? "?"}@${m.location}`)).toEqual(expect.arrayContaining(["medium-laser-is@sl", "medium-laser-is@sr", "sponson-turret-is@body"]));
    expect(mountLocations(sponson)).toEqual(expect.arrayContaining(["sl", "sr"]));
    expect(armorLocations(sponson)).not.toContain("sl"); // sponsons have no armor of their own (p. 160)
    expect(tonsOf(sponson, "sponson-turret-")).toBe(0.5); // a tenth of both lasers, 2 t, up to the half ton
  });

  it("checks the motive types and that a dual turret has a first turret", () => {
    const messages = (r: VehicleRecord) => checkVehicle(r, catalog).map((f) => f.message);
    expect(messages(read(DUAL).record).filter((m) => /turret/i.test(m))).toEqual([]);
    const noFirst = read(DUAL).record;
    noFirst.turret = false;
    expect(messages(noFirst)).toContain("A dual turret's second turret goes with a first: the vehicle has none.");
    const hover = read(VTOL_CHIN).record;
    hover.motive = "hover";
    expect(messages(hover)).toContain("A chin turret is a VTOL's.");
  });
});
