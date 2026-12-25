// BattleTech, Third Edition (FASA 1604, 1992): the edition exists and is offered, names its one book and its printing, lists exactly the
// seventeen weapon rows of its p. 44 table with the ammunition those weapons use, offers the eight chassis parts its construction chapter
// prints and the Fusion Engine Table's seventy-nine manufacturers, and builds 'Mechs of 10 to 100 tons alone. Plan
// `third-edition-plan.md`, task 1; figures from `edition-3rd-1992-audit.md` sections 3, 5, 7 and 9.
import { describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS } from "./chassis";
import { BOOKS, LEGACY_EDITIONS, bookName, newer, offeredEditions } from "./editions";
import type { Edition } from "./editions";
import { apocryphalIn, listedLevel, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "third-edition";
const BOOK = "BattleTech (Third Edition)";
const PRINTING = "FASA 1604, 1992";
const RULES_OF_WARFARE = "BattleTech Compendium: The Rules of Warfare";

/** The seventeen rows of the Inner Sphere Weapons Table, p. 44 (audit s. 5). */
const ROWS = [
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
];
/** The bins those weapons use: autocannon, machine gun (full and half ton), LRM and SRM, p. 44. */
const AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
];
/** The two construction items the design text gives, beside the table: the heat sink (p. 43) and the jump jet (p. 43). */
const BESIDE_THE_TABLE: readonly (readonly [string, number])[] = [
  ["heat-sink-is", 43],
  ["jump-jet-is", 43],
];
/** Rows of other books this box does not print: a later laser, a Gauss rifle, an LB-X, an Ultra, a Streak, a Narc, artillery, a
 * one-shot launcher, and the munitions that go with them. */
