// The Second Edition's record sheet and play pages, from its 1985 book alone (plan `second-edition`, task 5). Its sheet prints the heat scale 00 to
// 30 with no Overflow box, in its own words but with the rule's signs (its sheet prints the fire modifiers with a minus sign, audit s. 1.8); the
// consciousness track 3, 5, 7, 10, 11, Dead (p. 25); the eleven armor boxes of a biped with three rear torsos; and no technology base, cost, year
// or Battle Value. Its play figures are its own pages: skills p. 3, movement heat p. 9, heat pp. 9 and 27, base to-hit and target movement p. 12
// (with its text on p. 20), physical attacks pp. 30-34, hit location p. 13, missile hits p. 21, criticals p. 23, consciousness p. 25, piloting
// pp. 7, 17 and 30.
import { describe, expect, it } from "vitest";
import { playCites } from "../data/editions";
import { rulesetOf } from "../data/rulesets";

const EDITION = "second-edition";
const BOOK = "BattleTech (Second Edition)";

/** The heat scale of the book's sheet (PDF index 1, unnumbered): its own words, the rule's signs (audit s. 1.8). */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo Explosion, avoid on 8+"],
  [26, "Shutdown, avoid on 10+"],
  [25, "-5 Movement Points"],
  [24, "+4 Modifier to Fire"],
  [23, "Ammo Explosion, avoid on 6+"],
  [22, "Shutdown, avoid on 8+"],
  [20, "-4 Movement Points"],
  [19, "Ammo Explosion, avoid on 4+"],
  [18, "Shutdown, avoid on 6+"],
  [17, "+3 Modifier to Fire"],
  [15, "-3 Movement Points"],
  [14, "Shutdown, avoid on 4+"],
  [13, "+2 Modifier to Fire"],
  [10, "-2 Movement Points"],
  [8, "+1 Modifier to Fire"],
  [5, "-1 Movement Points"],
];

describe("the Second Edition's heat scale", () => {
  it("runs 00 to 30 with no Overflow box, cited to the 1985 sheet", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    // The sheet is a pull-out with no printed number, so it is cited by its PDF index, as every sheet of the book is.
    expect(heat?.cite).toEqual({ book: BOOK, page: 1 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);
  });

  it("prints no technology base box on its sheet", () => {
    expect(rulesetOf(EDITION).rules?.sheetTechBase).toBe(false);
  });
});

describe("the Second Edition's play pages", () => {
  it("cites the pages of the 1985 book, and leaves off the rules the book does not print", () => {
    const cites = playCites(EDITION);
    expect(cites).toContain(`${BOOK} (FASA):`);
    expect(cites).toContain("weapon figures p. 27");
    expect(cites).toContain("movement heat p. 9");
    expect(cites).toContain("heat effects p. 9 and 27");
    // The attack table of p. 12 carries the target movement modifier, and the base to-hit numbers with their text on p. 20.
    expect(cites).toContain("target movement modifier p. 12");
    expect(cites).toContain("base to-hit p. 12 and 20");
    expect(cites).toContain("physical weapons p. 30-34");
    expect(cites).toContain("hit location p. 13");
    expect(cites).toContain("missile hits p. 21");
    expect(cites).toContain("consciousness rolls p. 25");
    expect(cites).toContain("piloting skill rolls p. 7, 17 and 30");
    expect(cites).toContain("MechWarrior skills p. 3");
    // The 1985 book prints no MASC, no TSM and no stealth armor: those rows are left off, not borrowed.
    expect(cites).not.toMatch(/MASC|triple-strength|stealth/i);
  });
});
