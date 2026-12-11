// Buildings under the older editions: CityTech (1986) with the Second Edition, the Manual (1987) and the Compendium (1990). Each figure is the book's own and is read on the page
// image; the buildings here are made up for the test.
import { beforeAll, describe, expect, it } from "vitest";
import { LEGACY_BUILDING_BOOKS, LEGACY_BUILDING_EDITIONS, isLegacyBuildingEdition } from "../../data/building-legacy";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import type { BuildingRecord } from "./building";
import { mount } from "./fixtures";
import { checkLegacyBuilding, classifyCf, designOf, describeLegacy, fitLegacy, legacyCost, legacyTally, newLegacyBuilding, ratingFor, setDesign, setLegacyEdition, turretArmorPoints } from "./legacy";
import { withDefaults } from "./normal";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A medium Manual building of two hexes: two large lasers in a turret, two tons of turret armor, sixteen heat sinks. */
function laserNest(edition: "manual-1987" | "compendium-1990" = "manual-1987"): BuildingRecord {
  const r = newLegacyBuilding({ id: "nest", editionId: edition, chassis: "Test Nest", model: "A", emplacement: true, cf: 40, hexes: 2, levels: 1 });
  r.mounts = [mount("large-laser-is", { turret: true }), mount("large-laser-is", { turret: true })];
  setDesign(r, { engine: "fusion", sinks: 16, turretArmorTons: 2 });
  return r;
}

describe("what each book prints", () => {
  it("covers the three editions and no other, gives all three the same four types, movement costs and modifiers (CityTech p. 27, the Manual p. 31, the Compendium p. 37)", () => {
    {
      // covers the three editions and no other
      expect(LEGACY_BUILDING_EDITIONS).toEqual(["second-edition", "manual-1987", "compendium-1990"]);
      expect(isLegacyBuildingEdition("rules-of-warfare")).toBe(false);
      expect(isLegacyBuildingEdition("third-edition")).toBe(false);
      expect(isLegacyBuildingEdition("master-rules-1998")).toBe(false);
    }
    {
      // gives all three the same four types, movement costs and modifiers (CityTech p. 27, the Manual p. 31, the Compendium p. 37)
      for (const id of LEGACY_BUILDING_EDITIONS) {
        const rows = LEGACY_BUILDING_BOOKS[id].types.map((t) => [t.id, t.start, t.mp, t.piloting, t.fire]);
        expect(rows, id).toEqual([["light", 15, 2, 0, 0], ["medium", 40, 3, 1, 1], ["heavy", 90, 4, 2, 2], ["hardened", 120, 5, 5, 3]]);
      }
    }
  });
});
  it("prints bands only in the Manual and the Compendium, and construction only there too; sorts a CF into its type at the band edges", () => {
    {
      // prints bands only in the Manual and the Compendium, and construction only there too
      expect(LEGACY_BUILDING_BOOKS["second-edition"].types.every((t) => t.band === undefined)).toBe(true);
      expect(LEGACY_BUILDING_BOOKS["second-edition"].construction).toBeUndefined();
      expect(LEGACY_BUILDING_BOOKS["manual-1987"].types.map((t) => t.band)).toEqual([[1, 15], [16, 40], [41, 90], [91, 150]]);
      expect(LEGACY_BUILDING_BOOKS["compendium-1990"].construction?.basement).toBe(2);
      expect(LEGACY_BUILDING_BOOKS["manual-1987"].construction?.basement).toBe(1);
    }
    {
      // sorts a CF into its type at the band edges
      const book = LEGACY_BUILDING_BOOKS["compendium-1990"];
      expect([1, 15, 16, 40, 41, 90, 91, 150].map((cf) => classifyCf(book, cf))).toEqual(["light", "light", "medium", "medium", "heavy", "heavy", "hardened", "hardened"]);
    }
  });

