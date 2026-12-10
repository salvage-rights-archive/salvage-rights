// Scope B: every advanced building classification (Tactical Operations: Advanced Rules pp. 112-141, 208). Each test names its page. The buildings are made up; the figures are the book's,
// and the worked examples of pp. 127-134 are reproduced where they are numbers.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { buildingBv } from "./bv";
import { checkBuilding } from "./checks";
import type { BuildingFinding } from "./checks";
import { amplifierTons, armorTons, buildingTally, capacity, crewTally, elevatorTons, generatorFuel, generatorShares, generatorTonsFor, hexLoads, liquidCapacity, ownFuel, pintleTons, turretTons, weaponLimit } from "./construct";
import { buildingCost } from "./cost";
import { HEX, building, mount } from "./fixtures";
import { neighbour } from "./layout";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const H2 = neighbour(HEX, 2) ?? "";
const H3 = neighbour(H2, 2) ?? "";
const errors = (f: BuildingFinding[], check?: string) => f.filter((x) => x.level === "error" && (check === undefined || x.check === check));
const has = (f: BuildingFinding[], check: string, text: RegExp, level: BuildingFinding["level"] = "error") => f.some((x) => x.check === check && x.level === level && text.test(x.message));
const run = (r: ReturnType<typeof building>) => checkBuilding(r, catalog);

describe("internal weight capacity per hex (p. 127)", () => {
  it("is CF times levels for a standard building: Ryana's Medium mall building, CF 40 and 3 levels, holds 120 tons a hex (p. 128)", () => {
    expect(capacity(building({ classification: "standard", type: "medium", cf: 40, levels: 3 }))).toBe(120);
  });
  it("is CF times levels for a fortress: Tara's CF 150 buildings hold 750 and 600 tons a hex at 5 and 4 levels (p. 128)", () => {
    expect(capacity(building({ classification: "fortress", type: "hardened", cf: 150, levels: 5 }))).toBe(750);
    expect(capacity(building({ classification: "fortress", type: "hardened", cf: 150, levels: 4 }))).toBe(600);
  });
  it("is tripled for a hangar but at most 600 tons for every four levels, or part of four (p. 127)", () => {
    expect(capacity(building({ classification: "hangar", type: "medium", cf: 16, levels: 4 }))).toBe(192);
    expect(capacity(building({ classification: "hangar", type: "hardened", cf: 75, levels: 14 }))).toBe(2400);
    expect(capacity(building({ classification: "hangar", type: "hardened", cf: 75, levels: 3 }))).toBe(600);
    expect(capacity(building({ classification: "hangar", type: "light", cf: 8, levels: 1 }))).toBe(24);
  });
  it("is ten tons a level for each capital CF point of a Castles Brian (p. 127)", () => {
    expect(capacity(building({ classification: "castle-brian", type: "heavy", cf: 50, levels: 4 }))).toBe(2000);
  });
  it("is none for tents, fences and bridges (p. 127)", () => {
    expect(capacity(building({ classification: "tent", type: null, cf: 2 }))).toBe(0);
    expect(capacity(building({ classification: "fence", type: null, cf: 1, levels: 2 }))).toBe(0);
    expect(capacity(building({ classification: "bridge", type: "heavy", cf: 60 }))).toBe(0);
  });
  it("loses a quarter, rounded down, to a heavy-metal frame (p. 135) and is capped at 600 by open space (p. 137)", () => {
    expect(capacity(building({ classification: "standard", type: "heavy", cf: 41, levels: 3, options: ["heavy-metal"] }))).toBe(92);
    expect(capacity(building({ classification: "castle-brian", type: "hardened", cf: 150, levels: 2, options: ["open-space"] }))).toBe(600);
  });
});

describe("armor on every hex (p. 128)", () => {
  it("counts its tons against every hex: Tara's 9 tons a hex leaves 741 of 750, and the three-hex tally has 27 tons of armor", () => {
    const r = building({ classification: "fortress", type: "hardened", cf: 150, levels: 5, armor: 144, hexes: [HEX, H2, H3] });
    expect(armorTons(r)).toBe(9);
    const loads = hexLoads(r, catalog);
    expect(loads).toHaveLength(3);
    for (const l of loads) expect(l.capacity - l.armor).toBe(741);
    expect(buildingTally(r, catalog).lines[0]).toEqual({ label: "Armor", tons: 27 });
  });
  it("is refused to hangars, standard buildings, fences, bridges and tents, and held to the CF on a wall (p. 113, p. 128)", () => {
    for (const classification of ["hangar", "standard", "tent", "fence", "bridge"] as const) {
      const type = classification === "tent" || classification === "fence" ? null : "light";
      expect(has(run(building({ classification, type, cf: 1, armor: 16 })), "armor", /cannot carry armor/)).toBe(true);
    }
    expect(has(run(building({ classification: "wall", type: "light", cf: 10, armor: 16 })), "armor", /at most its CF/)).toBe(true);
    expect(errors(run(building({ classification: "wall", type: "medium", cf: 20, armor: 16 })), "armor")).toEqual([]);
  });
  it("is read in capital points for a Castles Brian: 500 points are 50 capital, within twice a CF of 50 (pp. 113, 128, 140)", () => {
    const r = building({ classification: "castle-brian", type: "heavy", cf: 50, levels: 4, armor: 500 });
    expect(armorTons(r)).toBe(32);
    expect(errors(run(r), "armor")).toEqual([]);
    expect(has(run(building({ classification: "castle-brian", type: "heavy", cf: 35, armor: 800 })), "armor", /twice its capital CF/)).toBe(true);
  });
});

