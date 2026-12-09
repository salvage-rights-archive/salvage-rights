import { describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import { battleValue } from "./bv";
import { unitCost } from "./cost";
import { MUNITION_PRICE } from "../data/cost";
import { mordelBiped, mordelWith } from "./fixtures";
import { fromMordel } from "./mordel";

// Equipment the Core Rulebook (2026, first printing, printed pp. 188-254) brings that the other books do not carry.
const catalog = await loadCatalog();
const entry = (id: number, name: string, location: string, slots: number) => ({ id, name, location, technology: "Inner Sphere", slots, associated_id: null });
const bodyWith = (equipment: unknown[]) => mordelWith(mordelBiped(), { equipment });
function load(equipment: unknown[]) {
  const result = fromMordel(bodyWith(equipment), catalog, "bcr-tm", "2026-11-27T10:00:00.000Z", () => "crb-1");
  if (!result.ok) throw new Error(result.message);
  return result.record;
}

describe("heavy plasma rifle (Core Rulebook printed pp. 189, 248)", () => {
  it("holds the book's figures, and Mordel's names reach the weapon and its ammunition", () => {
    // The Battle Value is printed (the errata's Battle Value Update), so only the price carries the inferred mark.
    expect(catalog.byId("heavy-plasma-rifle-is")).toMatchObject({ tons: 9, slots: 3, heat: 12, damage: "12", range: [0, 4, 8, 12], type: "AI, DE, H", costInferred: true });
    expect(catalog.byId("heavy-plasma-rifle-is")?.bvInferred).toBeUndefined();
    expect(catalog.match("Heavy Plasma Rifle", "inner-sphere")?.id).toBe("heavy-plasma-rifle-is");
    expect(catalog.byId("ammo-heavy-plasma-rifle-is")?.shotsPerTon).toBe(8);
  });

  it("adds its Battle Value and price to a unit that carries it, ammunition included", () => {
    const without = load([entry(1, "Medium Laser", "LA", 1)]);
    const withRifle = load([entry(1, "Medium Laser", "LA", 1), entry(2, "Heavy Plasma Rifle", "RA", 3), entry(3, "Heavy Plasma Rifle (Ammo 8)", "LT", 1)]);
    expect(withRifle.mounts.filter((m) => m.equipmentId?.includes("heavy-plasma-rifle")).map((m) => m.equipmentId)).toEqual(["heavy-plasma-rifle-is", "ammo-heavy-plasma-rifle-is"]);
    expect(battleValue(withRifle, catalog).total).toBeGreaterThan(battleValue(without, catalog).total);
    const priced = unitCost(withRifle, catalog);
    expect(priced.unpriced).toEqual([]);
    expect(priced.lines.some((l) => l.cost === 320_000)).toBe(true);
  });
});

describe("plasma rifle Battle Values (Core Rulebook Errata v0.2, Battle Value Update, printed p. 1, replacing v0.1)", () => {
  const offense = (name: string, ammo: string) => {
    const record = load([entry(1, name, "RA", 3), entry(2, ammo, "LT", 1)]);
    const bv = battleValue(record, catalog);
    return { weapon: bv.offensive.weapons.map((w) => w.unmodifiedBv), ammunition: bv.offensive.ammunition, unvalued: bv.unvalued.map((u) => u.name) };
  };
  it("values the heavy plasma rifle at 246 and a ton of its ammunition at 31", () => {
    expect(offense("Heavy Plasma Rifle", "Heavy Plasma Rifle (Ammo 8)")).toEqual({ weapon: [246], ammunition: 31, unvalued: [] });
  });
  it("values the light plasma rifle at 112 and a ton of its ammunition at 14", () => {
    expect(offense("Light Plasma Rifle", "Light Plasma Rifle (Ammo 20)")).toEqual({ weapon: [112], ammunition: 14, unvalued: [] });
  });
});

describe("Arrow IV ammunition (Core Rulebook printed p. 190; Tactical Operations: AUE printed pp. 226-227)", () => {
  it("is a Homing and a Non-Homing round: the old id is the Non-Homing one, Mordel's bin tags reach the right row, each has its own price", () => {
    const record = load([entry(1, "Arrow IV System", "RT", 15), entry(2, "Arrow IV System (Ammo 5) [Homing]", "LT", 1), entry(3, "Arrow IV System (Ammo 5) [Non-Homing]", "LT", 1)]);
    expect(record.mounts.filter((m) => m.equipmentId?.startsWith("ammo-arrow")).map((m) => m.equipmentId)).toEqual(["ammo-arrow-iv-homing-is", "ammo-arrow-iv-is"]);
    expect(catalog.byId("ammo-arrow-iv-is")?.availability).toEqual([{ from: 3044 }]);
    expect(catalog.byId("ammo-arrow-iv-homing-is")?.availability).toEqual([{ from: 2600, to: 2830 }, { from: 3045 }]);
    expect([MUNITION_PRICE.rows["ammo-arrow-iv-homing"], MUNITION_PRICE.rows["ammo-arrow-iv"]]).toEqual([{ perTon: 15_000 }, { perTon: 10_000 }]);
  });
});

describe("where the Core Rulebook differs from an older book", () => {
  it("takes the Beagle probe at two slots under the Core Rulebook too: its table prints 1 (p. 250), the errata thread reports 2 (owner ruling 2026-12-07)", () => {
    expect(catalog.rowFor("beagle-active-probe-is", "bcr-tm")?.slots).toBe(2);
    expect(catalog.rowFor("beagle-active-probe-is", "total-warfare")?.slots).toBe(2);
  });

  it("gives the Inferno-IV munition to the Clans, which Tactical Operations: AUE keeps Inner Sphere", () => {
    expect(catalog.byId("ammo-inferno-iv-clan")).toMatchObject({ techBase: "clan", yearsInferred: true });
  });
});