describe("CityTech and the Second Edition", () => {
  it("takes the type's starting CF and holds a record to it; prints no construction, no tally and no cost, and says so", () => {
    {
      // takes the type's starting CF and holds a record to it
      const r = newLegacyBuilding({ id: "c", editionId: "second-edition", chassis: "Depot", model: "", type: "heavy" });
      expect([r.structure?.type, r.structure?.cf]).toEqual(["heavy", 90]);
      r.structure!.cf = 70;
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "cf" && f.level === "warning")).toBe(true);
      fitLegacy(r);
      expect(r.structure?.cf).toBe(90);
      expect(checkLegacyBuilding(r, catalog).filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // prints no construction, no tally and no cost, and says so
      const r = newLegacyBuilding({ id: "c", editionId: "second-edition", chassis: "Depot", model: "", emplacement: true });
      expect(legacyTally(r, catalog)).toBeUndefined();
      expect(legacyCost(r, catalog)).toBeUndefined();
      expect(checkLegacyBuilding(r, catalog).find((f) => f.check === "scope")?.message).toMatch(/does not print a construction chapter/);
    }
  });
});
  it("asks for an energy source for an energy weapon and rounds for a weapon that fires ammunition (p. 39), and offers only the 1985 and CityTech weapons", () => {
    {
      // asks for an energy source for an energy weapon and rounds for a weapon that fires ammunition (p. 39)
      const r = newLegacyBuilding({ id: "c", editionId: "second-edition", chassis: "Depot", model: "", emplacement: true });
      r.mounts = [mount("medium-laser-is", { turret: true }), mount("srm-4-is")];
      const found = checkLegacyBuilding(r, catalog);
      expect(found.find((f) => f.check === "power")?.cite).toBe("CityTech p. 39");
      expect(found.find((f) => f.check === "ammo")?.message).toMatch(/SRM 4 fires ammunition/);
      r.mounts.push(mount("ammo-srm-4-is"));
      setDesign(r, { engine: "ice" });
      expect(checkLegacyBuilding(r, catalog).filter((f) => f.check === "power" || f.check === "ammo")).toEqual([]);
    }
    {
      // offers only the 1985 and CityTech weapons: an LB 10-X is refused
      const r = newLegacyBuilding({ id: "c", editionId: "second-edition", chassis: "Depot", model: "", emplacement: true });
      r.mounts = [mount("lb-10-x-ac-is")];
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "equipment" && f.level === "error")).toBe(true);
    }
  });

