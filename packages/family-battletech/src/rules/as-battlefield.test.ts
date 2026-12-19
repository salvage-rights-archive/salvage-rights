import { describe, expect, it } from "vitest";
import { AS_SCAS } from "../data/as-abilities";
import { AS_SCA_INFO } from "../data/as-sca-info";
import { airToGround, bombedThrust, bombPoints, engagement, landingTerms, shiftBand, strafeDamage } from "./as-aero";
import { ARTILLERY_LOADS, AS_ARTILLERY, artilleryTerms, counterBatteryTerms, flightTurns, offBoardTerms, scatterInches } from "./as-artillery";
import { AS_CALCULATORS, calculatorsFor, STANDARD_CALCULATORS } from "./as-battlefield";
import { CALC_GROUPS, defaults, sum, type CalcValues } from "./as-calc";
import { cleanEnvironment, environmentInches, environmentParts, gravityInches, vacuumProblem } from "./as-environment";
import { armorDamage, munitionEffect, MUNITIONS } from "./as-munitions";
import { cargoMove, cargoSize, ecmWinner, intelligenceScore, liftCapacity, practicalCover, robotSkill, sensorRange } from "./as-ops";
import { AS_BUILDINGS, AS_TERRAIN, bogTarget, collapseDamage, fireTarget, hitInside, mineTarget, skid, skidTarget, terrainCost } from "./as-terrain";
import { newAsUnit } from "./as-unit";

const total = (terms: [string, number][]): number => sum(terms).total;
const run = (id: string, answers: CalcValues = {}): string => {
  const calc = AS_CALCULATORS.find((c) => c.id === id);
  if (!calc) throw new Error(id);
  return calc.run({ ...defaults(calc), ...answers }).join(" ");
};
const building = (id: string) => AS_BUILDINGS.find((b) => b.id === id)!;

describe("every battlefield calculator", () => {
  it("has its own id, a page, a known group and fields with their own ids", () => {
    expect(new Set(AS_CALCULATORS.map((c) => c.id)).size).toBe(AS_CALCULATORS.length);
    for (const c of AS_CALCULATORS) {
      expect(CALC_GROUPS.map((g) => g.id)).toContain(c.group);
      expect(c.cite).toMatch(/p\. \d/);
      expect(new Set(c.fields.map((f) => f.id)).size, c.id).toBe(c.fields.length);
    }
    for (const id of STANDARD_CALCULATORS) expect(AS_CALCULATORS.some((c) => c.id === id), id).toBe(true);
    expect(calculatorsFor(false)).toHaveLength(STANDARD_CALCULATORS.length);
  });

  it("answers in whole sentences from its starting answers, for every choice, with the lowest and highest roll, and with every box ticked", () => {
    for (const c of AS_CALCULATORS) {
      const base = defaults(c);
      const tries: CalcValues[] = [base];
      for (const f of c.fields) for (const [option] of f.options ?? []) tries.push({ ...base, [f.id]: option });
      for (const start of [...tries]) {
        tries.push({ ...start, ...Object.fromEntries(c.fields.filter((f) => f.kind === "check").map((f) => [f.id, "1"])) });
        for (const high of [false, true]) tries.push({ ...start, ...Object.fromEntries(c.fields.filter((f) => f.kind === "roll" || f.kind === "die").map((f) => [f.id, f.kind === "roll" ? (high ? "12" : "2") : high ? "6" : "1"])) });
      }
      tries.push(Object.fromEntries(c.fields.map((f) => [f.id, ""])));
      for (const v of tries) {
        const lines = c.run(v);
        expect(lines.length, c.id).toBeGreaterThan(0);
        for (const line of lines) {
          expect(line.trim(), c.id).not.toBe("");
          expect(line, `${c.id}: ${line}`).not.toMatch(/NaN|undefined|Infinity|null/);
        }
      }
    }
  });
});

