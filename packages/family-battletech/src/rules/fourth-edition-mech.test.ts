// BattleTech, Fourth Edition (FASA 1604, 1996): the tonnage its construction chapter prints (10 to 100 tons, r.p40) and the chassis
// figures its tables give (structure r.p40, the 79 engine weights r.p41, the worked engine 210 with 8 held sinks r.p43, the jump jet
// weights r.p43). Under-weight is a note: the book says the total "may not exceed" the tonnage and nothing of falling short (r.p40;
// owner rulings 30 and 32). Figures from `edition-4th-1996-audit.md` section 3. Plan `fourth-edition-plan.md`, task 2.
import { beforeAll, describe, expect } from "vitest";
import { ENGINE_WEIGHTS, INTERNAL_STRUCTURE } from "../data/chassis";
import { mechWeights, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { copyToEdition } from "./copy-edition";
import { bipedRecord, mount } from "./fixtures";
import { totalHeatSinks, weights } from "./mech";
import type { MechRecord } from "./mech";
import { eachRow } from "./each-row";

const EDITION = "fourth-edition";
const BOOK = "BattleTech (Fourth Edition)";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A shell with no equipment, walking 4 (an engine rated four times its tonnage), so that only the weight rule is in question. */
const shell = (tons: number, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  ...patch,
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 }, ...patch.chassis },
  mounts: patch.mounts ?? [],
});

const errors = (record: MechRecord) => runChecks(record, catalog).filter((finding) => finding.level === "error");
const weightErrors = (record: MechRecord) => errors(record).filter((finding) => finding.check === "weight");

