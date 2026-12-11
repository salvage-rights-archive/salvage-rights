import { describe, expect, it } from "vitest";
import { AS_FORMATIONS } from "../data/as-formations";
import { checkFormation, citeFormation, confirmationsOf, describeReq, limitFindings } from "./as-force";
import type { ForceLine } from "./as-force";
import { newAsUnit, parseMove, parseSpecials } from "./as-unit";

interface Spec {
  size?: number;
  role?: string;
  move?: string;
  type?: string;
  specials?: string;
  l?: number;
  m?: number;
  s?: number;
  chassis?: string;
}

const line = (spec: Spec, n: number): ForceLine => {
  const unit = newAsUnit(`u${String(n)}`);
  unit.name = { chassis: spec.chassis ?? `Unit${String(n)}`, model: "A" };
  unit.card.type = spec.type ?? "BM";
  unit.card.size = spec.size ?? 2;
  unit.card.role = spec.role ?? "Brawler";
  const move = parseMove(spec.move ?? "8\"");
  unit.card.move = move.ok ? move.value : [];
  unit.card.specials = parseSpecials(spec.specials ?? "");
  unit.card.damage = { s: { value: spec.s ?? 2 }, m: { value: spec.m ?? 2 }, l: { value: spec.l ?? 2 } };
  return { member: { unitId: unit.id, skill: 4 }, unit, adjusted: 0 } as unknown as ForceLine;
};
const lance = (specs: Spec[]): ForceLine[] => specs.map(line);
const type = (id: string) => {
  const found = AS_FORMATIONS.find((f) => f.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("formation types printed outside Commander's Edition", () => {
  it("names a book and page for every one of them, and keeps the ids unique", () => {
    expect(new Set(AS_FORMATIONS.map((f) => f.id)).size).toBe(AS_FORMATIONS.length);
    const other = AS_FORMATIONS.filter((f) => f.source);
    expect(other.map((f) => f.id)).toEqual(["anti-mech", "assault-anvil", "assault-hunter", "battle-rifle", "battle-berserker", "command-order", "fire-light", "security", "striker-hammer", "striker-horde", "striker-ranger", "urban-combat", "guard", "phalanx-star", "rogue-star"]);
    for (const f of other) {
      expect(f.page, f.id).toBeGreaterThan(0);
      expect(f.bonus.page, f.id).toBe(f.page);
      expect(citeFormation(f), f.id).toContain(f.source?.book);
    }
    expect(citeFormation(type("battle"))).toBe("p. 117");
  });

  it("shows the faction or era limit, and the requirements a card cannot show, for the player to confirm", () => {
    expect(confirmationsOf(type("assault-anvil")).join(" ")).toContain("House Marik");
    expect(confirmationsOf(type("assault-anvil")).join(" ")).toContain("105");
    expect(confirmationsOf(type("battle-rifle")).join(" ")).toContain("House Davion");
    expect(confirmationsOf(type("command-order")).join(" ")).toContain("House Kurita");
    expect(confirmationsOf(type("rogue-star")).join(" ")).toContain("Clan Wolf");
    expect(confirmationsOf(type("battle"))).toEqual([]);
  });

  it("checks a formation limit against the faction and year a force sets, and only shows it when the force sets neither", () => {
    expect(limitFindings(type("striker-hammer"), {})).toEqual([]);
    expect(confirmationsOf(type("striker-hammer"), {}).join(" ")).toContain("House Marik");
    expect(limitFindings(type("striker-hammer"), { faction: "House Marik" })).toEqual([]);
    expect(confirmationsOf(type("striker-hammer"), { faction: "Free Worlds League (Marik)" })).toEqual([]);
    expect(limitFindings(type("striker-hammer"), { faction: "House Davion" })[0]).toContain("does not fit");
    expect(limitFindings(type("battle-rifle"), { faction: "Federated Suns" })).toEqual([]);
    expect(limitFindings(type("rogue-star"), { year: 3050 })[0]).toContain("before 3052");
    expect(limitFindings(type("rogue-star"), { year: 3060, faction: "Clan Wolf" })).toEqual([]);
    expect(limitFindings(type("battle"), { faction: "anyone", year: 2000 })).toEqual([]);
    const lines = lance([{ move: "10\"" }, { move: "10\"" }, { move: "12\"" }, { move: "10\"" }]);
    const result = checkFormation(type("striker-hammer"), lines, 1, 0, { faction: "House Liao" });
    expect(result.met).toBe(true);
    expect(result.limitFindings).toHaveLength(1);
  });

  it("checks the Light Fire Lance at the errata v5.0 share of 50 percent, with no heavy unit", () => {
    const ok = lance([{ size: 2, role: "Sniper" }, { size: 1, role: "Missile Boat" }, { size: 2, role: "Brawler" }, { size: 1, role: "Scout" }]);
    expect(checkFormation(type("fire-light"), ok).met).toBe(true);
    const heavy = lance([{ size: 3, role: "Sniper" }, { size: 1, role: "Missile Boat" }, { size: 2, role: "Brawler" }, { size: 1, role: "Scout" }]);
    expect(checkFormation(type("fire-light"), heavy).missing[0]).toContain("No unit");
    const few = lance([{ size: 2, role: "Sniper" }, { size: 1, role: "Scout" }, { size: 2, role: "Brawler" }, { size: 1, role: "Scout" }]);
    expect(checkFormation(type("fire-light"), few).met).toBe(false);
  });

  it("checks the Security Lance: a Scout or Striker, a Sniper or Missile Boat, and at most one assault unit", () => {
    const base: Spec[] = [{ role: "Scout" }, { role: "Sniper" }, { role: "Brawler" }, { role: "Brawler", size: 4 }];
    expect(checkFormation(type("security"), lance(base)).met).toBe(true);
    const two = lance([...base.slice(0, 3), { role: "Brawler", size: 4 }].map((s, i) => (i === 2 ? { ...s, size: 4 } : s)));
    const result = checkFormation(type("security"), two);
    expect(result.met).toBe(false);
    expect(result.missing[0]).toBe("No more than 1 unit: Size 4 or more (the group has 2)");
    expect(describeReq(type("security").requires[2] ?? { k: "all", test: {} })).toContain("No more than 1");
  });

  it("checks the Hammer Lance (Move 10 on the ground), the Ranger Lance (no assault) and the Anti-'Mech Lance (all infantry)", () => {
    expect(checkFormation(type("striker-hammer"), lance([{ move: "10\"" }, { move: "12\"" }, { move: "10\"" }, { move: "10\"j" }])).met).toBe(true);
    expect(checkFormation(type("striker-hammer"), lance([{ move: "10\"" }, { move: "8\"" }, { move: "10\"" }, { move: "10\"" }])).met).toBe(false);
    expect(checkFormation(type("striker-ranger"), lance([{ size: 3 }, { size: 1 }, { size: 2 }, { size: 3 }])).met).toBe(true);
    expect(checkFormation(type("striker-ranger"), lance([{ size: 4 }, { size: 1 }, { size: 2 }, { size: 3 }])).met).toBe(false);
    const infantry = lance([{ type: "CI", size: 1, move: "1\"" }, { type: "BA", size: 1, move: "3\"j" }, { type: "CI", size: 1, move: "1\"" }, { type: "CI", size: 1, move: "1\"" }]);
    expect(checkFormation(type("anti-mech"), infantry).met).toBe(true);
    expect(checkFormation(type("anti-mech"), lance([{ type: "CI" }, { type: "BM" }, { type: "CI" }, { type: "CI" }])).met).toBe(false);
  });

  it("checks the Horde (all Size 1, no damage figure above 2) and the Urban Combat Lance (half jump or infantry, half Move 8 or less)", () => {
    const light = (extra: Spec = {}): Spec => ({ size: 1, s: 2, m: 2, l: 0, ...extra });
    expect(checkFormation(type("striker-horde"), lance([light(), light(), light(), light(), light()])).met).toBe(true);
    expect(checkFormation(type("striker-horde"), lance([light(), light(), light(), light({ m: 3 }), light()])).met).toBe(false);
    expect(checkFormation(type("striker-horde"), lance([light(), light(), light(), light({ size: 2 }), light()])).met).toBe(false);
    expect(confirmationsOf(type("striker-horde"))).toEqual(["The group holds 5 to 10 units."]);
    const urban = lance([{ move: "8\"j" }, { move: "6\"" }, { move: "8\"" }, { move: "10\"j" }]);
    expect(checkFormation(type("urban-combat"), urban).met).toBe(true);
    expect(checkFormation(type("urban-combat"), lance([{ move: "10\"" }, { move: "10\"" }, { move: "8\"j" }, { move: "12\"" }])).met).toBe(false);
  });

  it("checks the Rogue Star's matched pair and the Phalanx Star's two combat vehicles or 'Mechs", () => {
    expect(checkFormation(type("rogue-star"), lance([{ chassis: "Mad Dog" }, { chassis: "Mad Dog" }, { chassis: "Thor" }, { chassis: "Loki" }, { chassis: "Vulture" }])).met).toBe(true);
    expect(checkFormation(type("rogue-star"), lance([{ chassis: "Mad Dog" }, { chassis: "Thor" }, { chassis: "Loki" }])).met).toBe(false);
    expect(checkFormation(type("phalanx-star"), lance([{ type: "BM" }, { type: "CV" }, { type: "BA" }, { type: "BA" }, { type: "BA" }])).met).toBe(true);
  });
});
