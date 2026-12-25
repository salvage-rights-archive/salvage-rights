// BattleTech Master Rules (1998) as Master Rules, Revised with differences (plan 1998, task 9). The edition reads its own pages, rows
// and ladder, and it is offered: every family the tool builds under it is ready (the 'Mech and the OmniMech in Task 10, the vehicle in
// Task 11, infantry and battle armor in Task 12).
import { describe, expect, it } from "vitest";
import { BOOKS, offeredEditions, playCites } from "./editions";
import { repeatsBase } from "./edition-diff";
import { MASTER_RULES_REVISED_RULES } from "./master-rules";
import { MASTER_RULES_1998 as MASTER_RULES_1998_DIFF } from "./master-rules-1998";
import { MASTER_RULES_1998, MASTER_RULES_REVISED, apocryphalIn, buildsUnitType, rulesetOf } from "./rulesets";

const BOOK = "BattleTech Master Rules";
const EDITION = "master-rules-1998";
const rules = MASTER_RULES_1998.rules;
if (rules === undefined) throw new Error("the 1998 edition has no rules");

/** The printed pages a derived rules object carries, under a page key or in a cite. A `*Pages` record, `pages` list or
 * `tables` record holds page numbers under ordinary keys, so its numbers are pages. */
function pagesOf(value: unknown, out: number[] = [], container = false): number[] {
  if (typeof value === "number") {
    if (container) out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) pagesOf(item, out, container);
    return out;
  }
  if (value === null || typeof value !== "object") return out;
  const record = value as Record<string, unknown>;
  for (const [key, entry] of Object.entries(record)) {
    const isPageKey = key === "page" || key === "pages" || key === "tables" || key.endsWith("Page") || key.endsWith("Pages");
    if (!isPageKey) {
      pagesOf(entry, out, container);
      continue;
    }
    if (typeof entry === "number") out.push(entry);
    else pagesOf(entry, out, key === "pages" || key === "tables" || key.endsWith("Pages"));
  }
  return out;
}

