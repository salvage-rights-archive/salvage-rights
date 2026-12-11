// Copying infantry and battle armor to and from BattleTech Master Rules, Revised Edition, whose book lists fixed platoon types and suits (pp. 61-71) instead of building them: a copy out fills the
// construction fields from the entry and says what the current rules cannot hold, and a copy in leaves the entry for the player to choose, with its check asking for one.
import { beforeAll, describe, expect } from "vitest";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { checkBa } from "./battlearmor/checks";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyState } from "./copy-edition";
import { checkInfantry } from "./infantry/checks";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import { copyBattleArmorToEdition, copyInfantryToEdition } from "./listed-copy";
import { newListedBattleArmor, newListedInfantry } from "./listed-units";
import { eachRow } from "./each-row";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const platoon = (id: string, patch: Partial<InfantryRecord> = {}): InfantryRecord => ({ ...newListedInfantry(MR, U.platoons.entries.find((e) => e.id === id)!, "inner-sphere", false), id: "i1", name: { chassis: "Rifles", model: "A" }, ...patch });
const suit = (id: string, option?: string, patch: Partial<BaRecord> = {}): BaRecord => {
  const entry = U.suits!.entries.find((s) => s.id === id)!;
  return { ...newListedBattleArmor(MR, entry, option === undefined ? undefined : entry.options.find((o) => o.id === option)), id: "b1", name: { chassis: entry.name, model: "A" }, ...patch };
};
const whats = (lacks: { what: string }[]) => lacks.map((l) => l.what);

describe("a platoon copied out of the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["becomes a foot platoon of the standard size, keeps the training and the tech base, and names the weapon the current rules cannot map", () => {
      const copy = copyInfantryToEdition(platoon("foot-rifle", { antiMech: true }), TW);
      expect(copy.record).toMatchObject({ editionId: TW, motive: "foot", techBase: "inner-sphere", formation: "generic", squads: 4, perSquad: 7, primary: null, antiMech: true, name: { chassis: "Rifles", model: "A (copy)" } });
      expect("listed" in copy.record).toBe(false);
      expect(copy.record.id).not.toBe("i1");
      expect(copy.lacks.find((l) => l.what === "Rifle")?.why).toBe("No current weapon row stands for the book's rifle, so no weapon is set.");
      expect(whats(copy.lacks)).toContain("A year");
    }],
    ["is 20 troopers for a Clan jump platoon, and names the book's 25", () => {
      const copy = copyInfantryToEdition(platoon("jump-laser", { techBase: "clan" }), TW);
      expect([copy.record.motive, copy.record.formation, copy.record.squads * copy.record.perSquad]).toEqual(["jump", "clan", 20]);
      expect(copy.lacks.find((l) => l.what === "25 troopers")?.why).toBe("The current rules' Clan jump platoon is 20 troopers; the book's is 25.");
      expect(whats(copyInfantryToEdition(platoon("foot-srm", { techBase: "clan" }), TW).lacks)).not.toContain("25 troopers");
      expect(whats(copyInfantryToEdition(platoon("jump-rifle"), TW).lacks)).not.toContain("21 troopers");
    }],
    ["tells the editor it is a copy, with each lack as a note", () => {
      const copy = copyInfantryToEdition(platoon("foot-rifle"), TW);
      expect(copyState(MR, TW, copy.lacks).notes[1]).toBe("Not in Total Warfare / TechManual: Rifle. No current weapon row stands for the book's rifle, so no weapon is set.");
    }],
  ])("a platoon copied out of the edition: %s", (_name, run) => run());
});

