// Maximum Tech, Revised: the large engines (p. 58), the targeting and tracking systems and the satellite uplink (pp. 58-59), and the command console (p. 59), as Level Three parts and items of Master Rules, Revised
// (plan 9, task 5). The figures are audit A's, read against the page images: the Large Fusion Engine Table of p. 58 and its Combined Engines Table. The large engines are offered under a current edition too, from TO:AUE (p. 120), at the Experimental level.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_TYPES } from "../data/chassis";
import { listedLevel, MASTER_RULES_REVISED } from "../data/rulesets";
import { equipmentAvailable, partAvailable } from "./availability";
import { apocryphalAt } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";
import { engineTons } from "./mech";
import { weightLine } from "./walk";

const MR = "master-rules-revised";
const TW = "total-warfare";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const three = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", ...patch });
const withEngine = (type: string, rating: number, patch: Partial<MechRecord> = {}): MechRecord => {
  const base = three(patch);
  return { ...base, chassis: { ...base.chassis, engine: { type, rating } } };
};

describe("the large engines (p. 58)", () => {
  it("weigh what the Large Fusion Engine Table prints for ratings 405 to 500, and the extralight and XXL kinds a half and a third of it, to the half ton (and 4 more checks, each labelled in the body)", () => {
    // weigh what the Large Fusion Engine Table prints for ratings 405 to 500, and the extralight and XXL kinds a half and a third of it, to the half ton
    expect([405, 440, 480, 500].map((rating) => engineTons("large", rating))).toEqual([56.5, 107.5, 275.5, 462.5]);
    // 275.5 / 2 = 137.75, up to 138; 275.5 / 3 = 91.83, up to 92.
    expect([engineTons("large-xl", 480), engineTons("large-xl-clan", 480), engineTons("large-xxl", 480), engineTons("large-xxl-clan", 480)]).toEqual([138, 138, 92, 92]);
    // A large internal combustion engine weighs twice the large standard one.
    expect(engineTons("large-ice", 480)).toBe(551);
    // None is built at a rating of 400 or less.
    expect(engineTons("large", 400)).toBeNull();
    // take the slots the Combined Engines Table prints: 2 more in the center torso, and the side torsos of the extralight and XXL kinds
    {
      const slots = (id: string) => [ENGINE_TYPES.types[id]?.ct, ENGINE_TYPES.types[id]?.side];
      expect([slots("large"), slots("large-xl"), slots("large-xl-clan"), slots("large-xxl"), slots("large-xxl-clan"), slots("large-ice")]).toEqual([[8, 0], [8, 3], [8, 2], [8, 6], [8, 4], [8, 0]]);
    }
    // need a rating of 480 and a 275.5 t engine and a 5 t gyro for an 80 t 'Mech that walks 6
    {
      const record = withEngine("large", 80 * 6, { tons: 80 });
      expect([weightLine(record, catalog, "Engine"), weightLine(record, catalog, "Gyro")]).toEqual([275.5, 5]);
      expect(runChecks(record, catalog).filter((f) => f.check === "engine" && f.level === "error")).toEqual([]);
    }
    // are offered from Level Three to a unit of their tech base, listed on p. 58, and under a current edition at the Experimental level (TO:AUE p. 120)
    {
      const kinds: [string, "inner-sphere" | "clan"][] = [["large", "inner-sphere"], ["large-xl", "inner-sphere"], ["large-xl-clan", "clan"], ["large-xxl", "inner-sphere"], ["large-xxl-clan", "clan"]];
      for (const [key, base] of kinds) {
        expect([key, listedLevel("part", `engine:${key}`, MASTER_RULES_REVISED)]).toEqual([key, { level: "experimental", book: MAXIMUM, page: 58 }]);
        expect([key, partAvailable("engine", key, three({ techBase: base }))]).toEqual([key, true]);
        expect([key, partAvailable("engine", key, three({ techBase: base, rulesLevel: "standard" }))]).toEqual([key, false]);
        expect([key, partAvailable("engine", key, bipedRecord({ editionId: TW, techBase: base, year: 3140, rulesLevel: "experimental" }))]).toEqual([key, true]);
        expect([key, partAvailable("engine", key, bipedRecord({ editionId: TW, techBase: base, year: 3140, rulesLevel: "advanced" }))]).toEqual([key, false]);
      }
    }
    // are an error under a current edition below the Experimental level, and for a rating the table does not hold
    {
      const current = { ...withEngine("large", 480), editionId: TW, year: 3140, rulesLevel: "advanced" as const };
      expect(runChecks(current, catalog).some((f) => f.check === "level" && f.level === "error" && /Experimental/.test(f.message))).toBe(true);
      expect(runChecks({ ...current, rulesLevel: "experimental" }, catalog).filter((f) => (f.check === "level" || f.check === "parts") && f.level === "error")).toEqual([]);
      const low = runChecks(withEngine("large", 300), catalog).filter((f) => f.check === "level-three" && f.level === "error");
      expect(low.map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 58 }]);
      const standardAtHigh = runChecks(withEngine("standard", 480), catalog).filter((f) => f.check === "engine" && f.level === "error");
      expect(standardAtHigh.length).toBeGreaterThan(0);
    }
  });
});

