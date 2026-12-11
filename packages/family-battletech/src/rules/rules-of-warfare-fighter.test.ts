// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing 1995): the simplified fighter system of pp. 70-75 (plan
// rules-of-warfare, task 9; design s.1 and s.9 item 9). Read on the page images 2026-12-08 and recorded in `rules-of-warfare-audit-A.md`
// s.9: p. 70 prints the construction (three weight classes with their fuselage armor, tons and bombs, every weapon forward, a ton of
// ammunition for every weapon that uses any, and no heat sinks or control components); pp. 71 and 74 are illustration; pp. 72-73 and 75
// print the play figures. The book prints no thrust, structure or movement figure for the system, so none is kept.
import { beforeAll, describe, expect, it } from "vitest";
import { buildsUnitType, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { checkSimplifiedFighter, fighterClassOf, fighterOffered, fighterTons, newSimplifiedFighter } from "./simplified-fighter";
import type { FighterClassId, SimplifiedFighterRecord } from "./simplified-fighter";

const EDITION = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const classes = () => rulesetOf(EDITION).rules?.fighter?.classes ?? [];
const fighter = (classId: FighterClassId, items: readonly string[], bombs = 0): SimplifiedFighterRecord =>
  newSimplifiedFighter(
    { id: "f1", chassis: "Test Fighter", classId, bombs, mounts: items.map((equipmentId) => ({ equipmentId })) },
    EDITION,
  );
const findings = (classId: FighterClassId, items: readonly string[], bombs = 0) => checkSimplifiedFighter(fighter(classId, items, bombs), catalog);
const errors = (classId: FighterClassId, items: readonly string[], bombs = 0) => findings(classId, items, bombs).filter((row) => row.level === "error");

describe("the edition's simplified fighter", () => {
  it("prints the fighter classes and offers the unit type", () => {
    {
      // prints its three weight classes on p. 70: armor points, tons of weapons and equipment, bombs
      expect(classes().map((row) => [row.id, row.armor, row.tons, row.bombs])).toEqual([
        ["light", 25, 10, 5],
        ["medium", 50, 20, 10],
        ["heavy", 75, 30, 15],
      ]);
      expect(rulesetOf(EDITION).rules?.fighter?.page).toBe(70);
      expect(rulesetOf(EDITION).rules?.typePages.fighter).toBe(70);
      expect(fighterClassOf(fighter("medium", []) )?.name).toBe("Medium");
      expect(fighterClassOf(fighter("medium", []))?.armor).toBe(50);
    }
    {
      // is this edition's own unit type, and the later editions build none such
      expect(buildsUnitType(EDITION, "fighter")).toBe(true);
      for (const other of ["master-rules-1998", "master-rules-revised", "fourth-edition"]) expect(buildsUnitType(other, "fighter"), other).toBe(false);
    }
    {
      // is offered at Licensed non-canon in every later book, on this book's own page
      expect(fighterOffered(EDITION)).toMatchObject({ level: "standard", book: BOOK, page: 70 });
      for (const other of ["master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"]) {
        expect(fighterOffered(other), other).toMatchObject({ level: "licensed-noncanon", book: BOOK, page: 70 });
      }
    }
  });

  it("weighs weapons, bombs and heat as the book asks", () => {
    {
      // weighs the weapons and equipment against the class, and refuses a ton over it
      // A 7-ton PPC and three 1-ton medium lasers are 10 tons, all a light fighter may mount (p. 70).
      const ten = ["ppc-is", "medium-laser-is", "medium-laser-is", "medium-laser-is"];
      expect(fighterTons(fighter("light", ten), catalog)).toBe(10);
      expect(errors("light", ten)).toEqual([]);
      const over = errors("light", [...ten, "medium-laser-is"]);
      expect(over.map((row) => [row.check, row.level, row.cite?.page])).toEqual([["simplified-fighter-weight", "error", 70]]);
      expect(over[0]?.message).toContain("10 tons");
      // The same 11 tons are 1 of a medium fighter's 20.
      expect(errors("medium", [...ten, "medium-laser-is"])).toEqual([]);
    }
    {
      // carries its class's bombs and no more
      expect(errors("light", [], 5)).toEqual([]);
      expect(errors("medium", [], 10)).toEqual([]);
      const over = errors("light", [], 6);
      expect(over.map((row) => [row.check, row.cite?.page])).toEqual([["simplified-fighter-bombs", 70]]);
      expect(over[0]?.message).toContain("5");
    }
    {
      // asks for no heat sinks or control components
      // p. 70: the system "does not require players to assign each fighter heat sinks, control components, and other such items".
      expect(errors("light", ["heat-sink-is"]).map((row) => [row.check, row.cite?.page])).toEqual([["simplified-fighter-part", 70]]);
      expect(errors("light", ["double-heat-sink-is"]).map((row) => row.check)).toEqual(["simplified-fighter-part"]);
    }
  });

  it("asks ammunition, mounts and fires as the book prints", () => {
    {
      // asks a ton of ammunition for every weapon that uses any
      expect(errors("heavy", ["ac-10-is"]).map((row) => [row.check, row.cite?.page])).toEqual([["simplified-fighter-ammo", 70]]);
      expect(errors("heavy", ["ac-10-is", "ammo-ac-10-is"])).toEqual([]);
      // A ton for each weapon, not one for the class of weapon: two autocannons and one ton leave the second short, and only the second.
      const short = fighter("heavy", ["ac-10-is", "ac-10-is", "ammo-ac-10-is"]);
      const second = short.mounts[1]?.id;
      expect(checkSimplifiedFighter(short, catalog).filter((row) => row.level === "error").map((row) => [row.check, row.where?.mountId])).toEqual([["simplified-fighter-ammo", second]]);
      expect(errors("heavy", ["ac-10-is", "ac-10-is", "ammo-ac-10-is", "ammo-ac-10-is"])).toEqual([]);
      // A ton of ammunition is a ton of the class's weight too: 30 tons of items leaves no room for a 31st.
      expect(fighterTons(fighter("heavy", ["ac-10-is", "ammo-ac-10-is"]), catalog)).toBe(13);
    }
    {
      // mounts nothing the book does not print
      // The Heavy Large Laser is a Clan row of the 1998 book that this book's tables leave out (audit A 5.2).
      expect(errors("heavy", ["heavy-large-laser-clan"]).map((row) => [row.check, row.cite?.page])).toEqual([["simplified-fighter-unlisted", 70]]);
    }
    {
      // fires every weapon forward, placing nothing
      for (const mount of fighter("heavy", ["ppc-is"]).mounts) {
        expect("location" in mount).toBe(false);
        expect("arc" in mount).toBe(false);
      }
    }
  });

});