describe("a suit unit copied out of the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["becomes the lightest class that holds its armor, with its troopers, jump and the weapons matched by name", () => {
      const copy = copyBattleArmorToEdition(suit("elemental", "small-laser"), TW, catalog);
      expect(copy.record).toMatchObject({ editionId: TW, techBase: "clan", troopers: 5, weightClass: "medium", ground: 1, motive: { kind: "jump", mp: 3 }, armor: { type: "standard", points: 10 }, body: "humanoid" });
      expect("listed" in copy.record).toBe(false);
      expect(copy.record.mounts.map((m) => [m.equipmentId, m.location])).toEqual([["ba-srm-2-clan", "ra"], ["ba-small-laser-clan", "la"]]);
      // The checks of the current editions treat a suit with no rules level as Standard and ask it for a year, so the copy says it has none.
      expect(whats(copy.lacks)).toEqual(["A year"]);
    }],
    ["is named by a lack for every error the target's own checks raise on it, for every suit and platoon and each target edition", async () => {
      for (const target of [TW, "bcr-tm"]) {
        for (const entry of U.suits!.entries) {
          for (const option of entry.options) {
            const copy = copyBattleArmorToEdition(suit(entry.id, option.id), target, catalog);
            const errors = checkBa(copy.record, catalog).filter((f) => f.level === "error");
            for (const error of errors) {
              const named = copy.lacks.some((l) => (error.check === "year" ? l.what === "A year" : l.why?.includes(error.message) === true));
              expect([target, entry.id, option.id, error.check, named]).toEqual([target, entry.id, option.id, error.check, true]);
            }
          }
        }
        for (const entry of U.platoons.entries) {
          const copy = copyInfantryToEdition(platoon(entry.id), target);
          for (const error of checkInfantry(copy.record, catalog).filter((f) => f.level === "error")) {
            expect([target, entry.id, error.check, copy.lacks.some((l) => (error.check === "year" ? l.what === "A year" : l.why?.includes(error.message) === true))]).toEqual([target, entry.id, error.check, true]);
          }
        }
      }
    }],
    ["moves a suit that is too heavy for the class its armor gives up to the lightest class that holds it, and names the weight where none does", () => {
      // The Fenrir medium pulse laser suit weighs 1,210 kg in the light class (holds 750), 1,305 in the medium (1,000) and 1,510 in the heavy (1,500): only the assault class holds it. The Kanazuchi is 40 kg over the assault class 2,000.
      expect(copyBattleArmorToEdition(suit("fenrir", "medium-pulse-laser"), TW, catalog).record.weightClass).toBe("assault");
      const kanazuchi = copyBattleArmorToEdition(suit("kanazuchi"), TW, catalog);
      expect(kanazuchi.record.weightClass).toBe("assault");
      expect(kanazuchi.lacks.find((l) => l.what === "Weight")?.why).toMatch(/2040 kg/);
    }],
    ["keeps the troopers present, and puts a Gnome in the heavy class and a Kanazuchi in the assault class", () => {
      expect(copyBattleArmorToEdition(suit("elemental", "flamer", { troopers: 3 }), TW, catalog).record.troopers).toBe(3);
      expect(copyBattleArmorToEdition(suit("gnome"), TW, catalog).record.weightClass).toBe("heavy");
      const kanazuchi = copyBattleArmorToEdition(suit("kanazuchi"), TW, catalog).record;
      expect([kanazuchi.weightClass, kanazuchi.ground, kanazuchi.motive.kind]).toEqual(["assault", 1, "none"]);
    }],
    ["caps the Kage's jump at the light class's 3 and names it, and names the weapon with no current row", () => {
      const copy = copyBattleArmorToEdition(suit("kage", "tag"), TW, catalog);
      expect([copy.record.weightClass, copy.record.motive]).toEqual(["light", { kind: "jump", mp: 3 }]);
      expect(copy.lacks.find((l) => l.what === "4 jump MP")?.why).toBe("A light suit jumps at most 3 in the current rules.");
      expect(whats(copy.lacks)).toContain("Compact TAG");
    }],
    ["makes a four-legged suit a quad, and gives the Undine its water motion and names the Sylph's flight", () => {
      expect(copyBattleArmorToEdition(suit("fenrir", "machine-guns"), TW, catalog).record).toMatchObject({ body: "quad", ground: 4, weightClass: "light", motive: { kind: "none", mp: 0 } });
      expect(copyBattleArmorToEdition(suit("undine"), TW, catalog).record.motive).toEqual({ kind: "umu", mp: 3 });
      const sylph = copyBattleArmorToEdition(suit("sylph"), TW, catalog);
      expect(sylph.record.motive).toEqual({ kind: "none", mp: 0 });
      expect(sylph.lacks.find((l) => l.what === "VTOL movement")?.why).toBe("The book prints no MP for it, so none is set.");
    }],
    ["names a weapon option that is not chosen", () => {
      expect(whats(copyBattleArmorToEdition(suit("fenrir"), TW, catalog).lacks)).toContain("A weapon set");
    }],
  ])("a suit unit copied out of the edition: %s", (_name, run) => run());
});

