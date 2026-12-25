// What the current books print of the Master Rules, Revised edition-only items (plan 1998, task 3).
import { describe, expect, it } from "vitest";
import { CURRENT_EDITION_PRINTS, apocryphalWalk, kindOf } from "./apocryphal";
import type { WalkStep } from "./apocryphal";
import { BOOKS, LEGACY_EDITIONS } from "./editions";
import { MASTER_RULES_REVISED_UNITS } from "./master-rules-units";
import { APOCRYPHAL_WALK, MASTER_RULES_REVISED, apocryphalAt, apocryphalIn, mechWeights, rulesetOf } from "./rulesets";
import type { ListedBy } from "./rulesets";

describe("what the current books print of the Master Rules, Revised edition-only items", () => {
  it("every current print names a dated book", () => {
    for (const [key, by] of CURRENT_EDITION_PRINTS) {
      expect(BOOKS[by.book]?.printed, `${key}: ${by.book} has no printed date in BOOKS`).toMatch(/^\d{4}-\d{2}$/);
      expect(by.level).toBe("standard");
      expect(Number.isInteger(by.page) && by.page > 0, `${key}: page ${String(by.page)}`).toBe(true);
    }
  });

  it("Maximum Tech, Revised is dated by its credits page", () => {
    expect(BOOKS["Maximum Tech, Revised"]).toEqual({ printing: "FanPro 35013, PDF version 1.0", printed: "2005-05" });
  });

  it("names every suit and platoon of the Revised units", () => {
    const suits = MASTER_RULES_REVISED_UNITS.suits!.entries.map((entry) => `suit:${entry.id}`);
    const platoons = [...MASTER_RULES_REVISED_UNITS.platoons.entries, ...(MASTER_RULES_REVISED_UNITS.levelThree?.platoons ?? [])].map((entry) => `platoon:${entry.id}`);
    expect([...suits, ...platoons].filter((key) => !CURRENT_EDITION_PRINTS.has(key))).toEqual([]);
    expect([...CURRENT_EDITION_PRINTS.keys()].filter((key) => /^(suit|platoon):/.test(key) && ![...suits, ...platoons].includes(key))).toEqual([]);
  });

  it("holds the four suits the 3058 Upgrade prints, so they are not apocryphal", () => {
    const pages = ["cavalier", "gray-death-light-scout", "infiltrator-stealth", "sloth"].map((id) => CURRENT_EDITION_PRINTS.get(`suit:${id}`)?.page);
    expect(pages).toEqual([19, 13, 15, 35]);
  });
});

// The walk (plan 1998, task 4).
const listed = (book: string, page: number, level: ListedBy["level"] = "standard"): ListedBy => ({ level, book, page });
const step = (edition: string, printed: string, keys: Record<string, ListedBy>, prints?: WalkStep["prints"]): WalkStep => ({ edition, printed, listed: new Map(Object.entries(keys)), ...(prints === undefined ? {} : { prints }) });
const DATES: Record<string, string> = { Old: "1998-01", Mid: "2004-01", "Mid L3": "2004-06", Cur: "2020-01" };
const dated = (book: string): string | undefined => DATES[book];
const FIXTURE: WalkStep[] = [
  step("cur", "2020-01", {}, (key) => key === "Z"),
  step("mid", "2004-01", { Y: listed("Mid", 10), Z: listed("Mid", 11), "weight:10": listed("Mid L3", 64, "experimental"), "option:o": listed("Mid L3", 62, "experimental"), "unitType:t": listed("Mid", 70) }),
  step("old", "1998-01", { X: listed("Old", 5), Y: listed("Old", 6), Z: listed("Old", 7) }),
];
const summary = (map: ReadonlyMap<string, { from: string; listed: ListedBy }>) => Object.fromEntries([...map].map(([key, by]) => [key, [by.from, by.listed.book, by.listed.page, by.listed.level]]));

