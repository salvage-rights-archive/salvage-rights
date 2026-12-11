// Scope C: mobile structures (Tactical Operations: Advanced Units & Equipment pp. 75-86). The structures are made up except the three the book itself works through (pp. 76-85: Nicholai's
// hangar freighter, Paul's airbase and Raymond's DropShip mover), whose figures are reproduced here. Each test names its page.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { MOBILE_MOTIVES, MOBILE_POWER, MOBILE_TYPES } from "../../data/mobile-structure";
import { amplifierTons, armorTons, buildingTally, capacity, crewTally, hexLoads, itemFacts, turretTons, weaponLimit } from "./construct";
import { mount, mobileStructure } from "./fixtures";
import { isQuarter, mobileCapacity, mobileSpeedFactor, mobileSystems } from "./mobile";
import { compactShape } from "./layout";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** Nicholai's super-freighter (pp. 76-84): Inner Sphere Hardened Hangar, CF 75, 20 hexes, 14 levels, naval surface, internal combustion at 1.25 MP, a 7,000 km range. */
const freighter = (extra: Partial<NonNullable<NonNullable<Parameters<typeof mobileStructure>[0]["mobile"]>>> = {}) => {
  const hexes = compactShape(20);
  return { hexes, record: mobileStructure({ classification: "hangar", type: "hardened", cf: 75, levels: 14, hexes: 20, motive: "naval", power: "ice", mp: 1.25, mobile: { rangeKm: 7000, ...extra } }) };
};
/** Paul's airbase (pp. 77-85): Heavy Building, CF 90, 10 hexes, 5 levels, VTOL, fusion at 4 MP. */
const airbase = () => mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 5, hexes: 10, motive: "air", power: "fusion", mp: 4 });
/** Raymond's DropShip mover (pp. 76-85): Inner Sphere Hardened Fortress, CF 150, 19 hexes, 4 levels, ground, fusion at 2 MP, sealed, 2 tons of armor a hex. */
const mover = () => mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, armor: 32, mobile: { sealed: true } });