describe("a unit that went into the edition and comes out again is the book entry the player chose, with nothing of the earlier build left", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["resets every construction field of a platoon: the secondary weapon, the armor kit, the specialties, the field guns, the XCT training, the beast, the medics and the TAG troops", () => {
      const built: InfantryRecord = {
        ...newInfantryRecord({ editionId: TW, motive: "motorized", techBase: "clan", year: 3055 }),
        id: "i9", name: { chassis: "Built", model: "B" }, primary: "inf-laser-rifle-is", secondary: { weapon: "inf-machine-gun-support-is", perSquad: 2 }, armor: "flak", sneakSystems: ["camo"], specializations: ["marines"],
        paramedics: 1, tagTroops: 1, xct: "vacuum", beast: "horse", fieldGun: { weapon: "ac-5-is", count: 2 }, fieldArtillery: "thumper-artillery-is", antiMech: true, skills: { gunnery: 3, antiMech: 6 }, notes: "kept",
      };
      const into = copyInfantryToEdition(built, MR).record;
      const out = copyInfantryToEdition({ ...into, listed: { entry: "foot-rifle" } }, TW).record;
      const fresh = newInfantryRecord({ editionId: TW, techBase: "clan", motive: "foot" });
      expect(out).toMatchObject({ motive: "foot", formation: "clan", squads: fresh.squads, perSquad: fresh.perSquad, primary: null, secondary: fresh.secondary, armor: null, specializations: [], paramedics: 0, tagTroops: 0, xct: null, beast: null, fieldGun: fresh.fieldGun, fieldArtillery: null });
      expect("sneakSystems" in out).toBe(false);
      // What stays is the identity, the skills, the training and the notes.
      expect(out).toMatchObject({ name: { chassis: "Built", model: "B (copy) (copy)" }, antiMech: true, skills: { gunnery: 3, antiMech: 6 }, notes: "kept", techBase: "clan" });
    }],
    ["resets every construction field of a suit unit: the manipulators, the armor type and its slots, the motive, the ground MP, the body and every mount", () => {
      const built: BaRecord = {
        ...newBaRecord({ weightClass: "heavy", techBase: "inner-sphere", troopers: 3, year: 3060, body: "quad" }, TW), id: "b9", name: { chassis: "Built", model: "B" },
        manipulators: { la: "battle-claw", ra: "armored-glove" }, armor: { type: "stealth", points: 12, slots: { ra: 1 } }, motive: { kind: "jump", mp: 2 }, ground: 4, skills: { gunnery: 2, antiMech: 4 }, notes: { unit: "kept" },
      };
      built.mounts.push({ id: "m", equipmentId: "ba-flamer-is", name: "Flamer", location: "ra" });
      const into = copyBattleArmorToEdition(built, MR, catalog).record;
      const out = copyBattleArmorToEdition({ ...into, listed: { entry: "elemental", option: "flamer" } }, TW, catalog).record;
      expect(out).toMatchObject({ techBase: "clan", body: "humanoid", manipulators: { la: "none", ra: "none" }, armor: { type: "standard", points: 10 }, motive: { kind: "jump", mp: 3 }, ground: 1, weightClass: "medium" });
      expect(out.armor.slots).toBeUndefined();
      expect(out.mounts.map((m) => m.equipmentId)).toEqual(["ba-srm-2-clan", "ba-flamer-clan"]);
      expect(out).toMatchObject({ name: { chassis: "Built", model: "B (copy) (copy)" }, skills: { gunnery: 2, antiMech: 4 }, notes: { unit: "kept" }, troopers: 3 });
    }],
  ])("a unit that went into the edition and comes out again is the book entry the player chose, with nothing of the earlier build left: %s", (_name, run) => run());
});

