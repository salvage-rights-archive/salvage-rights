// Master Rules, Revised with its own ladder of levels (plan 9, tasks 1 and 2): a new unit is at Level Two, a stored unit with no level reads as Level Two, the level of an item is the one the list
// that offers it gives (the Master Rules book is Level Two, anything no list names is Unlimited), and a copy takes the lowest level of the target's ladder that accepts what it carries.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { asksLevels, MASTER_RULES_REVISED, rulesetOf } from "../data/rulesets";
import { equipmentAvailable } from "./availability";
import { copyToEdition, fitToEdition } from "./copy-edition";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { levelItems, levelOfRecord, lowestLevelFor, withLevel } from "./levels";
import { techBaseChoices } from "./levels";
import { newRecord } from "./mech";
import type { MechRecord } from "./mech";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const under = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId, techBase: "inner-sphere", year: null, rulesLevel: "standard", ...patch });

describe("a unit under Master Rules, Revised", () => {
  it("is at Level Two when new, and a stored one with no level reads as Level Two (and 1 more checks, each labelled in the body)", () => {
    // is at Level Two when new, and a stored one with no level reads as Level Two
    {
      const fresh = newRecord({ chassis: "Digger", model: "", tons: 50, walk: 4, techBase: "inner-sphere", configuration: "biped", year: null }, MR, "new-1");
      expect(fresh.rulesLevel).toBe("standard");
      const stored = under(MR);
      delete stored.rulesLevel;
      expect(levelOfRecord(stored, catalog)).toBe("standard");
      expect(withLevel(stored, catalog).rulesLevel).toBe("standard");
    }
    // is read at Level Two when it was saved at a level below the ladder, and sees what Level Two sees
    {
      const row = catalog.byId("er-large-laser-is")!;
      expect(equipmentAvailable(row, under(MR, { rulesLevel: "introductory" }), catalog)).toBe(true);
    }
  });
});

describe("the level of an item comes from the list that offers it", () => {
  it("is Level Two, cited to the Master Rules page, for a row the book lists (and 4 more checks, each labelled in the body)", () => {
    // is Level Two, cited to the Master Rules page, for a row the book lists
    {
      const record = under(MR, { mounts: [mount("m", "er-large-laser-is", "RT", 0)] });
      const item = levelItems(record, catalog).find((i) => i.what === "equipment");
      expect([item?.level, item?.cite]).toEqual(["standard", { book: BOOK, page: 121 }]);
    }
    // ignores the level the current books print for the row (the Clan Light TAG is Advanced in TechManual, and the book lists it)
    {
      const row = catalog.byId("light-tag-clan")!;
      expect(row.rulesLevel).not.toBe("standard"); // the table level of the current book
      const record = under(MR, { techBase: "clan", mounts: [mount("m", "light-tag-clan", "RT", 0)] });
      expect(levelItems(record, catalog).find((i) => i.what === "equipment")?.level).toBe("standard");
      expect(equipmentAvailable(row, record, catalog)).toBe(true);
      expect(runChecks(record, catalog).filter((f) => f.check === "level")).toEqual([]);
    }
    // is Unlimited for a row no list names, and the check says the unit needs it
    {
      const record = under(MR, { mounts: [mount("m", "mace-is", "RA", 0)] });
      expect(levelItems(record, catalog).find((i) => i.what === "equipment")?.level).toBe("unlimited");
      expect(lowestLevelFor(record, catalog)).toBe("unlimited");
      expect(equipmentAvailable(catalog.byId("mace-is")!, record, catalog)).toBe(false);
      expect(equipmentAvailable(catalog.byId("mace-is")!, { ...record, rulesLevel: "fan-made" }, catalog)).toBe(false);
      expect(equipmentAvailable(catalog.byId("mace-is")!, { ...record, rulesLevel: "unlimited" }, catalog)).toBe(true);
      const findings = runChecks({ ...record, rulesLevel: "unlimited" }, catalog);
      expect(findings.filter((f) => f.check === "availability" && f.level === "error")).toEqual([]);
    }
    // is the list's level for a part, Level Two for the book's engines and Unlimited for one it lacks
    {
      const xl = under(MR);
      xl.chassis = { ...xl.chassis, engine: { ...xl.chassis.engine, type: "xl" } };
      expect(levelItems(xl, catalog).find((i) => i.what === "engine")).toMatchObject({ level: "standard", cite: { book: BOOK, page: 118 } });
      const xxl = under(MR); // a prototype XL engine: no list of the edition names it (the XXL is Level Three now, Maximum Tech p. 58)
      xxl.chassis = { ...xxl.chassis, engine: { ...xxl.chassis.engine, type: "prototype-xl" } };
      expect(levelItems(xxl, catalog).find((i) => i.what === "engine")?.level).toBe("unlimited");
      expect(lowestLevelFor(xxl, catalog)).toBe("unlimited");
    }
    // leaves the current editions' items at the levels their own books give
    {
      const record = under(TW, { mounts: [mount("m", "light-tag-clan", "RT", 0)], techBase: "clan" });
      expect(levelItems(record, catalog).find((i) => i.what === "equipment")?.level).toBe(catalog.byId("light-tag-clan")?.rulesLevel ?? "standard");
    }
  });
});