describe("the tables as printed (TO:AUE pp. 76, 78, 80)", () => {
  it("has the Mobile Structure Types Table (p. 76), the Power System Weight Multipliers (p. 78), the Motive System Weight Multipliers and most MP of each motive type (p. 78), and the Base Crew Minimum per hex by class and motive type (p. 80)", () => {
    {
      // has the Mobile Structure Types Table: sizes, CF bands and the motive types each structure may have (p. 76)
      const hangar = MOBILE_TYPES.find((c) => c.id === "hangar");
      expect(hangar?.types.light).toEqual({ cf: [1, 8], maxHexes: 10, maxLevels: 7 });
      expect(hangar?.types.medium).toEqual({ cf: [9, 20], maxHexes: 14, maxLevels: 10 });
      expect(hangar?.types.heavy).toEqual({ cf: [21, 45], maxHexes: 18, maxLevels: 13 });
      expect(hangar?.types.hardened).toEqual({ cf: [46, 75], maxHexes: 20, maxLevels: 14 });
      const building = MOBILE_TYPES.find((c) => c.id === "standard");
      expect(building?.types.heavy).toEqual({ cf: [41, 90], maxHexes: 10, maxLevels: 10 });
      expect(building?.types.hardened).toBeUndefined();
      const fortress = MOBILE_TYPES.find((c) => c.id === "fortress");
      expect(fortress?.types.hardened).toEqual({ cf: [91, 150], maxHexes: 20, maxLevels: 30 });
      expect(fortress?.motives).not.toContain("air");
    }
    {
      // has the Power System Weight Multipliers by tech base and motive type (p. 78)
      const row = (id: string) => MOBILE_POWER.find((p) => p.id === id);
      expect(row("steam")?.multiplier["inner-sphere"]).toEqual({ ground: 6, air: 6, naval: 6, submersible: 7 });
      expect(row("steam")?.multiplier.clan).toEqual({ ground: 7, air: 7, naval: 7, submersible: 8 });
      expect(row("ice")?.multiplier["inner-sphere"]).toEqual({ ground: 3, air: 3, naval: 3, submersible: 3.2 });
      expect(row("fuel-cell")?.multiplier["inner-sphere"]).toEqual({ ground: 4, air: 4.4, naval: 4, submersible: 5 });
      expect(row("fuel-cell")?.multiplier.clan).toEqual({ ground: 4, air: 4.2, naval: 4, submersible: 4.4 });
      expect(row("fission")?.multiplier.clan).toEqual({ ground: 4, air: 4, naval: 4, submersible: 4 });
      expect(row("fusion")?.multiplier["inner-sphere"]).toEqual({ ground: 2, air: 2, naval: 2, submersible: 2.2 });
      expect(row("fusion")?.multiplier.clan).toEqual({ ground: 1.8, air: 1.8, naval: 1.8, submersible: 2 });
      expect([row("steam"), row("ice"), row("fuel-cell"), row("fission"), row("fusion")].map((p) => p?.fuelPer100Km)).toEqual([0.04, 0.02, 0.02, undefined, undefined]);
    }
    {
      // has the Motive System Weight Multipliers and the most MP of each motive type (p. 78)
      expect(MOBILE_MOTIVES.map((m) => [m.id, m.maxMp, m.multiplier["inner-sphere"], m.multiplier.clan])).toEqual([
        ["ground", 2, 4, 3.5],
        ["air", 4, 5, 4],
        ["naval", 3, 2, 1.8],
        ["submersible", 4, 3.5, 3.5],
      ]);
    }
    {
      // has the Base Crew Minimum per hex by class and motive type (p. 80)
      expect(MOBILE_MOTIVES.map((m) => m.crewPerHex)).toEqual([
        { hangar: 2, standard: 3, fortress: 4 },
        { hangar: 3, standard: 4, fortress: null },
        { hangar: 2, standard: 3, fortress: 5 },
        { hangar: 3, standard: 4, fortress: 6 },
      ]);
    }
  });
});

describe("internal weight capacity per hex (pp. 77, 79)", () => {
  it("gives the internal weight capacity per hex: CF times levels for a building or fortress, tripled for a hangar but at most 300 tons for each four levels or part of four, with no heavy-metal or other building option taken into account (pp. 77, 79)", () => {
    {
      // is CF times levels for a building or fortress: Paul's 450 tons (CF 90, 5 levels) and Raymond's 600 (CF 150, 4 levels)
      expect(capacity(airbase())).toBe(450);
      expect(capacity(mover())).toBe(600);
    }
    {
      // is tripled for a hangar but at most 300 tons for each four levels or part of four: Nicholai's 14 levels give 1,200
      expect(capacity(freighter({ rangeKm: 0 }).record)).toBe(1200);
      expect(mobileCapacity("hangar", 8, 1)).toBe(24);
      expect(mobileCapacity("hangar", 75, 3)).toBe(300);
      expect(mobileCapacity("hangar", 75, 4)).toBe(300);
      expect(mobileCapacity("hangar", 75, 5)).toBe(600);
    }
    {
      // takes no heavy-metal or other building option into account (not mobile structure rules)
      const r = mover();
      if (r.structure) r.structure.options = ["heavy-metal"];
      expect(capacity(r)).toBe(600);
    }
  });
});