describe("a 'Mech under the Fourth Edition book", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["weighs 10 to 100 tons in fives, as its construction step 1 prints (p. 40)", () => {
      expect(rulesetOf(EDITION).rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 40 });
      for (const tons of [10, 15, 30, 100]) expect(weightErrors(shell(tons)), String(tons)).toEqual([]);
      for (const tons of [5, 105]) {
        expect(weightErrors(shell(tons)).map((finding) => finding.message), String(tons)).toEqual([
          `A BattleMech weighs 10 to 100 tons in steps of 5; ${String(tons)} is not allowed.`,
        ]);
      }
    }],

    ["cites a finding to the book's own page, and leaves the cite off a check the book has no rule for (design 2.3)", () => {
      expect(weightErrors(shell(105))[0]?.cite).toEqual({ book: BOOK, page: 40 });
      // Armor past twice a location's boxes (r.p44, read with the armor rules of r.p43) cites the armor page.
      const overloaded = shell(30, { armor: { ...shell(30).armor, CT: { front: 20, rear: 10 } } });
      const armor = errors(overloaded).filter((finding) => finding.check === "armor");
      expect(armor.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 43 }]);
      // The book lists no endo steel (audit 5): its check has no page, so a finding from it would print none.
      expect(rulesetOf(EDITION).rules?.checkPages?.["slots-structure"]).toBeUndefined();
    }],

    ["gives an under-weight 'Mech a note, not an error: the book sets no least weight for the parts (pp. 40, rulings 30 and 32)", () => {
      const record = shell(30);
      const total = weights(record, catalog.factsOf).total;
      expect(total).not.toBeNull();
      expect(total ?? 0).toBeLessThan(30);
      const found = runChecks(record, catalog).filter((finding) => finding.check === "weight");
      expect(found.map((finding) => finding.level)).toEqual(["note"]);
      expect(found[0]?.message).toContain("is unused.");
      expect(found[0]?.message).not.toContain("does not let a 'Mech weigh less than its tonnage");
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 40 });
    }],

    ["prints the Internal Structure Table's nineteen rows (r.p40)", () => {
      const rows: [number, number, number, number, number][] = [
        [10, 4, 3, 1, 2], [15, 5, 4, 2, 3], [20, 6, 5, 3, 4], [25, 8, 6, 4, 6], [30, 10, 7, 5, 7],
        [35, 11, 8, 6, 8], [40, 12, 10, 6, 10], [45, 14, 11, 7, 11], [50, 16, 12, 8, 12], [55, 18, 13, 9, 13],
        [60, 20, 14, 10, 14], [65, 21, 15, 10, 15], [70, 22, 15, 11, 15], [75, 23, 16, 12, 16], [80, 25, 17, 13, 17],
        [85, 27, 18, 14, 18], [90, 29, 19, 15, 19], [95, 30, 20, 16, 20], [100, 31, 21, 17, 21],
      ];
      expect(Object.keys(INTERNAL_STRUCTURE.rows).map(Number)).toHaveLength(19);
      for (const [tons, ct, side, arm, leg] of rows) expect(INTERNAL_STRUCTURE.rows[tons], String(tons)).toEqual({ ct, side, arm, leg });
    }],

    ["prints the Fusion Engine Table's 79 weights, 10 to 400 in fives (r.p41)", () => {
      const weightsByRating: Record<number, number> = {
        10: 0.5, 15: 0.5, 20: 0.5, 25: 0.5, 30: 1, 35: 1, 40: 1, 45: 1, 50: 1.5, 55: 1.5, 60: 1.5,
        65: 2, 70: 2, 75: 2, 80: 2.5, 85: 2.5, 90: 3, 95: 3, 100: 3, 105: 3.5, 110: 3.5, 115: 4, 120: 4,
        125: 4, 130: 4.5, 135: 4.5, 140: 5, 145: 5, 150: 5.5, 155: 5.5, 160: 6, 165: 6, 170: 6, 175: 7,
        180: 7, 185: 7.5, 190: 7.5, 195: 8, 200: 8.5, 205: 8.5,
        210: 9, 215: 9.5, 220: 10, 225: 10, 230: 10.5, 235: 11, 240: 11.5, 245: 12, 250: 12.5, 255: 13,
        260: 13.5, 265: 14, 270: 14.5, 275: 15.5, 280: 16, 285: 16.5, 290: 17.5, 295: 18, 300: 19,
        305: 19.5, 310: 20.5, 315: 21.5, 320: 22.5, 325: 23.5, 330: 24.5, 335: 25.5, 340: 27, 345: 28.5,
        350: 29.5, 355: 31.5, 360: 33, 365: 34.5, 370: 36.5, 375: 38.5, 380: 41, 385: 43.5, 390: 46,
        395: 49, 400: 52.5,
      };
      expect(Object.keys(ENGINE_WEIGHTS.rows)).toHaveLength(79);
      expect(ENGINE_WEIGHTS.rows).toEqual(weightsByRating);
    }],

    ["holds eight heat sinks in a 210 engine, as its worked example prints (p. 43)", () => {
      const record = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 210 } } });
      const found = runChecks(record, catalog).find((finding) => finding.check === "heat-sinks" && finding.level === "error");
      expect(found?.message).toContain("the engine can hold 8");
    }],

    ["weighs a jump jet half a ton to 55 tons, one ton to 85 and two above it (r.p43)", () => {
      const jet = (tons: number) => catalog.factsOf(mount("jj", "jump-jet-is", "LL", 4), bipedRecord({ editionId: EDITION, tons }))?.tons;
      expect([10, 55, 60, 85, 90, 100].map(jet)).toEqual([0.5, 0.5, 1, 1, 2, 2]);
    }],

    ["makes the Catapult's worked heat example 20 points, 15 sinks and 5 net (r.p34)", () => {
      const chassis = { ...bipedRecord().chassis, engine: { type: "standard" as const, rating: 260 }, heatSinks: { type: "single", count: 15 } };
      const record = shell(65, {
        chassis,
        mounts: [
          mount("lrm-l", "lrm-15-is", "LT", 0),
          mount("lrm-r", "lrm-15-is", "RT", 0),
          mount("laser-1", "medium-laser-is", "LA", 4),
          mount("laser-2", "medium-laser-is", "RA", 4),
          mount("laser-3", "medium-laser-is", "CT", 0),
        ],
      });
      // Walking adds 1 heat; each weapon adds the row's heat (LRM 15: 5, medium laser: 3).
      const heat = record.mounts.reduce((sum, m) => sum + (catalog.rowFor(m.equipmentId ?? "", EDITION)?.heat ?? 0), 1);
      expect(heat).toBe(20);
      expect(totalHeatSinks(record.chassis.heatSinks)).toBe(15);
      expect(heat - totalHeatSinks(record.chassis.heatSinks)).toBe(5);
    }],

    ["lists every weight from 10 to 100 in its own walk, at its p. 40 (ruling 12)", () => {
      const walk = mechWeights(rulesetOf(EDITION));
      expect([...walk.keys()].sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)))).toEqual(
        Array.from({ length: 19 }, (_, i) => `weight:${String((i + 2) * 5)}`),
      );
      expect(walk.get("weight:10")).toEqual({ level: "standard", book: BOOK, page: 40 });
      expect(walk.get("weight:15")).toEqual({ level: "standard", book: BOOK, page: 40 });
    }],

    ["reads the edition's own range when a copy has to weigh in", () => {
      const ten = { ...shell(10), name: { chassis: "Ten", model: "TN-1" } };
      // A book that keeps to 20 to 100 tons reports the weight the older book allows: without the edition's own range the copy would count the
      // weight as the source's own finding and say nothing.
      for (const [target, name] of [["master-rules-1998", "Master Rules (1998)"], ["master-rules-revised", "Master Rules, Revised"]] as const) {
        const lack = copyToEdition(ten, target, catalog).lacks.find((entry) => entry.what === "10 tons");
        expect(lack?.why, target).toBe(`${name} builds BattleMechs of 20 to 100 tons.`);
      }
      // And the Fourth Edition takes a 15-ton 'Mech from a later book: its own range is 10 to 100.
      const fifteen = { ...shell(15), editionId: "total-warfare", rulesLevel: "licensed-noncanon" as const };
      expect(copyToEdition(fifteen, EDITION, catalog).lacks.map((entry) => entry.what)).not.toContain("15 tons");
    }],
  ])("a 'Mech under the Fourth Edition book: %s", (_name, run) => run());
});
