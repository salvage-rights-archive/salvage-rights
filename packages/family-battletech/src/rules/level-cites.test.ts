// A level note cites the page that prints the level: a special engine, structure, armor or heat sink is rated in Tactical Operations:
// Advanced Units and Equipment, not on the TechManual page of its plain table. And the Remote Drone Command Console is Advanced
// (IO:AE printed p. 84). The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { aeroLevelItems } from "./aero-checks";
import { sabutaiPrime } from "./aero-omni-fixtures";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";
import type { Catalog } from "./catalog";
import { bipedRecord } from "./fixtures";
import { equipmentLevel, levelItems } from "./levels";
import { editRecord } from "./mech";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const TO = "Tactical Operations: Advanced Units and Equipment";
const cites = (change: (d: MechRecord) => void, what: string) => levelItems(editRecord(bipedRecord(), change), catalog).find((i) => i.what === what)?.cite;

describe("where a level note points", () => {
  eachRow<[string, string, (d: MechRecord) => void, number]>([
    ["hardened armor", "armor", (d) => void (d.chassis.armorType = "hardened"), 93],
    ["Ferro-Lamellor armor", "armor", (d) => void (d.chassis.armorType = "ferro-lamellor"), 92],
    ["Endo-Composite structure", "structure", (d) => void (d.chassis.structure = "endo-composite"), 154],
    ["reinforced structure", "structure", (d) => void (d.chassis.structure = "reinforced"), 155],
    ["an XXL engine", "engine", (d) => void (d.chassis.engine.type = "xxl"), 121],
    ["a large engine", "engine", (d) => void (d.chassis.engine.type = "large"), 119],
    ["laser heat sinks", "heat sink", (d) => void (d.chassis.heatSinks.type = "laser"), 129],
  ])("sends %s to the page that rates it", (_name, what, change, page) => {
    expect(cites(change, what)).toMatchObject({ book: TO, page });
  });

  eachRow<[string, () => void | Promise<void>]>([
    ["keeps a plain part on its table's page", () => {
      expect(cites(() => undefined, "engine")).toMatchObject({ book: "TechManual", page: 50 });
    }],

    ["does the same for a fighter's engine", () => {
      const fighter = { ...sabutaiPrime(), engine: { ...sabutaiPrime().engine, type: "xxl-clan" } };
      expect(aeroLevelItems(fighter, catalog).find((i) => i.what === "engine")?.cite).toBe(`${TO}, p. 121`);
    }],
  ])("where a level note points: plain part and fighter: %s", (_name, run) => run());
});

describe("the Remote Drone Command Console", () => {
  it("is Advanced", () => {
    const row = catalog.byId("remote-drone-command-console-is");
    expect(row && equipmentLevel(row)).toBe("advanced");
  });
});
