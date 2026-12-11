import { describe, expect, it } from "vitest";
import { QUIRKS } from "../data/quirks";
import { quirkPoints, quirkRow, quirksOffered, reputationFactor } from "./quirks";

describe("the design quirk table", () => {
  it("holds the quirk table's rows, wording and scopes", () => {
    {
      // has one row a code and scope
      expect(new Set(QUIRKS.map((q) => `${q.scope}|${q.id}`)).size).toBe(QUIRKS.length);
      expect(QUIRKS.length).toBe(114);
      expect(QUIRKS.filter((q) => q.scope === "weapon").length).toBe(18);
    }
    {
      // gives every row a page, an effect and points for each unit type it allows
      for (const q of QUIRKS) {
        expect(q.cite.page, q.id).toBeGreaterThan(0);
        expect(q.effect.length, q.id).toBeGreaterThan(0);
        for (const u of q.units) expect(q.points[u], q.id).toBeTypeOf("number");
      }
    }
    {
      // names no exclusion that is not a unit quirk of the table
      for (const q of QUIRKS) for (const other of q.excludes ?? []) expect(quirkRow(other, "unit"), `${q.id} -> ${other}`).toBeDefined();
    }
    {
      // prices Narrow/Low Profile at 3 points
      expect(quirkRow("low_profile", "unit")?.points.mech).toBe(3);
    }
    {
      // prices Static Ammo Feed at 1 point and words Weak Legs as the errata does (BattleMech Manual errata v7.01, p. 89)
      expect(quirkRow("static_feed", "weapon")?.points.mech).toBe(1);
      expect(quirkRow("weak_legs", "unit")?.effect).toContain("only the leg it hits");
    }
    {
      // words Overhead Arms as the errata does: terrain effect only, and only with line of sight (BattleMech Manual errata v7.01, p. 85)
      const effect = quirkRow("overhead_arms", "unit")?.effect ?? "";
      expect(effect).toContain("line of sight");
      expect(effect).toContain("for the effect of terrain");
    }
    {
      // keeps the two scopes of a shared code apart
      expect(quirkRow("fast_reload", "unit")?.scope).toBe("unit");
      expect(quirkRow("fast_reload", "weapon")?.scope).toBe("weapon");
      expect(quirkRow("imp_cooling", "unit")).toBeUndefined();
      expect(quirkRow("imp_cooling", "weapon")?.heat).toBe(-1);
    }
  });

});

describe("Good Reputation", () => {
  it("adds Good Reputation and offers quirks only under Total Warfare", () => {
    {
      // adds 10% a level, and nothing for a Clan machine
      expect(reputationFactor([{ id: "good_rep_1" }], false)).toBe(1.1);
      expect(reputationFactor([{ id: "good_rep_2" }], false)).toBe(1.2);
      expect(reputationFactor([{ id: "good_rep_2" }], true)).toBe(1);
      expect(reputationFactor([{ id: "bad_rep_is" }], false)).toBe(1);
      expect(reputationFactor(undefined, false)).toBe(1);
    }
    {
      // is offered under Total Warfare and not under an older rulebook or Gothic
      expect(quirksOffered("total-warfare")).toBe(true);
      expect(quirksOffered("master-rules-revised")).toBe(false);
      expect(quirksOffered("gothic")).toBe(false);
    }
  });
});

describe("point totals", () => {
  const unit = (id: string) => ({ id, scope: "unit" as const });
  const weapon = (id: string, more: { damage?: number; weapon?: string } = {}) => ({ id, scope: "weapon" as const, ...more });

  it("totals the points", () => {
    {
      // totals positive and negative points apart
      expect(quirkPoints([unit("low_profile"), unit("easy_maintain"), unit("hard_pilot")], "mech")).toEqual({ positive: 4, negative: 2 });
    }
    {
      // prices a quirk that varies by the damage it is given
      expect(quirkPoints([weapon("accurate", { damage: 10 })], "mech").positive).toBe(2);
      expect(quirkPoints([weapon("accurate", { damage: 11 })], "mech").positive).toBe(3);
      expect(quirkPoints([weapon("accurate", { damage: 0 })], "mech").positive).toBe(2);
      expect(quirkPoints([weapon("stable_weapon", { damage: 8 })], "mech").positive).toBe(2);
      expect(quirkPoints([weapon("stable_weapon", { damage: 0 })], "mech").positive).toBe(1);
      expect(quirkPoints([weapon("inaccurate")], "mech").negative).toBe(1);
    }
    {
      // pays once for what the book charges once
      expect(quirkPoints([unit("battle_fists_la"), unit("battle_fists_ra")], "mech").positive).toBe(2);
      expect(quirkPoints([unit("barrel_fists_la"), unit("barrel_fists_ra")], "mech").positive).toBe(2);
      expect(quirkPoints([weapon("mod_weapons"), weapon("mod_weapons")], "mech").positive).toBe(1);
      expect(quirkPoints([weapon("exposed_linkage", { weapon: "ac-20" }), weapon("exposed_linkage", { weapon: "ac-20" })], "mech").negative).toBe(2);
      expect(quirkPoints([weapon("static_feed", { weapon: "ac-10" }), weapon("static_feed", { weapon: "ac-5" })], "mech").negative).toBe(2);
    }
    {
      // counts nothing for a code it does not know
      expect(quirkPoints([unit("not_a_quirk")], "mech")).toEqual({ positive: 0, negative: 0 });
    }
  });

});