describe("what an older edition had and a newer one dropped", () => {
  it("the oldest edition has nothing to drop", () => {
    expect(apocryphalWalk(FIXTURE, "old", dated).size).toBe(0);
  });
  it("a middle edition takes what only an older one listed", () => {
    expect(summary(apocryphalWalk(FIXTURE, "mid", dated))).toEqual({ X: ["old", "Old", 5, "licensed-noncanon"] });
  });
  it("the newest takes each key from the newest older edition that lists it, at Licensed non-canon", () => {
    expect(summary(apocryphalWalk(FIXTURE, "cur", dated))).toEqual({
      X: ["old", "Old", 5, "licensed-noncanon"],
      Y: ["mid", "Mid", 10, "licensed-noncanon"],
      "weight:10": ["mid", "Mid L3", 64, "licensed-noncanon"],
      "option:o": ["mid", "Mid L3", 62, "licensed-noncanon"],
      "unitType:t": ["mid", "Mid", 70, "licensed-noncanon"],
    });
    expect([...apocryphalWalk(FIXTURE, "cur", dated).values()].map((entry) => entry.kind).sort()).toEqual(["equipment", "equipment", "option", "unitType", "weight"]);
  });
  it("a book printed after the edition is skipped", () => {
    const later = (book: string) => (book === "Mid L3" ? "2021-01" : dated(book));
    expect([...apocryphalWalk(FIXTURE, "cur", later).keys()].sort()).toEqual(["X", "Y", "unitType:t"]);
  });
  it("an undated book throws", () => {
    expect(() => apocryphalWalk(FIXTURE, "cur", (book) => (book === "Old" ? undefined : dated(book)))).toThrow(/Old/);
  });
  it("an edition the walk does not name throws", () => {
    expect(() => apocryphalWalk(FIXTURE, "nope", dated)).toThrow(/nope/);
  });
  it("names the kind of a key", () => {
    expect(["x", "engine:light", "option:o", "suit:s", "weight:10", "unitType:t"].map(kindOf)).toEqual(["equipment", "part", "option", "unit", "weight", "unitType"]);
    expect(["unit-option:ecm", "platoon:foot-rifle"].map(kindOf)).toEqual(["option", "unit"]);
  });
});

const MR = "BattleTech Master Rules, Revised Edition";
const MT = "Maximum Tech, Revised";
const FROM_REVISED: Record<string, [string, number]> = {
  "ammo-incendiary-ac-is": [MR, 133], "ammo-incendiary-ac-clan": [MR, 133], "ammo-precision-clan": [MR, 133],
  "ammo-flare-lrm-is": [MR, 141], "ammo-flare-lrm-clan": [MR, 141], "ammo-swarm-i-clan": [MR, 143], "ammo-narc-explosive-clan": [MR, 146],
  ...Object.fromEntries(["long-range", "short-range", "variable-range", "anti-aircraft", "multi-trac", "multi-trac-ii"].flatMap((stem) => ["is", "clan"].map((base): [string, [string, number]] => [`${stem}-targeting`.replace("multi-trac-targeting", "multi-trac").replace("multi-trac-ii-targeting", "multi-trac-ii") + `-${base}`, [MT, 59]]))),
  "weight:10": [MT, 64], "weight:15": [MT, 64], "option:armless": [MT, 62], "additional-crew-is": [MT, 67], "additional-crew-clan": [MT, 67],
  "engine:ice-low-tech": [MT, 64], "option:limits": [MT, 63], "option:rotors": [MT, 66], "unit-option:narc": [MT, 40],
};

