// The books that build fighters under a system of their own, shown with the AeroTech editions on the game's home: the Rules of Warfare's
// one-page system (pp. 70-75, plan rules-of-warfare task 9). The card reads its figures from the edition's own `fighter` rules, so the class
// table is printed once.
import { describe, expect, it } from "vitest";
import { AERO_FIGHTER_EDITIONS } from "./aero-fighter-editions";

describe("the fighter editions beside AeroTech's", () => {
  it("names the Rules of Warfare and its page, with the three classes the book prints", () => {
    expect(AERO_FIGHTER_EDITIONS).toHaveLength(1);
    const row = AERO_FIGHTER_EDITIONS[0];
    expect(row?.id).toBe("rules-of-warfare");
    expect(row?.name).toBe("Rules of Warfare (1995)");
    expect(row?.book).toBe("BattleTech Compendium: The Rules of Warfare");
    expect(row?.page).toBe(70);
    expect(row?.cite).toBe("BattleTech Compendium: The Rules of Warfare, p. 70");
    expect(row?.classes.map((klass) => [klass.id, klass.armor, klass.tons, klass.bombs])).toEqual([
      ["light", 25, 10, 5],
      ["medium", 50, 20, 10],
      ["heavy", 75, 30, 15],
    ]);
  });
});