describe("a unit fitted to the edition keeps a level its ladder has, and reads any other as the next one up", () => {
  it("keeps Level Two, Level Three and above, and reads Introductory as Level Two and Advanced as Level Three (and 1 more checks, each labelled in the body)", () => {
    // keeps Level Two, Level Three and above, and reads Introductory as Level Two and Advanced as Level Three
    {
      const level = (rulesLevel: MechRecord["rulesLevel"]) => fitToEdition(under(MR, { rulesLevel })).rulesLevel;
      expect(["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"].map((l) => level(l as MechRecord["rulesLevel"]))).toEqual(["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"]);
      expect([level("introductory"), level("advanced")]).toEqual(["standard", "experimental"]);
    }
    // leaves a current edition's unit exactly as it is
    {
      const current = under(TW, { rulesLevel: "advanced" });
      const before = structuredClone(current);
      expect(fitToEdition(current)).toEqual(before);
    }
  });
});

describe("a copy between an edition with levels by list and another", () => {
  it("takes the lowest level of the target's ladder that accepts what a Total Warfare 'Mech carries: Level Two for a plain one, whatever level the source had (and 2 more checks, each labelled in the body)", () => {
    // takes the lowest level of the target's ladder that accepts what a Total Warfare 'Mech carries: Level Two for a plain one, whatever level the source had
    {
      const copy = copyToEdition(under(TW, { rulesLevel: "advanced" }), MR, catalog);
      expect(copy.record.rulesLevel).toBe("standard");
      expect(copy.lacks.map((l) => l.what)).not.toContain("Advanced level");
    }
    // lands on Unlimited when the 'Mech carries an item no list of the edition names
    {
      const copy = copyToEdition(under(TW, { rulesLevel: "advanced", mounts: [mount("m", "mace-is", "RA", 0)] }), MR, catalog);
      expect(copy.record.rulesLevel).toBe("unlimited");
    }
    // gives a Level Three 'Mech copied to Total Warfare the lowest level that edition needs for it, not Level Three
    {
      const copy = copyToEdition(under(MR, { rulesLevel: "experimental" }), TW, catalog);
      expect(copy.record.rulesLevel).toBe(lowestLevelFor(copy.record, catalog));
      expect(copy.record.rulesLevel).not.toBe("experimental");
    }
  });
});

describe("an edition whose book marks no levels (the ruleset of Master Rules, Revised with its levels turned off for one run)", () => {
  // No edition is left that marks no levels (the older ones to come will), so the code path stays covered by turning the levels off and back on.
  const without = (run: () => void) => {
    const rules = MASTER_RULES_REVISED_RULES as { levels: unknown };
    const kept = rules.levels;
    rules.levels = false;
    try {
      run();
    } finally {
      rules.levels = kept;
    }
  };
  it("asks nothing of a level, reads every unit as Standard, and says a level above Standard is left off a copy", () => {
    without(() => {
      expect(asksLevels(rulesetOf(MR))).toBe(false);
      expect(fitToEdition(under(MR, { rulesLevel: "advanced" })).rulesLevel).toBe("standard");
      const copy = copyToEdition(under(TW, { year: null, rulesLevel: "advanced" }), MR, catalog);
      expect([copy.record.rulesLevel, copy.lacks.map((l) => l.what)]).toEqual(["standard", ["Advanced level"]]);
    });
  });
});

describe("Mixed technology under Master Rules, Revised (Maximum Tech p. 57: a Level Three choice)", () => {
  const bases = (level: MechRecord["rulesLevel"]) => techBaseChoices(level, "inner-sphere", { year: null, editionId: MR }).map(([value]) => value);
  it("is offered from Level Three and not at Level Two, and Unlimited offers it with the rest (and 2 more checks, each labelled in the body)", () => {
    // is offered from Level Three and not at Level Two, and Unlimited offers it with the rest
    expect(bases("standard")).toEqual(["inner-sphere", "clan"]);
    expect(bases("experimental")).toEqual(["inner-sphere", "clan", "mixed"]);
    expect(bases("unlimited")).toContain("mixed");
    // asks Level Three of a unit that chooses it, and gives no unit-type error
    {
      const mixed = (rulesLevel: MechRecord["rulesLevel"]) => runChecks({ ...under(MR, { rulesLevel }), techBase: "mixed" }, catalog);
      expect(mixed("experimental").filter((f) => f.level === "error" && (f.check === "unit-type" || f.check === "level"))).toEqual([]);
      const low = mixed("standard").filter((f) => f.where?.field === "techBase");
      expect(low.map((f) => [f.check, f.message.includes("Level Three")])).toEqual([["level", true]]);
      expect(lowestLevelFor({ ...under(MR), techBase: "mixed" }, catalog)).toBe("experimental");
    }
    // is no lack of a copy into the edition, which lands at Level Three
    {
      const copy = copyToEdition({ ...under(TW), techBase: "mixed" }, MR, catalog);
      expect(copy.lacks.map((l) => l.what)).not.toContain("Mixed technology");
      expect(copy.record.rulesLevel).toBe("experimental");
    }
  });
});