describe("power, motive and fuel weights (pp. 78-80), the book's three worked designs", () => {
  it("works Nicholai's power and motive systems, fuel, and linkages (pp. 79-81)", () => {
    {
      // Nicholai: the internal combustion system weighs 1,050 tons and the motive system 168; a hex carries 52.5 and 8.5, leaving 1,139 (p. 79)
      const sys = mobileSystems(freighter().record);
      expect(sys).toMatchObject({ powerMultiplier: 3, motiveMultiplier: 2, structureMultiplier: 0.3, powerTons: 1050, motiveTons: 168, powerPerHex: 52.5, motivePerHex: 8.5 });
      const loads = hexLoads(freighter({ rangeKm: 0 }).record, catalog);
      expect(loads.filter((l) => l.left === 1139)).toHaveLength(20);
    }
    {
      // Nicholai: 7,000 km of internal combustion fuel is 1,470 tons; split over two hexes (735 each) those hexes hold 404 tons (p. 80)
      const { record, hexes } = freighter({ fuelHexes: [compactShape(20)[0] ?? "", compactShape(20)[1] ?? ""] });
      expect(mobileSystems(record)?.fuelTons).toBe(1470);
      const loads = hexLoads(record, catalog);
      expect(loads.filter((l) => l.left === 404).map((l) => l.hex)).toEqual([hexes[0], hexes[1]]);
      expect(loads.filter((l) => l.left === 1139)).toHaveLength(18);
    }
    {
      // Nicholai: two linkage systems of 38 tons each (CF 75 x 0.5, rounded up) leave 1,101 in their hexes (p. 81)
      const hexes = compactShape(20);
      const last = hexes.slice(-2);
      const { record } = freighter({ rangeKm: 0, linkages: last });
      expect(mobileSystems(record)?.linkageTons).toBe(38);
      const loads = hexLoads(record, catalog);
      expect(loads.filter((l) => l.left === 1101).map((l) => l.hex)).toEqual(last);
    }
  });
  it("works Paul's and Raymond's systems (pp. 79-82), armor tons by the 16 points, and a Clan structure's columns (p. 78)", () => {
    {
      // Paul: the fusion system weighs 400 tons and the VTOL motive system 125; a hex carries 40 and 12.5, leaving 397.5, and fusion needs no fuel (pp. 79-80)
      const sys = mobileSystems(airbase());
      expect(sys).toMatchObject({ powerTons: 400, motiveTons: 125, powerPerHex: 40, motivePerHex: 12.5, fuelTons: 0 });
      expect(hexLoads(airbase(), catalog).every((l) => l.left === 397.5)).toBe(true);
    }
    {
      // Raymond: fusion and tracks at 2 MP weigh 304 tons each, 16 a hex, leaving 568; sealing takes 60 (508); 2 tons of armor 506 (pp. 79, 81-82)
      const sys = mobileSystems(mover());
      expect(sys).toMatchObject({ powerTons: 304, motiveTons: 304, powerPerHex: 16, motivePerHex: 16, sealingPerHex: 60 });
      const bare = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2 });
      expect(hexLoads(bare, catalog)[0]?.left).toBe(568);
      const sealed = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, mobile: { sealed: true } });
      expect(hexLoads(sealed, catalog)[0]?.left).toBe(508);
      expect(hexLoads(mover(), catalog)[0]?.left).toBe(506);
    }
    {
      // armor: every 16 points or fraction of them on a hex takes a ton, 20 for a Clan structure, and the points need not be whole tons (p. 82)
      const r = mover();
      if (r.structure) r.structure.armor = 17;
      expect(armorTons(r)).toBe(2);
      if (r.structure) r.structure.armor = 16;
      expect(armorTons(r)).toBe(1);
      const clan = mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 4, hexes: 4, motive: "ground", power: "fusion", mp: 1, armor: 21, techBase: "clan" });
      expect(armorTons(clan)).toBe(2);
    }
    {
      // a Clan structure uses the Clan columns: fusion 1.8 and tracks 3.5 (p. 78)
      const r = mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, techBase: "clan" });
      expect(mobileSystems(r)).toMatchObject({ powerTons: Math.ceil(19 * 4 * 2 * 1.8), motiveTons: Math.ceil(19 * 4 * 3.5) });
    }
  });
  it("rounds fuel up to a ton, gives a submersible its sealing already (p. 81), and shares fuel as evenly as it can in whole tons (p. 80)", () => {
    {
      // the fuel rounds up to a ton: a 520-ton fuel cell system for 1,000 km needs 104 tons (p. 79)
      // 1,000 km is 10 hundreds, 2 percent of the power system's weight each.
      const r = mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 2, hexes: 10, motive: "ground", power: "fuel-cell", mp: 1, mobile: { rangeKm: 1000 } });
      const sys = mobileSystems(r);
      expect(sys?.powerTons).toBe(80);
      expect(sys?.fuelTons).toBe(Math.ceil(80 * 0.02 * 10));
    }
    {
      // a submersible has its sealing already, so a sealing weight is not added to it (p. 81)
      const r = mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 2, hexes: 4, motive: "submersible", power: "fusion", mp: 1, mobile: { sealed: true } });
      expect(mobileSystems(r)?.sealingPerHex).toBe(0);
    }
    {
      // shares fuel as evenly as it can in whole tons, the first hexes taking the remainder (p. 80)
      const r = mobileStructure({ classification: "hangar", type: "light", cf: 8, levels: 2, hexes: 3, motive: "ground", power: "steam", mp: 1, mobile: { rangeKm: 500 } });
      const sys = mobileSystems(r);
      expect(sys?.fuelTons).toBe(Math.ceil((500 / 100) * 0.04 * (sys?.powerTons ?? 0)));
      expect(sys?.fuelByHex.reduce((a, b) => a + b, 0)).toBe(sys?.fuelTons);
      expect(Math.max(...(sys?.fuelByHex ?? [0])) - Math.min(...(sys?.fuelByHex ?? [0]))).toBeLessThanOrEqual(1);
    }
  });
});

