// Each edition's rule as the book prints it (pages read on the page images; see the comment at the head of each converter), the table edges, and the
// limits a figure meets when it goes on a unit.
import { describe, expect, it } from "vitest";
import { alphaStrikeFromClassic } from "./alpha-strike";
import { convertAtow, totalWarfareSkill } from "./atow/convert";
import { convertCharacter, RPG_EDITIONS, sourceOf } from "./convert";
import { convertDestiny, DESTINY_TABLE, destinyLookup } from "./destiny/convert";
import { convertMw1, MW1_BASE_SKILL_TARGET } from "./mw1/convert";
import { convertMw2, physicalCharacteristic } from "./mw2/convert";
import { CONVERSION, convertMw3, UNSKILLED } from "./mw3/convert";
import { placeOnAlphaStrike, placeOnClassic } from "./place";
import { ALPHA_STRIKE_LIMIT, classicLimit, limited } from "./range";

const figure = (value: number) => ({ value, working: "", cite: [] });

describe("MechWarrior, First Edition", () => {
  it("has the Base Skill Roll Target of p. 10 for every attribute score", () => {
    expect(Object.entries(MW1_BASE_SKILL_TARGET).map(([score, target]) => `${score}:${String(target)}`)).toEqual(["2:12", "3:11", "4:10", "5:10", "6:9", "7:8", "8:8", "9:8", "10:7", "11:7", "12:6"]);
  });

  it("takes the base target of DEX for Gunnery, and of DEX and LRN averaged and rounded down for Piloting, less the level (pp. 10, 11, 90)", () => {
    // p. 11: DEX 6 gives 9 for Gunnery/Mech before any level, so the free level 1 makes 8.
    const fresh = convertMw1({ dex: 6, lrn: 6, gunneryLevel: 1, pilotingLevel: 1 });
    expect([fresh.gunnery.value, fresh.piloting.value]).toEqual([8, 8]);
    // DEX 7 level 3 is 5; DEX 7 and LRN 6 average 6.5, rounded down to 6, whose base is 9, less level 2 is 7.
    const other = convertMw1({ dex: 7, lrn: 6, gunneryLevel: 3, pilotingLevel: 2 });
    expect([other.gunnery.value, other.piloting.value]).toEqual([5, 7]);
    // The book sets no floor: DEX 12 with level 8 is -2.
    expect(convertMw1({ dex: 12, lrn: 12, gunneryLevel: 8, pilotingLevel: 8 }).gunnery.value).toBe(-2);
  });

  it("reads a score outside the table at its edge and says so, and cites the pages", () => {
    const read = convertMw1({ dex: 1, lrn: 13, gunneryLevel: 9, pilotingLevel: -1 });
    expect(read.notes.filter((n) => n.includes("was read as")).length).toBe(4);
    expect(read.gunnery.value).toBe(12 - 8);
    expect(read.gunnery.cite[0]?.page).toBe("pp. 10, 11, 12, 90");
  });
});

describe("MechWarrior, Second Edition", () => {
  it("works the skill target from the Physical characteristic, 18 - (REF + INT), less the level (pp. 19, 22)", () => {
    expect(physicalCharacteristic(5, 5)).toBe(8);
    // p. 19: Physical 8 with Gunnery/'Mech level 4 gives a target of 4.
    const garett = convertMw2({ kind: "levels", reflexes: 5, intuition: 5, gunneryLevel: 4, pilotingLevel: 3 });
    expect([garett.gunnery.value, garett.piloting.value]).toEqual([4, 5]);
    // A negative target is kept: Physical 3 with level 4 is -1.
    expect(convertMw2({ kind: "levels", reflexes: 8, intuition: 7, gunneryLevel: 4, pilotingLevel: 4 }).gunnery.value).toBe(-1);
  });

  it("takes the printed skill targets as the wargame skills (pp. 5, 27, 28; Companion p. 42)", () => {
    const targets = convertMw2({ kind: "targets", gunneryTarget: 3, pilotingTarget: 4 });
    expect([targets.gunnery.value, targets.piloting.value]).toEqual([3, 4]);
    expect(targets.gunnery.cite.map((c) => c.page)).toEqual(["pp. 5, 27, 28", "p. 42"]);
  });
});

