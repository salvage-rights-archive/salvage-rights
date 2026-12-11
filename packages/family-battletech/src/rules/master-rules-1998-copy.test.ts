// Copying to and from BattleTech Master Rules (FASA 1707, 1998): what the book has no row for is a lack in the book's own words, a unit of
// its own lists copies out with nothing lacking at Level Two, and a part it does not print asks for Unlimited.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyState, copyTargets, copyToEdition } from "./copy-edition";
import { bipedRecord, clanMount, mount } from "./fixtures";
import { levelRow } from "./levels";
import { copyBattleArmorToEdition } from "./listed-copy";
import { newListedBattleArmor } from "./listed-units";
import { MASTER_RULES_1998, vedette, wyvern } from "./master-rules-1998-fixtures";
import { copyVehicleToEdition } from "./vehicle/copy";
import type { MechRecord } from "./mech";
import type { SuitEntry } from "../data/master-rules-units";
import { listedUnits } from "../data/rulesets";
import { eachRow } from "./each-row";

const MR98 = MASTER_RULES_1998;
const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton Inner Sphere biped under an edition, with the AC/10, its ammunition and two medium lasers. */
function plain(editionId: string, patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === MR || editionId === MR98 ? null : 3025, rulesLevel: "standard" });
  return {
    ...base,
    mounts: [mount("ac", "ac-10-is", "RT", 0), mount("ammo", "ammo-ac-10-is", "LT", 0), mount("ml", "medium-laser-is", "RA", 0)],
    ...patch,
  };
}

/** A suit of an edition's own list, with the weapon set the book prints first. */
function suitIn(editionId: string, id: string): BaRecord {
  const entry = listedUnits(rulesetOf(editionId))?.suits!.entries.find((each) => each.id === id) as SuitEntry;
  return { ...newListedBattleArmor(editionId, entry, entry.options[0]), id: "b1", name: { chassis: entry.name, model: "A" } };
}

const whats = (lacks: { what: string }[]) => lacks.map((lack) => lack.what);

describe("a 'Mech copied into Master Rules (1998)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["names the Light engine, which the book has no row for and no other edition's reading stands in for", () => {
      const source = plain(TW);
      source.chassis = { ...source.chassis, engine: { type: "light", rating: 250 } };
      const copy = copyToEdition(source, MR98, catalog);
      // The engine table's own name for it, as the parts list carries it.
      expect(whats(copy.lacks)).toContain("Light Fusion engine");
      expect(copyState(TW, MR98, copy.lacks).notes).toContain("Not in Master Rules (1998): Light Fusion engine.");
    }],

    ["keeps the Inner Sphere targeting computer, which Maximum Tech (1999) offers at Level Three (p. 85)", () => {
      const source = plain(TW);
      source.mounts.push(mount("tc", "targeting-computer-is", "LT", 0));
      const copy = copyToEdition(source, MR98, catalog);
      expect(copy.lacks.find((lack) => lack.what.toLowerCase().includes("targeting computer"))).toBeUndefined();
      expect(copy.record.rulesLevel).toBe("experimental");
    }],

    ["asks for Level Three for an XXL engine, which Maximum Tech (1999) lists there, from Total Warfare and from Revised's Level Three alike", () => {
      const tw = plain(TW);
      tw.chassis = { ...tw.chassis, engine: { type: "xxl", rating: 250 } };
      expect(copyToEdition(tw, MR98, catalog).record.rulesLevel).toBe("experimental");
      // Level Three of the Master Rules books is the ladder's Level Three, `experimental`.
      const revised = plain(MR, { rulesLevel: "advanced" });
      revised.chassis = { ...revised.chassis, engine: { type: "xxl", rating: 250 } };
      expect(copyToEdition(revised, MR98, catalog).record.rulesLevel).toBe("experimental");
    }],

    ["is at Level Two for the Clan Swarm-I ammunition, which the book's lists hold, where a row of a later book would ask for Unlimited", () => {
      const source = plain(TW, { techBase: "clan", year: 3057 });
      source.mounts = [clanMount("lrm", "lrm-15-clan", "RT", 0), clanMount("swarm", "ammo-swarm-i-clan", "LT", 0), clanMount("ml", "medium-laser-clan", "RA", 0)];
      const copy = copyToEdition(source, MR98, catalog);
      expect(whats(copy.lacks)).not.toContain("Swarm-I LRM Ammo");
      expect(copy.record.rulesLevel).toBe("standard");
      expect(levelRow(copy.record.rulesLevel ?? "standard", rulesetOf(MR98)).label).toBe("Level Two");
    }],
  ])("a 'Mech copied into Master Rules (1998): %s", (_name, run) => run());
});

describe("a 'Mech of the 1998 book's own lists copied into Master Rules, Revised", () => {
  it("copies the Wyvern with nothing lacking, at Level Two", () => {
    const copy = copyToEdition(wyvern(), MR, catalog);
    expect(copy.lacks).toEqual([]);
    expect(copy.record.rulesLevel).toBe("standard");
    expect(levelRow(copy.record.rulesLevel ?? "standard", rulesetOf(MR)).label).toBe("Level Two");
  });
});

describe("the other families copied between the two books' lists", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["copies an Elemental Point both ways with nothing lacking, keeping the suit and its weapon set", () => {
      for (const [from, to] of [[MR, MR98], [MR98, MR]] as const) {
        const copy = copyBattleArmorToEdition(suitIn(from, "elemental"), to, catalog);
        expect([from, to, copy.lacks]).toEqual([from, to, []]);
        expect(copy.record.listed).toEqual({ entry: "elemental", option: copy.record.listed?.option });
        expect(copy.record.listed?.option).toBeDefined();
      }
    }],

    ["copies the Vedette both ways with nothing lacking", () => {
      expect(copyVehicleToEdition(vedette(), MR, catalog).lacks).toEqual([]);
      expect(copyVehicleToEdition(vedette({ editionId: MR, year: null }), MR98, catalog).lacks).toEqual([]);
    }],

    ["names the Sylph a suit Master Rules, Revised adds and the 1998 book does not print, at Unlimited, which is where a key its lists do not hold stands", () => {
      const copy = copyBattleArmorToEdition(suitIn(MR, "sylph"), MR98, catalog);
      expect(whats(copy.lacks)).toContain("Sylph");
      expect(copy.lacks.find((lack) => lack.what === "Sylph")?.why).toBe("Master Rules (1998) lists its own suits and not this one; choose one of them in the editor.");
      expect(copy.record.rulesLevel).toBe("unlimited");
    }],

    ["offers the 1998 book as a target for every family's copy from Total Warfare", () => {
      const ids = (family: string) => copyTargets(TW, family).map((edition) => edition.id);
      for (const family of ["mech", "vehicle", "infantry", "battlearmor"]) expect([family, ids(family)]).toEqual([family, expect.arrayContaining([MR98])]);
    }],
  ])("the other families copied between the two books' lists: %s", (_name, run) => run());
});
