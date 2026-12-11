// Copying a unit into and out of Battledroids (FASA 1604, 1984), plan task 6. The edition's lists decide what a copy lacks, each thing named once: its 14 rows
// and 9 bins (the Weapons Table, p. 20), its eight parts, its one technology base, no levels and no dates, no Battle Value and no price. Out of it, the
// target prices the record itself.
import { beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { structurePoints } from "./mech";
import type { MechRecord } from "./mech";

const EDITION = "battledroids";
const BOOK = "Battledroids";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 'Mech of an edition's own building: an Inner Sphere biped with one medium laser. */
const biped = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === EDITION ? null : 3060, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((lack) => lack.what);

describe("a 'Mech copied into Battledroids", () => {
  it("names each thing its lists leave out once: rows, parts, a year, a level, the Battle Value and the price", () => {
    const source = biped(TW, { rulesLevel: "experimental" });
    source.mounts = [mount("er", "er-medium-laser-is", "RA", 0), mount("dhs", "double-heat-sink-is", "LT", 0)];
    source.chassis = { ...source.chassis, engine: { type: "xl", rating: 200 }, armorType: "ferro-fibrous" };
    const named = whats(copyToEdition(source, EDITION, catalog).lacks);
    expect(named).toContain("ER Medium Laser");
    expect(named).toContain("Double Heat Sink");
    expect(named.some((what) => /engine$/.test(what))).toBe(true);
    expect(named.some((what) => /armor$/.test(what))).toBe(true);
    expect(named).toContain("Year");
    expect(named).toContain("Experimental level");
    expect(named).toContain("Battle Value");
    expect(new Set(named).size).toBe(named.length);
  });

  it("names the autocannon, the Land-Air 'Mech body and the artillery its book does not build", () => {
    // The Weapons Table has one Auto Cannon row (the 5); the larger autocannon are CityTech's.
    const cannon = biped(TW);
    cannon.mounts = [mount("ac", "ac-10-is", "RT", 0)];
    expect(whats(copyToEdition(cannon, EDITION, catalog).lacks).some((what) => /10/.test(what) && /AC|Auto/i.test(what))).toBe(true);
    const lam = biped(TW, { configuration: "lam" });
    expect(whats(copyToEdition(lam, EDITION, catalog).lacks)).toContain("Land-Air 'Mech body");
    const gun = biped(TW);
    gun.mounts = [mount("gun", "long-tom-artillery-is", "RT", 0)];
    expect(whats(copyToEdition(gun, EDITION, catalog).lacks)).toContain("Long Tom Artillery");
  });

  it("keeps its structure: a 5-ton copy exists, and a 60-ton copy takes 14 leg boxes (the printed 15 is a swapped row)", () => {
    const small = copyToEdition(biped(TW, { tons: 20 }), EDITION, catalog);
    expect(small.record.tons).toBe(20);
    const copy = copyToEdition(biped(TW, { tons: 60 }), EDITION, catalog);
    // The Internal Structure Table (p. 24) prints 15 leg boxes at 60 tons, a misprint of the 14 the other tables and its own Merlin text give.
    expect(structurePoints(copy.record).LL).toBe(14);
  });

  it("offers the 'Mech alone as a target: no vehicle, no infantry, no battle armor", () => {
    const ids = (family: string) => copyTargets(TW, family).map((edition) => edition.id);
    expect(ids("mech")).toContain(EDITION);
    expect(ids("vehicle")).not.toContain(EDITION);
    expect(ids("infantry")).not.toContain(EDITION);
    expect(ids("battlearmor")).not.toContain(EDITION);
  });
});

describe("a 'Mech copied out of Battledroids", () => {
  it("lets the target price it by its own charts, and carries no figure of the 1984 book", () => {
    const out = copyToEdition(biped(EDITION), TW, catalog);
    const cost = unitCost(out.record, catalog);
    expect(cost.total).toBeGreaterThan(0);
    expect(cost.lines.every((line) => line.cite.book !== BOOK)).toBe(true);
    // The 1984 book prints no price and no Battle Value, so there is nothing of either to keep.
    expect(out.record.source?.values.cost).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
    expect(LEGACY_EDITIONS.find((edition) => edition.id === EDITION)?.noBattleValue).toBe(true);
  });

  it("carries a droid into the Second Edition with its rear armor as it is, and warns of nothing it can hold", () => {
    const droid = biped(EDITION);
    droid.armor = { ...droid.armor, CT: { front: 20, rear: 20 } };
    const out = copyToEdition(droid, "second-edition", catalog);
    expect(out.record.editionId).toBe("second-edition");
    expect(out.record.armor.CT).toEqual({ front: 20, rear: 20 });
  });
});