describe("MechWarrior, Third Edition and the Classic BattleTech RPG", () => {
  it("has every row of the BattleTech Skills Conversion Table (p. 126)", () => {
    expect(UNSKILLED).toEqual([7, 6]);
    expect(CONVERSION.map(([piloting, gunnery], bonus) => `+${String(bonus)} ${String(piloting)}/${String(gunnery)}`)).toEqual([
      "+0 6/5", "+1 5/4", "+2 4/4", "+3 4/3", "+4 3/3", "+5 3/2", "+6 2/2", "+7 2/1", "+8 1/1", "+9 1/0", "+10 0/0",
    ]);
  });

  it("reproduces the p. 127 example, giving the table's 3 where the printed example says 4, and puts the best Gunnery on the sheet", () => {
    const c = convertMw3({ pilotingBonus: 4, gunnery: { laser: 6, ballistic: 3, missile: 4 } });
    expect(c.weapons?.map((w) => [w.label, w.figure.value, w.onSheet])).toEqual([["Laser", 2, true], ["Ballistic", 3, false], ["Missile", 3, false]]);
    expect(c.gunnery.value).toBe(2);
    expect(c.piloting.value).toBe(3);
    expect(c.notes.some((n) => n.includes("prints 4") && n.includes("the table is used"))).toBe(true);
  });

  it("gives the Unskilled row for no skill, and keeps the first of equal weapon types on the sheet", () => {
    const none = convertMw3({ pilotingBonus: null, gunnery: { laser: null, ballistic: null, missile: null } });
    expect([none.piloting.value, none.gunnery.value, none.weapons?.[0]?.onSheet]).toEqual([7, 6, true]);
    const tie = convertMw3({ pilotingBonus: 0, gunnery: { laser: null, ballistic: 5, missile: 5 } });
    expect(tie.weapons?.map((w) => w.onSheet)).toEqual([false, true, false]);
    expect(tie.notes).toEqual([]);
  });

  it("holds a bonus past +10 to the table's last row, and names its own book in the cites", () => {
    const high = convertMw3({ pilotingBonus: 12, gunnery: { laser: 11, ballistic: null, missile: null } });
    expect([high.piloting.value, high.gunnery.value]).toEqual([0, 0]);
    expect(high.notes.length).toBe(2);
    const classic = convertCharacter({ edition: "classic-rpg", pilotingBonus: 2, gunnery: { laser: 2, ballistic: null, missile: null } });
    expect(classic.edition).toBe("classic-rpg");
    expect(classic.gunnery.cite[0]).toEqual({ book: "Classic BattleTech RPG (FanPro 35030, 2006)", page: "pp. 126-127" });
    expect([classic.piloting.value, classic.gunnery.value]).toEqual([4, 4]);
  });
});

describe("A Time of War", () => {
  it("subtracts the Skill level from the Base TN of 8, and never goes below 0 (pp. 40, 201)", () => {
    // p. 40: a Gunnery/'Mech Skill Level of 4 has a Total Warfare Gunnery of 4 (8 - 4).
    const c = convertAtow({ unit: "mech", gunneryLevel: 4, pilotingLevel: 3 });
    expect([c.gunnery.value, c.piloting.value]).toEqual([4, 5]);
    expect(totalWarfareSkill(8, 9)).toBe(0);
    expect(convertAtow({ unit: "mech", gunneryLevel: 10, pilotingLevel: 0 }).gunnery.working).toContain("treats as 0");
    expect(convertAtow({ unit: "mech", gunneryLevel: 0, pilotingLevel: 0 }).piloting.value).toBe(8);
  });

  it("names the Skills p. 203 gives each kind of unit, and leaves the linked Attributes out", () => {
    const vehicle = convertAtow({ unit: "ground-vehicle", gunneryLevel: 2, pilotingLevel: 2 });
    expect(vehicle.gunnery.working).toContain("Gunnery/Ground Vehicle");
    expect(vehicle.piloting.working).toContain("Driving/Ground Vehicle");
    expect(vehicle.notes.at(-1)).toContain("Only the Skill level is converted");
  });
});