describe("sizes and CF bands by classification and type (p. 113)", () => {
  it("holds a tent to CF 1-2, one hex and one level", () => {
    expect(has(run(building({ classification: "tent", type: null, cf: 3 })), "structure", /CF of 1 to 2/)).toBe(true);
    expect(has(run(building({ classification: "tent", type: null, cf: 2, hexes: [HEX, H2] })), "structure", /most for this type is 1/)).toBe(true);
  });
  it("holds a fence to CF 1 and 3 levels, and a wall to its type's height (no length limit)", () => {
    expect(has(run(building({ classification: "fence", type: null, cf: 1, levels: 4 })), "structure", /3/)).toBe(true);
    expect(errors(run(building({ classification: "fence", type: null, cf: 1, levels: 3, hexes: Array.from({ length: 12 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`) })), "structure")).toEqual([]);
    expect(has(run(building({ classification: "wall", type: "light", cf: 10, levels: 5 })), "structure", /most for this type is 4/)).toBe(true);
    expect(errors(run(building({ classification: "wall", type: "hardened", cf: 140, levels: 10 })), "structure")).toEqual([]);
  });
  it("holds each hangar, standard, fortress and Castles Brian type to its size", () => {
    expect(has(run(building({ classification: "standard", type: "medium", cf: 30, levels: 9 })), "structure", /most for this type is 8/)).toBe(true);
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, hexes: Array.from({ length: 11 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`) })), "structure", /most for this type is 10/)).toBe(true);
    expect(has(run(building({ classification: "fortress", type: "medium", cf: 40, levels: 16 })), "structure", /most for this type is 15/)).toBe(true);
    expect(errors(run(building({ classification: "castle-brian", type: "hardened", cf: 150, levels: 15 })), "structure")).toEqual([]);
    expect(has(run(building({ classification: "castle-brian", type: "heavy", cf: 34, levels: 1 })), "structure", /capital-scale CF of 35 to 90/)).toBe(true);
  });
  it("holds a bridge to its CF band, the rail type reaching 151-650, and gives it no size limit", () => {
    expect(errors(run(building({ classification: "bridge", type: "rail", cf: 650 })), "structure")).toEqual([]);
    expect(has(run(building({ classification: "bridge", type: "rail", cf: 100 })), "structure", /151 to 650/)).toBe(true);
  });
  it("halves the sizes of an underground subsurface building, rounded up, but not a Castles Brian's (p. 138)", () => {
    const sub = { subsurface: { environment: "underground" as const, depth: 2 } };
    expect(has(run(building({ classification: "fortress", type: "hardened", cf: 100, levels: 16, options: ["subsurface"], extra: sub })), "structure", /most for this type, built underground .*is 15/)).toBe(true);
    expect(errors(run(building({ classification: "fortress", type: "hardened", cf: 100, levels: 15, options: ["subsurface"], extra: sub })), "structure")).toEqual([]);
    expect(errors(run(building({ classification: "castle-brian", type: "hardened", cf: 100, levels: 15, options: ["subsurface"], extra: sub })), "structure")).toEqual([]);
  });
  it("wants a building to be one piece of joined hexes", () => {
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, hexes: [HEX, H3] })), "structure", /not all joined/, "warning")).toBe(true);
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, hexes: [HEX, H2, H3] })), "structure", /not all joined/, "warning")).toBe(false);
  });
});