describe("the level descriptions name a book once", () => {
  it("never repeat in the words of a description the book the cite beside it already names", async () => {
    const { levelRow } = await import("./levels");
    for (const level of MASTER_RULES_REVISED.levels) {
      const row = levelRow(level, MASTER_RULES_REVISED);
      if (row.cite === undefined) continue;
      const shown = `${row.description} ${row.cite.book}, p. ${String(row.cite.page)}.`;
      for (const name of ["Master Rules", "Maximum Tech"]) expect([level, shown.split(name).length - 1 <= 1]).toEqual([level, true]);
    }
  });
});

describe("a Level Three 'Mech lowered to Level Two (review 9, T15)", () => {
  const MAX = "Maximum Tech, Revised";
  const heldWeapon = [
    { ...mount("hh", "hand-held-weapon-is", "LA", 5), name: "Hand-Held Weapon" },
    { ...mount("w", "medium-laser-is", null, null), name: "Held weapon", heldIn: "hh" },
  ];
  const built = (): MechRecord => {
    const record = bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental" });
    return {
      ...record,
      chassis: { ...record.chassis, engine: { type: "xxl", rating: 200 }, armorType: "hardened" },
      mounts: [...record.mounts.filter((m) => m.location !== "LA"), ...heldWeapon],
      levelThree: { utility: true },
    };
  };
  it("keeps every item and option, and the level check names each as needing Level Three", () => {
    const at3 = runChecks(built(), catalog);
    expect(at3.filter((f) => f.level === "error" && /Level Three/.test(f.message))).toEqual([]);
    const lowered = { ...built(), rulesLevel: "standard" as const };
    expect(lowered.mounts).toHaveLength(built().mounts.length);
    expect(lowered.levelThree).toEqual({ utility: true });
    const said = runChecks(lowered, catalog).filter((f) => f.level === "error" && /needs Level Three/.test(f.message));
    const names = said.map((f) => f.message);
    // The engine, the armor, the hand-held weapon and the utility 'Mech option are each named once, with the page of the book that lists them.
    for (const what of [/XXL/, /[Hh]ardened/, /[Hh]and-[Hh]eld/, /[Uu]tility/]) expect(names.filter((n) => what.test(n)).length, String(what)).toBeGreaterThanOrEqual(1);
    expect(said.every((f) => f.cite?.book === MAX)).toBe(true);
  });
});

describe("Licensed non-canon under Master Rules, Revised is safe where nothing is apocryphal yet (unsettled point 5 of review 9)", () => {
  it("offers what Level Three offers, and checks a unit at that level without a finding of its own", () => {
    const ids = (level: "experimental" | "licensed-noncanon") => catalog.offered(MR, { techBase: "inner-sphere", year: null, level }).map((r) => r.id).sort();
    // Licensed non-canon also offers the equipment an older book lists and this one lacks (the magazine's weapons and fittings, data/apocryphal.ts).
    expect(ids("licensed-noncanon")).toEqual([...ids("experimental"), "ammo-arrow-iv-miser-is", "arrow-iv-miser-is", "smoke-projector-is", "coolant-pack-is", "blowout-magazine-is", "ammo-metallic-smoke-srm-is", "ammo-metallic-smoke-lrm-is", "ammo-metallic-smoke-ac-is", "housing-frame-is", "sonic-cannon-is", "canister-armor-is", "ammo-srt-2-is", "communications-equipment-is", "dual-cockpit-seat-is", "experimental-double-heat-sink-is", "foot-infantry-carrier-is", "icewind-cooling-is", "jump-infantry-carrier-is", "light-laser-is", "lobster-claws-is", "myomer-whip-is", "ram-plate-is", "srt-2-is", "dual-combat-cockpit-is", "battleclaw-mk4-is", "rescue-pod-is", "ammo-lrt-10-is", "ammo-lrt-15-is", "ammo-lrt-20-is", "ammo-lrt-5-is", "ammo-srt-4-is", "ammo-srt-6-is", "lrt-10-is", "lrt-15-is", "lrt-20-is", "lrt-5-is", "srt-4-is", "srt-6-is"].sort());
    const record = bipedRecord({ editionId: MR, year: null, techBase: "inner-sphere", rulesLevel: "licensed-noncanon" });
    expect(runChecks(record, catalog).filter((f) => f.level === "error" && /level/i.test(f.message))).toEqual([]);
  });
});
