// The older editions' ready-made designs whose stored figure departs from the print: no FASA errata covers Battledroids, the Second Edition and
// CityTech, the Rules of Warfare or the Fourth Edition box (searched: the library's errata folder and the text archive), so each unit says
// "Corrected from the original print" and names what the book prints. A slip that keeps the printed figure is not one of these.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { correctionsOfDesign, printCorrectionsOf } from "./ready-made-print-corrections";
import { otherMechOf } from "./battledroids-extra";
import { readyMadeOf as secondEditionOf } from "./second-edition-ready-made";
import { readyMadeOf as rulesOfWarfareOf } from "./rules-of-warfare-ready-made";
import { BATTLEDROIDS_OTHER_DESIGNS_LIST } from "../data/battledroids-units";
import { SECOND_EDITION_READY_MADE_LIST } from "../data/second-edition-ready-made";
import { RULES_OF_WARFARE_READY_MADE_LIST } from "../data/rules-of-warfare-ready-made";
import { PRINT_CORRECTION_NOTE, corrected, isPrintCorrection } from "../data/print-correction";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const second = (name: string): MechRecord => secondEditionOf(SECOND_EDITION_READY_MADE_LIST.find((design) => design.name.includes(name))?.id ?? name, catalog) as MechRecord;
const lines = (record: MechRecord): string => printCorrectionsOf(record).join(" ");

describe("print corrections of the older editions' designs", () => {
  it("makes the note from one string, and tells a correction from a kept figure", () => {
    expect(corrected("x")).toBe(`${PRINT_CORRECTION_NOTE}: x`);
    expect(isPrintCorrection(corrected("x"))).toBe(true);
    expect(isPrintCorrection("The sheet prints an armor factor of 208; its locations add to 209.")).toBe(false);
  });

  it("says it on the Battledroids Merlin: arms of 28 and a head of 0 as printed, 20 and 9 held", () => {
    const merlin = BATTLEDROIDS_OTHER_DESIGNS_LIST.find((design) => design.name.includes("Merlin"));
    if (merlin === undefined) throw new Error("Merlin");
    const text = lines(otherMechOf(merlin.id, catalog));
    expect(text).toMatch(/^Corrected from the original print: .*28 on each arm/);
    // The machine gun's ton and the sheet's other figures are kept as printed, not corrected.
    expect(printCorrectionsOf(otherMechOf(merlin.id, catalog))).toHaveLength(1);
  });

  it("says it on the Second Edition designs whose sheet is placed or weighed otherwise than the print", () => {
    expect(lines(second("Marauder"))).toMatch(/^Corrected from the original print: .*left PPC as 1 ton/);
    expect(lines(second("Crusader"))).toBe("");
    const corrections = SECOND_EDITION_READY_MADE_LIST.filter((design) => correctionsOfDesign(design).length > 0).map((design) => design.name);
    expect(corrections).toHaveLength(5);
    // The armor-factor slips are kept as printed and carry no note.
    expect(lines(second("Archer"))).toBe("");
  });

  it("says it on the Rules of Warfare's Black Hawk and Mad Cat lists, whose omni chassis carry no sheet note", () => {
    const named = RULES_OF_WARFARE_READY_MADE_LIST.filter((design) => correctionsOfDesign(design).length > 0).map((design) => design.name);
    expect(named.sort()).toEqual(["Black Hawk", "Mad Cat"]);
    expect(rulesOfWarfareOf(RULES_OF_WARFARE_READY_MADE_LIST[0]?.id ?? "", catalog)).toBeDefined();
  });

  it("gives nothing to a record of another edition, or a copy with a new id", () => {
    const record = second("Marauder");
    expect(printCorrectionsOf({ ...record, editionId: "total-warfare" })).toEqual([]);
    expect(printCorrectionsOf({ ...record, id: "a-copy" })).toEqual([]);
  });
});