describe("weapons by classification (p. 129)", () => {
  it("lets only hangars, standard buildings and walls mount Light and Medium weapons, six to a hex on each level", () => {
    const rifle = (level = 0, hex = HEX) => mount("inf-bow-compound-is", { level, location: hex });
    const ok = building({ classification: "standard", type: "medium", cf: 30, levels: 2, mounts: Array.from({ length: 6 }, () => rifle()) });
    expect(errors(run(ok), "weapons")).toEqual([]);
    const seven = building({ classification: "standard", type: "medium", cf: 30, levels: 2, mounts: Array.from({ length: 7 }, () => rifle()) });
    expect(has(run(seven), "weapons", /7 Light and Medium weapons/)).toBe(true);
    const twoLevels = building({ classification: "standard", type: "medium", cf: 30, levels: 2, mounts: [...Array.from({ length: 6 }, () => rifle(0)), ...Array.from({ length: 6 }, () => rifle(1))] });
    expect(errors(run(twoLevels), "weapons")).toEqual([]);
    expect(has(run(building({ classification: "gun-emplacement", type: "heavy", cf: 60, mounts: [rifle()] })), "weapons", /only hangars, standard buildings and walls/)).toBe(true);
    expect(has(run(building({ classification: "fortress", type: "heavy", cf: 60, mounts: [rifle()] })), "weapons", /only hangars, standard buildings and walls/)).toBe(true);
  });
  it("keeps Heavy weapons out of hangars, standard buildings and walls, and lets gun emplacements, fortresses and Castles Brian carry them", () => {
    const gun = () => mount("large-laser-is");
    expect(has(run(building({ classification: "standard", type: "heavy", cf: 60, mounts: [gun()] })), "weapons", /Heavy weapon/)).toBe(true);
    expect(errors(run(building({ classification: "fortress", type: "heavy", cf: 60, levels: 2, mounts: [mount("large-laser-is", { level: 1 })] })), "weapons")).toEqual([]);
  });
  it("limits a fortress hex to a tenth of its CF in Heavy weapon tons for each level (TO:AUE p. 82, by p. 129)", () => {
    const fort = (n: number) => building({ classification: "fortress", type: "medium", cf: 40, levels: 2, mounts: Array.from({ length: n }, () => mount("large-laser-is", { level: 1 })) });
    expect(weaponLimit(fort(0))).toBe(8);
    expect(has(run(fort(2)), "weapons", /8 tons; the hex has 10/)).toBe(true);
    expect(errors(run(fort(1)), "weapons")).toEqual([]);
  });
  it("does not divide a Castles Brian's capital CF: a CF 50, 2-level hex carries 100 tons (p. 129)", () => {
    const cb = building({ classification: "castle-brian", type: "heavy", cf: 50, levels: 2 });
    expect(weaponLimit(cb)).toBe(100);
  });
  it("counts the limit hex by hex", () => {
    const r = building({ classification: "gun-emplacement", type: "heavy", cf: 60, hexes: [HEX, H2], mounts: [mount("large-laser-is", { location: HEX }), mount("large-laser-is", { location: H2 })] });
    // 60 / 3 = 20 tons a hex; the second hex is a second hex, so a gun emplacement of two hexes is wrong in its own way but its weapons are fine.
    expect(errors(run(r), "weapons")).toEqual([]);
  });
  it("lets only fortresses and Castles Brian carry capital weapons, missile launchers only without fusion or fission power (p. 129, TO:AUE p. 83)", () => {
    const missile = mount("killer-whale-is", { level: 0 });
    expect(has(run(building({ classification: "gun-emplacement", type: "hardened", cf: 150, mounts: [missile] })), "weapons", /capital weapon/)).toBe(true);
    const nac = mount("nac-10-is");
    expect(has(run(building({ classification: "fortress", type: "hardened", cf: 150, levels: 20, mounts: [nac] })), "weapons", /not a capital missile launcher/)).toBe(true);
    const withPower = building({ classification: "fortress", type: "hardened", cf: 150, levels: 20, mounts: [mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 20 }), nac] });
    expect(has(run(withPower), "weapons", /not a capital missile launcher/)).toBe(false);
    expect(errors(run(building({ classification: "fortress", type: "hardened", cf: 150, levels: 20, mounts: [missile] })), "weapons")).toEqual([]);
  });
  it("adds a tenth to a non-missile capital weapon's weight for fire control with fission or fusion power, and shares a weapon too heavy for its hex with the hexes around it (TO:AUE p. 83)", () => {
    const fusion = mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 3 });
    const r = building({ classification: "fortress", type: "heavy", cf: 90, levels: 15, hexes: [HEX, H2, H3], mounts: [fusion, mount("nac-10-is", { location: H2 })] });
    const t = buildingTally(r, catalog);
    expect(t.lines.find((l) => l.label === "Capital fire control")?.tons).toBe(200);
    const loads = hexLoads(r, catalog);
    // 2000 tons will not fit 1350; shared over three hexes, 666.67 each (plus fire control and a third of the generator).
    expect(loads.every((l) => l.left >= 0)).toBe(true);
    expect(loads.find((l) => l.hex === H2)?.equipment).toBeCloseTo(666.666667, 3);
  });
  it("allows one non-missile capital weapon to a hex and no turret or pintle with it (TO:AUE p. 83)", () => {
    const fusion = mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 20 });
    const two = building({ classification: "fortress", type: "hardened", cf: 150, levels: 30, mounts: [fusion, mount("nac-10-is"), mount("nac-10-is")] });
    expect(has(run(two), "weapons", /takes one/)).toBe(true);
    const turreted = building({ classification: "fortress", type: "hardened", cf: 150, levels: 30, mounts: [fusion, mount("nac-10-is"), mount("large-laser-is", { turret: true, level: 29 })] });
    expect(has(run(turreted), "weapons", /keeps turrets and pintles out/)).toBe(true);
  });
  it("lets only Heavy, non-artillery weapons use automated control, with no gunner (p. 131)", () => {
    const auto = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, mounts: [mount("large-laser-is", { level: 1, automated: true }), mount("large-laser-is", { level: 1 })] });
    expect(errors(run(auto), "weapons")).toEqual([]);
    expect(crewTally(auto, catalog).gunners).toBe(1);
    const bad = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, mounts: [mount("arrow-iv-is", { level: 1, automated: true })] });
    expect(has(run(bad), "weapons", /cannot be automated/)).toBe(true);
  });
});