describe("the whole weight tally of a mobile structure", () => {
  it("counts the power system, motive system, fuel, sealing and linkage against the capacity", () => {
    const t = buildingTally(mover(), catalog);
    expect(t.lines.find((l) => l.label === "Power system")?.tons).toBe(304);
    expect(t.lines.find((l) => l.label === "Motive system")?.tons).toBe(304);
    expect(t.lines.find((l) => l.label === "Environmental sealing")?.tons).toBe(60 * 19);
    expect(t.lines.find((l) => l.label === "Armor")?.tons).toBe(2 * 19);
    expect(t.capacity).toBe(600 * 19);
    expect(t.left).toBe(19 * 506);
  });
});

describe("crew (p. 80, the Minimum Crew Table)", () => {
  it("works the crew of Nicholai, Paul and Raymond and Nicholai's linkages (pp. 80-81)", () => {
    {
      // Nicholai: 2 per hex on 20 hexes and 4 officers make 44
      expect(crewTally(freighter({ rangeKm: 0 }).record, catalog)).toEqual({ nonGunners: 40, gunners: 0, officers: 4, minimum: 44 });
    }
    {
      // Paul: 4 per hex on 10 hexes and 4 officers make 44
      expect(crewTally(airbase(), catalog)).toEqual({ nonGunners: 40, gunners: 0, officers: 4, minimum: 44 });
    }
    {
      // Raymond: 4 per hex on 19 hexes, 76, and 8 officers (7.6 rounded up) make 84
      expect(crewTally(mover(), catalog)).toEqual({ nonGunners: 76, gunners: 0, officers: 8, minimum: 84 });
    }
    {
      // Nicholai's two linkages add 8 crew, 48 in all, and 5 officers (p. 81)
      const { record } = freighter({ rangeKm: 0, linkages: compactShape(20).slice(-2) });
      expect(crewTally(record, catalog)).toMatchObject({ nonGunners: 48, officers: 5, minimum: 53 });
    }
  });
  it("a Medium weapon is a gunner and a Heavy weapon its tons over five, rounded up; a field kitchen, MASH and mobile field base add crew; the officers follow the total", () => {
    const r = mobileStructure({
      classification: "fortress",
      type: "heavy",
      cf: 90,
      levels: 3,
      hexes: 4,
      motive: "ground",
      power: "fusion",
      mp: 1,
      mounts: [mount("er-large-laser-is", { location: compactShape(4)[0] ?? "" }), mount("field-kitchen-is", { location: compactShape(4)[0] ?? "" }), mount("mobile-field-base-is", { location: compactShape(4)[0] ?? "" })],
    });
    // 4 per hex x 4 hexes = 16, a kitchen 3, a field base 5: 24 non-gunners; an ER large laser (5 tons) needs 1 gunner.
    const c = crewTally(r, catalog);
    expect(c).toMatchObject({ nonGunners: 24, gunners: 1 });
    expect(c.officers).toBe(Math.ceil(25 / 10));
  });
});

