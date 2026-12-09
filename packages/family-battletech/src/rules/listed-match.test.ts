// Matching a constructed unit (one read from a MegaMek file) to a suit or platoon type an edition lists. The units are made up; only the suit names are the books'.
import { describe, expect, it } from "vitest";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { matchListedPlatoon, matchListedSuit } from "./listed-match";

const catalog = await loadCatalog();
const REVISED = "master-rules-revised";

const mount = (equipmentId: string, name: string) => ({ id: equipmentId, equipmentId, name, location: "body" });
const suit = (over: Partial<BaRecord> = {}): BaRecord => ({
  ...newBaRecord({ chassis: "Elemental Battle Armor", model: "Test", techBase: "clan", weightClass: "medium", troopers: 5, year: 3060 }),
  motive: { kind: "jump", mp: 3 },
  armor: { type: "standard", points: 10 },
  mounts: [mount("ba-srm-2-clan", "SRM 2"), mount("ba-flamer-clan", "Flamer")],
  ...over,
});
const platoon = (over: Partial<InfantryRecord> = {}): InfantryRecord => ({
  ...newInfantryRecord({ name: "Test Rifles", model: "I-1", year: 3050 }),
  squads: 4,
  perSquad: 7,
  primary: "inf-auto-rifle-is",
  ...over,
});

describe("matchListedSuit", () => {
  it("matches a suit by name and tech base, and chooses the weapon set the file carries", () => {
    const found = matchListedSuit(suit(), REVISED, catalog);
    expect(found?.name).toBe("Elemental");
    expect(found?.record).toMatchObject({ editionId: REVISED, name: { chassis: "Elemental Battle Armor", model: "Test" }, troopers: 5, year: null, listed: { entry: "elemental", option: "flamer" } });
    expect(found?.matched).toContain("Armor: 10 points.");
    expect(found?.matched).toContain("Movement: 3 Jump / 1 Ground.");
    expect(found?.matched).toContain("Weapons: the Flamer set.");
    expect(found?.differs).toEqual([]);
  });

  it("says what differs: armor, movement, troopers, weapons and extra items", () => {
    const found = matchListedSuit(suit({ troopers: 6, armor: { type: "standard", points: 7 }, motive: { kind: "jump", mp: 2 }, mounts: [mount("ba-er-small-laser-clan", "ER Small Laser")] }), REVISED, catalog);
    expect(found?.record).toMatchObject({ troopers: 5, listed: { entry: "elemental" } });
    expect(found?.record.listed?.option).toBeUndefined();
    expect(found?.differs).toEqual([
      "Troopers: the file has 6; the book's unit holds 5.",
      "Armor: the file has 7 points; the book's suit has 10.",
      "Movement: the file has 2 Jump / 1 Ground; the book's suit has 3 Jump / 1 Ground.",
      "Weapons: the file carries none of the book's weapon sets whole, so choose one in the editor.",
      "In the file and not in the listed unit: ER Small Laser.",
    ]);
  });

  it("offers nothing for another name, another tech base, an edition that builds, or a suit the edition does not print", () => {
    expect(matchListedSuit(suit({ name: { chassis: "Elemental II Battle Armor", model: "" } }), REVISED, catalog)).toBeUndefined();
    expect(matchListedSuit(suit({ techBase: "inner-sphere" }), REVISED, catalog)).toBeUndefined();
    expect(matchListedSuit(suit(), "total-warfare", catalog)).toBeUndefined();
    expect(matchListedSuit(suit({ name: { chassis: "Sylph Battle Armor", model: "" } }), "master-rules-1998", catalog)).toBeUndefined();
  });

  it("reads MegaMek's own name for a suit", () => {
    const found = matchListedSuit(suit({ name: { chassis: "IS Standard Battle Armor", model: "" }, techBase: "inner-sphere", troopers: 4 }), REVISED, catalog);
    expect(found?.record.listed?.entry).toBe("standard-is");
  });
});

describe("matchListedPlatoon", () => {
  it("matches a platoon by its movement and weapon", () => {
    const found = matchListedPlatoon(platoon(), REVISED, catalog);
    expect(found?.name).toBe("Foot platoon, rifles");
    expect(found?.record).toMatchObject({ editionId: REVISED, name: { chassis: "Test Rifles", model: "I-1" }, year: null, listed: { entry: "foot-rifle" } });
    expect(found?.matched).toEqual(["Movement: foot.", "Weapon: Auto-Rifle, as the book's rifle platoon.", "Troopers: 28."]);
    expect(found?.differs).toEqual([]);
  });

  it("goes by the secondary weapon, and says what the book's platoon does not have", () => {
    const found = matchListedPlatoon(platoon({ motive: "motorized", squads: 3, secondary: { weapon: "inf-srm-launcher-light-is", perSquad: 2 }, specializations: ["marines"], antiMech: true }), REVISED, catalog);
    expect(found?.record).toMatchObject({ antiMech: true, listed: { entry: "motorized-srm" } });
    expect(found?.matched).toContain("Anti-'Mech training.");
    expect(found?.differs).toEqual([
      "Troopers: the file has 21; the book's platoon has 28.",
      "The primary weapon, Auto-Rifle: the book's platoon has one weapon.",
      "Specialties.",
    ]);
  });

  it("reaches an LRM platoon at the level that lists it", () => {
    const found = matchListedPlatoon(platoon({ secondary: { weapon: "inf-lrm-launcher-corean-farshot-is", perSquad: 2 } }), REVISED, catalog);
    expect(found?.record.listed?.entry).toBe("foot-lrm");
    expect(found?.record.rulesLevel).not.toBe("standard");
  });

  it("offers nothing for a movement or weapon the book has no platoon for", () => {
    expect(matchListedPlatoon(platoon({ motive: "hover" }), REVISED, catalog)).toBeUndefined();
    expect(matchListedPlatoon(platoon({ primary: "inf-submachine-gun-is" }), REVISED, catalog)).toBeUndefined();
    expect(matchListedPlatoon(platoon({ primary: null }), REVISED, catalog)).toBeUndefined();
    expect(matchListedPlatoon(platoon({ secondary: { weapon: null, perSquad: 2 } }), REVISED, catalog)).toBeUndefined();
    expect(matchListedPlatoon(platoon(), "total-warfare", catalog)).toBeUndefined();
  });
});