describe("terrain (ASCE pp. 34, 56-60, 136-137)", () => {
  it("charges by mover and bars those who may not enter", () => {
    expect(terrainCost("light-woods", "mech")).toBe(1);
    expect(terrainCost("light-woods", "infantry")).toBe(0);
    expect(terrainCost("light-woods", "wheeled")).toBeNull();
    expect(terrainCost("light-jungle", "infantry")).toBe(2);
    expect(terrainCost("ultra-woods", "mech")).toBeNull();
    expect(terrainCost("heavy-industrial", "tracked")).toBe(0);
    expect(terrainCost("swamp", "mech")).toBe(1);
    expect(terrainCost("swamp", "tracked")).toBe(2);
    expect(terrainCost("magma", "tracked")).toBeNull();
    expect(new Set(AS_TERRAIN.map((t) => t.id)).size).toBe(AS_TERRAIN.length);
  });

  it("bogs down against the Skill, 1 worse in mud, 1 better on four legs, never for a hovercraft", () => {
    expect(bogTarget(4, "swamp", "two", false)).toBe(4);
    expect(bogTarget(4, "mud", "four", false)).toBe(4);
    expect(bogTarget(4, "tundra", "none", false)).toBe(5);
    expect(bogTarget(4, "mud", "none", true)).toBeNull();
  });

  it("skids half the Move and takes 1 damage for every 4 inches", () => {
    expect(skidTarget(4, 2, "four", true)).toBe(2);
    expect(skid(17)).toEqual({ inches: 9, damage: 2 });
  });

  it("splits a hit between a building and what is inside", () => {
    expect(hitInside(building("medium"), 5, true)).toEqual({ toBuilding: 5, toUnit: 3 });
    expect(hitInside(building("medium"), 5, false)).toEqual({ toBuilding: 1, toUnit: 4 });
    expect(hitInside(building("hardened"), 3, false)).toEqual({ toBuilding: 3, toUnit: 0 });
    expect(hitInside(building("heavy"), 5, true, "infantry")).toEqual({ toBuilding: 0, toUnit: 5 });
    expect(collapseDamage(building("light"), 8, false)).toBe("0*");
    expect(collapseDamage(building("heavy"), 8, true)).toBe("5");
    expect(collapseDamage(building("heavy"), 8, false, true)).toBe("4");
  });

  it("works out fires and mines", () => {
    expect(fireTarget("woods", true, {})).toBe(6);
    expect(fireTarget("woods", false, { weather: "torrential", ht: true })).toBe(9);
    expect(fireTarget("water", true, {})).toBeNull();
    expect([5, 4, 3, 2, 1].map(mineTarget)).toEqual([5, 6, 7, 8, 9]);
  });
});

describe("artillery (ASCE pp. 47, 143-145, 151-154)", () => {
  const piece = (id: string) => AS_ARTILLERY.find((a) => a.id === id)!;
  it("adds 4 for artillery and 1 for the area, and range for a cannon", () => {
    expect(total(artilleryTerms({ skill: 4, row: piece("ART-T") }))).toBe(9);
    expect(total(artilleryTerms({ skill: 4, row: piece("ART-T"), indirect: true, tag: true }))).toBe(8);
    expect(total(artilleryTerms({ skill: 4, row: piece("ART-LTC"), range: 2 }))).toBe(7);
    expect(scatterInches(9, 6)).toBe(6);
    expect(scatterInches(9, 6, true)).toBe(3);
  });

  it("flies by the table and corrects only with a spotter", () => {
    expect([34, 35, 170, 240, 340].map((d) => flightTurns(d))).toEqual([0, 1, 2, 3, 5]);
    expect(flightTurns(340, true)).toBe(3);
    expect(total(offBoardTerms({ skill: 4, earlier: 3 }))).toBe(11);
    expect(total(offBoardTerms({ skill: 4, earlier: 2, spotter: true, probe: "PRB", spotterFired: true }))).toBe(7);
    expect(total(counterBatteryTerms(4, 9))).toBe(7);
  });

  it("gives the book's cluster example: a Long Tom does 2, and 0* in the added ring", () => {
    expect(ARTILLERY_LOADS.find((l) => l.id === "cluster")!.text(piece("ART-LT"))).toMatch(/\(2\).*0\* in the added ring/);
    expect(run("artillery", { piece: "ART-TC", load: "smoke" })).toMatch(/cannot fire/);
    expect(run("homing", { painted: "1", roll: "3" })).toMatch(/do not scatter/);
  });

  it("lets air cover turn a support mission away", () => {
    expect(run("battlefield-support", { type: "heavy-strike", cover: "heavy-cover", coverRoll: "5" })).toMatch(/drives it off/);
    expect(run("battlefield-support", { type: "heavy-strike", cover: "light-cover", coverRoll: "5", roll: "6" })).toMatch(/2 damage/);
  });
});

