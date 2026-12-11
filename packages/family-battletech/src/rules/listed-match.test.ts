// Matching a constructed unit (one read from a MegaMek file) to a suit or platoon type an edition lists. The units are made up; only the suit names are the books'.
import { describe, expect } from "vitest";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { listedArmOf } from "../data/listed-weapons";
import { loadCatalog } from "./catalog";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { matchListedPlatoon, matchListedSuit } from "./listed-match";
import { eachRow } from "./each-row";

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
  eachRow<[string, () => void | Promise<void>]>([
    ["matches a suit by name and tech base, and chooses the weapon set the file carries", () => {
      const found = matchListedSuit(suit(), REVISED, catalog);
      expect(found?.name).toBe("Elemental");
      expect(found?.record).toMatchObject({ editionId: REVISED, name: { chassis: "Elemental Battle Armor", model: "Test" }, troopers: 5, year: null, listed: { entry: "elemental", option: "flamer" } });
      expect(found?.matched).toContain("Armor: 10 points.");
      expect(found?.matched).toContain("Movement: 3 Jump / 1 Ground.");
      expect(found?.matched).toContain("Weapons: the Flamer set.");
      expect(found?.differs).toEqual([]);
    }],

    ["matches the standard suit under the 1998 edition with its errata wording of the movement, and still sees a different jump figure", () => {
      const same = matchListedSuit(suit(), "master-rules-1998", catalog);
      expect(same?.matched).toContain("Movement: 3 Jump.");
      expect(same?.differs.some((line) => line.startsWith("Movement"))).toBe(false);
      const other = matchListedSuit(suit({ motive: { kind: "jump", mp: 2 } }), "master-rules-1998", catalog);
      expect(other?.differs.some((line) => line.startsWith("Movement: the file has 2 Jump / 1 Ground; the book's suit has 3 Jump."))).toBe(true);
    }],

    ["says what differs: armor, movement, troopers, weapons and extra items", () => {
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
    }],

    ["offers nothing for another name, another tech base, an edition that builds, or a suit the edition does not print", () => {
      expect(matchListedSuit(suit({ name: { chassis: "Elemental II Battle Armor", model: "" } }), REVISED, catalog)).toBeUndefined();
      expect(matchListedSuit(suit({ techBase: "inner-sphere" }), REVISED, catalog)).toBeUndefined();
      expect(matchListedSuit(suit(), "total-warfare", catalog)).toBeUndefined();
      expect(matchListedSuit(suit({ name: { chassis: "Sylph Battle Armor", model: "" } }), "master-rules-1998", catalog)).toBeUndefined();
    }],

    ["reads MegaMek's own name for a suit", () => {
      const found = matchListedSuit(suit({ name: { chassis: "IS Standard Battle Armor", model: "" }, techBase: "inner-sphere", troopers: 4 }), REVISED, catalog);
      expect(found?.record.listed?.entry).toBe("standard-is");
    }],
  ])("matchListedSuit: %s", (_name, run) => run());
});