describe("turrets, pintles and rooftops (TO:AUE p. 83; TO:AR pp. 132, 137, 138)", () => {
  it("puts a turret on the roof, the top level", () => {
    const r = building({ classification: "fortress", type: "heavy", cf: 90, levels: 3, mounts: [mount("large-laser-is", { turret: true, level: 0 })] });
    expect(has(run(r), "rooftop", /stands on the roof/)).toBe(true);
    const ok = building({ classification: "fortress", type: "heavy", cf: 90, levels: 3, mounts: [mount("large-laser-is", { turret: true, level: 2 })] });
    expect(errors(run(ok), "rooftop")).toEqual([]);
  });
  it("makes one turret to a hex, a tenth of what it holds up to the half ton, per hex", () => {
    const r = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, hexes: [HEX, H2], mounts: [mount("large-laser-is", { turret: true, level: 1 }), mount("large-laser-is", { turret: true, level: 1, location: H2 })] });
    expect(turretTons(r, catalog)).toBe(1);
  });
  it("weighs a pintle a twentieth of its weapons, up to the kilogram", () => {
    const r = building({ classification: "standard", type: "medium", cf: 30, levels: 2, mounts: [mount("inf-bow-compound-is", { pintle: true, level: 1 })] });
    expect(pintleTons(r, catalog)).toBeCloseTo(0.001, 6);
    const heavy = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, mounts: [mount("large-laser-is", { pintle: true, level: 1 })] });
    expect(has(run(heavy), "weapons", /pintle; pintles take Light and Medium/)).toBe(true);
  });
  it("keeps turrets off underground and open-space buildings and solar or transmission-fed ones", () => {
    const turret = mount("large-laser-is", { turret: true, level: 1 });
    const under = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, options: ["subsurface"], extra: { subsurface: { environment: "underground", depth: 1 } }, mounts: [turret] });
    expect(has(run(under), "rooftop", /no rooftop equipment or turrets/)).toBe(true);
    const open = building({ classification: "castle-brian", type: "hardened", cf: 100, levels: 2, options: ["open-space"], mounts: [turret] });
    expect(has(run(open), "rooftop", /open-space building has no rooftop/)).toBe(true);
    expect(has(run(open), "rooftop", /all on its ground level/)).toBe(true);
    const solar = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, mounts: [turret, mount("generator", { equipmentId: null, name: "Solar PowerGenerator", generator: "solar", size: 6 })] });
    expect(has(run(solar), "power", /keeps other rooftop equipment off/)).toBe(true);
  });
  it("works power amplifiers out hex by hex (p. 129)", () => {
    const r = building({ classification: "gun-emplacement", type: "heavy", cf: 60, mounts: [mount("large-laser-is"), mount("large-laser-is")] });
    expect(amplifierTons(r, catalog)).toBe(1);
  });
});