const ABSENT = [
  "er-large-laser-is", "medium-pulse-laser-is", "gauss-rifle-is", "heavy-gauss-rifle-is",
  "lb-10-x-ac-is", "ultra-ac-5-is", "streak-srm-2-is", "narc-missile-beacon-is",
  "arrow-iv-is", "long-tom-artillery-is", "cargo-standard-is", "hatchet-is",
  "lrm-5-os-is", "srm-4-os-is", "ams-is", "case-is", "masc-is", "tsm-is",
  "ammo-gauss-rifle-is", "ammo-inferno-is", "ammo-lb-10-x-cluster-is", "ammo-arrow-iv-is",
];
/** The eight chassis parts the construction chapter prints (audit s. 3, pp. 42-44). */
const PARTS: readonly (readonly [string, number])[] = [
  ["engine:standard", 44], ["gyro:standard", 42], ["cockpit:standard", 42],
  ["structure:standard", 42], ["armor:standard", 43], ["heatSink:single", 43],
  ["myomer:standard", 42], ["configuration:biped", 42],
];
/** Parts later books print and this one does not. */
const ABSENT_PARTS = [
  "engine:light", "engine:xl", "engine:xl-clan", "structure:endo-steel", "armor:ferro-fibrous",
  "heatSink:double", "myomer:masc", "myomer:tsm", "configuration:quad", "protomech:standard",
];
/** The ones The BattleTech Compendium (1990) prints, which this later box lacks: offered here at Licensed non-canon from its page (owner ruling, 2026-12-02). */
const FROM_COMPENDIUM: Record<string, number> = {
  "engine:xl": 122, "engine:xl-clan": 122, "structure:endo-steel": 112, "armor:ferro-fibrous": 119,
  "heatSink:double": 119, "myomer:masc": 120, "myomer:tsm": 122, "configuration:quad": 56,
};

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((row) => row.id === EDITION);
  if (found === undefined) throw new Error("the Third Edition is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);
const listed = (key: string) => listedLevel("equipment", key, ruleset());
const part = (key: string) => listedLevel("part", key, ruleset());

describe("the Third Edition edition", () => {
  it("is offered, names its one book in both roles, and answers no Battle Value", () => {
    expect(edition().name).toBe("BattleTech (Third Edition)");
    expect(edition().books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, PRINTING],
      ["construction", BOOK, PRINTING],
    ]);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    expect(edition().ownUnitTypes).toBe(true);
    expect(edition().noBattleValue).toBe(true);
    // The box builds the BattleMech alone: its fiction names tanks, infantry and fighters, and no rule builds them (audit s. 2).
    expect(edition().unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true]]);
  });

  it("dates its book, and the neighbouring Compendium is the newer of the two", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: PRINTING, printed: "1992-01", approx: true });
    expect(newer(BOOK, RULES_OF_WARFARE)).toBe(RULES_OF_WARFARE);
    expect(bookName(BOOK)).toBe(`${BOOK} (FASA)`);
  });

  it("has the book's ladder, whose first rung is the app's own name, and asks nothing for a level", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    // The book prints no level word at all (audit s. 9), so the first rung is not a borrowed "Level Two".
    expect(ruleset().levelLabels?.standard).toBe("Standard");
    expect(ruleset().rules?.levels).toBe(false);
  });

  it("lists exactly the seventeen rows of its weapon table, with the bins they use", () => {
    expect(ROWS).toHaveLength(17);
    for (const id of ROWS) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 44 }]);
    for (const id of AMMO) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page: 44 }]);
    for (const [id, page] of BESIDE_THE_TABLE) expect([id, listed(id)], id).toEqual([id, { level: "standard", book: BOOK, page }]);
    // Everything else, at the edition's ordinary level: no one-shot launcher, no special round, no artillery, no CASE or MASC or TSM.
    for (const id of ABSENT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
  });

  it("offers nothing of the Compendium's lists beyond its own rows and parts", () => {
    // The whole of both lists, not a sample: every key the next newer book lists is offered here only when it is one of this book's.
    const mine = ruleset().equipment ?? new Map();
    // The Light Laser is BattleTechnology issue 0101's, listed by every FASA-era book of 1987 and after (a leaf of its own, not the Compendium's row).
    const rows = new Set<string>([...ROWS, ...AMMO, ...BESIDE_THE_TABLE.map(([id]) => id), "light-laser-is", "experimental-double-heat-sink-is", "ram-plate-is", "foot-infantry-carrier-is", "jump-infantry-carrier-is", "myomer-whip-is", "dual-cockpit-seat-is", "lobster-claws-is", "icewind-cooling-is", "dual-combat-cockpit-is", "housing-frame-is", "sonic-cannon-is", "smoke-projector-is", "coolant-pack-is", "blowout-magazine-is", "ammo-metallic-smoke-srm-is", "ammo-metallic-smoke-lrm-is", "ammo-metallic-smoke-ac-is"]);
    for (const id of rulesetOf("rules-of-warfare").equipment?.keys() ?? []) expect([id, mine.has(id)], id).toEqual([id, rows.has(id)]);
    const myParts = ruleset().parts ?? new Map();
    const parts = new Set([...PARTS.map(([key]) => key), "configuration:armless-tripod"]);
    for (const key of rulesetOf("rules-of-warfare").parts?.keys() ?? []) expect([key, myParts.has(key)], key).toEqual([key, parts.has(key)]);
  });

  it("offers the eight chassis parts its construction chapter prints, and what The BattleTech Compendium prints of the rest at Licensed non-canon", () => {
    expect(PARTS).toHaveLength(8);
    for (const [key, page] of PARTS) expect([key, part(key)], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    for (const key of ABSENT_PARTS) {
      const page = FROM_COMPENDIUM[key];
      expect([key, part(key)], key).toEqual([key, page === undefined ? undefined : { level: "licensed-noncanon", book: "The BattleTech Compendium", page }]);
    }
  });

  it("carries the Fusion Engine Table's 79 manufacturers, at the standard weights", () => {
    const makers = ruleset().rules?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    // Read on p. 44 (audit s. 3): the table's first rows and the two the audit names.
    expect(makers[10]).toBe("Omni");
    expect(makers[15]).toBe("GM");
    expect(makers[20]).toBe("Pitban");
    expect(makers[25]).toBe("Omni");
    expect(makers[30]).toBe("Nissan");
    expect(makers[35]).toBe("VOX");
    // The audit prints this row's maker in capitals; the table itself mixes VOX and Vox, so only the name is pinned.
    expect(makers[280]?.toLowerCase()).toBe("vox");
    expect(makers[400]).toBe("LTV");
    expect([ENGINE_WEIGHTS.rows[10], ENGINE_WEIGHTS.rows[280], ENGINE_WEIGHTS.rows[400]]).toEqual([0.5, 16, 52.5]);
  });

  it("builds 'Mechs of 10 to 100 tons, and an under-weight one is a note", () => {
    expect(ruleset().rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 42 });
    // The book says the total "may not exceed" the tonnage and nothing of falling short (p. 42, audit s. 3).
    expect(ruleset().rules?.underweight).toEqual({ level: "note", page: 42 });
  });

  it("takes nothing from the newer books' lists into the walk: every row and part it prints is the Compendium's too", () => {
    // The Rules of Warfare prints every row and part this book does, so nothing becomes apocryphal there because of this book.
    for (const [key, entry] of apocryphalIn("rules-of-warfare").entries()) expect([key, entry.from]).not.toEqual([key, EDITION]);
    // Nor does this book become apocryphal in the Fourth Edition (1996), which prints none of its parts.
    for (const [key, entry] of apocryphalIn("fourth-edition").entries()) expect([key, entry.from]).not.toEqual([key, EDITION]);
  });
});