describe("matchListedPlatoon", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["matches a platoon by its movement and weapon", () => {
      const found = matchListedPlatoon(platoon(), REVISED, catalog);
      expect(found?.name).toBe("Foot platoon, rifles");
      expect(found?.record).toMatchObject({ editionId: REVISED, name: { chassis: "Test Rifles", model: "I-1" }, year: null, listed: { entry: "foot-rifle" } });
      expect(found?.matched).toEqual(["Movement: foot.", "Weapon: Auto-Rifle, as the book's rifle platoon.", "Troopers: 28."]);
      expect(found?.differs).toEqual([]);
    }],

    ["goes by the secondary weapon, and says what the book's platoon does not have", () => {
      const found = matchListedPlatoon(platoon({ motive: "motorized", squads: 3, secondary: { weapon: "inf-srm-launcher-light-is", perSquad: 2 }, specializations: ["marines"], antiMech: true }), REVISED, catalog);
      expect(found?.record).toMatchObject({ antiMech: true, listed: { entry: "motorized-srm" } });
      expect(found?.matched).toContain("Anti-'Mech training.");
      expect(found?.differs).toEqual([
        "Troopers: the file has 21; the book's platoon has 28.",
        "The primary weapon, Auto-Rifle: the book's platoon has one weapon.",
        "Specialties.",
      ]);
    }],

    ["offers the platoons of the Compendium and the Manual, and no Clan platoon under the Manual, which has no Clans", () => {
      for (const editionId of ["compendium-1990", "manual-1987"]) {
        expect(matchListedPlatoon(platoon(), editionId, catalog)?.record).toMatchObject({ editionId, year: null, listed: { entry: "foot-rifle" } });
      }
      expect(matchListedPlatoon(platoon({ techBase: "clan" }), "manual-1987", catalog)).toBeUndefined();
    }],

    ["reaches an LRM platoon at the level that lists it", () => {
      const found = matchListedPlatoon(platoon({ secondary: { weapon: "inf-lrm-launcher-corean-farshot-is", perSquad: 2 } }), REVISED, catalog);
      expect(found?.record.listed?.entry).toBe("foot-lrm");
      expect(found?.record.rulesLevel).not.toBe("standard");
    }],

    ["counts any other weapon as the nearest listed type, and says so", () => {
      const found = matchListedPlatoon(platoon({ primary: "inf-submachine-gun-is" }), REVISED, catalog);
      expect(found?.record.listed?.entry).toBe("foot-rifle");
      expect(found?.matched).toEqual(["Movement: foot.", "Troopers: 28."]);
      expect(found?.differs).toEqual(["Weapon: the book lists no Submachine Gun platoon. It is counted as the nearest listed type, the rifle platoon."]);
    }],
  ])("matchListedPlatoon: %s", (_name, run) => run());

  eachRow([
    ["inf-gauss-rifle-thunderstroke-ii-is", "foot-rifle"],
    ["inf-blade-sword-is", "foot-rifle"],
    ["inf-laser-pistol-is", "foot-rifle"],
    ["inf-pistol-flamer-is", "foot-flamer"],
    ["inf-needler-support-firedrake-is", "foot-flamer"],
    ["inf-grenade-launcher-automatic-is", "foot-machine-gun"],
    ["inf-autocannon-semi-portable-is", "foot-machine-gun"],
    ["inf-gauss-cannon-grand-mauler-is", "foot-srm"],
    ["inf-recoilless-rifle-medium-is", "foot-srm"],
    ["inf-mrm-launcher-is", "foot-srm"],
    ["inf-plasma-rifle-man-portable-is", "foot-laser"],
    ["inf-particle-cannon-support-is", "foot-laser"],
  ])("counts %s as %s", (weapon, entry) => {
    expect(matchListedPlatoon(platoon({ secondary: { weapon, perSquad: 2 } }), REVISED, catalog)?.record.listed?.entry).toBe(entry);
  });

  eachRow<[string, () => void | Promise<void>]>([
    ["has a listed type for every infantry weapon in the catalog", () => {
      const rows = catalog.all().filter((row) => row.infantry);
      expect(rows.length).toBeGreaterThan(250);
      expect(rows.filter((row) => listedArmOf(row.id) === undefined).map((row) => row.id)).toEqual([]);
    }],

    ["matches combat engineers to the engineer platoon, and says what still differs", () => {
      const found = matchListedPlatoon(platoon({ motive: "tracked", squads: 2, primary: "inf-submachine-gun-is", specializations: ["combat-engineers", "paratroops"] }), REVISED, catalog);
      expect(found?.name).toBe("Combat engineer platoon");
      expect(found?.record.listed?.entry).toBe("motorized-engineers");
      expect(found?.record.rulesLevel).not.toBe("standard");
      expect(found?.matched).toEqual(["Combat engineers."]);
      expect(found?.differs).toEqual([
        "Movement: the file's platoon is tracked; the book's combat engineers are motorized.",
        "Weapon: the file's Submachine Gun; the book's combat engineers fight as rifle infantry.",
        "Troopers: the file has 14; the book's platoon has 28.",
        "Other specialties: Paratroops.",
      ]);
    }],

    ["matches a motorized rifle engineer platoon whole", () => {
      const found = matchListedPlatoon(platoon({ motive: "motorized", specializations: ["combat-engineers"] }), REVISED, catalog);
      expect(found?.matched).toEqual(["Combat engineers.", "Movement: motorized.", "Weapon: Auto-Rifle, a rifle.", "Troopers: 28."]);
      expect(found?.differs).toEqual([]);
    }],

    ["matches engineers to an ordinary type where the edition prints no engineer platoon", () => {
      const found = matchListedPlatoon(platoon({ specializations: ["combat-engineers"] }), "master-rules-1998", catalog);
      expect(found?.record.listed?.entry).toBe("foot-rifle");
      expect(found?.differs).toContain("Specialties.");
    }],

    ["offers nothing for a movement the book has no platoon for, or no weapon", () => {
      expect(matchListedPlatoon(platoon({ motive: "hover" }), REVISED, catalog)).toBeUndefined();
      expect(matchListedPlatoon(platoon({ primary: null }), REVISED, catalog)).toBeUndefined();
      expect(matchListedPlatoon(platoon({ secondary: { weapon: null, perSquad: 2 } }), REVISED, catalog)).toBeUndefined();
      expect(matchListedPlatoon(platoon(), "total-warfare", catalog)).toBeUndefined();
    }],
  ])("matchListedPlatoon (2): %s", (_name, run) => run());
});