describe("weapons the page limits (p. 82)", () => {
  it("starts a Heavy weapon on a mobile structure at half a ton, limits a fortress hex's Heavy weapons by CF over 10 a level, sizes power amplifiers and a turret (pp. 82-83, 85)", () => {
    {
      // a Heavy weapon on a mobile structure starts at half a ton, not the quarter ton of a building (p. 82; TO:AR p. 129)
      const mg = mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 3, hexes: 2, motive: "ground", power: "fusion", mp: 1, techBase: "clan", mounts: [mount("machine-gun-clan", { location: compactShape(2)[0] ?? "" })] });
      const f = itemFacts(mg.mounts[0] as NonNullable<(typeof mg.mounts)[number]>, mg, catalog);
      expect(f.tons).toBe(0.25);
      expect(f.heavy).toBe(false);
      const laser = { ...mg, mounts: [mount("medium-laser-is", { location: compactShape(2)[0] ?? "" })] };
      expect(itemFacts(laser.mounts[0] as NonNullable<(typeof laser.mounts)[number]>, laser, catalog).heavy).toBe(true);
    }
    {
      // a fortress hex carries Heavy weapons up to its CF over 10 for each level (p. 82)
      expect(weaponLimit(mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 3, hexes: 2, motive: "ground", power: "fusion", mp: 1 }))).toBe(27);
    }
    {
      // power amplifiers are a tenth of the energy weapons in the hex, rounded up to the half ton, where the power is not fission or fusion (p. 83)
      const at = compactShape(2)[0] ?? "";
      const lasers = (power: "ice" | "fusion") => mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 3, hexes: 2, motive: "ground", power, mp: 1, mounts: [mount("er-large-laser-is", { location: at }), mount("er-large-laser-is", { location: at })] });
      expect(amplifierTons(lasers("ice"), catalog)).toBe(1);
      expect(amplifierTons(lasers("fusion"), catalog)).toBe(0);
    }
    {
      // a turret weighs a tenth of what it holds, up to the half ton: three searchlights' turret rounds 0.05 to 0.5 (pp. 83, 85)
      const at = compactShape(2)[0] ?? "";
      const r = mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 3, hexes: 2, motive: "air", power: "fusion", mp: 1, mounts: [mount("searchlight-is", { location: at, turret: true, level: 2 })] });
      expect(turretTons(r, catalog)).toBe(0.5);
    }
  });
});

describe("speed factor and quarter MP (pp. 78, 191)", () => {
  it("takes the TechManual speed factor table for whole MP and its formula for a quarter point, and buys MP in quarter points", () => {
    {
      // takes the TechManual table for whole MP and its formula for a quarter point
      expect(mobileSpeedFactor(2)).toBe(0.65);
      expect(mobileSpeedFactor(4)).toBe(0.88);
      expect(mobileSpeedFactor(1.25)).toBe(Math.round((1 + (1.25 - 5) / 10) ** 1.2 * 100) / 100);
      expect(mobileSpeedFactor(1.25)).toBeGreaterThan(mobileSpeedFactor(1));
      expect(mobileSpeedFactor(1.25)).toBeLessThan(mobileSpeedFactor(2));
    }
    {
      // buys MP in quarter points
      expect([0.25, 1.25, 2].map(isQuarter)).toEqual([true, true, true]);
      expect([0.3, 1.1].map(isQuarter)).toEqual([false, false]);
    }
  });
});
