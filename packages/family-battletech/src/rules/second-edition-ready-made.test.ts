// The Second Edition's ready-made list: the 1985 book's fourteen sample 'Mechs (pp. 36-41) and CityTech's six further 'Mechs and six vehicles
// (pp. 43-44), as the page images print them. Figures only; the sheets' slips are kept and named.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import { SECOND_EDITION_READY_MADE, readyMadeId } from "../data/second-edition-ready-made";
import type { MechSpec } from "../data/second-edition-ready-made";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import type { MechRecord } from "./mech";
import { readyMadeBuilder } from "./ready-made";
import { readyMadeOf } from "./second-edition-ready-made";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mechs = SECOND_EDITION_READY_MADE.filter((spec): spec is MechSpec => spec.family === "mech");
const armorSum = (spec: MechSpec): number =>
  Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
const list = rulesetOf("second-edition").rules?.readyMade ?? [];

describe("the Second Edition's ready-made list", () => {
  it("lists, cites and builds the designs", () => {
    {
      // is the 1985 book's fourteen 'Mechs, CityTech's six more and its six vehicles, each design once
      expect(list).toHaveLength(26);
      expect(new Set(list.map((design) => design.id)).size).toBe(26);
      expect(mechs.filter((spec) => spec.book === "BattleTech (Second Edition)")).toHaveLength(14);
      expect(mechs.filter((spec) => spec.book === "CityTech")).toHaveLength(6);
      expect(SECOND_EDITION_READY_MADE.filter((spec) => spec.family === "vehicle")).toHaveLength(6);
    }
    {
      // names the 1985 pages 36 to 41 and CityTech's 43 and 44, and CityTech's repeats of six 1985 designs as the other printing
      expect(new Set(mechs.filter((spec) => spec.book !== "CityTech").map((spec) => spec.page))).toEqual(new Set([36, 37, 38, 39, 40, 41]));
      const repeated = list.filter((design) => design.also !== undefined).map((design) => design.name).sort();
      expect(repeated).toEqual(["ARC-2R Archer", "CRD-3R Crusader", "MAD-3R Marauder", "RFL-3N Rifleman", "SHD-2H Shadow Hawk", "WHM-6R Warhammer"]);
      for (const design of list.filter((one) => one.also !== undefined)) expect([design.also?.book, design.also?.sheet]).toEqual(["CityTech", 44]);
    }
    {
      // builds every design as a unit of this edition, OFFICIAL with its book and page, with no price and no year
      const build = readyMadeBuilder("second-edition");
      expect(build).toBeDefined();
      for (const design of list) {
        const unit = build?.(design.id, catalog) as MechRecord | VehicleRecord;
        expect([design.id, unit.editionId]).toEqual([design.id, "second-edition"]);
        expect(unit.official, design.id).toBeDefined();
        expect(unit.year, design.id).toBeNull();
        expect("source" in unit ? (unit as MechRecord).source?.values?.cost : undefined, design.id).toBeUndefined();
      }
    }
  });

  it("keeps each 'Mech's printed figures, armor sums and mounts", () => {
    {
      // keeps each 'Mech's printed tonnage, engine, sinks and armor, location by location
      const archer = readyMadeOf(readyMadeId(mechs[0] as MechSpec), catalog) as MechRecord;
      expect(archer.name).toEqual({ chassis: "Archer", model: "ARC-2R" });
      expect([archer.tons, archer.chassis.engine.rating, archer.chassis.heatSinks.count]).toEqual([70, 280, 10]);
      expect(archer.armor.CT).toEqual({ front: 34, rear: 10 });
      expect(archer.armor.RA).toEqual({ front: 23 });
      const warhammer = readyMadeOf("second-edition-whm-6r", catalog) as MechRecord;
      expect([warhammer.tons, warhammer.chassis.engine.rating, warhammer.chassis.heatSinks.count]).toEqual([70, 280, 18]);
      expect(warhammer.mounts.filter((mount) => mount.equipmentId === "ppc-is").map((mount) => mount.location).sort()).toEqual(["LA", "RA"]);
      const locust = readyMadeOf("second-edition-lct-1v", catalog) as MechRecord;
      expect([locust.tons, locust.chassis.engine.rating]).toEqual([20, 160]);
      expect(locust.mounts.filter((mount) => mount.equipmentId === "machine-gun-is")).toHaveLength(2);
    }
    {
      // adds each armor factor up as printed, except where the sheet's own figures do not (and each such sheet says so)
      const off = mechs.filter((spec) => armorSum(spec) !== spec.armorFactor).map((spec) => spec.model);
      expect(off.sort()).toEqual(["ARC-2R", "CRD-3R", "HBK-4G", "MAD-3R", "STK-3F"]);
      for (const spec of mechs.filter((one) => armorSum(one) !== one.armorFactor)) expect(spec.slips?.join(" ") ?? "", spec.model).toContain("armor factor");
    }
    {
      // places every mount in the slots its location has free, each with an id of its own
      for (const spec of mechs) {
        const record = readyMadeOf(readyMadeId(spec), catalog) as MechRecord;
        const ids = record.mounts.map((mount) => mount.id);
        expect([spec.model, new Set(ids).size]).toEqual([spec.model, ids.length]);
        const jets = record.mounts.filter((mount) => mount.equipmentId === "jump-jet-is").length;
        // The Spider and the Ostcout jump 8, the Wasp and the Stinger 6, the Wolverine and the Griffin 5, the Phoenix Hawk 6, the Shadow Hawk 3.
        if (["SDR-5V", "OTT-7J"].includes(spec.model)) expect(jets, spec.model).toBe(8);
        if (["WSP-1A", "STG-3R", "PXH-1"].includes(spec.model)) expect(jets, spec.model).toBe(6);
        if (["WVR-6R", "GRF-1N"].includes(spec.model)) expect(jets, spec.model).toBe(5);
        if (spec.model === "SHD-2H") expect(jets).toBe(3);
      }
    }
    {
      // keeps the rear-facing lasers the sheets mark (R)
      const archer = readyMadeOf("second-edition-arc-2r", catalog) as MechRecord;
      expect(archer.mounts.filter((mount) => mount.rear === true)).toHaveLength(2);
      const master = readyMadeOf("second-edition-blr-1g", catalog) as MechRecord;
      expect(master.mounts.filter((mount) => mount.rear === true).map((mount) => mount.location).sort()).toEqual(["LT", "RT"]);
    }
  });

  it("builds the vehicles and records the printed slips", () => {
    {
      // builds the six vehicles with the sheet's motive type, cruise, turret, armor and weapons
      const condor = readyMadeOf("second-edition-condor", catalog) as VehicleRecord;
      expect([condor.motive, condor.cruise, condor.tons, condor.turret, condor.turretTons, condor.armor.tons]).toEqual(["hover", 8, 50, true, 1, 8.5]);
      expect(condor.engine.type).toBe("ice");
      expect(condor.armor.points).toEqual({ f: 40, l: 25, r: 25, b: 21, t: 25 });
      expect(condor.mounts.filter((mount) => mount.equipmentId === "flamer-is").map((mount) => mount.location).sort()).toEqual(["b", "f"]);
      const hunter = readyMadeOf("second-edition-hunter", catalog) as VehicleRecord;
      expect([hunter.motive, hunter.engine.type, hunter.turret, hunter.heatSinks.count]).toEqual(["tracked", "standard", false, 10]);
      const demolisher = readyMadeOf("second-edition-demolisher", catalog) as VehicleRecord;
      expect([demolisher.tons, demolisher.turretTons, demolisher.armor.tons]).toEqual([80, 3, 10]);
      expect(demolisher.mounts.filter((mount) => mount.equipmentId === "ac-20-is")).toHaveLength(2);
      const scout = readyMadeOf("second-edition-wheeled-scout", catalog) as VehicleRecord;
      expect([scout.motive, scout.cruise, scout.tons]).toEqual(["wheeled", 7, 20]);
    }
    {
      // records the printed slips on the designs that carry them
      const slipped = list.filter((design) => (design.slips ?? []).length > 0).map((design) => design.name).sort();
      expect(slipped).toEqual([
        "ARC-2R Archer", "CRD-3R Crusader", "HBK-4G Hunchback", "Hunter", "J. Edgar", "MAD-3R Marauder", "OSR-2C Ostroc", "SDR-5V Spider", "STK-3F Stalker",
        "TDR-5S Thunderbolt", "Vedette", "WSP-1A Wasp",
      ]);
    }
  });

});
