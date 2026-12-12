// The RPG editions' years are one table (data/rpg-edition-years.ts): the book list, the item standing and the optional-rule standing all read it and cannot disagree.
import { describe, expect, it } from "vitest";
import { btOptionalRule, optionalRuleStatus } from "../../data/battletechnology-optional-rules";
import { RPG_EDITION_YEARS, rpgStandingOf } from "../../data/rpg-edition-years";
import { RPG_EDITIONS } from "../convert";
import { rpgEditionsOf } from "./canon";

describe("the RPG edition years", () => {
  it("names each book by the year of its first printing, MechWarrior, Second Edition by 1991 (its copyright line), not by its 1995 Companion", () => {
    expect(RPG_EDITIONS.map((edition) => [edition.id, edition.year])).toEqual(Object.entries(RPG_EDITION_YEARS).map(([id, years]) => [id, years.first]));
    for (const edition of RPG_EDITIONS) expect(edition.name, edition.id).toContain(String(edition.year));
    expect(RPG_EDITION_YEARS.mw2).toEqual({ first: 1991, counted: 1995 });
  });

  it("places an item by the year an edition counts, so the second edition carries 1992 to 1995 and the third does not carry 1996 before it", () => {
    expect(rpgStandingOf("mw2", 1995)).toBe("canon");
    expect(rpgStandingOf("mw2", 1996)).toBe("hidden");
    expect(rpgStandingOf("mw1", 1987)).toBe("hidden");
    expect(rpgStandingOf("mw3", 1996)).toBe("canon");
    expect(rpgStandingOf("classic-rpg", 1996)).toBe("apocryphal");
    expect(rpgEditionsOf(1993)).toEqual({ canon: ["mw2", "mw3"], apocryphal: ["classic-rpg", "atow", "destiny"] });
  });

  it("gives the item side and the optional-rule side the same answer for every edition and year", () => {
    const rule = btOptionalRule("bt-leadership");
    if (rule === undefined) throw new Error("the Leadership rule is missing");
    for (let year = 1985; year <= 2025; year++) {
      const { canon, apocryphal } = rpgEditionsOf(year);
      for (const edition of RPG_EDITIONS) {
        const items = canon.includes(edition.id) ? "canon" : apocryphal.includes(edition.id) ? "apocryphal" : "hidden";
        expect(optionalRuleStatus({ ...rule, year }, edition.id), `${edition.id} ${year}`).toBe(items);
      }
    }
  });
});