describe("the targeting and tracking systems and the uplink (pp. 58-59)", () => {
  const STEMS = ["long-range-targeting", "short-range-targeting", "variable-range-targeting", "anti-aircraft-targeting", "multi-trac", "multi-trac-ii", "enhanced-satellite-uplink"];
  const ids = STEMS.flatMap((stem) => [`${stem}-is`, `${stem}-clan`]);
  const row = (id: string) => catalog.byId(id) as EquipmentRow;
  it("are rows of the edition alone, at Level Three, on the pages that describe them (and 2 more checks, each labelled in the body)", () => {
    // are rows of the edition alone, at Level Three, on the pages that describe them
    for (const id of ids) {
      const base = row(id).techBase;
      expect([id, equipmentAvailable(row(id), three({ techBase: base }), catalog)]).toEqual([id, true]);
      expect([id, equipmentAvailable(row(id), three({ techBase: base, rulesLevel: "standard" }), catalog)]).toEqual([id, false]);
      // The current book dropped the system; at Licensed non-canon it is offered again from the older book (plan 1998, task 5). The uplink is not among
      // the items Total Warfare dropped (it is not in the apocrypha), so it stays hidden.
      const dropped = apocryphalAt(id, TW, "unlimited") !== undefined;
      expect([id, equipmentAvailable(row(id), bipedRecord({ editionId: TW, techBase: base, year: 3140, rulesLevel: "unlimited" }), catalog)]).toEqual([id, dropped]);
      expect([id, equipmentAvailable(row(id), bipedRecord({ editionId: TW, techBase: base, year: 3140, rulesLevel: "experimental" }), catalog)]).toEqual([id, false]);
      expect(listedLevel("equipment", id, MASTER_RULES_REVISED)?.level).toBe("experimental");
    }
    expect(catalog.byId("variable-range-targeting-is")?.onlyEditions).toEqual([MR]);
    // weigh and take what the book says: variable-range and Multi-Trac II 0.5 t and 1 head slot, the others no weight or space
    for (const stem of ["variable-range-targeting", "multi-trac-ii"]) expect([stem, row(`${stem}-is`).tons, row(`${stem}-is`).slots, row(`${stem}-is`).locations]).toEqual([stem, 0.5, 1, ["HD"]]);
    for (const stem of ["long-range-targeting", "short-range-targeting", "anti-aircraft-targeting", "multi-trac", "enhanced-satellite-uplink"]) expect([stem, row(`${stem}-is`).tons, row(`${stem}-is`).slots]).toEqual([stem, 0, 0]);
    // allow one system to a 'Mech, a targeting computer or a C3 computer counting as one (pp. 58-59, our reading of which items the sentence means)
    {
      const one = three({ mounts: [mount("a", "long-range-targeting-is", "HD", null)] });
      expect(runChecks(one, catalog).filter((f) => f.check === "one-per-unit")).toEqual([]);
      const two = three({ mounts: [mount("a", "long-range-targeting-is", "HD", null), mount("b", "multi-trac-is", "HD", null)] });
      expect(runChecks(two, catalog).filter((f) => f.check === "one-per-unit").map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 58 }]);
      const withComputer = three({ mounts: [mount("a", "variable-range-targeting-is", "HD", 5), mount("tc", "targeting-computer-is", "RT", 0)] });
      expect(runChecks(withComputer, catalog).filter((f) => f.check === "one-per-unit").map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 58 }]);
    }
  });
});

describe("the command console (p. 59)", () => {
  it("is Inner Sphere only and for 'Mechs of 60 tons and up", () => {
    expect(listedLevel("equipment", "cockpit-command-console-is", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 59 });
    expect(listedLevel("equipment", "cockpit-command-console-clan", MASTER_RULES_REVISED)).toBeUndefined();
    const at = (tons: number) => runChecks(three({ tons, mounts: [mount("c", "cockpit-command-console-is", "HD", 5)] }), catalog).filter((f) => f.check === "level-three" && f.level === "error");
    expect(at(55).map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 60 }]); // p. 59 says Inner Sphere only, p. 60 heavy or assault
    expect(at(60)).toEqual([]);
    expect(at(100)).toEqual([]);
  });
});
