// The older editions' ready-made designs whose stored figure departs from the print: no FASA errata covers Battledroids, the Second Edition and
// CityTech, the Rules of Warfare or the Fourth Edition box (searched: the library's errata folder and the text archive), so each unit says
// "Corrected from the original print" and names what the book prints. A slip that keeps the printed figure is not one of these.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { correctionsOfDesign, printCorrectionsOf } from "./ready-made-print-corrections";
import { battledroidDesignOf, otherMechOf } from "./battledroids-extra";
import { readyMadeOf as battledroidsOf } from "./battledroids-ready-made";
import { readyMadeOf as secondEditionOf } from "./second-edition-ready-made";
import { readyMadeOf as rulesOfWarfareOf } from "./rules-of-warfare-ready-made";
import { BATTLEDROIDS_OTHER_DESIGNS, BATTLEDROIDS_OTHER_DESIGNS_LIST, BATTLEDROIDS_READY_MADE, otherDesignId } from "../data/battledroids-units";
import { weights } from "./mech";
import { SECOND_EDITION_READY_MADE_LIST } from "../data/second-edition-ready-made";
import { RULES_OF_WARFARE_READY_MADE, RULES_OF_WARFARE_READY_MADE_LIST } from "../data/rules-of-warfare-ready-made";
import { PRINT_CORRECTION_NOTE, corrected, isPrintCorrection } from "../data/print-correction";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const second = (name: string): MechRecord => secondEditionOf(SECOND_EDITION_READY_MADE_LIST.find((design) => design.name.includes(name))?.id ?? name, catalog) as MechRecord;
const lines = (record: MechRecord): string => printCorrectionsOf(record).join(" ");