describe("weight in each hex (p. 127)", () => {
  it("is checked hex by hex: one hex over its capacity is an error though the building has room", () => {
    const r = building({ classification: "standard", type: "light", cf: 10, levels: 2, hexes: [HEX, H2], mounts: [mount("cargo-standard-is", { size: 25, location: HEX }), mount("cargo-standard-is", { size: 5, location: H2 })] });
    const tally = buildingTally(r, catalog);
    expect(tally.total).toBe(30);
    expect(tally.capacity).toBe(40);
    expect(has(run(r), "weight", /Hex 1 carries 25 tons; a hex holds 20/)).toBe(true);
    const fine = building({ classification: "standard", type: "light", cf: 10, levels: 2, hexes: [HEX, H2], mounts: [mount("cargo-standard-is", { size: 20, location: HEX }), mount("cargo-standard-is", { size: 5, location: H2 })] });
    expect(errors(run(fine), "weight")).toEqual([]);
  });
  it("holds no equipment in a tent, fence or bridge", () => {
    expect(has(run(building({ classification: "tent", type: null, cf: 1, mounts: [mount("cargo-standard-is", { size: 1 })] })), "weight", /no internal weight capacity/)).toBe(true);
  });
  it("refuses items on a level the building does not have, or in a hex it does not cover", () => {
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, levels: 2, mounts: [mount("cargo-standard-is", { size: 1, level: 2 })] })), "weight", /level 3, and the building has 2/)).toBe(true);
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, levels: 2, mounts: [mount("cargo-standard-is", { size: 1, location: H3 })] })), "weight", /does not cover/)).toBe(true);
  });
  it("counts cargo, quarters and unspecified equipment by their tons (pp. 129, 130)", () => {
    const r = building({
      classification: "standard", type: "medium", cf: 40, levels: 3,
      mounts: [mount("quarters-first-class-is"), mount("quarters-second-class-is"), mount("quarters-steerage-is"), mount("field-kitchen-is"), mount(null, { special: "unspecified", size: 30, name: "Unspecified equipment" })],
    });
    expect(buildingTally(r, catalog).total).toBe(10 + 7 + 5 + 3 + 30);
  });
  it("spreads a generator over the building's hexes in whole tons, as evenly as it can (p. 132)", () => {
    expect(generatorShares(building({ classification: "fortress", type: "heavy", cf: 90, hexes: Array.from({ length: 6 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`) }), 78)).toEqual([13, 13, 13, 13, 13, 13]);
    expect(generatorShares(building({ classification: "fortress", type: "heavy", cf: 90, hexes: Array.from({ length: 6 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`) }), 20)).toEqual([4, 4, 3, 3, 3, 3]);
  });
});