describe("aerospace (ASCE pp. 141-142, 147-148, 156-157, 180-188)", () => {
  it("keeps each run to its altitudes", () => {
    expect(airToGround({ run: "strafing", altitude: "middle", skill: 4 })).toHaveProperty("problem");
    expect(airToGround({ run: "altitude-bombing", altitude: "low", skill: 4 })).toHaveProperty("problem");
    expect(airToGround({ run: "striking", altitude: "extreme", skill: 4 })).toHaveProperty("problem");
    const strafe = airToGround({ run: "strafing", altitude: "low", skill: 4, tmm: 2 });
    expect("terms" in strafe && total(strafe.terms)).toBe(9);
    const dive = airToGround({ run: "dive-bombing", altitude: "middle", skill: 4, tmm: 3, other: 2 });
    expect("terms" in dive && total(dive.terms)).toBe(7);
  });

  it("halves a strafing run, loads bombs against Thrust and counts the Arrow IV slot once", () => {
    expect(strafeDamage(5, false)).toBe(3);
    expect(strafeDamage(1, false, 1)).toBe(2);
    expect(strafeDamage(5, true)).toBe(5);
    expect(bombedThrust(6, 8)).toBe(1);
    expect([bombPoints(2, 0), bombPoints(1, 1), bombPoints(0, 3)]).toEqual([3, 3, 3]);
  });

  it("decides an engagement by the two Control Rolls and lengthens the range by altitude", () => {
    expect([engagement(true, true), engagement(true, false), engagement(false, true), engagement(false, false)]).toEqual(["both", "attacker-tails", "defender-tails", "neither"]);
    expect([shiftBand("S", 2), shiftBand("L", 2), shiftBand("S", -1)]).toEqual(["L", null, "S"]);
    expect(run("air-to-air", { mine: "7", theirs: "5" })).toMatch(/Target Number 4 /);
    expect(run("ground-to-air", { target: "dropship", hover: "1", distance: "0" })).toMatch(/Target Number 0 /);
  });

  it("sums the landing roll", () => {
    expect(total(landingTerms({ skill: 4, air: true, thruster: true, dead: false, rough: true, dustOff: true, paved: false, windWalker: true, crew: 0 }))).toBe(10);
    expect(run("capital-weapons", { weapon: "cap", at: "air", band: "M" })).toMatch(/Short range.*Target Number 11 /);
    expect(run("capital-weapons", { weapon: "cap", at: "surface" })).toMatch(/only capital missiles/);
  });
});

describe("operations (ASCE pp. 154-177)", () => {
  it("reads sensors through ECM", () => {
    expect([sensorRange("PRB", ""), sensorRange("PRB", "ECM"), sensorRange("BH", "ECM"), sensorRange("BH", "AECM"), sensorRange("", "stealth")]).toEqual([18, 10, 26, 10, 0]);
    expect([ecmWinner(1, 2), ecmWinner(1, 1), ecmWinner(2, 1)]).toEqual(["theirs", "even", "ours"]);
    expect(run("ecm", { ours: "1", theirs: "1" })).toMatch(/cancel out/);
  });

  it("counts Battlefield Intelligence as the book's example does", () => {
    expect(intelligenceScore({ recon: 1, aero: 3, aeroRecon: 1, dropships: 1, mhq: 5 })).toBe(13);
    expect(run("battlefield-intelligence", { recon: "0", mhq: "8", artillery: "4", theirs: "2" })).toMatch(/plot 4 artillery points/);
  });

  it("weighs, lifts and slows external cargo", () => {
    expect([cargoSize(39), cargoSize(85), cargoSize(150), cargoSize(300), cargoSize(401), cargoSize(50, true)]).toEqual([1, 4, 4, 5, null, 2]);
    expect([liftCapacity(3, false), liftCapacity(3, true)]).toEqual([3, 5]);
    expect([cargoMove(12, 4, 1, false), cargoMove(12, 4, 2, false), cargoMove(12, 4, 4, true)]).toEqual([8, 6, 1]);
  });

  it("throws as the book's example: Size 4 throws Size 1 up to 6 inches", () => {
    expect(run("throwing", { size: "4", load: "1", distance: "6" })).toMatch(/Target Number/);
    expect(run("throwing", { size: "4", load: "1", distance: "7" })).toMatch(/Out of reach/);
  });

  it("rates robots and cover", () => {
    expect([robotSkill(2, false), robotSkill(4, false), robotSkill(1, true)]).toEqual([3, 5, 2]);
    expect([practicalCover(0.2), practicalCover(0.5), practicalCover(1)]).toEqual(["full", "partial", "none"]);
  });

  it("explains every command ability, and says errata removed Camouflage", () => {
    for (const s of AS_SCAS) expect(AS_SCA_INFO[s.id], s.id).toBeTruthy();
    expect(Object.keys(AS_SCA_INFO)).toHaveLength(AS_SCAS.length);
    expect(AS_SCA_INFO.camouflage).toMatch(/Removed by errata v7\.02/);
  });
});