describe("the Manual's construction (pp. 83-84, cost p. 86)", () => {
  it("works the structure, the walls, the turret and the power plant, fits its 41.75 tons within the 80 its two hexes carry, and is over its capacity on one hex, and says so with the page", () => {
    {
      // works the structure, the walls, the turret and the power plant
      const t = legacyTally(laserNest(), catalog)!;
      // (1 level x 2 hexes x CF 40) / 10 = 8; the walls CF / 3 rounded up = 14; two large lasers weigh 10 and fill the turret, which weighs a tenth of them.
      expect([t.structureTons, t.wallTons, t.weaponTons, t.turretTons, t.turretArmorTons]).toEqual([8, 14, 10, 1, 2]);
      // 10 tons of energy weapons is rating 10, the table's least; a fusion plant of it weighs 0.5 and its shielding half of that.
      expect([t.plant?.rating, t.plant?.tons, t.energyTons, t.heat]).toEqual([10, 0.5, 10, 16]);
      // Sixteen sinks, ten of them the plant's, leave six to weigh.
      expect(t.total).toBe(8 + 14 + 2 + 10 + 1 + 0.5 + 0.25 + 6);
      // The owner reads the Manual's "CF tons" per hex, as the Compendium states it (2026-12-10): 2 hexes x CF 40.
      expect(t.capacity).toBe(80);
      expect(t.capacityOurReading).toMatch(/per hex/);
    }
    {
      // fits its 41.75 tons within the 80 its two hexes carry
      const found = checkLegacyBuilding(laserNest(), catalog);
      expect(found.find((f) => f.check === "weight")).toBeUndefined();
    }
    {
      // is over its capacity on one hex, and says so with the page
      const r = laserNest();
      if (r.structure) r.structure.hexes = r.structure.hexes.slice(0, 1);
      // One hex: structure 4, walls 14, turret armor 2, lasers 10, turret 1, plant 0.75, and 20 sinks over the free ten = 51.75 against 40.
      setDesign(r, { engine: "fusion", sinks: 30, turretArmorTons: 2 });
      const found = checkLegacyBuilding(r, catalog);
      expect(found.find((f) => f.check === "weight")?.message).toMatch(/against the 40/);
      expect(found.find((f) => f.check === "weight")?.cite).toBe("The BattleTech Manual p. 83");
    }
  });

  it("prices the chart's lines (owner's reading), and makes an internal combustion plant twice as heavy, with amplifiers and every sink paid for", () => {
    {
      // prices the chart's lines, the power plant at the building's CF and the armor on its tonnage (owner's reading)
      const cost = legacyCost(laserNest(), catalog)!;
      const by = Object.fromEntries(cost.lines.map((l) => [l.label, l.cost]));
      expect(by["Internal structure"]).toBe(80_000);
      expect(by["Power plant"]).toBeCloseTo((5_000 * 10 * 40) / 75, 6);
      expect(by["Heat sinks"]).toBe(12_000);
      // Walls 14 t + turret armor 2 t.
      expect(by["Armor"]).toBe(10_000 * (14 + 2));
      expect(by["Turret"]).toBe(5_000);
      expect(by["Large Laser"]).toBe(100_000);
      const sum = 80_000 + (5_000 * 10 * 40) / 75 + 12_000 + 160_000 + 5_000 + 200_000;
      expect(cost.total).toBeCloseTo(sum * (1 + 40 / 150), 1);
      expect(cost.notes.join(" ")).toMatch(/CF \+ Turret armor/);
      expect(cost.lines[0]?.cite).toEqual({ book: "The BattleTech Manual", page: 86 });
    }
    {
      // makes an internal combustion plant twice as heavy, with amplifiers and every sink paid for
      const r = laserNest();
      setDesign(r, { engine: "ice", sinks: 16, turretArmorTons: 2 });
      const t = legacyTally(r, catalog)!;
      expect([t.plant?.tons, t.amplifierTons]).toEqual([1, 1]);
      // No shielding with internal combustion, and all sixteen sinks weigh.
      expect(t.lines.some((l) => l.label === "Fusion shielding")).toBe(false);
      expect(legacyCost(r, catalog)!.lines.find((l) => l.label === "Heat sinks")?.cost).toBe(32_000);
    }
  });
  it("has no power plant for a building with no turret and no energy weapon, and holds CF, levels, hexes and basement to the printed limits", () => {
    {
      // has no power plant for a building with no turret and no energy weapon, and one of rating 10 for a turret alone
      const r = newLegacyBuilding({ id: "p", editionId: "manual-1987", chassis: "Post", model: "", cf: 20 });
      r.mounts = [mount("machine-gun-is", { turret: true }), mount("ammo-machine-gun-is")];
      expect(legacyTally(r, catalog)?.plant?.rating).toBe(10);
      r.mounts = [mount("machine-gun-is"), mount("ammo-machine-gun-is")];
      expect(legacyTally(r, catalog)?.plant).toBeUndefined();
    }
    {
      // holds CF, levels, hexes and basement to the printed limits
      const r = laserNest();
      r.structure!.cf = 151;
      r.structure!.levels = 5;
      r.structure!.hexes = ["0.0,0.0,0.0", "1.0,-1.0,0.0", "2.0,-2.0,0.0", "3.0,-3.0,0.0"];
      setDesign(r, { ...designOf(r), basement: 2 });
      const checks = checkLegacyBuilding(r, catalog).filter((f) => f.level === "error").map((f) => f.check);
      expect(checks).toEqual(expect.arrayContaining(["cf", "levels", "hexes", "basement"]));
      fitLegacy(r);
      expect([r.structure?.cf, r.structure?.levels, r.structure?.hexes.length, designOf(r).basement]).toEqual([150, 4, 3, 1]);
    }
  });
});
  it("asks a ton of ammunition for each missile or ballistic weapon, and sinks for the heat, and has no Clan, no ferro-fibrous and no Compendium-only weapon", () => {
    {
      // asks a ton of ammunition for each missile or ballistic weapon, and sinks for the heat
      const r = newLegacyBuilding({ id: "a", editionId: "manual-1987", chassis: "Post", model: "", cf: 60 });
      r.mounts = [mount("srm-6-is"), mount("srm-6-is")];
      setDesign(r, { engine: "fusion", sinks: 0 });
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "ammo")).toBe(true);
      r.mounts.push(mount("ammo-srm-6-is"), mount("ammo-srm-6-is"));
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "ammo")).toBe(false);
      r.mounts = [mount("medium-laser-is")];
      expect(checkLegacyBuilding(r, catalog).find((f) => f.check === "heat")?.message).toMatch(/3 heat points.*0 heat sinks/);
    }
    {
      // has no Clan, no ferro-fibrous and no Compendium-only weapon
      const r = laserNest();
      r.techBase = "clan";
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "tech")).toBe(true);
      fitLegacy(r);
      expect(r.techBase).toBe("inner-sphere");
      setDesign(r, { ...designOf(r), ferro: true });
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "armor")).toBe(true);
    }
  });

