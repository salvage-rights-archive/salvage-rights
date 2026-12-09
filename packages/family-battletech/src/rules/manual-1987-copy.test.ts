// Copying a unit into and out of The BattleTech Manual (FASA 1626, 1987), plan task 7. The book's lists decide what a copy lacks, each thing
// named once: its rows (pp. 87, 86, 79), its nine parts (pp. 78-79), its one technology base, no levels and no dates, no Battle Value, no OmniMech
// and no battle armor (audit s. 3, 4, 9, 11). It prints no split rule and no rear mount, so both are named. Out of it, the target prices the record
// itself by its own charts.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { Mount, MechRecord } from "./mech";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
const TW = "total-warfare";
const COMPENDIUM = "compendium-1990";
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

describe("a 'Mech copied into the Manual", () => {
  it("names each thing its lists leave out once: rows, parts, a year, a level and the Battle Value it does not print", () => {
    const source = biped(TW, { rulesLevel: "experimental" });
    source.mounts = [mount("er", "er-medium-laser-is", "RA", 0), mount("dhs", "double-heat-sink-is", "LT", 0)];
    source.chassis = { ...source.chassis, engine: { type: "xl", rating: 200 }, armorType: "ferro-fibrous" };
    const copy = copyToEdition(source, EDITION, catalog);
    const named = whats(copy.lacks);
    expect(named).toContain("ER Medium Laser");
    expect(named).toContain("Double Heat Sink");
    expect(named.some((what) => /engine$/.test(what))).toBe(true);
    expect(named.some((what) => /armor$/.test(what))).toBe(true);
    expect(named).toContain("Year");
    expect(named).toContain("Experimental level");
    expect(named).toContain("Battle Value");
    expect(new Set(named).size).toBe(named.length);
  });

  it("names Mixed technology and the OmniMech and battle armor the book does not build", () => {
    expect(whats(copyToEdition(biped(TW, { techBase: "mixed" }), EDITION, catalog).lacks)).toContain("Mixed technology");
    expect(whats(copyToEdition(biped(TW, { unitType: "omnimech" }), EDITION, catalog).lacks)).toContain("OmniMech");
    // The families the book builds are its 'Mech, its seven vehicles and its infantry: battle armor is not among them.
    expect(copyTargets(TW, "battlearmor").map((edition) => edition.id)).not.toContain(EDITION);
    expect(copyTargets(TW, "mech").map((edition) => edition.id)).toContain(EDITION);
    expect(copyTargets(TW, "vehicle").map((edition) => edition.id)).toContain(EDITION);
  });

  it("names a mount split between two locations and a rear arm mount: the book prints neither rule", () => {
    const source = biped(COMPENDIUM);
    const split: Mount = { ...mount("split", "ac-20-is", "LT", 0), split: { location: "CT", slot: 3, slots: 3 } };
    const rear: Mount = { ...mount("rear", "medium-laser-is", "LA", 0), rear: true as const };
    source.mounts = [split, rear];
    const named = whats(copyToEdition(source, EDITION, catalog).lacks);
    expect(named).toContain("Split mount");
    expect(named).toContain("Rear mount");
    expect(named.find((what) => what === "Rear mount")).toBe("Rear mount");
  });
});

describe("a 'Mech copied out of the Manual", () => {
  it("lets the target price it: the copy keeps no figure, and the target's own charts price it", () => {
    const source = biped(EDITION);
    const out = copyToEdition(source, TW, catalog);
    const cost = unitCost(out.record, catalog);
    expect(cost.total).toBeGreaterThan(0);
    expect(cost.lines.every((line) => line.cite.book !== BOOK)).toBe(true);
    // The Manual prints no Battle Value, so a later book's copy has none to keep.
    expect(out.record.combatValue).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
  });
});
