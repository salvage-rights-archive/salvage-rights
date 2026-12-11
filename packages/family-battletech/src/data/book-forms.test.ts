// The old record forms of the BattleTech Manual (1987) and the BattleTech Compendium (1990), as the books print them: the infantry form, the vehicle,
// VTOL and naval sheets, and (Compendium only) the BattleArmor sheets. Every figure here was read on the page image of the form (audit addenda of
// 2026-12-10): Manual PDF pages 91-93, Compendium PDF pages 142-145; both books leave these sheets unnumbered, so a page is the PDF page.
import { describe, expect, it } from "vitest";
import { bookFormsOf } from "./book-forms";
import { rulesetOf } from "./rulesets";
import { weaponDamage } from "../rules/listed-units";
import { listedUnits } from "./rulesets";
import { eachRow } from "../rules/each-row";

const RIFLE = [7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1];
const MG_FLAMER = [10, 9, 9, 8, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1, 1];
const LASER_SRM = [14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1];

describe("which books have a form of their own", () => {
  it("the Manual and the Compendium do, and no other edition", () => {
    expect(bookFormsOf("manual-1987")).toBeDefined();
    expect(bookFormsOf("compendium-1990")).toBeDefined();
    for (const id of ["total-warfare", "master-rules-revised", "rules-of-warfare", "second-edition"]) expect(bookFormsOf(id), id).toBeUndefined();
  });
});

describe("the infantry record form", () => {
  it("is six platoon blocks in the Manual (p. 37 says six, p. 93 shows six) and four in the Compendium", () => {
    expect(bookFormsOf("manual-1987")?.infantry.strips).toBe(6);
    expect(bookFormsOf("compendium-1990")?.infantry.strips).toBe(4);
  });

  eachRow(["manual-1987", "compendium-1990"])("%s prints the damage by the men left, 28 down to 1, in three rows, and marks where jump platoons start (21)", (edition) => {
    const form = bookFormsOf(edition)?.infantry;
    expect(form?.men).toBe(28);
    expect(form?.jumpStart).toBe(21);
    expect(form?.rows.map((r) => [r.label, r.damage])).toEqual([
      ["Rifle Platoon", RIFLE],
      ["Machine Gun or Flamer Platoon", MG_FLAMER],
      ["Laser or SRM Platoon", LASER_SRM],
    ]);
  });

  eachRow(["manual-1987", "compendium-1990"])("%s: the printed rows agree with the damage tables the edition's platoons use", (edition) => {
    const units = listedUnits(rulesetOf(edition));
    if (units === undefined) throw new Error("no units");
    const form = bookFormsOf(edition)?.infantry;
    for (const row of form?.rows ?? []) {
      row.damage.forEach((printed, i) => {
        const men = 28 - i;
        expect(weaponDamage(units, row.column === "rifle" ? "rifle" : row.column === "laser-srm" ? "laser" : "machine-gun", men), `${row.label} at ${String(men)} men`).toBe(printed);
      });
    }
  });

  it("prints the Manual's to-hit table on its form (p. 93) with the SRM at range 0 as 2, where p. 37 and the Compendium's form print 3", () => {
    const manual = bookFormsOf("manual-1987")?.infantry.toHit;
    expect(manual?.title).toBe("Base To-Hit Numbers");
    expect(manual?.weapons.map((w) => [w.label, w.values])).toEqual([
      ["Rifle", [2, 4, 6, null, null, null, null]],
      ["Flamer", [3, 4, 6, null, null, null, null]],
      ["MG", [2, 4, 6, 8, null, null, null]],
      ["Laser", [2, 4, 6, 8, null, null, null]],
      ["SRM", [2, 4, 4, 6, 6, 8, 8]],
    ]);
    const compendium = bookFormsOf("compendium-1990")?.infantry.toHit;
    expect(compendium?.title).toBe("To-Hit Numbers of Infantry Weapons");
    expect(compendium?.weapons.map((w) => [w.label, w.values])).toEqual([
      ["Rifle", [2, 4, 6, null, null, null, null]],
      ["Machine Gun", [2, 4, 6, 8, null, null, null]],
      ["Flamer", [3, 4, 6, null, null, null, null]],
      ["Portable Laser", [2, 4, 6, 8, null, null, null]],
      ["SRM Missiles", [3, 4, 4, 6, 6, 8, 8]],
    ]);
  });
});

