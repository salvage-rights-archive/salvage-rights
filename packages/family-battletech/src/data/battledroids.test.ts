// Battledroids, A Game of Armored Combat (FASA 1604, 1984), declared as the Second Edition's next older neighbour (plan battledroids, task 1). One
// book for play and construction; 5 to 100 tons; the 14 rows of its Weapons Table (p. 20) and the single heat sink and jump jet of its design chapter
// (pp. 24-25); eight parts; the Battledroid alone; Inner Sphere alone; no levels, no dates, no price and no Battle Value. Figures from
// `edition-battledroids-1984-audit.md` sections 3, 5, 6 and 9.
import { describe, expect, it } from "vitest";
import { LEGACY_EDITIONS, offeredEditions } from "./editions";
import { rulesetOf } from "./rulesets";

const EDITION = "battledroids";
const BOOK = "Battledroids";

describe("Battledroids, the edition", () => {
  it("is named for its one book, printed by FASA in 1984", () => {
    const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
    expect(edition?.name).toBe(BOOK);
    expect(edition?.books.map((row) => [row.role, row.title, row.printing])).toEqual([
      ["play", BOOK, "FASA 1604, 1984"],
      ["construction", BOOK, "FASA 1604, 1984"],
    ]);
    expect(rulesetOf(EDITION).rules?.book).toBe(BOOK);
    expect(rulesetOf(EDITION).rules?.name).toBe(BOOK);
  });

  it("builds Battledroids of 5 to 100 tons in 5-ton steps", () => {
    expect(rulesetOf(EDITION).rules?.tonnage).toEqual({ min: 5, max: 100, step: 5, page: 23 });
  });

  it("lists its 14 weapon rows, their 9 bins, the heat sink and the jump jet, and nothing else", () => {
    const listed = [...(rulesetOf(EDITION).equipment ?? new Map()).keys()].sort();
    expect(listed).toEqual(
      [
        "ac-5-is", "ammo-ac-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is", "ammo-lrm-5-is",
        "ammo-machine-gun-is", "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
        "flamer-is", "heat-sink-is", "jump-jet-is", "large-laser-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "lrm-5-is",
        "machine-gun-is", "medium-laser-is", "ppc-is", "small-laser-is", "srm-2-is", "srm-4-is", "srm-6-is",
      ].sort(),
    );
    // The later books' rows are not here: no AC/2, 10 or 20, no vehicle flamer, no double sink, no ER or pulse laser, no Clan row.
    for (const id of ["ac-2-is", "ac-10-is", "ac-20-is", "vehicle-flamer-is", "double-heat-sink-is", "er-medium-laser-is", "medium-laser-clan"]) {
      expect(listed).not.toContain(id);
    }
    expect(rulesetOf(EDITION).equipment?.get("small-laser-is")?.page).toBe(20);
    expect(rulesetOf(EDITION).equipment?.get("heat-sink-is")?.page).toBe(24);
  });

  it("prints the eight parts of its design chapter, and the four-legged body of the kit box back, and no other", () => {
    const parts = [...(rulesetOf(EDITION).parts ?? new Map()).keys()].sort();
    expect(parts).toEqual([
      "armor:standard", "cockpit:standard", "configuration:biped", "configuration:quad", "engine:standard",
      "gyro:standard", "heatSink:single", "myomer:standard", "structure:standard",
    ]);
  });

  it("builds the Battledroid alone, for the Inner Sphere alone, and marks no level or date", () => {
    const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
    expect(edition?.unitTypes.map((row) => row.id)).toEqual(["mech"]);
    expect(rulesetOf(EDITION).techBases).toEqual(["inner-sphere"]);
    expect(rulesetOf(EDITION).dated).toBe(false);
    expect(rulesetOf(EDITION).rules?.levels).toBe(false);
    expect(edition?.noBattleValue).toBe(true);
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
    expect(rulesetOf(EDITION).cost).toBe(false);
  });

  it("gives its own pages for the design chapter, and is offered once its 'Mech is ready", () => {
    const rules = rulesetOf(EDITION).rules;
    expect(rules?.constructionPage).toBe(23);
    expect(rules?.checkPages.weight).toBe(23);
    expect(rules?.checkPages.armor).toBe(25);
    expect(rules?.minimumAmmo.page).toBe(25);
    // The book builds no vehicle, so it has no page for one either.
    expect(rules?.typePages.vehicle).toBeUndefined();
    // Its parts are the design chapter's own pages: the engine on p. 23, the rest on pp. 24-25; the quad is the kit box back's one side.
    expect(Object.fromEntries([...(rulesetOf(EDITION).parts ?? new Map())].map(([id, by]) => [id, by.page]))).toEqual({
      "armor:standard": 24, "cockpit:standard": 24, "configuration:biped": 23, "configuration:quad": 1, "engine:standard": 23,
      "gyro:standard": 24, "heatSink:single": 24, "myomer:standard": 24, "structure:standard": 24,
    });
    expect(rules?.heat?.cite).toEqual({ book: BOOK, page: 12 });
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
  });
});