describe("the 1998 edition as Revised with differences", () => {
  it("drops the 42 rows the 1998 tables do not print", () => {
    const equipment = rulesetOf(EDITION).equipment;
    if (equipment === undefined) throw new Error("the 1998 edition keeps no list");
    const baseRow = [...(MASTER_RULES_REVISED.equipment ?? new Map()).values()].filter((entry) => entry.book === MASTER_RULES_REVISED_RULES.book);
    // Its Level Two rows are the Master Rules book's own, 42 fewer; its Level Three rows are Maximum Tech (1999)'s (task 13b).
    expect([...equipment.values()].filter((entry) => entry.level === "standard" && !/^(BattleTechnology|Stardate)/.test(entry.book))).toHaveLength(baseRow.length - 42);
    // Except the Inner Sphere targeting computer, which the 1999 book lists at Level Three (task 13b).
    const reListed = new Set((MASTER_RULES_1998_DIFF.levelThree?.equipment?.plus ?? []).map(([id]) => id));
    for (const id of MASTER_RULES_1998_DIFF.equipment?.minus ?? []) if (!reListed.has(id)) expect(equipment.has(id), id).toBe(false);
    expect(equipment.get("targeting-computer-is")).toEqual({ level: "experimental", book: "Maximum Tech", page: 85 });
    // The kept rows of the same groups are still there.
    for (const id of ["lrm-10-is", "medium-laser-is", "case-is", "ammo-inferno-is"]) expect(equipment.has(id), id).toBe(true);
  });

  it("keeps the rows the book prints, each cited to its 1998 table page at Level Two", () => {
    const equipment = rulesetOf(EDITION).equipment;
    if (equipment === undefined) throw new Error("the 1998 edition keeps no list");
    const page = (id: string) => equipment.get(id);
    const kept: [number, string[]][] = [
      [115, ["er-large-laser-is", "srm-6-is", "streak-srm-2-is", "light-gauss-rifle-is", "mrm-40-is"]],
      [116, ["long-tom-artillery-is", "er-micro-laser-clan", "micro-pulse-laser-clan", "gauss-rifle-clan"]],
      [117, ["long-tom-artillery-clan", "heavy-machine-gun-clan", "light-tag-clan", "light-active-probe-clan", "targeting-computer-clan", "case-clan", "lb-20-x-ac-clan"]],
      [71, ["ammo-thunder-fascam-artillery-clan", "ammo-arrow-iv-homing-is"]],
      [112, ["jump-jet-is"]],
      [125, ["cargo-standard-is"]],
      [129, ["lrm-20-os-is"]],
      [130, ["ammo-flare-lrm-is"]],
      [131, ["ammo-inferno-is"]],
      [132, ["ammo-swarm-i-clan"]],
      [133, ["ammo-narc-explosive-clan"]],
    ];
    for (const [printed, ids] of kept) {
      for (const id of ids) expect(page(id), id).toEqual({ level: "standard", book: BOOK, page: printed });
    }
    // Every Level Two entry names the 1998 book; the Level Three entries name Maximum Tech (1999).
    expect([...equipment.values()].filter((entry) => entry.level === "standard" && !/^(BattleTechnology|Stardate)/.test(entry.book)).every((entry) => entry.book === BOOK)).toBe(true);
    expect(equipment.get("x-pulse-laser-large-is")).toEqual({ level: "experimental", book: "Maximum Tech", page: 85 });
    expect(equipment.get("improved-jump-jet-is")).toEqual({ level: "experimental", book: "Maximum Tech", page: 81 });
  });

  it("drops the Light engine and stealth armor, keeps the XL engine, ferro-fibrous armor and the quad", () => {
    const parts = rulesetOf(EDITION).parts;
    if (parts === undefined) throw new Error("the 1998 edition keeps no parts list");
    for (const key of ["engine:light", "armor:stealth", "protomech:standard", "protomech:biped"]) expect(parts.has(key), key).toBe(false);
    expect(parts.get("engine:xl")).toEqual({ level: "standard", book: BOOK, page: 112 });
    expect(parts.get("armor:ferro-fibrous")).toEqual({ level: "standard", book: BOOK, page: 113 });
    expect(parts.get("configuration:quad")).toEqual({ level: "standard", book: BOOK, page: 75 });
  });

  it("declares only what differs from Revised", () => {
    expect(repeatsBase(MASTER_RULES_REVISED_RULES, MASTER_RULES_1998_DIFF.rules ?? {})).toEqual([]);
  });

  it("maps every page it keeps to a page of the 1998 book", () => {
    const pages = [...new Set(pagesOf(rules))].sort((a, b) => a - b);
    expect(pages.length).toBeGreaterThan(12);
    expect(pages.every((page) => page >= 6 && page <= 148)).toBe(true);
    expect(pages).not.toContain(147);
    expect(pages).toEqual(expect.arrayContaining([109, 110, 112, 120, 134]));
  });

  it("does not build ProtoMechs and is offered once its 'Mech rules are ready", () => {
    expect(buildsUnitType(EDITION, "protomech")).toBe(false);
    expect(buildsUnitType(EDITION, "mech")).toBe(true);
    expect(offeredEditions().map((edition) => edition.id)).toEqual(["bcr-tm", "total-warfare", "master-rules-revised", "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
  });

  it("leaves the older walks as they were, but for the Fourth Edition's two weights, Battledroids' 5-ton one and the Rules of Warfare's fighter", () => {
    // The three FASA errata emptied Revised's walk: the Long Tom in the split list (p. 114), "and smoke" (p. 130), and the
    // infantry LRM rows (p. 142). What each gains is the Fourth Edition's 10- and 15-ton 'Mechs (r.p40), Battledroids' 5-ton one (p. 23) and the Rules
    // of Warfare's one-page fighter (p. 70), all at Licensed non-canon (ruling 12), the equipment of BattleTechnology magazine's designs (ruling 2026-12-11), White Wolf Magazine's two items, and Stardate's smoke projector, coolant backpack, blowout magazine, three metallic smoke rounds and armless tripod.
    expect(apocryphalIn("master-rules-revised").size).toBe(69);
    expect(apocryphalIn(EDITION).size).toBe(5);
    expect(apocryphalIn("total-warfare").size).toBe(30);
  });

  it("cites the 1998 play pages, with no stealth armor entry", () => {
    expect(playCites(EDITION)).toBe(
      `${BOOK} (FASA): weapon figures p. 115-117; movement heat p. 47; heat effects p. 47-48; target movement modifier p. 32; MASC p. 132; triple-strength myomer p. 134; physical weapons p. 41; damage transfer p. 35.`,
    );
  });

  it("dates the book and names FASA as its publisher", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: "FASA 1707", printed: "1998-01", errataDated: "2000-10-01" });
    expect(MASTER_RULES_1998.rules?.name).toBe("Master Rules (1998)");
  });
});
