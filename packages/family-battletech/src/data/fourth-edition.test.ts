// BattleTech, Fourth Edition (FASA 1604, 1996): the edition exists with its own book and ladder, and lists exactly the Weapons and
// Equipment Table's twenty rows of printed p.45, the standard ammunition its Ammo column prints, the jump jet (p.43) and the seven
// one-shot launchers made from the launcher rows (p.46). Plan `fourth-edition-plan.md`, task 1; figures from `edition-4th-1996-audit.md`.
import { describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "./editions";
import type { Edition } from "./editions";
import { asksLevels, listedLevel, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "fourth-edition";
const BOOK = "BattleTech (Fourth Edition)";

// The Weapons and Equipment Table, r.p45.
const ROWS = [
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "vehicle-flamer-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
  "hatchet-is", "heat-sink-is",
];
// The Ammo column of the same table.
const AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-vehicle-flamer-is", "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
];
const OS = ["lrm-5-os-is", "lrm-10-os-is", "lrm-15-os-is", "lrm-20-os-is", "srm-2-os-is", "srm-4-os-is", "srm-6-os-is"];

const edition = (): Edition => {
  const found = LEGACY_EDITIONS.find((e) => e.id === EDITION);
  if (found === undefined) throw new Error("the Fourth Edition is not an edition");
  return found;
};
const ruleset = () => rulesetOf(EDITION);

describe("the Fourth Edition", () => {
  it("is offered, and names its one book in both roles", () => {
    expect(edition().books.map((b) => [b.role, b.title, b.printing])).toEqual([
      ["play", BOOK, "FASA 1604, 1996"],
      ["construction", BOOK, "FASA 1604, 1996"],
    ]);
    expect(edition().unitTypes.map((u) => u.id)).toEqual(["mech"]);
  });

  it("has the book's ladder: Level One, then the switches above it", () => {
    expect(ruleset().levels).toEqual(["standard", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.standard).toBe("Level One");
  });

  it("marks no item with a level: the book names the game Level One and nothing else (r.p4, audit 10)", () => {
    expect(ruleset().rules?.levels).toBe(false);
    expect(asksLevels(ruleset())).toBe(false);
  });

  it("cites each check to its own page, and leaves off a check whose rule the book does not print (design 2.3)", () => {
    const pages = ruleset().rules?.checkPages;
    expect(pages).toMatchObject({
      weight: 40,
      armor: 43,
      engine: 40,
      "heat-sinks": 43,
      jump: 43,
      "placement-jump": 43,
      "placement-rear": 18,
      split: 44,
      "minimum-ammo": 43,
      slots: 44,
      configuration: 40,
      "unit-type": 40,
    });
    // No endo steel, ferro-fibrous or stealth armor (audit 5) and no OmniMech (audit 2): those checks have no page to cite.
    for (const key of ["slots-structure", "slots-armor", "slots-stealth", "omni-pod-space", "omni-heat-sink-slots"]) expect([key, pages?.[key]], key).toEqual([key, undefined]);
  });

  it("balances forces by an agreed tonnage limit, at the page that says so (r.p38, ruling 22)", () => {
    expect(ruleset().rules?.balance).toEqual({ kind: "tonnage", page: 38 });
  });

  it("lists the twenty table rows at the table's page", () => {
    for (const id of ROWS) expect([id, listedLevel("equipment", id, ruleset())], id).toEqual([id, { level: "standard", book: BOOK, page: 45 }]);
  });

  it("lists their ammunition, the jump jet (p.43) and the seven one-shot launchers (p.46)", () => {
    for (const id of AMMO) expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, true]);
    expect(listedLevel("equipment", "jump-jet-is", ruleset())).toEqual({ level: "standard", book: BOOK, page: 43 });
    for (const id of OS) expect([id, listedLevel("equipment", id, ruleset())], id).toEqual([id, { level: "standard", book: BOOK, page: 46 }]);
  });

  it("offers nothing the book leaves out", () => {
    for (const id of ["medium-pulse-laser-is", "er-large-laser-is", "gauss-rifle-is", "ultra-ac-5-is", "lb-10-x-ac-is", "double-heat-sink-is", "case-is", "ams-is", "targeting-computer-clan"]) {
      expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
    }
  });

  it("offers only the parts its construction chapter prints, on its pages", () => {
    for (const [key, page] of [
      ["engine:standard", 41], ["gyro:standard", 40], ["cockpit:standard", 40], ["structure:standard", 40],
      ["armor:standard", 43], ["heatSink:single", 43], ["myomer:standard", 40], ["configuration:biped", 40],
    ] as const) {
      expect([key, listedLevel("part", key, ruleset())], key).toEqual([key, { level: "standard", book: BOOK, page }]);
    }
    // The book's own list, not what an older edition lends the box at Licensed non-canon (the Compendium's parts, 4th design s.7).
    for (const key of ["engine:xl", "engine:light", "structure:endo-steel", "armor:ferro-fibrous", "heatSink:double", "configuration:quad"]) {
      expect([key, ruleset().parts?.has(key)], key).toEqual([key, false]);
    }
  });
});