describe("conditions (ASCE pp. 58-64)", () => {
  const card = (type: string, inches = 8, mode = "") => ({ ...newAsUnit("x").card, type, move: [{ mode, inches }], specials: [] });
  const value = (parts: { value: number }[]) => parts.reduce((a, p) => a + p.value, 0);
  it("adds darkness for vehicles but not BattleMechs, weather for all, interference to weapons only", () => {
    const env = { light: "night", weather: "rain", emi: true } as const;
    expect(value(environmentParts(env, card("CV")))).toBe(5);
    expect(value(environmentParts(env, card("BM")))).toBe(3);
    expect(value(environmentParts(env, card("CV"), { targetLit: true, physical: true }))).toBe(1);
    expect(value(environmentParts({ wind: 4, quake: 7 }, card("BM")))).toBe(5);
    expect(environmentParts(undefined, card("BM"))).toEqual([]);
  });

  it("divides Move by gravity and lets wind hold infantry", () => {
    expect([gravityInches(8, 2), gravityInches(8, 0.5), gravityInches(1, 3)]).toEqual([4, 16, 1]);
    expect(environmentInches({ wind: 3 }, card("CI", 4, "f"), "f", 4)).toEqual({ inches: 2, either: true });
    expect(environmentInches({ temperature: "hot" }, card("CV", 8, "t"), "t", 8).inches).toBe(6);
  });

  it("drops settings that change nothing and knows who dies in vacuum", () => {
    expect(cleanEnvironment({ gravity: 1 })).toBeUndefined();
    expect(vacuumProblem(card("CV"))).toMatch(/destroyed/);
    expect(vacuumProblem(card("BM"))).toBeNull();
  });
});

describe("munitions and special armor (ASCE pp. 76-91, 143-150)", () => {
  it("applies each load's effect", () => {
    expect(munitionEffect({ id: "ap", damage: 3, value: 2, targetType: "BM" })).toMatchObject({ tn: 1, damage: 2, piercing: true });
    expect(munitionEffect({ id: "flechette", damage: 3, value: 2, targetType: "CI" }).damage).toBe(5);
    expect(munitionEffect({ id: "flechette", damage: 3, value: 2, targetType: "BM" }).damage).toBe(2);
    expect(munitionEffect({ id: "precision", damage: 3, value: 2, targetType: "BM", tmm: 2 })).toMatchObject({ nearMiss: 2, nearDamage: 2 });
    expect(munitionEffect({ id: "inferno", damage: 3, value: 3, targetType: "BM" })).toMatchObject({ damage: 1, heat: 2 });
    expect(munitionEffect({ id: "thunder", damage: 3, value: 0, targetType: "BM" }).density).toBe(1);
    const fanMade = MUNITIONS.filter((m) => m.page === "fan-made");
    expect(fanMade.map((m) => m.id)).toEqual(["boosted-ac", "beehive", "spitfire"]);
    expect(fanMade.every((m) => m.name.endsWith(", fan-made"))).toBe(true);
    expect(MUNITIONS.filter((m) => !fanMade.includes(m)).every((m) => Number(m.page) >= 145 && Number(m.page) <= 150)).toBe(true);
  });

  it("takes armor and missile defence off a hit", () => {
    expect(armorDamage({ damage: 4, attack: "weapon", attacker: ["LRM"], target: ["AMS"] }).damage).toBe(3);
    expect(armorDamage({ damage: 1, attack: "weapon", attacker: ["LRM"], target: ["AMS"] }).damage).toBe(1);
    expect(armorDamage({ damage: 5, attack: "area", attacker: [], target: ["RCA"] }).damage).toBe(3);
    expect(armorDamage({ damage: 4, attack: "weapon", attacker: ["ENE"], target: ["RFA"] }).damage).toBe(2);
  });
});
