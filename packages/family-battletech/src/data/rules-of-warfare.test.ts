// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995) with CityTech, Second Edition (FASA 1608,
// 1994): the edition exists and is offered, names its books and their dates, lists exactly the ninety rows of its two Weapons and
// Equipment Tables (pp. 104-106) and none of the twenty-six the 1998 book prints, offers the chassis parts its construction chapter
// prints, and carries the Fusion Engine Table's seventy-nine manufacturers. Plan `rules-of-warfare-plan.md`, task 1; figures from
// `rules-of-warfare-audit-A.md` sections 5 and 7, `-B.md` sections 2 and 5, and the design's sections 2.1-2.3.
import { describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS } from "./chassis";
import { BOOKS, LEGACY_EDITIONS, newer, offeredEditions } from "./editions";
import type { Edition } from "./editions";
import { apocryphalAt, apocryphalIn, listedLevel, mechWeights, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
const PRINTING = "FASA 1691, third printing September 1995";
const CITYTECH = "CityTech, Second Edition";

/** The 26 table rows the book does not print (audit A 5.1, 5.2; audit B 2): 17 Inner Sphere, 9 Clan. */
const REMOVED_ROWS = [
  // Inner Sphere.
  "er-medium-laser-is", "er-small-laser-is", "light-gauss-rifle-is", "lb-2-x-ac-is", "lb-5-x-ac-is", "lb-20-x-ac-is",
  "ultra-ac-2-is", "ultra-ac-10-is", "ultra-ac-20-is", "mrm-10-is", "mrm-20-is", "mrm-30-is", "mrm-40-is",
  "streak-srm-4-is", "streak-srm-6-is", "a-pods-is", "sword-is",
  // Clan.
  "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan", "heavy-small-laser-clan",
  "micro-pulse-laser-clan", "heavy-machine-gun-clan", "light-machine-gun-clan", "light-active-probe-clan", "light-tag-clan",
];
/** The standard ammunition of those rows, which goes with the weapon it feeds (design 2.2). */
const REMOVED_AMMO = [
  "ammo-light-gauss-rifle-is",
  "ammo-lb-2-x-is", "ammo-lb-2-x-cluster-is", "ammo-lb-5-x-is", "ammo-lb-5-x-cluster-is", "ammo-lb-20-x-is", "ammo-lb-20-x-cluster-is",
  "ammo-ultra-ac-2-is", "ammo-ultra-ac-10-is", "ammo-ultra-ac-20-is",
  "ammo-mrm-10-is", "ammo-mrm-20-is", "ammo-mrm-30-is", "ammo-mrm-40-is",
  "ammo-streak-srm-4-is", "ammo-streak-srm-6-is",
  "ammo-heavy-machine-gun-clan", "ammo-heavy-machine-gun-half-clan", "ammo-light-machine-gun-clan", "ammo-light-machine-gun-half-clan",
];
/** The munitions the book has no text for (audit B D9, D15): Flare, Fragmentation, Incendiary, Semiguided, Swarm-I and the explosive pods. */
const REMOVED_MUNITIONS = [
  "ammo-flare-lrm-is", "ammo-flare-lrm-clan", "ammo-fragmentation-is", "ammo-fragmentation-clan",
  "ammo-incendiary-lrm-is", "ammo-incendiary-lrm-clan", "ammo-semi-guided-is", "ammo-swarm-i-is", "ammo-swarm-i-clan",
  "ammo-narc-explosive-is", "ammo-narc-explosive-clan", "ammo-thunder-fascam-artillery-is",
];
/** The single-shot launchers the book does not name: the MRMs, and the Narc beacon (audit B D8). The LRM and SRM ones stay (p. 120). */
const REMOVED_ONESHOT = [
  "mrm-10-os-is", "mrm-20-os-is", "mrm-30-os-is", "mrm-40-os-is", "narc-missile-beacon-os-is", "narc-missile-beacon-os-clan",
];
const REMOVED = new Set([...REMOVED_ROWS, ...REMOVED_AMMO, ...REMOVED_MUNITIONS, ...REMOVED_ONESHOT]);
/** The single-shot launchers the book makes from its launcher rows, both bases (p. 120; owner rulings 7 and 26). */
const ONE_SHOT_KEPT = [
  "lrm-5-os-is", "lrm-10-os-is", "lrm-15-os-is", "lrm-20-os-is", "srm-2-os-is", "srm-4-os-is", "srm-6-os-is",
  "lrm-5-os-clan", "lrm-10-os-clan", "lrm-15-os-clan", "lrm-20-os-clan", "srm-2-os-clan", "srm-4-os-clan", "srm-6-os-clan",
];
/** What the design's 2.2 keeps, besides the rows: the book's own missile munitions, cluster rounds, artillery, cargo and jump jets. */
const KEPT = [
  "ammo-inferno-is", "ammo-inferno-clan", "ammo-swarm-is", "ammo-swarm-clan", "ammo-thunder-is", "ammo-thunder-clan",
  "ammo-artemis-capable-is", "ammo-artemis-capable-clan", "ammo-narc-capable-is", "ammo-narc-capable-clan",
  "ammo-lb-10-x-cluster-is", "ammo-lb-2-x-cluster-clan", "ammo-lb-5-x-cluster-clan", "ammo-lb-10-x-cluster-clan", "ammo-lb-20-x-cluster-clan",
  "arrow-iv-is", "arrow-iv-clan", "ammo-arrow-iv-is", "ammo-arrow-iv-clan", "ammo-arrow-iv-homing-is", "ammo-arrow-iv-homing-clan",
  "ammo-thunder-fascam-artillery-clan", "long-tom-artillery-is", "long-tom-artillery-clan", "ammo-long-tom-artillery-is",
  "ammo-long-tom-artillery-clan", "sniper-artillery-is", "sniper-artillery-clan", "ammo-sniper-artillery-is",
  "ammo-sniper-artillery-clan", "thumper-artillery-is", "thumper-artillery-clan", "ammo-thumper-artillery-is",
  "ammo-thumper-artillery-clan", "cargo-standard-is", "cargo-standard-clan", "jump-jet-is", "jump-jet-clan",
];
/** The twenty chassis parts the construction chapter prints (design 2.3), on its pages. */
const PARTS: readonly (readonly [string, number])[] = [
  ["engine:standard", 103], ["engine:xl", 122], ["engine:xl-clan", 122],
  ["gyro:standard", 100], ["cockpit:standard", 100],
  ["structure:standard", 100], ["structure:endo-steel", 101], ["structure:endo-steel-clan", 101],
  ["armor:standard", 101], ["armor:ferro-fibrous", 116], ["armor:ferro-fibrous-clan", 116],
  ["heatSink:single", 101], ["heatSink:double", 117], ["heatSink:double-clan", 117],
  ["myomer:standard", 100], ["myomer:masc", 119], ["myomer:masc-clan", 119], ["myomer:tsm", 121],
  ["configuration:biped", 99], ["configuration:quad", 87],
];

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((row) => row.id === EDITION);
  if (found === undefined) throw new Error("the Rules of Warfare is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);
const base = () => {
  const map = rulesetOf("master-rules-1998").equipment;
  if (map === undefined) throw new Error("the 1998 book lists nothing");
  return map;
};
/** A table row: everything the book's two tables print, which is not ammunition, a one-shot launcher, a jump jet or cargo. */
const isTableRow = (id: string): boolean =>
  !id.startsWith("ammo-") && !/-os-(is|clan)$/.test(id) && !id.startsWith("jump-jet-") && !id.startsWith("cargo-");
/** The 1998 book's own Level Two table rows, which its map also holds beside Maximum Tech's rows and its ammunition. */
const baseRows = (): string[] =>
  [...base().entries()].filter(([id, by]) => by.book === "BattleTech Master Rules" && by.level === "standard" && isTableRow(id)).map(([id]) => id);

describe("the Rules of Warfare edition", () => {
  it("is offered, names its one book in both roles, and answers no Battle Value", () => {
    expect(edition().name).toBe("Rules of Warfare (1995)");
    expect(edition().books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, PRINTING],
      ["construction", BOOK, PRINTING],
    ]);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
    expect(edition().ownUnitTypes).toBe(true);
    expect(edition().noBattleValue).toBe(true);
    expect(edition().unitTypes.map((row) => [row.id, row.ready])).toEqual([
      ["mech", true],
      ["omnimech", true],
      ["vehicle", true],
      ["infantry", true],
      ["battlearmor", true],
      // Its own one-page fighter system (p. 70), a family no other book of ours builds (task 9).
      ["fighter", true],
    ]);
  });

  it("dates both its books, and the Compendium is the newer of the two", () => {
    expect(BOOKS[BOOK]).toMatchObject({ printing: PRINTING, printed: "1995-09" });
    expect(BOOKS[BOOK]?.approx).toBeUndefined();
    // CityTech, Second Edition prints only its year, so its date is the library copy's: the corrected second printing, 1994.
    expect(BOOKS[CITYTECH]).toMatchObject({ printed: "1994-01", approx: true });
    expect(newer(BOOK, CITYTECH)).toBe(BOOK);
  });

  it("has the book's ladder: Level Two, then the switches above it, and asks nothing for a level", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.standard).toBe("Level Two");
    // The book marks no item with a level (p. 7; owner ruling 11), so nothing is tested for one.
    expect(ruleset().rules?.levels).toBe(false);
  });

  it("lists exactly the ninety table rows, 45 a base, at the tables' pages", () => {
    const rows = baseRows();
    expect(rows).toHaveLength(116);
    const listed = rows.filter((id) => !REMOVED.has(id));
    expect(listed).toHaveLength(90);
    expect(listed.filter((id) => id.endsWith("-is"))).toHaveLength(45);
    expect(listed.filter((id) => id.endsWith("-clan"))).toHaveLength(45);
    for (const id of rows) {
      expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, !REMOVED.has(id)]);
      if (REMOVED.has(id)) continue;
      const by = listedLevel("equipment", id, ruleset());
      expect([id, by?.level, by?.book], id).toEqual([id, "standard", BOOK]);
      expect([id, by?.page !== undefined && by.page >= 104 && by.page <= 106], id).toEqual([id, true]);
    }
  });

  it("lists no ammunition without its weapon, and keeps the book's own launchers and munitions", () => {
    const listed = ruleset().equipment ?? new Map();
    for (const id of [...REMOVED_AMMO, ...REMOVED_MUNITIONS, ...REMOVED_ONESHOT]) expect([id, listed.has(id)], id).toEqual([id, false]);
    for (const id of ONE_SHOT_KEPT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, true]);
    for (const id of KEPT) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, true]);
    // The book's Narc beacon and its own ammunition stay; the explosive pods, which it has no text for, do not.
    expect(rowOffered({ id: "narc-missile-beacon-is" }, EDITION)).toBe(true);
    expect(rowOffered({ id: "ammo-narc-missile-beacon-is" }, EDITION)).toBe(true);
  });

  it("offers the twenty chassis parts its construction chapter prints, and nothing later", () => {
    expect(PARTS).toHaveLength(20);
    for (const [key, page] of PARTS) expect([key, listedLevel("part", key, ruleset())], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    for (const key of ["engine:light", "engine:compact", "armor:stealth", "armor:hardened", "structure:composite", "protomech:standard", "protomech:biped", "configuration:tripod"]) {
      expect([key, listedLevel("part", key, ruleset())], key).toEqual([key, undefined]);
    }
    expect(rowOffered({ id: "sword-is" }, EDITION)).toBe(false);
  });

  it("carries the Fusion Engine Table's 79 manufacturers, at the standard weights", () => {
    const makers = ruleset().rules?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    expect(makers[10]).toBe("Omni");
    expect(makers[280]?.toLowerCase()).toBe("vox");
    expect(makers[400]).toBe("LTV");
    // Every rating from 10 to 400 in fives, each with a manufacturer (audit A section 7).
    const ratings = Object.keys(ENGINE_WEIGHTS.rows).map(Number).sort((a, b) => a - b);
    expect(ratings).toEqual(Array.from({ length: 79 }, (_, i) => 10 + i * 5));
    for (const rating of ratings) expect(typeof makers[rating], String(rating)).toBe("string");
    // The book prints one weight column and it is the standard one (audit A 5): XL is half of it, rounded up to a half ton (p. 122).
    expect([ENGINE_WEIGHTS.rows[10], ENGINE_WEIGHTS.rows[280], ENGINE_WEIGHTS.rows[400]]).toEqual([0.5, 16, 52.5]);
  });

  it("offers the 10 and 15 ton 'Mechs the 1998 book lacks at Licensed non-canon, and no 5 ton one", () => {
    // The two books older than the Fourth Edition (1998 and Revised) take the weights from it, as their maps already say.
    for (const editionId of ["master-rules-1998", "master-rules-revised"]) {
      for (const tons of [10, 15]) {
        expect([editionId, tons, apocryphalAt(`weight:${String(tons)}`, editionId, "licensed-noncanon")?.from]).toEqual([editionId, tons, "fourth-edition"]);
      }
    }
    // The current books reach the weights through the older books' lists, at Licensed non-canon whichever book cites them.
    for (const editionId of ["total-warfare", "bcr-tm"]) {
      for (const tons of [10, 15]) {
        expect([editionId, tons, apocryphalAt(`weight:${String(tons)}`, editionId, "licensed-noncanon")?.listed.level]).toEqual([editionId, tons, "licensed-noncanon"]);
      }
    }
    // The 5-ton 'Mech is Battledroids' alone (p. 23), so every later book reaches it through that book's list, at Licensed non-canon.
    for (const editionId of ["master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"]) {
      expect([editionId, apocryphalAt("weight:5", editionId, "licensed-noncanon")?.from]).toEqual([editionId, "battledroids"]);
      expect([editionId, apocryphalAt("weight:5", editionId, "licensed-noncanon")?.listed]).toEqual([editionId, { level: "licensed-noncanon", book: "Battledroids", page: 23 }]);
    }
    // Nothing of this book becomes apocryphal anywhere it is only missing: it prints a part of what the 1998 book prints, and no item of its own.
    // The one thing it has that the 1998 book drops is its own fighter system, a unit type (p. 70, task 9).
    for (const [key, entry] of apocryphalIn("master-rules-1998")) if (key !== "unitType:fighter") expect([key, entry.from]).not.toEqual([key, EDITION]);
    expect(apocryphalAt("unitType:fighter", "master-rules-1998", "licensed-noncanon")).toMatchObject({ from: EDITION, listed: { level: "licensed-noncanon", book: BOOK, page: 70 } });
    // The Fourth Edition (1996), the next newer book, never put this book's parts in its box, so it borrows them at Licensed non-canon (4th design s.7).
    expect(apocryphalAt("engine:xl", "fourth-edition", "licensed-noncanon")).toMatchObject({ from: EDITION, listed: { level: "licensed-noncanon", book: BOOK, page: 122 } });
    expect(mechWeights(ruleset()).has("weight:5")).toBe(false);
  });
});
