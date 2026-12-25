// The Hedgehog and the Harasser of Stardate Vol. 3 No. 5 (data/hedgehog.ts): an armless tripod, built as its sheet prints it. Its play on the map board is in maps/hedgehog.test.ts.
import { beforeAll, describe, expect, it } from "vitest";
import { magazineListFor } from "../data/battletechnology-designs";
import { HEDGEHOG_STRUCTURE } from "../data/hedgehog";
import { partListed, rulesetOf } from "../data/rulesets";
import { magazineDesignOf } from "./battletechnology-designs";
import type { Catalog } from "./catalog";
import { loadCatalog, locationsFor, mountsRequired } from "./catalog";
import { runChecks } from "./checks";
import { mtfBlocked } from "./megamek/mtf-write";
import { layout, maxArmor, structurePoints, weights } from "./mech";
import type { MechRecord } from "./mech";
import { officialState } from "./official";

const HOG = "magazine-sd3-5-hdg-2b";
const HARASSER = "magazine-sd3-5-hdg-2b1";
const CANON = ["manual-1987", "compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"];
const LATER = ["master-rules-revised", "total-warfare", "bcr-tm"];

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const made = (id: string, edition: string): MechRecord => magazineDesignOf(id, edition, catalog) as MechRecord;

describe("the Hedgehog's body", () => {
  it("has the structure, armor and weight the sheet prints, and room for all it carries", () => {
    for (const id of [HOG, HARASSER]) {
      const unit = made(id, "compendium-1990");
      expect(structurePoints(unit), id).toEqual({ HD: 3, CT: 13, LM: 6, RM: 6, CM: 6, LL: 8, RL: 8, CL: 8 });
      expect(Object.values(unit.armor).reduce((sum, plate) => sum + (plate?.front ?? 0) + (plate?.rear ?? 0), 0), id).toBe(106);
      expect(maxArmor(unit), id).toMatchObject({ CT: 26, LM: 12, CM: 12, CL: 16 });
      expect(weights(unit, catalog.factsOf).total, id).toBe(34);
      const { slots, unplaced, overflow, conflicts } = layout(unit, catalog.factsOf);
      expect([slots.CT?.length, slots.CM?.length, unplaced, overflow, conflicts], id).toEqual([18, 6, [], [], []]);
    }
    // At any other weight the body has the table's own points.
    expect(HEDGEHOG_STRUCTURE.tons).toBe(35);
    expect(structurePoints({ ...made(HOG, "compendium-1990"), tons: 40 }).CT).toBe(12);
  });

  it("is a tripod to an item that goes in each leg, and no unit of MegaMek's", () => {
    const tracks = catalog.byId("tracks-is");
    if (tracks === undefined) throw new Error("no tracks");
    expect([mountsRequired(tracks, "armless-tripod"), locationsFor(tracks, "armless-tripod")]).toEqual([mountsRequired(tracks, "tripod"), locationsFor(tracks, "tripod")]);
    expect(mtfBlocked(made(HOG, "total-warfare"))).toMatch(/MegaMek has no tripod without arms/);
  });

  it("is canon in the books of 1987 to 1998 and Licensed non-canon in the later ones, with the sheet's own faults and no others", () => {
    for (const edition of [...CANON, ...LATER]) {
      const canon = CANON.includes(edition);
      // Total Warfare and BattleMech Manual keep no list of parts, so the level alone speaks there.
      const ruleset = rulesetOf(edition);
      if (ruleset?.parts !== undefined) expect(partListed("configuration", "armless-tripod", ruleset), edition).toBe(canon);
      expect(magazineListFor(edition).filter((one) => one.id === HOG || one.id === HARASSER), edition).toHaveLength(2);
      for (const id of [HOG, HARASSER]) {
        const unit = made(id, edition);
        expect([edition, unit.rulesLevel, officialState(unit).official]).toEqual([edition, canon ? "standard" : "licensed-noncanon", canon]);
        // The 285 engine everywhere, and the ton the lasers leave where the Master Rules books want every ton used.
        const errors = runChecks(unit, catalog).filter((one) => one.level === "error").map((one) => one.check).sort();
        expect([edition, errors]).toEqual([edition, edition.startsWith("master-rules") ? ["engine", "weight"] : ["engine"]]);
      }
    }
  });
});

describe("a book that marks no levels", () => {
  it("asks none for what its own list names, whatever level another book gives it", () => {
    const levels = (id: string) => runChecks(made(id, "rules-of-warfare"), catalog).filter((one) => one.check === "level" && /Thumper|Arrow IV|Armless|Smoke/.test(one.message));
    expect(["battletechnology-14-hnt-1s", "battletechnology-21-avt-7a", HOG].flatMap(levels)).toEqual([]);
  });
});
