// The Battledroids record sheet and play pages (plan `battledroids`, task 4), from the 1984 book alone: the heat scale of pp. 12-13 in the sheet's
// own words with the rule's signs, the 30-box heat sink grid, the DroidWarrior block (pilot skill, gunnery skill, hits 3, 5, 7, 10, 11, Dead), the
// critical chart's two marked groups of six, its three hit boxes, and the play pages (audit s. 7 and 8). Page numbers are the audit's, read on the
// page images: the Weapons Table p. 20, the Heat Point Table p. 12 with the Heat Scale pp. 12-13, the attack tables pp. 5 and 9, the Missile Hit
// Table p. 10, the Hit Location Table and the punch table p. 11, the kick table p. 12, piloting pp. 14-15, the DroidWarrior Damage Table p. 19 and
// the Skills Table p. 22.
import { describe, expect, it } from "vitest";
import { playCites } from "../data/editions";
import { rulesetOf } from "../data/rulesets";

const EDITION = "battledroids";

/** The scale as the sheet prints it (audit s. 7.5): its words, with the rule's signs (the sheet leaves the sign off the number). */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo explosion, avoid on 8+"],
  [26, "Shutdown, avoid on 10+"],
  [25, "-5 Move"],
  [24, "+4 Fire"],
  [23, "Ammo explosion, avoid on 6+"],
  [22, "Shutdown, avoid on 8+"],
  [20, "-4 Move"],
  [19, "Ammo explosion, avoid on 4+"],
  [18, "Shutdown, avoid on 6+"],
  [17, "+3 Fire"],
  [15, "-3 Move"],
  [14, "Shutdown, avoid on 4+"],
  [13, "+2 Fire"],
  [10, "-2 Move"],
  [8, "+1 Fire"],
  [5, "-1 Move"],
];

describe("the Battledroids heat scale", () => {
  it("runs 0 to 30 with no Overflow box, in the sheet's words, cited to p. 12", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    expect(heat?.cite).toEqual({ book: "Battledroids", page: 12 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);
  });
});

describe("the Battledroids sheet's own blocks", () => {
  it("prints no technology base box", () => {
    expect(rulesetOf(EDITION).rules?.sheetTechBase).toBe(false);
  });

  it("draws a grid of 30 heat sink boxes, ten to a row, three rows", () => {
    expect(rulesetOf(EDITION).rules?.sheetOwn?.heatSinkGrid).toEqual({ columns: 10, rows: 3 });
  });

  it("names its warrior the DroidWarrior, with a Pilot Skill and a Gunnery Skill and its hits 3, 5, 7, 10, 11, Dead", () => {
    const own = rulesetOf(EDITION).rules?.sheetOwn;
    expect(own?.warrior).toEqual({ title: "DROIDWARRIOR", pilot: "Pilot Skill:", gunnery: "Gunnery Skill:", hits: "DroidWarrior Hits" });
  });

  it("marks the two groups of six of an arm or a torso 1 and 2, the dice that choose them, and keeps three hit boxes under the center torso", () => {
    const own = rulesetOf(EDITION).rules?.sheetOwn;
    expect(own?.groupMarks).toEqual(["1", "2"]);
    expect(own?.hitBoxes).toEqual([
      { label: "Engine Hits", boxes: 3 },
      { label: "Gyro Hits", boxes: 2 },
      { label: "Sensor Hits", boxes: 2 },
    ]);
  });

  it("keeps the rule that a torso's rear may carry as much as its front, on p. 25", () => {
    expect(rulesetOf(EDITION).rules?.rearArmorOwnMaximum).toEqual({ page: 25 });
  });
});

describe("the Battledroids play pages", () => {
  it("cites the pages of the 1984 book, and leaves off every rule it does not print", () => {
    const cites = playCites(EDITION);
    expect(cites).toContain("Battledroids (FASA):");
    expect(cites).toContain("weapon figures p. 20");
    expect(cites).toContain("movement heat p. 12");
    expect(cites).toContain("heat effects p. 12-13");
    expect(cites).toContain("target movement modifier p. 5 and 9");
    expect(cites).toContain("base to-hit p. 5 and 9");
    expect(cites).toContain("physical weapons p. 11-12");
    expect(cites).toContain("hit location p. 11");
    expect(cites).toContain("missile hits p. 10");
    expect(cites).toContain("consciousness rolls p. 19");
    expect(cites).toContain("piloting skill rolls p. 14-15");
    expect(cites).toContain("MechWarrior skills p. 22");
    expect(cites).not.toMatch(/MASC|triple-strength|stealth|damage transfer/i);
  });
});
