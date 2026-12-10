// The four Master Rules, Revised suits that Technical Readout: 3058 Upgrade prints for the current rules (plan 1998, task 7): Cavalier,
// Gray Death Light Scout, Infiltrator Mk. I and Sloth. The figures are the readout's stat pages and record sheets; a copy from the
// edition is built with the readout's class, movement, armor, manipulators and items, and its Battle Value is compared with the print.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn } from "../data/rulesets";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { checkBa } from "./battlearmor/checks";
import { battleValue } from "./battlearmor/bv";
import { build } from "./battlearmor/construct";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyBattleArmorToEdition } from "./listed-copy";
import { newListedBattleArmor } from "./listed-units";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const suit = (id: string, option?: string): BaRecord => {
  const entry = U.suits!.entries.find((s) => s.id === id)!;
  return { ...newListedBattleArmor(MR, entry, option === undefined ? undefined : entry.options.find((o) => o.id === option)), id: "b1", name: { chassis: entry.name, model: "A" } };
};
const errors = (record: BaRecord) => checkBa(record, catalog).filter((f) => f.level === "error" && f.check !== "year");

describe("the suits Technical Readout: 3058 Upgrade prints for the current rules", () => {
  it("are not offered as older-edition items: the current books print them", () => {
    for (const id of ["suit:cavalier", "suit:gray-death-light-scout", "suit:infiltrator-stealth", "suit:sloth"]) {
      expect([id, apocryphalIn(TW).has(id), apocryphalIn("bcr-tm").has(id)]).toEqual([id, false, false]);
    }
  });

  it("build the Cavalier's four loadouts at the readout's class, movement and armor, at its Battle Value", () => {
    // TRO 3058 Upgrade p. 19: Humanoid, Medium, 1 Ground, 3 Jump, Standard 9 + 1; BV 38 Flamer, 38 MG, 44 Small Laser, 42 SRM per suit.
    const readout = [
      { option: "flamer", weapon: "ba-flamer-is", squad: 199 },
      { option: "machine-gun", weapon: "ba-machine-gun-is", squad: 199 },
      { option: "small-laser", weapon: "ba-small-laser-is", squad: 231 },
      { option: "srm", weapon: "ba-srm-2-is", squad: 219 },
    ] as const;
    for (const row of readout) {
      const copy = copyBattleArmorToEdition(suit("cavalier", row.option), TW, catalog);
      expect([row.option, copy.record.weightClass, copy.record.ground, copy.record.motive, copy.record.armor, copy.record.manipulators.ra]).toEqual([
        row.option,
        "medium",
        1,
        { kind: "jump", mp: 3 },
        { type: "standard", points: 9 },
        "battle-claw",
      ]);
      expect(copy.record.mounts.map((m) => m.equipmentId)).toEqual([row.weapon]);
      expect(errors(copy.record), row.option).toEqual([]);
      const bv = battleValue(copy.record, catalog);
      // The SRM 2's current Battle Value and its two salvos come to more than the readout prints; the figure is not adjusted to fit.
      if (row.option === "srm") expect({ ours: bv.total, printed: row.squad }).toEqual({ ours: 243, printed: 219 });
      else expect([row.option, bv.total]).toEqual([row.option, row.squad]);
    }
  });

  it("builds the Gray Death Light Scout unarmed, with its probe and booster, at the readout's Battle Value", () => {
    // TRO 3058 Upgrade p. 13: Humanoid, Light, 1 Ground, 4 Jump (the booster carries the fourth), Standard 4 + 1, no weapon; BV 16 (squad 81).
    const copy = copyBattleArmorToEdition(suit("gray-death-light-scout"), TW, catalog);
    expect([copy.record.weightClass, copy.record.ground, copy.record.motive, copy.record.armor.points, build(copy.record, catalog).moves.jump]).toEqual(["light", 1, { kind: "jump", mp: 3 }, 4, 4]);
    expect(copy.record.manipulators).toEqual({ la: "armored-glove", ra: "armored-glove" });
    expect(copy.record.mounts.map((m) => m.equipmentId)).toEqual(["ba-active-probe-is", "ba-jump-booster-is"]);
    expect(errors(copy.record)).toEqual([]);
    expect(battleValue(copy.record, catalog).total).toBe(81);
  });

  it("builds the Infiltrator Mk. I with its prototype stealth and basic manipulator, and pins the Battle Value the missing grenade launcher leaves short", () => {
    // TRO 3058 Upgrade p. 15: Humanoid, Light, 2 Ground, Prototype Stealth 5 + 1, Basic Manipulator (left); BV 18 (squad 95), Special Ops 19 (98).
    const copy = copyBattleArmorToEdition(suit("infiltrator-stealth"), TW, catalog);
    expect([copy.record.weightClass, copy.record.ground, copy.record.rulesLevel, copy.record.armor.type, copy.record.armor.points, copy.record.manipulators.la]).toEqual([
      "light",
      2,
      "experimental",
      "stealth-prototype",
      5,
      "basic",
    ]);
    expect(copy.record.mounts).toEqual([]);
    expect(errors(copy.record)).toEqual([]);
    // The auto grenade launcher has no current battle armor row, so the copy leaves it off (named in `lacks`); the printed 95 is 4 higher.
    expect(copy.lacks.some((lack) => /grenade launcher/.test(lack.what))).toBe(true);
    expect({ ours: battleValue(copy.record, catalog).total, printed: 95 }).toEqual({ ours: 91, printed: 95 });
    // The Special Ops loadout is no option of the edition's entry (it prints one auto grenade launcher), so its printed 98 is not built.
    expect(U.suits!.entries.find((s) => s.id === "infiltrator-stealth")?.options.map((o) => o.id)).toEqual(["standard"]);
  });

  it("builds the Sloth in the heavy class, its two small lasers and pop-up mine at the readout's Battle Value", () => {
    // TRO 3058 Upgrade p. 35: Quad, Heavy, 3 Ground, Standard 5 + 1, two Small Lasers and an OS Pop-Up Mine; BV 35 (squad 180).
    const copy = copyBattleArmorToEdition(suit("sloth"), TW, catalog);
    expect([copy.record.weightClass, copy.record.ground, copy.record.body, copy.record.armor.points]).toEqual(["heavy", 3, "quad", 5]);
    expect(copy.record.mounts.map((m) => m.equipmentId)).toEqual(["ba-small-laser-is", "ba-small-laser-is", "ba-pop-up-mine-is"]);
    expect(errors(copy.record)).toEqual([]);
    expect(battleValue(copy.record, catalog).total).toBe(180);
  });

});