describe("power generators across hexes and levels (p. 132)", () => {
  it("weighs Tara's fusion generator 78 tons: 78 hexes times levels over three buildings, times 1 (p. 131)", () => {
    const central = building({ classification: "fortress", type: "hardened", cf: 150, levels: 5, hexes: Array.from({ length: 6 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`) });
    expect(generatorTonsFor(central, catalog, "fusion", { hexLevels: 48, energyTons: 0 })).toBe(78);
    expect(generatorTonsFor(central, catalog, "fusion")).toBe(30);
  });
  it("leaves tents, fences, walls and bridges out of the sum", () => {
    expect(generatorTonsFor(building({ classification: "wall", type: "light", cf: 10, levels: 2, hexes: [HEX, H2] }), catalog, "fusion")).toBe(0);
  });
  it("adds a tenth of the Heavy energy weapons' tons and multiplies by the type", () => {
    const r = building({ classification: "gun-emplacement", type: "heavy", cf: 60, mounts: [mount("large-laser-is"), mount("large-laser-is")] });
    expect(generatorTonsFor(r, catalog, "fission")).toBe(Math.ceil((1 + 1) * 1.5));
  });
});

describe("generator fuel and liquid storage (pp. 133-134)", () => {
  it("burns a ton a day for every 5 hexes, rounded up and not counting height, times the type's fuel weight", () => {
    expect(generatorFuel("ice-petrol", { hexes: 80, heavy: 0, capital: 0 }, 0)).toMatchObject({ daily: 16, month: 480 });
    expect(generatorFuel("steam", { hexes: 11, heavy: 0, capital: 0 }, 0)).toMatchObject({ daily: 4.5 });
    expect(generatorFuel("ice-coal", { hexes: 5, heavy: 0, capital: 0 }, 0)).toMatchObject({ daily: 2 });
    expect(generatorFuel("fusion", { hexes: 5, heavy: 0, capital: 0 }, 0)).toBeUndefined();
  });
  it("adds a ton an hour for each Heavy weapon used and ten for a capital weapon, for the hours chosen (0 to 24)", () => {
    // Paul's example (p. 134) states 64 tons a day for 80 hexes, 2 hours and 48 Heavy weapons; the rule as written gives 16 + 2 x 48 = 112, and we follow the rule.
    expect(generatorFuel("ice-petrol", { hexes: 80, heavy: 48, capital: 0 }, 2)).toMatchObject({ daily: 112, month: 3360 });
    expect(generatorFuel("ice-petrol", { hexes: 5, heavy: 0, capital: 2 }, 3)).toMatchObject({ daily: 1 + 60 });
    expect(generatorFuel("ice-petrol", { hexes: 5, heavy: 1, capital: 0 }, 99)?.hours).toBe(24);
  });
  it("counts the fuel of a building's own generator", () => {
    const r = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, hexes: [HEX, H2], extra: { fuelHours: 1 }, mounts: [mount("generator", { equipmentId: null, name: "ICE PowerGenerator", generator: "ice-petrol", size: 6 }), mount("large-laser-is", { level: 1 })] });
    expect(ownFuel(r, catalog)).toMatchObject({ daily: 2, perHour: 1 });
  });
  it("holds 0.91 ton of liquid for each ton of liquid storage bay (p. 134)", () => {
    const r = building({ classification: "hangar", type: "hardened", cf: 75, levels: 4, mounts: [mount("cargo-liquid-is", { size: 2110 })] });
    expect(liquidCapacity(r, catalog)).toBeCloseTo(1920.1, 1);
  });
});

describe("industrial elevators (p. 136)", () => {
  it("weigh a ton for each 20 tons of capacity, up to a whole ton, for each level served, not counting the ground level", () => {
    expect(elevatorTons({ capacity: 100, from: 0, to: 5 })).toBe(25);
    expect(elevatorTons({ capacity: 21, from: 2, to: 4 })).toBe(6);
  });
  it("take the weight from their hex, keep other equipment off the levels they reach, and are held to the CF", () => {
    const e = { id: "e1", hex: HEX, capacity: 40, from: 0, to: 2 };
    const r = building({ classification: "standard", type: "medium", cf: 40, levels: 4, extra: { elevators: [e] }, mounts: [mount("cargo-standard-is", { size: 5, level: 1 })] });
    expect(hexLoads(r, catalog)[0]?.elevator).toBe(4);
    expect(has(run(r), "elevators", /reaches/)).toBe(true);
    const far = building({ classification: "standard", type: "medium", cf: 40, levels: 4, extra: { elevators: [{ ...e, capacity: 41 }] } });
    expect(has(run(far), "elevators", /carries at most the building's CF \(40 tons/)).toBe(true);
    const roof = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, extra: { elevators: [{ ...e, to: 1 }] }, mounts: [mount("large-laser-is", { turret: true, level: 1 })] });
    expect(has(run(roof), "elevators", /reaches/)).toBe(true);
  });
  it("are for buildings with interior levels, in a hex the building covers, between its levels", () => {
    const e = { id: "e1", hex: H3, capacity: 10, from: 0, to: 1 };
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, levels: 2, extra: { elevators: [e] } })), "elevators", /does not cover/)).toBe(true);
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, levels: 2, extra: { elevators: [{ ...e, hex: HEX, to: 2 }] } })), "elevators", /runs between levels/)).toBe(true);
    expect(has(run(building({ classification: "gun-emplacement", type: "light", cf: 10, extra: { elevators: [{ ...e, hex: HEX, to: 0 }] } })), "elevators", /no interior levels/, "warning")).toBe(true);
  });
});

describe("large doors (p. 136)", () => {
  const door = (extra: Partial<{ hex: string; side: number; height: number }> = {}) => ({ id: "d", hex: HEX, side: 0, height: 1, ...extra });
  it("go on the outer hexsides of hangars, standard buildings, fortresses, Castles Brian, walls and fences, 1 level up to the building's height", () => {
    const ok = building({ classification: "hangar", type: "light", cf: 8, levels: 2, hexes: [HEX, H2], extra: { doors: [door({ side: 0, height: 2 })] } });
    expect(errors(run(ok), "doors")).toEqual([]);
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, levels: 2, extra: { doors: [door({ height: 3 })] } })), "doors", /3 levels high; from 1 level up to the building's 2/)).toBe(true);
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, hexes: [HEX, H2], extra: { doors: [door({ side: 2 })] } })), "doors", /outer hexsides/)).toBe(true);
    expect(errors(run(building({ classification: "wall", type: "light", cf: 8, hexes: [HEX, H2], extra: { doors: [door({ side: 2 })] } })), "doors")).toEqual([]);
  });
  it("are refused to gun emplacements, tents and bridges, and one to a hexside", () => {
    for (const [classification, type] of [["gun-emplacement", "light"], ["tent", null], ["bridge", "light"]] as const) expect(has(run(building({ classification, type, cf: 2, extra: { doors: [door()] } })), "doors", /may not install large doors/)).toBe(true);
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, extra: { doors: [door(), { ...door(), id: "d2" }] } })), "doors", /has two large doors/)).toBe(true);
  });
});

describe("structural options (pp. 134-139)", () => {
  it("allows high and low ceilings to Standard, Fortress and Castles Brian only, never both", () => {
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, options: ["high-ceiling"] })), "options", /not open to this classification/)).toBe(true);
    expect(errors(run(building({ classification: "standard", type: "light", cf: 10, options: ["low-ceiling"] })), "options")).toEqual([]);
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, options: ["low-ceiling", "high-ceiling"] })), "options", /may not combine high and low/)).toBe(true);
  });
  it("allows open-space construction to Castles Brian only", () => {
    expect(has(run(building({ classification: "fortress", type: "heavy", cf: 60, options: ["open-space"] })), "options", /not open to this classification/)).toBe(true);
    expect(errors(run(building({ classification: "castle-brian", type: "hardened", cf: 100, options: ["open-space"] })), "options")).toEqual([]);
  });
  it("allows subsurface construction to Standard, Hangar, Fortress and Castles Brian, not gun emplacements or walls", () => {
    const sub = { subsurface: { environment: "underground" as const, depth: 1 } };
    expect(has(run(building({ classification: "gun-emplacement", type: "heavy", cf: 60, options: ["subsurface"], extra: sub })), "options", /not open to this classification/)).toBe(true);
    expect(has(run(building({ classification: "wall", type: "heavy", cf: 60, options: ["subsurface"], extra: sub })), "options", /not open to this classification/)).toBe(true);
    expect(has(run(building({ classification: "fortress", type: "heavy", cf: 60, options: ["subsurface"] })), "options", /underground or underwater/, "warning")).toBe(true);
  });
  it("puts an underwater building below the surface, sealed, and no deeper than its CF (p. 138)", () => {
    const water = (depth: number, options: string[]) => building({ classification: "fortress", type: "medium", cf: 20, options, extra: { subsurface: { environment: "underwater", depth } } });
    expect(has(run(water(5, ["subsurface"])), "options", /needs environmental sealing/)).toBe(true);
    expect(has(run(water(21, ["subsurface", "sealed"])), "options", /no deeper than its CF \(20\)/)).toBe(true);
    expect(has(run(water(0, ["subsurface", "sealed"])), "options", /at least one level below/)).toBe(true);
    expect(errors(run(water(20, ["subsurface", "sealed"])), "options")).toEqual([]);
  });
  it("makes a tunnel of a hangar with no equipment and a door at each end (p. 139)", () => {
    const door = (n: number) => ({ id: `d${String(n)}`, hex: HEX, side: n, height: 1 });
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, options: ["tunnel"], mounts: [mount("cargo-standard-is", { size: 1 })] })), "options", /may not install any equipment/)).toBe(true);
    expect(has(run(building({ classification: "hangar", type: "light", cf: 8, options: ["tunnel"], extra: { doors: [door(0)] } })), "options", /fewer than two doors/, "warning")).toBe(true);
    expect(errors(run(building({ classification: "hangar", type: "light", cf: 8, options: ["tunnel"], extra: { doors: [door(0), door(3)] } })), "options")).toEqual([]);
  });
  it("keeps a heavy-metal frame to Heavy and Hardened types", () => {
    expect(has(run(building({ classification: "standard", type: "light", cf: 10, options: ["heavy-metal"] })), "options", /Heavy and Hardened/)).toBe(true);
  });
});

describe("crew (p. 130)", () => {
  it("has no officers in a non-military building: a standard building with a field kitchen needs 3", () => {
    expect(crewTally(building({ classification: "standard", type: "medium", cf: 40, mounts: [mount("field-kitchen-is")] }), catalog)).toEqual({ nonGunners: 3, gunners: 0, officers: 0, minimum: 3 });
  });
  it("has one officer for up to nine others, a tenth of them rounded up from ten, in a military one", () => {
    const kitchens = (n: number) => building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, mounts: Array.from({ length: n }, () => mount("field-kitchen-is")) });
    expect(crewTally(kitchens(3), catalog)).toMatchObject({ nonGunners: 9, officers: 1, minimum: 10 });
    expect(crewTally(kitchens(4), catalog)).toMatchObject({ nonGunners: 12, officers: 2, minimum: 14 });
  });
  it("puts a gunner on each Light and Medium weapon and on a Heavy weapon its tons over five, rounded up, and seven on a capital weapon", () => {
    const r = building({ classification: "fortress", type: "hardened", cf: 150, levels: 20, mounts: [mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 3 }), mount("inf-bow-compound-is", { level: 0 }), mount("large-laser-is", { level: 0 }), mount("nac-10-is", { level: 0 })] });
    const c = crewTally(r, catalog);
    expect(c.gunners).toBe(1 + 1 + 7);
  });
});

describe("cost of every classification (p. 208)", () => {
  it("prices a standard building per hex per level: 10,000 x CF x levels x hexes, times 1 + CF / 100", () => {
    const hexes = Array.from({ length: 6 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`);
    expect(buildingCost(building({ classification: "standard", type: "medium", cf: 40, levels: 3, hexes }), catalog).total).toBe(10_080_000);
  });
  it("prices a tent 1,000 x CF, a hangar 8,000 x CF a level, a gun emplacement and a fortress 20,000 x CF a level", () => {
    expect(buildingCost(building({ classification: "tent", type: null, cf: 2 }), catalog).total).toBe(2000 * 1.02);
    expect(buildingCost(building({ classification: "hangar", type: "medium", cf: 10, levels: 2 }), catalog).total).toBe(160_000 * 1.1);
    expect(buildingCost(building({ classification: "fortress", type: "medium", cf: 20 }), catalog).total).toBe(400_000 * 1.2);
  });
  it("prices a fence 800 x CF a hexside a level and a wall 5,000 x CF a hexside a level, by the hexside", () => {
    expect(buildingCost(building({ classification: "fence", type: null, cf: 1, levels: 2, hexes: [HEX, H2, H3] }), catalog).total).toBe(4800 * 1.01);
    expect(buildingCost(building({ classification: "wall", type: "heavy", cf: 90, levels: 3, hexes: Array.from({ length: 5 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`), options: ["heavy-metal"] }), catalog).total).toBe(8_437_500 * 1.9);
  });
  it("prices a bridge 12,000 x CF a hex, level fixed at 1, with its road, rail or MagLev surface a hex (our reading)", () => {
    const hexes = Array.from({ length: 4 }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`);
    expect(buildingCost(building({ classification: "bridge", type: "medium", cf: 40, hexes }), catalog).total).toBe(1_950_000 * 1.4);
    expect(buildingCost(building({ classification: "bridge", type: "rail", cf: 200, hexes: [HEX], extra: { surface: "maglev" } }), catalog).total).toBe((2_400_000 + 14_000) * 3);
  });
  it("prices a Castles Brian from its capital CF times ten, sealed automatically (our reading)", () => {
    const c = buildingCost(building({ classification: "castle-brian", type: "hardened", cf: 100, levels: 2 }), catalog);
    expect(c.total).toBe(1_000_000 * 1.5 * 1000 * 2 * 11);
    expect(c.multiplier).toBe(11);
  });
  it("adds doors, elevators, fuel storage, unspecified equipment and weapon automation", () => {
    const r = building({
      classification: "standard", type: "light", cf: 15, levels: 2,
      extra: { doors: [{ id: "d", hex: HEX, side: 0, height: 2 }], elevators: [{ id: "e", hex: HEX, capacity: 20, from: 0, to: 1 }] },
      mounts: [mount(null, { special: "unspecified", size: 5, name: "Unspecified equipment" }), mount("cargo-liquid-is", { size: 10, level: 1 })],
    });
    const c = buildingCost(r, catalog);
    const names = c.lines.map((l) => l.label);
    expect(names).toEqual(expect.arrayContaining(["Structure", "Large door", "Industrial elevators", "Unspecified equipment", "Fuel storage"]));
    // structure 10,000 x 15 x 2 = 300,000; door 20,000; elevator 1 t x 15,000; unspecified 5,000 x 15; storage 100 x 10; all x 1.15.
    expect(c.total).toBeCloseTo((300_000 + 20_000 + 15_000 + 75_000 + 1000) * 1.15, 2);
  });
  it("multiplies the structure by each structural option chosen, and not a fence's or a bridge's", () => {
    expect(buildingCost(building({ classification: "standard", type: "heavy", cf: 50, options: ["heavy-metal", "high-ceiling"] }), catalog).structureMultiplier).toBeCloseTo(1.375, 6);
    expect(buildingCost(building({ classification: "bridge", type: "heavy", cf: 50, options: ["heavy-metal"] }), catalog).structureMultiplier).toBe(1);
    const tunnel = buildingCost(building({ classification: "hangar", type: "light", cf: 8, options: ["tunnel"] }), catalog);
    expect(tunnel.structureMultiplier).toBe(1.875);
  });
});

describe("Battle Value of a larger building (TO:AUE p. 191, owner's ruling)", () => {
  it("counts the CF of every hex, a Castles Brian's capital CF times ten, with 50 a hex", () => {
    const cb = buildingBv(building({ classification: "castle-brian", type: "hardened", cf: 100 }), catalog);
    expect(cb.defensive).toBe(1000 * 1.5 * 0.25);
    const two = buildingBv(building({ classification: "standard", type: "medium", cf: 40, hexes: [HEX, H2] }), catalog);
    expect(two.defensive).toBe(80 * 1.5 * 0.25);
    expect(two.offensive).toBeCloseTo(100 * 0.44, 6);
  });
});
