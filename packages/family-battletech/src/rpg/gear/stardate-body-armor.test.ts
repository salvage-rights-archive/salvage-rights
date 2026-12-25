// The infantry armor of Stardate Vol. 3 No. 4 (pp. 214-216) as shared RPG gear: the MechWarrior figures as printed, canon by the year of the issue.
import { describe, expect, it } from "vitest";
import { RPG_EDITIONS } from "../convert";
import { itemStanding } from "../engine/canon";
import { catalogFor } from "../engine/catalog";
import { MW1 } from "../mw1/module";
import { MW2 } from "../mw2/module";
import { SHARED_GEAR } from "./index";
import { STARDATE_BODY_ARMOR } from "./stardate-body-armor";

describe("Stardate's three suits of infantry armor", () => {
  it("carry the MechWarrior figures their pages print", () => {
    expect(STARDATE_BODY_ARMOR.map((suit) => [suit.cite.page, suit.stats["slug-damage-taken"], suit.stats["energy-damage-stopped"], suit.stats["damage-absorbed"], suit.stats["weight-kg"]])).toEqual([
      ["p. 214", "1/2", 1, 30, 14],
      ["p. 215", "1/2", 5, 30, 19.225],
      ["p. 216", "1/4", 3, undefined, 7257],
    ]);
  });

  it("have no price, and name every figure the page leaves out", () => {
    for (const suit of STARDATE_BODY_ARMOR) {
      expect([suit.id, suit.cost, suit.unprinted?.includes("cost")]).toEqual([suit.id, undefined, true]);
      for (const key of suit.unprinted ?? []) expect([suit.id, key, suit.stats[key]]).toEqual([suit.id, key, undefined]);
    }
  });

  it("are canon in the Second and Third Editions, absent from the First and Licensed non-canon in the later books", () => {
    for (const suit of STARDATE_BODY_ARMOR) {
      expect(SHARED_GEAR).toContain(suit);
      expect(RPG_EDITIONS.map((edition) => itemStanding(suit, edition.id))).toEqual([undefined, "canon", "canon", "apocryphal", "apocryphal", "apocryphal"]);
    }
    const offered = (module: typeof MW1) => catalogFor(module, "equipment").filter((entry) => entry.def.id.startsWith("sd3-4-")).length;
    expect([offered(MW1), offered(MW2)]).toEqual([0, 3]);
  });
});
