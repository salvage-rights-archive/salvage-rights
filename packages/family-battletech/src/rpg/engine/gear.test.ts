// The equipment catalog and the canon-by-edition table, worked on the five laser pistols of BattleTechnology Issue 0101 (1987) and on a made-up
// reconstructed item. 1987 gear is canon in the Second and Third Editions, absent from the First (1986), Licensed non-canon in the later books.
import { describe, expect, it } from "vitest";
import { MW1 } from "../mw1/module";
import { MW2 } from "../mw2/module";
import { SHARED_GEAR } from "../gear";
import { RPG_EDITIONS } from "../convert";
import { build } from "./build";
import { catalogFor, findItem, resolveItem } from "./catalog";
import { isReconstructed, itemStanding, rpgEditionsOf } from "./canon";
import { newCharacter, pickItem } from "./character";
import type { ItemDef } from "./module";
import { sheetModel } from "./sheet";

const STARFLASH = "bt-0101-starflash-m2412a1";
/** The five pistols of issue 0101; the shared gear holds the issue 12 underwater weapons too (rpg/gear/bt-12-underwater-weapons.test.ts). */
const PISTOLS = SHARED_GEAR.filter((i) => i.id.startsWith("bt-0101-"));
const made = (extra: Partial<ItemDef> = {}): ItemDef => ({ id: "made", name: "Made", list: "equipment", category: "weapon", stats: { "range-m": 10 }, cite: { book: "b", page: "p. 1" }, source: { book: "b", page: "p. 1", year: 1987 }, ...extra });

describe("the RPG canon table", () => {
  it("splits the editions by the year printed: FASA-era books from the year on are canon, later books Licensed non-canon, earlier books do not carry it", () => {
    expect(rpgEditionsOf(1986)).toEqual({ canon: ["mw1", "mw2", "mw3"], apocryphal: ["classic-rpg", "atow", "destiny"] });
    expect(rpgEditionsOf(1987)).toEqual({ canon: ["mw2", "mw3"], apocryphal: ["classic-rpg", "atow", "destiny"] });
    expect(rpgEditionsOf(1999).canon).toEqual(["mw3"]);
    expect(rpgEditionsOf(2007)).toEqual({ canon: [], apocryphal: ["atow", "destiny"] });
    expect(rpgEditionsOf(1987).canon.every((id) => RPG_EDITIONS.some((e) => e.id === id))).toBe(true);
  });

  it("an item's standing follows its year per edition; a reconstructed one is apocryphal in all of them, the First included", () => {
    const pistol = SHARED_GEAR.find((i) => i.id === STARFLASH) as ItemDef;
    expect(RPG_EDITIONS.map((e) => itemStanding(pistol, e.id))).toEqual([undefined, "canon", "canon", "apocryphal", "apocryphal", "apocryphal"]);
    const rebuilt = made({ completed: { damage: 3 } });
    expect(isReconstructed(rebuilt)).toBe(true);
    expect(RPG_EDITIONS.map((e) => itemStanding(rebuilt, e.id))).toEqual(Array(6).fill("apocryphal"));
    expect(itemStanding(made({ source: undefined }), "mw1")).toBe("canon");
  });
});

describe("players' own gear", () => {
  const FAN = SHARED_GEAR.filter((i) => i.fan === true);
  it("is Fan-made in every edition and offered only when asked for", () => {
    expect(FAN).toHaveLength(23);
    for (const item of FAN) expect(RPG_EDITIONS.map((e) => itemStanding(item, e.id))).toEqual(Array(6).fill("fan-made"));
    for (const module of [MW1, MW2]) {
      expect(catalogFor(module, "equipment").some((e) => e.standing === "fan-made")).toBe(false);
      expect(catalogFor(module, "equipment", undefined, true).filter((e) => e.standing === "fan-made")).toHaveLength(23);
    }
  });

  it("names what its page does not print, and carries no figure for it", () => {
    for (const item of FAN) {
      expect([item.id, item.cost === undefined]).toEqual([item.id, item.unprinted?.includes("cost") === true]);
      for (const key of item.unprinted ?? []) expect([item.id, key, item.stats[key]]).toEqual([item.id, key, undefined]);
      expect([item.id, item.source, item.completed]).toEqual([item.id, undefined, undefined]);
    }
  });
});

describe("the catalog", () => {
  it("shows the five pistols where they are legal and hides them where they are not (the First Edition)", () => {
    expect(catalogFor(MW1, "equipment")).toEqual([]);
    const second = catalogFor(MW2, "equipment").filter((e) => e.def.id.startsWith("bt-0101-"));
    expect(second).toHaveLength(5);
    expect(second.every((e) => e.standing === "canon" && e.def.category === "weapon")).toBe(true);
  });

  it("holds each printed figure once, with its page, and says damage is not printed", () => {
    expect(PISTOLS.map((i) => [i.name.split(" ")[0], i.cost, i.cite.page])).toEqual([["Optronics", 850, "p. 12"], ["Kogyo-Khorsakov", 550, "p. 12"], ["Magna", 1200, "p. 13"], ["Bereiter", 180, "p. 13"], ["Thorvald", 700, "p. 14"]]);
    expect(new Set(SHARED_GEAR.map((i) => i.id)).size).toBe(SHARED_GEAR.length);
    expect(PISTOLS.every((i) => i.unprinted?.includes("damage") && i.source?.year === 1987 && i.completed === undefined)).toBe(true);
    expect(findItem(MW2, STARFLASH)?.stats).toMatchObject({ "range-m": 60, "reliability-pct": 96, "weight-kg": 1.2 });
  });

  it("an edition overlay changes only what it names and completed figures join the stats", () => {
    const item = made({ stats: { a: 1, b: 2 }, completed: { c: 3 }, edition: { mw2: { stats: { b: 9 }, cost: 5 } } });
    expect(resolveItem(item, "mw2")).toMatchObject({ stats: { a: 1, b: 9, c: 3 }, cost: 5 });
    expect(resolveItem(item, "mw3").stats).toEqual({ a: 1, b: 2, c: 3 });
  });
});

describe("an item taken", () => {
  const taken = (edition: "mw1" | "mw2") => {
    const c = newCharacter(edition, edition === "mw1" ? "point-buy" : "construction", "t");
    c.build = [pickItem("equipment", STARFLASH, 2)];
    return build(c);
  };

  it("costs its price in Cb, appears on the sheet's weapons block with the unprinted damage flagged, and notes the missing figure", () => {
    const b = taken("mw2");
    expect(b.items).toMatchObject([{ item: STARFLASH, count: 2 }]);
    expect(b.money.amount).toBe(-1700);
    const weapons = sheetModel(b).pages[0]?.blocks.find((x) => x.kind === "weapons");
    const header = weapons?.header ?? [];
    const row = weapons?.rows[0]?.cells ?? [];
    expect([row[0], row[header.indexOf("Range m")], row[header.indexOf("Weight kg")], row[header.indexOf("Damage")], row[header.indexOf("Notes")]]).toEqual(["Optronics M2412A1 Starflash", "60", "1.2", "not printed", "x2"]);
    expect(b.findings.map((f) => f.check)).toContain("item-unprinted");
    expect(b.findings.some((f) => f.check === "item-not-in-book")).toBe(false);
  });

  it("a saved character that already holds one keeps it in the First Edition, with a warning that the book predates it", () => {
    const b = taken("mw1");
    expect(b.items).toHaveLength(1);
    expect(b.findings.find((f) => f.check === "item-not-in-book")?.level).toBe("warning");
  });
});
