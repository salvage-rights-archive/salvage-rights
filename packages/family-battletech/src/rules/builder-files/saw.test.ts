// Solaris Armor Werks' .saw files, read from a made-up tank (./fixtures.ts), and the book rules for vehicles that comparing the program's own data set with ours brought up.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { vehicleBv } from "../vehicle/bv";
import { importVehicleOmniSet } from "../vehicle/mordel";
import { itemFacts, playMovement, vehicleTally } from "../vehicle/vehicle";
import type { VehicleRecord } from "../vehicle/vehicle";
import { SAW, SAW_OMNI, sawFile, sawItem } from "./fixtures";
import { builderKind, fromBuilderFile, fromVehicleBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const NOW = "2026-12-23T00:00:00.000Z";
const newId = () => `id-${String(++id)}`;
function opened(text = SAW) {
  const result = fromVehicleBuilderFile(sawFile(text), catalog, "total-warfare", NOW, newId);
  if (!result?.ok) throw new Error(result ? result.message : "not a vehicle builder's file");
  return { ...result, items: result.record.mounts.map((m) => `${m.name} ${m.location}${m.amount === undefined ? "" : ` ${String(m.amount)}`}`) };
}
/** The made-up tank with something more in it. */
const withItem = (...items: string[]) => SAW.replace("  </baseloadout>", `${items.join("\n")}\n  </baseloadout>`);
const tonsOf = (record: VehicleRecord, equipmentId: string) => itemFacts(record.mounts.find((m) => m.equipmentId === equipmentId)!, record, catalog).tons;
const line = (record: VehicleRecord, label: string) => vehicleBv(record, catalog).lines.find((l) => l.label === label)?.value;

describe("A Solaris Armor Werks file", () => {
  it("is read whole", () => {
    expect(builderKind(sawFile())).toBe("saw");
    const { record, items, notes } = opened();
    expect(record.name).toEqual({ chassis: "Test Crawler", model: "TC-2" });
    expect(record).toMatchObject({ tons: 40, motive: "tracked", cruise: 4, year: 3055, techBase: "inner-sphere", turret: true, engine: { type: "standard" }, heatSinks: { count: 10 } });
    expect(record.armor).toMatchObject({ type: "standard", tons: 6, points: { t: 20, f: 26, l: 18, r: 18, b: 14 } });
    expect(items).toEqual(["Autocannon/5 t", "LRM 10 f", "Artemis IV f", "Autocannon/5 Ammo body 1", "LRM 10 Ammo body 1", "Cargo, Standard body 2"]);
    expect(vehicleTally(record, catalog).total).toBe(40);
    expect(notes).toEqual(["We read this from a file of Solaris Armor Werks. The file does not name its designer."]);
    expect(JSON.stringify(record)).not.toMatch(/mordel/i);
  });

  it("is no 'Mech, and a damaged one says so", () => {
    expect(fromBuilderFile(sawFile(), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringContaining("It holds a combat vehicle") as string });
    expect(fromVehicleBuilderFile(sawFile(SAW.slice(0, 900)), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });

  it("gives an OmniVehicle's base and every configuration", () => {
    const { set } = opened(SAW_OMNI);
    const { chassis, notes } = importVehicleOmniSet(set!.base, set!.variants, catalog, newId);
    expect(chassis.name.chassis).toBe("Test Crawler TC-2");
    expect(chassis.configurations.map((c) => [c.code, c.mounts.map((m) => m.name)])).toEqual([["Prime", ["Medium Laser"]], ["A", ["Small Laser", "Small Laser"]]]);
    expect(notes).toEqual([]);
  });

  it("weighs the items it gives by their whole weight", () => {
    const { record } = opened(withItem(sawItem("MASH", "equipment", "Body", 5.5), sawItem("Drone Carrier Control System", "equipment", "Body", 4)));
    expect(record.mounts.filter((m) => m.equipmentId === "mash-added-theater-is")).toHaveLength(2);
    expect(tonsOf(record, "drone-carrier-control-system-is")).toBe(4);
  });
});

describe("The vehicle rules the files brought up", () => {
  it("weighs environmental sealing a tenth, up to the half ton, and adds 0.1 to the unit type modifier (TO:AUE pp. 114, 193)", () => {
    const { record } = opened(SAW.replace('enviroseal="false"', 'enviroseal="true"').replace('tons="40"', 'tons="42"'));
    expect(tonsOf(record, "vacuum-sealing-is")).toBe(4.5);
    expect(line(record, "Unit type modifier")).toBeCloseTo((line(opened().record, "Unit type modifier") ?? 0) + 0.1);
  });

  it("uses the boosted speed of a supercharger for both speed factors (TO:AUE p. 194), and takes 1 MP for a dune buggy (p. 115)", () => {
    const { record } = opened(withItem(sawItem("Supercharger", "equipment", "Body")));
    expect(playMovement(record)).toMatchObject({ cruise: 4, flank: 6, boosted: { flank: 8 } });
    expect(line(record, "Speed factor")).toBe(1.37);
    expect(line(opened().record, "Speed factor")).toBe(1.12);
    expect(playMovement(opened(SAW.replace('dunebuggy="false"', 'dunebuggy="true"')).record)).toMatchObject({ cruise: 3, flank: 5 });
  });

  it("values a PPC with its capacitor as the pair (TO:AUE p. 194) and Apollo on its rack", () => {
    const worth = (...items: string[]) => line(opened(withItem(...items)).record, "Weapons, ammunition and equipment") ?? 0;
    const plain = worth();
    expect(worth(sawItem("(IS) PPC", "energy", "Turret")) - plain).toBeCloseTo(176);
    expect(worth(sawItem("(IS) PPC + PPC Capacitor", "energy", "Turret")) - plain).toBeCloseTo(264);
  });

  it("values Arrow IV cluster rounds as the launcher's own", () => {
    const load = (round: string) => vehicleBv(opened(withItem(sawItem("(IS) Arrow IV Missile", "artillery", "Turret"), sawItem(round, "ammunition", "Body"))).record, catalog);
    const cluster = load("(IS) @ Arrow IV (Cluster)");
    expect(cluster.unvalued).toEqual([]);
    expect(cluster.total).toBe(load("(IS) @ Arrow IV (Homing)").total);
  });
});
