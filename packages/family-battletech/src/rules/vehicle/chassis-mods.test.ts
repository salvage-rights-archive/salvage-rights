// Combat vehicle chassis modifications and the other vehicle items MegaMek's files name (TO:AUE pp. 114-121, 193, 218-219; TechManual p. 98), read from a
// made-up .blk file: weight, price, the BV unit type modifier and the placement checks.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";
import { vehicleBv } from "./bv";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { itemFacts } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const read = (text: string) => {
  const made = fromBlk(text, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", () => "id");
  if (!made.ok) throw new Error(made.message);
  return made;
};
const withItems = (lines: Record<string, string[]>, base = TANK_BLK) =>
  Object.entries(lines).reduce((text, [where, items]) => text.replace(`<${where} Equipment>\n`, `<${where} Equipment>\n${items.join("\n")}\n`), base.replace("Frobnicator 9000\n", ""));
const typeModifier = (text: string) => vehicleBv(read(text).record, catalog).lines.find((l) => l.label === "Unit type modifier")?.value;
const messages = (text: string) => checkVehicle(read(text).record, catalog).map((f) => f.message);

describe("vehicle chassis modifications and items", () => {
  it("vehicle chassis modifications and items", () => {
    // reads MegaMek's names for them
    {
      const made = read(withItems({ Body: ["ISLimitedAmphibiousChassis", "ISDroneCarrierControlSystem:SIZE:4.0"], Rear: ["Hitch", "ISCombatVehicleEscapePod"] }));
      const ids = made.record.mounts.map((m) => `${m.equipmentId ?? "?"}@${m.location}`);
      expect(ids).toEqual(expect.arrayContaining(["limited-amphibious-is@body", "drone-carrier-control-system-is@body", "trailer-hitch-is@b", "combat-vehicle-escape-pod-is@b"]));
      expect(made.notes.join(" ")).not.toMatch(/not in our equipment table/);
    }
    // weighs the amphibious options by the vehicle's tonnage, the drone carrier by its drones, and prices them by their weight
    {
      const { record } = read(withItems({ Body: ["ISLimitedAmphibiousChassis", "ISDroneCarrierControlSystem:SIZE:4.0"], Rear: ["ISCombatVehicleEscapePod"] }));
      const tons = (id: string) => itemFacts(record.mounts.find((m) => m.equipmentId === id) ?? record.mounts[0]!, record, catalog).tons;
      expect(tons("limited-amphibious-is")).toBe(1.5); // 30 / 25, up to the half ton
      expect(tons("drone-carrier-control-system-is")).toBe(4); // 2 + 0.5 x 4
      expect(tons("combat-vehicle-escape-pod-is")).toBe(4);
      const lines = vehicleCost(record, catalog).lines;
      expect(lines.find((l) => l.label === "Limited Amphibious")?.cost).toBe(15_000);
      expect(lines.find((l) => l.label === "Drone Carrier Control System")?.cost).toBe(40_000);
      expect(lines.find((l) => l.label === "Combat Vehicle Escape Pod")?.cost).toBe(10_000);
      const full = read(withItems({ Body: ["ISFullyAmphibiousChassis"] })).record;
      expect(itemFacts(full.mounts.find((m) => m.equipmentId === "fully-amphibious-is")!, full, catalog).tons).toBe(3);
    }
    // adds the chassis modifiers to the unit type modifier, and the flotation hull's 1.25 to the final cost
    {
      const plain = typeModifier(TANK_BLK) ?? 0;
      expect(typeModifier(withItems({ Body: ["ISLimitedAmphibiousChassis"] }))).toBeCloseTo(plain + 0.1);
      expect(typeModifier(withItems({ Body: ["ISFullyAmphibiousChassis"] }))).toBeCloseTo(plain + 0.2);
      const hover = TANK_BLK.replace("Wheeled", "Hover");
      const bare = vehicleCost(read(hover.replace("Frobnicator 9000\n", "")).record, catalog);
      const floating = vehicleCost(read(withItems({ Body: ["ISFlotationHull"] }, hover)).record, catalog);
      expect(floating.multiplier / bare.multiplier).toBeCloseTo(1.25);
      expect(typeModifier(withItems({ Body: ["ISFlotationHull"] }, hover))).toBeCloseTo((typeModifier(hover) ?? 0) + 0.1);
    }
    // checks the motive types, the hitch's place and the one escape pod in the rear
    {
      expect(messages(withItems({ Body: ["ISFlotationHull"] }))).toContain("A flotation hull is for hover, WiGE and VTOL vehicles.");
      expect(messages(withItems({ Body: ["ISLimitedAmphibiousChassis"] }, TANK_BLK.replace("Wheeled", "Hover")))).toContain("The amphibious options are for tracked and wheeled vehicles.");
      expect(messages(withItems({ Right: ["Hitch"] }))).toContain("A trailer hitch goes in the front or the rear.");
      expect(messages(withItems({ Front: ["ISCombatVehicleEscapePod"] }))).toContain("The escape pod goes in the rear.");
      expect(messages(withItems({ Rear: ["ISCombatVehicleEscapePod", "ISCombatVehicleEscapePod"] }))).toContain("A vehicle may carry one escape pod.");
      const fine = messages(withItems({ Body: ["ISLimitedAmphibiousChassis"], Rear: ["Hitch", "ISCombatVehicleEscapePod"] }));
      expect(fine.filter((m) => /hitch|escape pod|amphibious|flotation/i.test(m))).toEqual([]);
    }
    // allows one Supercharger and flags a second (TO:AUE errata v7.0, p. 156)
    {
      expect(messages(withItems({ Body: ["IS Super Charger"] }))).not.toContain("A vehicle may mount only one Supercharger.");
      expect(messages(withItems({ Body: ["IS Super Charger", "IS Super Charger"] }))).toContain("A vehicle may mount only one Supercharger.");
    }
    // weighs a smart robotic control system at 5 percent of a vehicle of 10 tons or more, nothing under, and prices it at 5,000 + 10,000 a ton
    {
      const { record } = read(withItems({ Body: ["SmartRoboticControlSystem"] }));
      const srcs = record.mounts.find((m) => m.equipmentId === "smart-robotic-control-system-is");
      expect(srcs).toBeDefined();
      expect(itemFacts(srcs!, record, catalog).tons).toBe(1.5); // 30 x 0.05, up to the half ton
      expect(vehicleCost(record, catalog).lines.find((l) => l.label === "Smart Robotic Control System")?.cost).toBe(20_000);
      const small = read(withItems({ Body: ["SmartRoboticControlSystem"] }).replace("<tonnage>\n30.0", "<tonnage>\n5.0")).record;
      expect(itemFacts(small.mounts.find((m) => m.equipmentId === "smart-robotic-control-system-is")!, small, catalog).tons).toBe(0);
    }
    // reads a one-shot torpedo launcher as its one-shot row, at the Unlimited level
    {
      const { record } = read(withItems({ Front: ["ISSRT2OS"] }));
      const os = record.mounts.find((m) => m.equipmentId === "srt-2-os-is");
      expect(os).toBeDefined();
      expect(catalog.byId("srt-2-os-is")?.rulesLevel).toBe("unlimited");
      expect(catalog.byId("srt-2-ios-is")).toBeUndefined();
    }
    // keeps a support vehicle's chassis modifications and fire control on a combat vehicle, and the check reports each
    {
      const made = read(withItems({ Body: ["ISOffRoadChassis", "Armored Chassis", "Advanced Fire Control"] }));
      expect(made.record.mounts.map((m) => m.equipmentId)).toEqual(expect.arrayContaining(["off-road-chassis-is", "armored-chassis-is", "advanced-fire-control-is"]));
      const found = checkVehicle(made.record, catalog).map((f) => f.message).filter((m) => /belongs to a support vehicle/.test(m));
      expect(found).toHaveLength(3);
    }
  });
});