describe("MechWarrior: Destiny", () => {
  it("has the p. 175 table for sums 2 to 9 and 0 from 10", () => {
    expect(Object.entries(DESTINY_TABLE).map(([sum, row]) => `${sum}:${row.join("/")}`)).toEqual(["2:6/6/6", "3:5/6/5", "4:4/5/4", "5:4/5/4", "6:3/4/3", "7:3/3/3", "8:2/2/2", "9:1/1/1"]);
    expect([destinyLookup(10, 0), destinyLookup(14, 1), destinyLookup(10, 2)]).toEqual([0, 0, 0]);
  });

  it("adds RFL to each skill; the Alpha Strike Skill follows Gunnery + RFL, not Piloting", () => {
    const c = convertDestiny({ rfl: 3, gunnery: 4, piloting: 2 });
    // Gunnery 4 + RFL 3 = 7 (3, AS 3); Piloting 2 + RFL 3 = 5 (5).
    expect([c.gunnery.value, c.piloting.value, c.alphaStrike.value]).toEqual([3, 5, 3]);
    expect(c.alphaStrike.cite).toEqual([{ book: "MechWarrior: Destiny (Catalyst, 2022 corrected third printing)", page: "p. 175" }]);
  });

  it("reads a sum under 2 as 2 and says so", () => {
    const c = convertDestiny({ rfl: 1, gunnery: 0, piloting: 0 });
    expect([c.gunnery.value, c.piloting.value]).toEqual([6, 6]);
    expect(c.notes.some((n) => n.includes("starts at a sum of 2"))).toBe(true);
  });
});

describe("The Alpha Strike Skill", () => {
  it("is the average of Piloting and Gunnery, rounded down, where the book has no skill of its own (ASCE p. 29)", () => {
    expect(alphaStrikeFromClassic(4, 5).value).toBe(4);
    expect(alphaStrikeFromClassic(3, 3).value).toBe(3);
    expect(alphaStrikeFromClassic(2, 3).value).toBe(2);
    expect(alphaStrikeFromClassic(-1, 0).value).toBe(-1);
    expect(alphaStrikeFromClassic(4, 5).cite[0]?.page).toBe("p. 29");
    // Every edition but Destiny goes through it.
    expect(convertCharacter({ edition: "mw1", dex: 6, lrn: 6, gunneryLevel: 1, pilotingLevel: 1 }).alphaStrike.value).toBe(8);
    expect(convertCharacter({ edition: "atow", unit: "mech", gunneryLevel: 4, pilotingLevel: 3 }).alphaStrike.value).toBe(4);
  });
});

describe("Putting a conversion on a unit", () => {
  it("holds the figures to the edge of the unit's Battle Value table, and says what moved", () => {
    const c = convertCharacter({ edition: "mw1", dex: 6, lrn: 6, gunneryLevel: 0, pilotingLevel: 1 });
    expect([c.gunnery.value, c.piloting.value]).toEqual([9, 8]);
    expect(classicLimit("master-rules-revised", "mech").max).toBe(7);
    expect(classicLimit("total-warfare", "mech").max).toBe(8);
    expect(classicLimit("fourth-edition", "mech").max).toBe(8);
    const old = placeOnClassic(c, "from MechWarrior 1st Edition", { editionId: "master-rules-revised", unitType: "mech" }, " Ann ");
    expect(old.pilot).toEqual({ name: "Ann", gunnery: 7, piloting: 7, from: "from MechWarrior 1st Edition" });
    expect(old.notes.length).toBe(2);
    const now = placeOnClassic(c, "x", { editionId: "total-warfare", unitType: "mech" });
    expect([now.pilot.gunnery, now.pilot.piloting, now.notes.length]).toEqual([8, 8, 1]);
    expect("name" in now.pilot).toBe(false);
  });

  it("holds the Alpha Strike Skill to 0 to 7", () => {
    expect(limited(figure(9), ALPHA_STRIKE_LIMIT, "Skill").value).toBe(7);
    expect(limited(figure(-1), ALPHA_STRIKE_LIMIT, "Skill").value).toBe(0);
    expect(placeOnAlphaStrike(convertCharacter({ edition: "mw1", dex: 6, lrn: 6, gunneryLevel: 1, pilotingLevel: 1 }))).toMatchObject({ skill: 7 });
    expect(placeOnAlphaStrike(convertCharacter({ edition: "atow", unit: "mech", gunneryLevel: 4, pilotingLevel: 4 }))).toEqual({ skill: 4, notes: [] });
  });

  it("lists the six editions in publication order, each with a short name for the saved pilot", () => {
    expect(RPG_EDITIONS.map((e) => e.id)).toEqual(["mw1", "mw2", "mw3", "classic-rpg", "atow", "destiny"]);
    expect(RPG_EDITIONS.map((e) => e.year)).toEqual([...RPG_EDITIONS.map((e) => e.year)].sort((a, b) => a - b));
    expect(sourceOf("atow")).toBe("from A Time of War");
  });
});