describe("what the copy of a suit cannot carry is named", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["names the stealth armor, the mimetic armor and the special rules the entry has and the current rules' record has no place for", () => {
      const lacks = (id: string, option?: string) => copyBattleArmorToEdition(suit(id, option), TW, catalog).lacks;
      expect(lacks("achileus", "flamer").find((l) => l.what === "Stealth armor")?.why).toMatch(/4 at medium range and 7 at long/);
      expect(lacks("kage", "flamer").find((l) => l.what === "Stealth armor")?.why).toMatch(/3 at medium range and 6 at long/);
      expect(lacks("infiltrator-mk-ii").find((l) => l.what === "Stealth armor")?.why).toMatch(/1 at short range/);
      expect(whats(lacks("purifier", "er-small-laser"))).toContain("Mimetic armor");
      expect(whats(lacks("fa-shih", "flamer"))).toContain("Minefields");
      expect(whats(lacks("salamander"))).toEqual(expect.arrayContaining(["Doubled flamer hits", "Immunity to fire"]));
      expect(whats(lacks("elemental", "flamer"))).not.toContain("Stealth armor");
      expect(whats(lacks("fenrir", "srm-4"))).toContain("Hit resolution by weapon");
    }],
    ["names the Infiltrator Mk. II's movement as the standard row, which is what the copy has, and the Undine's water speed where the class caps it", () => {
      const mk2 = copyBattleArmorToEdition(suit("infiltrator-mk-ii"), TW, catalog);
      expect([mk2.record.motive, mk2.record.ground]).toEqual([{ kind: "jump", mp: 3 }, 1]);
      expect(mk2.lacks.find((l) => l.what === "Movement")?.why).toMatch(/standard row/);
      // The Undine's 3 submerged MP is under every class's cap; a faster one would be lowered, and the copy says so.
      const undine = U.suits!.entries.find((s) => s.id === "undine")!;
      const real = undine.move;
      try {
        undine.move = { ground: 1, submerged: 9, mode: "underwater" };
        const fast = copyBattleArmorToEdition(suit("undine"), TW, catalog);
        expect(fast.record.motive).toEqual({ kind: "umu", mp: 4 });
        expect(fast.lacks.find((l) => l.what === "9 submerged MP")?.why).toBe("A medium suit moves under water at most 4 in the current rules.");
      } finally {
        undine.move = real;
      }
    }],
  ])("what the copy of a suit cannot carry is named: %s", (_name, run) => run());
});

describe("a unit copied into the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["leaves the platoon type to choose, keeps the training, the tech base and the Gunnery, and the check asks for the type", () => {
      const source: InfantryRecord = { ...newInfantryRecord({ editionId: TW, techBase: "clan", motive: "jump", year: 3050, rulesLevel: "advanced" }), antiMech: true, skills: { gunnery: 3, antiMech: 5 }, id: "i2", name: { chassis: "Jumpers", model: "" } };
      const copy = copyInfantryToEdition(source, MR);
      expect(copy.record).toMatchObject({ editionId: MR, techBase: "clan", antiMech: true, skills: { gunnery: 3 }, year: null, rulesLevel: "standard" });
      expect("listed" in copy.record).toBe(false);
      expect(checkInfantry(copy.record, catalog).map((f) => f.check)).toEqual(["listed-entry"]);
      expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Year", "Platoon construction"]));
      expect(whats(copy.lacks)).not.toContain("Advanced level"); // the edition has levels of its own now, and the copy starts at Level Two
    }],
    ["names what the book has no use for: a secondary weapon, an armor kit and a specialty", () => {
      const source: InfantryRecord = { ...newInfantryRecord({ editionId: TW }), id: "i2", armor: "flak", specializations: ["marines"], secondary: { weapon: "x", perSquad: 1 }, primary: "y" };
      expect(whats(copyInfantryToEdition(source, MR).lacks)).toEqual(expect.arrayContaining(["Armor kit", "Specialties", "Secondary weapon", "Primary weapon"]));
    }],
    ["leaves the suit to choose, caps the troopers at the tech base's squad and names the design", () => {
      const source: BaRecord = { ...newBaRecord({ weightClass: "heavy", techBase: "clan", troopers: 6, year: 3060 }, TW), id: "b2" };
      source.mounts.push({ id: "m", equipmentId: "ba-flamer-clan", name: "Flamer", location: "ra" });
      const copy = copyBattleArmorToEdition(source, MR, catalog);
      expect(copy.record).toMatchObject({ editionId: MR, techBase: "clan", troopers: 5, skills: { gunnery: 4 }, year: null });
      expect("listed" in copy.record).toBe(false);
      expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Year", "6 troopers", "The suit's design"]));
      expect(checkBa(copy.record, catalog).map((f) => f.check)).toEqual(["listed-entry"]);
    }],
    ["is a plain copy between the two current editions", () => {
      const source: InfantryRecord = { ...newInfantryRecord({ editionId: TW, year: 3050 }), id: "i3" };
      const copy = copyInfantryToEdition(source, "bcr-tm");
      expect(copy.lacks).toEqual([]);
      expect(copy.record).toMatchObject({ editionId: "bcr-tm", motive: "foot" });
    }],
  ])("a unit copied into the edition: %s", (_name, run) => run());
});
