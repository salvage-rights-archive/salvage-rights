// Copying a unit to and from BattleTech, Fourth Edition (design 7 and 8; plan `fourth-edition-plan.md`, task 7). The box lacks everything above
// its one level, its 10- and 15-ton 'Mechs are offered to the 1998 book and Revised at Licensed non-canon with its page (owner ruling 12), and a
// Mordel import lands in the box and says what the box lacks. Figures from `edition-4th-1996-audit.md`.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn, asksLevels, buildsUnitType, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition, importLacks } from "./copy-edition";
import { bipedRecord, mount } from "./fixtures";
import { levelRow } from "./levels";
import type { MechRecord } from "./mech";
import { eachRow } from "./each-row";

const FOUR = "fourth-edition";
const MR98 = "master-rules-1998";
const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech (Fourth Edition)";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 'Mech of an edition's own building: an Inner Sphere biped with one medium laser. */
const biped = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === MR98 || editionId === MR ? null : 3025, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((lack) => lack.what);

describe("the Fourth Edition's level", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["is the game's own name, and no item is marked with it (r.p4)", () => {
      expect(rulesetOf(FOUR).levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
      expect(rulesetOf(FOUR).levelLabels?.standard).toBe("Level One");
      expect(rulesetOf(FOUR).rules?.levels).toBe(false);
      expect(asksLevels(rulesetOf(FOUR))).toBe(false);
    }],

    ["builds the BattleMech alone, and that one is ready", () => {
      expect(buildsUnitType(FOUR, "mech")).toBe(true);
      expect(buildsUnitType(FOUR, "omnimech")).toBe(false);
      expect(copyTargets(TW, "mech").map((edition) => edition.id)).toContain(FOUR);
    }],
  ])("the Fourth Edition's level: %s", (_name, run) => run());
});

describe("a 'Mech copied into the Fourth Edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["names each thing the box lacks, once", () => {
      const source = biped(TW, { rulesLevel: "experimental" });
      source.mounts = [mount("er", "er-large-laser-is", "RA", 0), mount("dhs", "double-heat-sink-is", "LT", 0)];
      const copy = copyToEdition(source, FOUR, catalog);
      const named = whats(copy.lacks);
      expect(named).toContain("ER Large Laser");
      expect(named).toContain("Double Heat Sink");
      expect(named).toContain("Year");
      expect(named).toContain(`${levelRow("experimental").label} level`);
      expect(new Set(named).size).toBe(named.length);
      expect(copy.record.editionId).toBe(FOUR);
    }],

    ["names a Clan 'Mech's tech base, and a quad's body", () => {
      const clan = biped(TW, { techBase: "clan", year: 3050 });
      const clanCopy = copyToEdition(clan, FOUR, catalog);
      expect(clanCopy.lacks.some((lack) => lack.why === "Builds Inner Sphere only.")).toBe(true);
      const quad = copyToEdition(biped(TW, { configuration: "quad" }), FOUR, catalog);
      expect(whats(quad.lacks).some((what) => / body$/.test(what))).toBe(true);
    }],
  ])("a 'Mech copied into the Fourth Edition: %s", (_name, run) => run());
});

describe("a 'Mech copied out of the Fourth Edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["names the 15 tons the 1998 book does not build, and nothing at Licensed non-canon", () => {
      const out = copyToEdition(biped(FOUR, { tons: 15 }), MR98, catalog);
      const weight = out.lacks.find((lack) => lack.what === "15 tons");
      expect(weight?.why).toContain("20 to 100");
      const licensed = copyToEdition(biped(FOUR, { tons: 15, rulesLevel: "licensed-noncanon" }), MR98, catalog);
      expect(whats(licensed.lacks)).not.toContain("15 tons");
      expect(licensed.record.rulesLevel).toBe("licensed-noncanon");
    }],

    ["offers its 10 and 15 ton 'Mechs to the 1998 book and Revised at Licensed non-canon", () => {
      for (const editionId of [MR98, MR]) {
        for (const tons of [10, 15]) {
          expect([editionId, apocryphalIn(editionId).get(`weight:${tons}`)], editionId).toEqual([
            editionId,
            { key: `weight:${tons}`, kind: "weight", from: FOUR, listed: { level: "licensed-noncanon", book: BOOK, page: 40 } },
          ]);
        }
      }
    }],

    ["leaves the current editions' own reading of those weights as it is", () => {
      expect(apocryphalIn(TW).get("weight:15")?.listed).toEqual({ level: "licensed-noncanon", book: "Maximum Tech, Revised", page: 64 });
    }],
  ])("a 'Mech copied out of the Fourth Edition: %s", (_name, run) => run());
});

describe("a Mordel import into the Fourth Edition", () => {
  it("lands in the box, each lack named once", () => {
    const named = whats(importLacks(biped(FOUR, { mounts: [mount("er", "er-large-laser-is", "RA", 0)] }), catalog));
    expect(named).toContain("ER Large Laser");
    expect(named).toContain("Year");
    expect(named).not.toContain("BattleMech");
    expect(new Set(named).size).toBe(named.length);
  });
});