describe("the vehicle, VTOL and naval sheets", () => {
  it("the Manual's are on its PDF pages 91 and 92, the Compendium's on 142 and 143", () => {
    expect(bookFormsOf("manual-1987")?.vehicle.pages).toEqual({ ground: 91, vtol: 91, naval: 92 });
    expect(bookFormsOf("compendium-1990")?.vehicle.pages).toEqual({ ground: 142, vtol: 142, naval: 143 });
  });

  it("number the Compendium's weapon rows 1 to 9 and leave the Manual's unnumbered", () => {
    expect(bookFormsOf("manual-1987")?.vehicle.numberedRows).toBe(false);
    expect(bookFormsOf("compendium-1990")?.vehicle.numberedRows).toBe(true);
    expect(bookFormsOf("manual-1987")?.vehicle.rows.ground).toBe(9);
    expect(bookFormsOf("compendium-1990")?.vehicle.rows.ground).toBe(9);
  });

  it("title each sheet as the book does", () => {
    expect(bookFormsOf("manual-1987")?.vehicle.titles).toEqual({ ground: "VEHICLE RECORD SHEET", vtol: "VTOL RECORD SHEET", naval: "NAVAL RECORD SHEET" });
    expect(bookFormsOf("compendium-1990")?.vehicle.titles).toEqual({ ground: "Vehicle Record Sheet", vtol: "VTOL Record Sheet", naval: "Naval Record Sheet" });
  });

  it("the VTOL sheet's track is Turn and Elevation, the naval sheet's Turn and Depth, in both books", () => {
    for (const edition of ["manual-1987", "compendium-1990"]) {
      expect(bookFormsOf(edition)?.vehicle.tracks.vtol.heads, edition).toEqual(["Turn", "Elevation"]);
      expect(bookFormsOf(edition)?.vehicle.tracks.naval.heads, edition).toEqual(["Turn", "Depth"]);
    }
  });
});

describe("the Compendium's BattleArmor sheets (p. 145)", () => {
  const form = () => bookFormsOf("compendium-1990")?.battleArmor;

  it("are ten point forms of five troopers, a trooper's strip running 10 down to 00, with two missile salvo boxes", () => {
    expect(form()?.points).toBe(10);
    expect(form()?.troopers).toBe(5);
    expect(form()?.boxes).toEqual(["10", "09", "08", "07", "06", "05", "04", "03", "02", "01", "00"]);
    expect(form()?.salvos).toEqual(["Missile Salvo 1", "Missile Salvo 2"]);
  });

  it("agree with the suit tables of the edition's data: eleven armor boxes, the missile, direct fire, leg and swarm tables", () => {
    const units = listedUnits(rulesetOf("compendium-1990"));
    expect(units?.suits?.entries[0]?.armor).toBe(form()?.boxes.length);
    expect(form()?.tables.missiles.columns).toEqual(["1 (2)", "2 (4)", "3 (6)", "4 (8)", "5 (10)"]);
    expect(units?.suits?.missiles[0]).toEqual([1, 1, 2, 2, 3]);
    expect(units?.suits?.missiles[10]).toEqual([2, 4, 6, 8, 10]);
    expect(units?.suits?.attack[0]).toEqual([1, 1, 1, 1, 1]);
    expect(units?.suits?.attack[10]).toEqual([1, 2, 3, 4, 5]);
    expect(form()?.tables.leg.rows).toEqual([["28-22", "4-5", "4"], ["21-16", "3", "7"], ["15-10", "2", "10"], ["9-5", "1", "12"], ["4-1", "", "no attack possible"]]);
    expect(form()?.tables.swarm.rows).toEqual([["28-22", "4-5", "7"], ["21-16", "1-3", "10"], ["15-1", "", "no attack possible"]]);
    expect(form()?.tables.swarmHits.rows).toEqual([["2", "Head"], ["3", "Rear Center Torso"], ["4", "Rear Right Torso"], ["5", "Front Right Torso"], ["6", "Right Arm"], ["7", "Front Center Torso"], ["8", "Left Arm"], ["9", "Front Left Torso"], ["10", "Rear Left Torso"], ["11", "Rear Center Torso"], ["12", "Head"]]);
  });

  it("the Manual prints no battle armor sheet", () => {
    expect(bookFormsOf("manual-1987")?.battleArmor).toBeUndefined();
  });
});
