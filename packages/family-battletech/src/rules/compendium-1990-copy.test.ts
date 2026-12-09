// Copying a unit into and out of The BattleTech Compendium (FASA 1640, 1990), plan task 7. The book's lists, bases and single level decide what a
// copy lacks, each thing named once; its sheet prints neither a Battle Value nor a Combat Value, so a typed Combat Value is dropped and said; and a
// rear mount in an arm is one its own p. 23 allows and the books that bar it must name. Figures from `edition-compendium-1990-audit.md` sections 3-8.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets, copyToEdition, importLacks } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { levelRow } from "./levels";
import type { MechRecord } from "./mech";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
const TW = "total-warfare";
const THIRD = "third-edition";
const ROW = "rules-of-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 'Mech of an edition's own building: an Inner Sphere biped with one medium laser. */
const biped = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === TW || editionId === ROW ? 3060 : null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((lack) => lack.what);

describe("a 'Mech copied into the Compendium", () => {
  it("names each thing its lists leave out once: rows, parts, a year, a level and the Battle Value it does not print", () => {
    const source = biped(TW, { rulesLevel: "experimental" });
    source.mounts = [mount("er", "er-medium-laser-is", "RA", 0), mount("dhs", "double-heat-sink-is", "LT", 0)];
    const copy = copyToEdition(source, EDITION, catalog);
    const named = whats(copy.lacks);
    expect(named).toContain("ER Medium Laser");
    expect(named).toContain("Year");
    expect(named).toContain(`${levelRow("experimental").label} level`);
    expect(named).toContain("Battle Value");
    // A double sink is in the book's advanced list (p. 119), so it is the copy's, not a lack.
    expect(copy.record.mounts.map((m) => m.equipmentId)).toEqual(["er-medium-laser-is", "double-heat-sink-is"]);
    expect(new Set(named).size).toBe(named.length);
  });

  it("names an engine and an armor the book does not print, and a body it does not build", () => {
    const source = biped(TW);
    source.chassis = { ...source.chassis, engine: { type: "xxl", rating: 200 }, armorType: "heavy-ferro-fibrous" };
    const named = whats(copyToEdition(source, EDITION, catalog).lacks);
    expect(named.some((what) => /engine$/.test(what))).toBe(true);
    expect(named.some((what) => /armor$/.test(what))).toBe(true);
    // An IndustrialMech is a family this book does not build, and a LAM is one it does (p. 105).
    const industrial = copyToEdition({ ...biped(TW), unitType: "industrialmech" }, EDITION, catalog);
    expect(whats(industrial.lacks)).toContain("IndustrialMech");
  });

  it("names Mixed technology and an Inner Sphere OmniMech, the book building Omnis for the Clans alone (p. 111)", () => {
    expect(whats(copyToEdition(biped(TW, { techBase: "mixed" }), EDITION, catalog).lacks)).toContain("Mixed technology");
    const omni = biped(TW, { unitType: "omnimech" });
    const named = whats(copyToEdition(omni, EDITION, catalog).lacks);
    expect(named).toContain("Inner Sphere OmniMech");
  });

  it("keeps a rear mount in an arm: its own p. 23 allows one", () => {
    const source = biped(ROW, { techBase: "inner-sphere", year: 3060 });
    source.mounts = [{ ...mount("rear", "medium-laser-is", "LA", 0), rear: true as const }];
    const copy = copyToEdition(source, EDITION, catalog);
    expect(whats(copy.lacks)).not.toContain("Rear mount");
    expect(copy.record.mounts[0]?.rear).toBe(true);
  });
});

describe("a 'Mech copied out of the Compendium", () => {
  it("names a rear arm mount the target's book bars (p. 23 allows it here)", () => {
    const source = biped(EDITION);
    source.mounts = [{ ...mount("rear", "medium-laser-is", "LA", 0), rear: true as const }];
    const out = copyToEdition(source, THIRD, catalog);
    expect(out.lacks.map((lack) => lack.what)).toContain("Rear mount");
    expect(out.lacks.find((lack) => lack.what === "Rear mount")?.why).toMatch(/^Medium Laser may not fire to the rear in .+\.$/);
    // The Compendium's own record is fine, so only the target's bar is named.
    expect(copyToEdition(source, EDITION, catalog).lacks.map((lack) => lack.what)).not.toContain("Rear mount");
  });

  it("drops a typed Combat Value the book does not print, and prices the record itself by its own tables", () => {
    const valued = biped(ROW, { techBase: "inner-sphere", year: 3060, combatValue: 4094 });
    const out = copyToEdition(valued, EDITION, catalog);
    expect(out.record.combatValue).toBeUndefined();
    expect(out.lacks.find((lack) => lack.what === "Combat Value")?.why).toContain("prints none");
    const cost = unitCost(out.record, catalog);
    expect(cost.borrowed).toBeUndefined();
    expect(cost.total).toBeGreaterThan(0);
    expect(cost.lines.every((line) => line.cite.book === BOOK)).toBe(true);
  });
});

describe("a Mordel import into the Compendium", () => {
  it("lands in the book, each lack named once", () => {
    const record: MechRecord = {
      ...biped(EDITION, { mounts: [mount("er", "er-medium-laser-is", "RA", 0)] }),
      year: 3060,
    };
    const named = whats(importLacks(record, catalog));
    expect(named).toContain("ER Medium Laser");
    expect(named).toContain("Year");
    expect(named).toContain("Battle Value");
    expect(named).not.toContain("BattleMech");
    expect(new Set(named).size).toBe(named.length);
  });

  it("offers the book as a target for the families it builds, and not the ones it does not", () => {
    expect(copyTargets(TW, "mech").map((edition) => edition.id)).toContain(EDITION);
    expect(copyTargets(TW, "vehicle").map((edition) => edition.id)).toContain(EDITION);
    expect(copyTargets(TW, "protomech").map((edition) => edition.id)).not.toContain(EDITION);
    expect(rulesetOf(EDITION).rules?.levels).toBe(false);
  });
});
