// Ferro-fibrous armor weight in the Rules of Warfare (The BattleTech Compendium p. 116: work out the plain points, multiply by 1.12 or 1.2 and
// round to the nearest whole number). The book's own sheets print 77 Clan points on 4 t (Uller, CityTech p. 79) and 161 Inner Sphere points on 9 t
// (Bushwacker, Technical Readout p. 126); both are what 4 t and 9 t give under that rounding, so they weigh what they print. A current edition
// keeps its own rounding: a part point is lost, so the same points weigh half a ton more.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord } from "./fixtures";
import type { MechRecord } from "./mech";
import { armorPointsForTons, weights } from "./mech";
import { resolveConfiguration } from "./omni";
import { readyMadeOf } from "./rules-of-warfare-ready-made";

const EDITION = "rules-of-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const built = (name: string): MechRecord => {
  const design = (rulesetOf(EDITION).rules?.readyMade ?? []).find((row) => row.name.includes(name))!;
  const made = readyMadeOf(design.id, catalog);
  return ("body" in made ? resolveConfiguration(made, made.primaryId) : made) as MechRecord;
};
const armorTons = (mech: MechRecord): number | null => weights(mech, catalog.factsOf).lines.find((line) => line.label === "Armor")?.tons ?? null;

describe("ferro-fibrous armor weight, Rules of Warfare p. 116", () => {
  it("weighs the Uller's 77 Clan points at the printed 4 t", () => {
    const uller = built("Uller");
    expect(armorTons(uller)).toBe(4);
    expect(armorPointsForTons(uller, 4)).toBe(77); // 4 x 16 x 1.2 = 76.8, to the nearest point
    expect(runChecks(uller, catalog).filter((f) => f.check === "armor" && f.level !== "note")).toEqual([]);
  });

  it("weighs the Bushwacker's 161 points at the printed 9 t", () => {
    const bushwacker = built("BSW-X1");
    expect(armorTons(bushwacker)).toBe(9);
    expect(armorPointsForTons(bushwacker, 9)).toBe(161); // 9 x 16 x 1.12 = 161.28
    expect(runChecks(bushwacker, catalog).filter((f) => f.check === "armor" && f.level !== "note")).toEqual([]);
  });

  it("keeps the current edition's own rounding: the Uller's 77 Clan points weigh 4.5 t in Total Warfare, and 4 t buys 76 points", () => {
    const record = bipedRecord({ editionId: "total-warfare", armor: { CT: { front: 40 }, LT: { front: 37 } } });
    record.chassis = { ...record.chassis, armorType: "ferro-fibrous-clan" };
    expect(armorTons(record)).toBe(4.5);
    expect(armorPointsForTons(record, 4)).toBe(76); // 76.8, a part point lost
  });
});