describe("print corrections of the older editions' designs", () => {
  it("says it on each design with a print correction", () => {
    {
      // makes the note from one string, and tells a correction from a kept figure
      expect(corrected("x")).toBe(`${PRINT_CORRECTION_NOTE}: x`);
      expect(isPrintCorrection(corrected("x"))).toBe(true);
      expect(isPrintCorrection("The sheet prints an armor factor of 208; its locations add to 209.")).toBe(false);
    }
    {
      // says it on the Battledroids Merlin: arms of 28 and a head of 0 as printed, 20 and 9 held
      const merlin = BATTLEDROIDS_OTHER_DESIGNS_LIST.find((design) => design.name.includes("Merlin"));
      if (merlin === undefined) throw new Error("Merlin");
      const text = lines(otherMechOf(merlin.id, catalog));
      expect(text).toMatch(/^Corrected from the original print: .*28 on each arm/);
      // The machine gun's ton of rounds is the second correction (the page says 100 shots, the Weapons Table 200 a ton).
      expect(printCorrectionsOf(otherMechOf(merlin.id, catalog))).toHaveLength(2);
      expect(lines(otherMechOf(merlin.id, catalog))).toMatch(/100 shots.*200 shots a ton/);
    }
    {
      // says it on the Second Edition designs whose sheet is placed or weighed otherwise than the print
      expect(lines(second("Marauder"))).toMatch(/^Corrected from the original print: .*left PPC as 1 ton/);
      expect(lines(second("Crusader"))).toBe("");
      const corrections = SECOND_EDITION_READY_MADE_LIST.filter((design) => correctionsOfDesign(design).length > 0).map((design) => design.name);
      // The Marauder, Thunderbolt, Wasp, J. Edgar, Stalker and Spider; the armor-factor slips are undetermined, kept as printed, and carry no note.
      expect([...corrections].sort()).toEqual(["J. Edgar", "MAD-3R Marauder", "SDR-5V Spider", "STK-3F Stalker", "TDR-5S Thunderbolt", "WSP-1A Wasp"]);
      expect(lines(second("Archer"))).toBe("");
    }
    {
      // says it on the Rules of Warfare's Black Hawk and Mad Cat lists, whose omni chassis carry no sheet note
      const named = RULES_OF_WARFARE_READY_MADE_LIST.filter((design) => correctionsOfDesign(design).length > 0).map((design) => design.name);
      expect(named.sort()).toEqual(["Black Hawk", "Mad Cat", "Thor", "Vedette"]);
      expect(rulesOfWarfareOf(RULES_OF_WARFARE_READY_MADE_LIST[0]?.id ?? "", catalog)).toBeDefined();
    }
    {
      // says it on the Battledroids Rifleman: the engine is the 240 the tonnage and walking MP need, not the printed VOX 260
      const listing = BATTLEDROIDS_READY_MADE.find((spec) => spec.model === "RFL-3N");
      expect(listing?.engine).toEqual({ maker: "Pitban", rating: 240, tons: 11.5 });
      const rifleman = battledroidsOf("battledroids-listing-rfl-3n", catalog);
      expect(lines(rifleman)).toMatch(/^Corrected from the original print: .*VOX 260.*13\.5 tons.*\(p\. 3\).*240.*11\.5 tons.*\(p\. 23\)/);
      expect(printCorrectionsOf(rifleman)).toHaveLength(1);
      expect(rifleman.chassis.engine.rating).toBe(240);
      // The corrected design is legal: 58 of its 60 tons, which the book allows (it bars only a total over the tonnage).
      expect(weights(rifleman, catalog.factsOf).total).toBe(58);
      // The Stinger, Wasp and Crusader slips are undetermined or allowed, so they carry no correction.
      for (const model of ["STG-3R", "WSP-1A", "CRD-3R"]) expect(printCorrectionsOf(battledroidsOf(`battledroids-listing-${model.toLowerCase()}`, catalog)), model).toEqual([]);
    }
    {
      // says it on the Goliath: a head of 12 is stored as the 9 a head holds, and the center torso overflow stays an undetermined slip
      const goliath = battledroidDesignOf(otherDesignId("goliath-gol-1h"), catalog);
      expect(goliath.armor.HD).toEqual({ front: 9 });
      expect(lines(goliath)).toMatch(/^Corrected from the original print: .*head 12 armor points.*296.*\(p\. 25\).*293/);
      expect(printCorrectionsOf(goliath)).toHaveLength(1);
      const design = BATTLEDROIDS_OTHER_DESIGNS.find((spec) => spec.model === "GOL-1H");
      expect(design?.slips).toHaveLength(2);
      expect(design?.slips?.[1]).toMatch(/undetermined/);
      // The boxes now fit the 18.5 tons of armor it prints, and the design still adds to its 80 tons.
      expect(weights(goliath, catalog.factsOf).total).toBe(80);
    }
    {
      // says it on the Spider's gyro (rounded up to 3, p. 38), the Rules of Warfare's Vedette turret (1.0) and Thor pod space (22.5)
      expect(lines(second("Spider"))).toMatch(/^Corrected from the original print: .*2\.4 tons.*rounded up.*p\. 38.*3 tons/);
      expect(printCorrectionsOf(second("Spider"))).toHaveLength(1);
      const spec = (model: string) => RULES_OF_WARFARE_READY_MADE.find((one) => one.chassis === model);
      expect(spec("Vedette")?.turretTons).toBe(1);
      expect(spec("Vedette")?.slips?.[0]).toMatch(/^Corrected from the original print: .*0\.8 ton.*p\. 108.*1\.0/);
      expect(spec("Thor")?.slips?.[0]).toMatch(/^Corrected from the original print: .*22\.75 tons of pod space.*22\.5/);
      // The pod list's missing half ton is not derivable, so it stays a plain, undetermined slip.
      expect(isPrintCorrection(spec("Thor")?.slips?.[1] ?? "")).toBe(false);
    }
  });

  it("corrects the Thunderbolt, keeps the slips no rule settles, and gives nothing to another edition", () => {
    {
      // corrects the Thunderbolt's legs where the Internal Structure Table's 60 and 65 rows are swapped
      const tdr = SECOND_EDITION_READY_MADE_LIST.find((one) => one.name === "TDR-5S Thunderbolt");
      expect(tdr?.slips?.[0]).toMatch(/^Corrected from the original print: .*p\. 38.*swapped.*record uses 15/);
      const thn = BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === "THN-8T");
      expect(thn?.slips?.some((slip) => isPrintCorrection(slip) && /p\. 24.*swapped/.test(slip))).toBe(true);
    }
    {
      // keeps the slips no rule settles as plain lines that say so, and corrects none of them
      for (const name of ["ARC-2R Archer", "CRD-3R Crusader", "HBK-4G Hunchback", "STK-3F Stalker", "OSR-2C Ostroc", "Hunter", "Vedette"]) {
        const design = SECOND_EDITION_READY_MADE_LIST.find((one) => one.name === name);
        expect(design?.slips?.some((slip) => !isPrintCorrection(slip) && /undetermined/.test(slip)), name).toBe(true);
      }
      // Printed designs that add up carry nothing at all.
      for (const name of ["SHD-2H Shadow Hawk", "LCT-1V Locust", "WHM-6R Warhammer"]) {
        expect(SECOND_EDITION_READY_MADE_LIST.find((one) => one.name === name)?.slips, name).toBeUndefined();
      }
    }
    {
      // gives nothing to a record of another edition, or a copy with a new id
      const record = second("Marauder");
      expect(printCorrectionsOf({ ...record, editionId: "total-warfare" })).toEqual([]);
      expect(printCorrectionsOf({ ...record, id: "a-copy" })).toEqual([]);
    }
  });

});