describe("the Compendium's construction (pp. 125-126, cost p. 130)", () => {
  it("supports the CF in tons for each hex, rounds the turret and the amplifiers up to a whole ton, and prices the armor on its tons and the power plant on the CF", () => {
    {
      // supports the CF in tons for each hex, and weighs its walls over all the hexes
      const t = legacyTally(laserNest("compendium-1990"), catalog)!;
      expect([t.capacity, t.wallTons, t.structureTons]).toEqual([80, 27, 8]);
      expect(checkLegacyBuilding(laserNest("compendium-1990"), catalog).filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // rounds the turret and the amplifiers up to a whole ton
      const r = laserNest("compendium-1990");
      r.mounts = [mount("medium-laser-is", { turret: true }), mount("medium-laser-is", { turret: true }), mount("medium-laser-is", { turret: true })];
      setDesign(r, { engine: "ice", sinks: 9, turretArmorTons: 0 });
      const t = legacyTally(r, catalog)!;
      expect([t.energyTons, t.turretTons, t.amplifierTons]).toEqual([3, 1, 1]);
    }
    {
      // prices the armor on its tons and the power plant on the CF
      const cost = legacyCost(laserNest("compendium-1990"), catalog)!;
      expect(cost.lines.find((l) => l.label === "Armor")?.cost).toBe(10_000 * (27 + 2));
      expect(cost.lines[0]?.cite).toEqual({ book: "The BattleTech Compendium", page: 130 });
      expect(cost.notes).toEqual([]);
    }
  });
});
  it("gives ferro-fibrous turret armor the book's factor, a half rounding down, and allows up to two basement levels", () => {
    {
      // gives ferro-fibrous turret armor the book's factor, a half rounding down
      const r = laserNest("compendium-1990");
      setDesign(r, { engine: "fusion", sinks: 16, turretArmorTons: 2.5, ferro: true });
      // 2.5 t x 16 = 40 points; x 1.12 = 44.8, nearest 45. Clan: x 1.2 = 48.
      expect(turretArmorPoints(r)).toBe(45);
      r.techBase = "clan";
      expect(turretArmorPoints(r)).toBe(48);
      setDesign(r, { engine: "fusion", sinks: 16, turretArmorTons: 0.5, ferro: true });
      r.techBase = "inner-sphere";
      // 8 points x 1.12 = 8.96 -> 9; one ton clan 16 x 1.2 = 19.2 -> 19; a .5 case: 0.5 t x 16 x 1.12.
      expect(turretArmorPoints(r)).toBe(9);
      expect(legacyCost(r, catalog)!.lines.find((l) => l.label === "Armor")?.cost).toBe(20_000 * (27 + 0.5));
    }
    {
      // allows up to two basement levels
      const r = laserNest("compendium-1990");
      r.structure!.levels = 3;
      setDesign(r, { ...designOf(r), basement: 2 });
      expect(checkLegacyBuilding(r, catalog).some((f) => f.check === "basement")).toBe(false);
    }
  });

describe("the power plant's rating", () => {
  it("is the energy weapons' tons rounded up to the Engine Table, never below 10", () => {
    expect([0, 3, 10, 11, 17, 400].map(ratingFor)).toEqual([10, 10, 10, 15, 20, 400]);
    expect(ratingFor(401)).toBeUndefined();
  });
});

describe("moving between editions and keeping records", () => {
  it("refits a record when its edition changes, and keeps what the book can still hold, and is read back from storage with its legacy block", () => {
    {
      // refits a record when its edition changes, and keeps what the book can still hold
      const r = laserNest("compendium-1990");
      r.techBase = "clan";
      r.structure!.levels = 3;
      setDesign(r, { ...designOf(r), basement: 2, ferro: true });
      setLegacyEdition(r, "manual-1987");
      expect([r.editionId, r.techBase, designOf(r).basement, designOf(r).ferro]).toEqual(["manual-1987", "inner-sphere", 1, undefined]);
      setLegacyEdition(r, "second-edition");
      expect([r.structure?.cf, r.structure?.type, r.structure?.hexes.length]).toEqual([40, "medium", 1]);
      expect(r.mounts).toHaveLength(2);
    }
    {
      // is read back from storage with its legacy block
      const back = withDefaults(JSON.parse(JSON.stringify(laserNest())))!;
      expect(designOf(back)).toEqual({ engine: "fusion", sinks: 16, turretArmorTons: 2 });
      expect(describeLegacy(back)).toBe("Gun emplacement, medium, CF 40, 2 hexes, 1 level, The BattleTech Manual (1987)");
    }
  });
});