describe("what each edition lacks that an older one had", () => {
  it("Master Rules, Revised gains the Fourth Edition's two weights, Battledroids' 5-ton one, the Rules of Warfare fighter and the magazine equipment, and nothing else (Task 9 adds the errata note)", () => {
    // The fighter is the Rules of Warfare's own one-page system (p. 70), a unit type the later books build by other rules or not at all. The 5-ton
    // Battledroid comes from the 1984 book alone (plan battledroids, task 1).
    expect([...apocryphalIn("master-rules-revised").keys()].sort()).toEqual(["ammo-arrow-iv-miser-is", "arrow-iv-miser-is", "configuration:armless-tripod", "smoke-projector-is", "coolant-pack-is", "blowout-magazine-is", "ammo-metallic-smoke-srm-is", "ammo-metallic-smoke-lrm-is", "ammo-metallic-smoke-ac-is", "housing-frame-is", "sonic-cannon-is", "canister-armor-is", "ammo-srt-2-is", "chin-turret-is", "lobster-claws-is", "icewind-cooling-is", "dual-cockpit-seat-is", "foot-infantry-carrier-is", "jump-infantry-carrier-is", "myomer-whip-is", "ram-plate-is", "srt-2-is", "vehicular-jump-jets-is", "structural-bracing-is", "compartment-infantry-is", "dual-combat-cockpit-is", "hospital-equipment-is", "sensor-comm-gear-is", "drone-carrying-bay-is", "scout-sensors-is", "battleclaw-mk4-is", "rescue-pod-is", "communications-equipment-is", "communications-fire-direction-equipment-is", "configuration:lam", "experimental-double-heat-sink-is", "gunnery-targeting-equipment-is", "light-laser-is", "loading-equipment-is", "medical-bay-is", "passenger-bay-is", "passenger-compartment-is", "unitType:fighter", "weight:10", "weight:15", "weight:5", "ammo-lrt-10-is", "ammo-lrt-15-is", "ammo-lrt-20-is", "ammo-lrt-5-is", "ammo-srt-4-is", "ammo-srt-6-is", "lrt-10-is", "lrt-15-is", "lrt-20-is", "lrt-5-is", "srt-4-is", "srt-6-is", "underwater-aquatic-mammal-is", "underwater-bang-stick-is", "underwater-heavy-spear-gun-is", "underwater-heavy-srt-pack-is", "underwater-jump-pack-is", "underwater-law-t-is", "underwater-light-spear-gun-is", "underwater-scuba-is", "underwater-srt-pack-is", "underwater-vlaw-t-is", "underwater-wet-suit-is"].sort());
    // The Land-Air Mech is the Compendium's (pp. 104-105), which no later book up to Revised prints (owner ruling 2026-12-10).
    expect(apocryphalIn("master-rules-revised").get("configuration:lam")?.from).toBe("compendium-1990");
    expect(apocryphalIn("master-rules-revised").get("weight:5")?.from).toBe("battledroids");
    expect(apocryphalIn("master-rules-revised").get("unitType:fighter")?.from).toBe("rules-of-warfare");
  });
  it("Total Warfare gains what Master Rules, Revised and Maximum Tech list and no current book prints, and the older books' own fighter", () => {
    const got = apocryphalIn("total-warfare");
    expect([...got.keys()].sort()).toEqual([...Object.keys(FROM_REVISED), "unitType:fighter", "weight:5"].sort());
    expect(got.get("unitType:fighter")).toMatchObject({ from: "rules-of-warfare", listed: { level: "licensed-noncanon", book: "BattleTech Compendium: The Rules of Warfare", page: 70 } });
    for (const [key, [book, page]] of Object.entries(FROM_REVISED)) {
      const entry = got.get(key);
      expect([key, entry?.from, entry?.listed]).toEqual([key, "master-rules-revised", { level: "licensed-noncanon", book, page }]);
    }
  });
  it("Core Rulebook / TechManual gains the same, worked out by its own walk, and Gothic gains nothing", () => {
    expect(apocryphalWalk(APOCRYPHAL_WALK, "bcr-tm", (book) => BOOKS[book]?.printed)).toEqual(apocryphalIn("total-warfare"));
    expect(apocryphalIn("bcr-tm")).toEqual(apocryphalIn("total-warfare"));
    expect(rulesetOf("bcr-tm").apocrypha).toBe(rulesetOf("total-warfare").apocrypha);
    expect(apocryphalIn("gothic").size).toBe(0);
    expect(apocryphalIn(undefined).size).toBeGreaterThan(0);
  });
  it("is reached at Licensed non-canon or above", () => {
    expect([undefined, "standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"].map((level) => apocryphalAt("weight:10", "total-warfare", level as never)?.key)).toEqual([undefined, undefined, undefined, "weight:10", "weight:10", "weight:10"]);
    expect(apocryphalAt("weight:10", "master-rules-revised", "unlimited")?.key).toBe("weight:10");
    expect(apocryphalAt("er-large-laser-is", "total-warfare", "unlimited")).toBeUndefined();
  });
  it("a BattleMech weighs 20 to 100 tons by the book, and Level Three adds 10 and 15", () => {
    const weights = mechWeights(MASTER_RULES_REVISED);
    expect(weights.get("weight:10")).toEqual({ level: "experimental", book: MT, page: 64 });
    expect(weights.get("weight:15")).toEqual({ level: "experimental", book: MT, page: 64 });
    for (let tons = 20; tons <= 100; tons += 5) expect(weights.get(`weight:${String(tons)}`)).toEqual({ level: "standard", book: MR, page: 115 });
    expect(weights.size).toBe(2 + 17);
  });
  it("Master Rules, Revised lists the suits and platoons of its units, each on the page that starts them", () => {
    const parts = rulesetOf("master-rules-revised").parts;
    expect(parts?.get("suit:sloth")).toEqual({ level: "standard", book: MR, page: 71 });
    expect(parts?.get("platoon:foot-rifle")).toEqual({ level: "standard", book: MR, page: MASTER_RULES_REVISED_UNITS.platoons.unitsPage });
    expect(parts?.get("platoon:motorized-engineers")?.book).toBe(MT);
  });
  it("every older edition has its walk worked out, so a key it lacks and an older book lists is reached there too", () => {
    // An edition left out would answer an empty map, and a test that reads its walk would pass on nothing.
    for (const edition of LEGACY_EDITIONS) expect(rulesetOf(edition.id).apocrypha, edition.id).toBeDefined();
  });
  it("every book any step lists is dated", () => {
    for (const edition of ["total-warfare", "bcr-tm", "master-rules-revised"]) {
      for (const by of apocryphalIn(edition).values()) expect(BOOKS[by.listed.book]?.printed, `${by.key}: ${by.listed.book}`).toBeDefined();
    }
  });
});
