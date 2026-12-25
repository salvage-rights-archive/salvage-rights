import { beforeAll, describe, expect, it } from "vitest";
import { validateMap } from "../maps/format";
import { readBoard } from "../maps/units";
import { loadCatalog, type Catalog } from "../rules/catalog";
import { DAGGERS_EDGE, HIDE_AND_SEEK, TO_SAVE_THE_DRAGON } from "./library/bt-0102";
import { FLESH_AND_STEEL, RIVER_CROSSING, STARDATE_SCENARIOS, TERMINUS } from "./library/stardate";
import { SCENARIOS } from "./library";
import { findDesign } from "./designs";
import { availabilityIn, scenarioEditions } from "./editions";
import { lintScenario, unresolvedReport } from "./lint";
import { catalogFigures, loadScenario } from "./loader";
import { scoreScenario } from "./victory";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const load = (scenario: (typeof SCENARIOS)[number], edition: string | null = "total-warfare") => loadScenario(scenario, { edition, figures: catalogFigures(catalog) });

describe("the scenario data lint", () => {
  it("finds no fault in any scenario, and every roster unit resolves or is flagged unresolved", () => {
    for (const scenario of SCENARIOS) {
      expect(lintScenario(scenario).filter((finding) => finding.level === "error")).toEqual([]);
      const loaded = load(scenario);
      const flagged = new Set(loaded.unresolved.map((one) => one.key));
      for (const side of scenario.sides) {
        for (const entry of side.roster) {
          const resolves = "stock" in entry.design || findDesign(entry.design) !== null;
          // A roster unit either resolves or carries the flag; never neither, never both.
          expect(resolves !== flagged.has(entry.key), `${scenario.id}: ${entry.key}`).toBe(true);
        }
      }
      for (const one of loaded.unresolved) expect(one.flag).toMatch(/not in the app yet/);
    }
  });

  it("gathers the designs we lack into one list for a content slice, once each, with the scenarios that need them", () => {
    expect(unresolvedReport(SCENARIOS)).toEqual([
      { chassis: "Blackjack", scenarios: ["bt-0102-to-save-the-dragon"] },
      { chassis: "Valkyrie", scenarios: ["bt-0102-to-save-the-dragon"] },
    ]);
  });

  it("reports a fault the data has: a victory test that names a unit no roster holds", () => {
    const broken = { ...DAGGERS_EDGE, victory: [{ label: "x", side: 0 as const, score: 1, all: [{ kind: "destroyed" as const, side: 1 as const, units: ["nobody"], min: 1 }], text: "" }] };
    expect(lintScenario(broken).map((finding) => finding.message)).toEqual([expect.stringContaining("nobody")]);
  });
});

describe("the scenario loader", () => {
  it("builds Hide and Seek's map and puts the Atlas on its hex, holding the hidden defenders off the board", () => {
    const loaded = load(HIDE_AND_SEEK);
    expect(validateMap(loaded.map)).toEqual([]);
    expect([loaded.map.columns, loaded.map.rows]).toEqual([8, 5]);
    expect(loaded.map.deploy[0].hexes).toEqual([{ column: 1, row: 4 }]);
    const atlas = loaded.units.find((unit) => unit.id.endsWith(":atlas"));
    expect(atlas).toMatchObject({ column: 1, row: 4, tons: 100, side: 0, move: 3, pilot: { name: "Col. Marcus Galliani", piloting: 3, gunnery: 2 } });
    expect(atlas?.weapons?.length).toBeGreaterThan(0);
    expect(loaded.units).toHaveLength(1);
    expect(loaded.held.map((one) => [one.key, one.reason])).toEqual([["panther", "hidden"], ["urbanmech", "hidden"], ["wasp", "hidden"], ["stinger", "hidden"]]);
    const stinger = loaded.held.find((one) => one.key === "stinger");
    expect(stinger?.unit.damage).toBe(9);
    expect(stinger?.unit.note).toContain("left arm");
    expect(loaded.unresolved).toEqual([]);
  });

  it("places the damaged Dragon, flags the two designs the app lacks, and never places a unit it cannot read", () => {
    const loaded = load(TO_SAVE_THE_DRAGON);
    expect(loaded.units.map((unit) => [unit.id, unit.column, unit.row, unit.damage])).toEqual([["scenario:bt-0102-to-save-the-dragon:rodgers", 26, 9, 17]]);
    expect(loaded.unresolved.map((one) => one.chassis)).toEqual(["Blackjack", "Valkyrie"]);
    expect(loaded.held.filter((one) => one.side === 1)).toHaveLength(7);
    expect(loaded.held.find((one) => one.key === "takai")?.arrival).toEqual({ edge: "west", turn: 3 });
    expect(loaded.map.deploy[0].hexes.every((hex) => hex.column <= 15)).toBe(true);
  });

  it("starts Dagger's Edge's two fighters in their halves of the middle, and holds the Griffin for its roll", () => {
    const loaded = load(DAGGERS_EDGE);
    expect(loaded.units.map((unit) => unit.id.split(":")[2])).toEqual(["addison", "jones"]);
    const [addison, jones] = loaded.units;
    expect(addison?.column).toBeLessThan(jones?.column ?? 0);
    expect(addison?.note).toContain("right-arm heavy laser does not work");
    expect(loaded.held[0]).toMatchObject({ key: "falk", reason: "roll" });
  });

  it("keeps a unit's pilot and start note when a saved board is read back", () => {
    const loaded = load(HIDE_AND_SEEK);
    const back = readBoard(loaded.map, { units: loaded.units });
    expect(back.dropped).toBe(0);
    expect(back.units[0]?.pilot).toEqual({ name: "Col. Marcus Galliani", piloting: 3, gunnery: 2 });
  });
});

describe("Stardate's scenarios (Vol. 3 Nos. 2, 4 and 5)", () => {
  it("start with nothing held back by mistake, nothing unresolved and every rule known", () => {
    for (const scenario of STARDATE_SCENARIOS) {
      expect(lintScenario(scenario), scenario.id).toEqual([]);
      const loaded = load(scenario);
      expect(loaded.unresolved, scenario.id).toEqual([]);
      expect(loaded.held.filter((one) => one.reason === "player-choice"), scenario.id).toEqual([]);
      expect(validateMap(loaded.map), scenario.id).toEqual([]);
    }
  });

  it("gives River Crossing its twelve 'Mechs, twelve platoons of 28, two guns and nine fortifications (pp. 67-68)", () => {
    const loaded = load(RIVER_CROSSING);
    expect(loaded.units.filter((unit) => unit.side === 0)).toHaveLength(12);
    const platoons = loaded.units.filter((unit) => unit.role === "infantry");
    expect(platoons).toHaveLength(12);
    expect(platoons.every((unit) => unit.troopers?.left === 28 && unit.troopers.full === 28)).toBe(true);
    expect(loaded.units.filter((unit) => unit.role === "artillery")).toHaveLength(2);
    expect(loaded.map.hexes.filter((hex) => hex.terrain === "building")).toHaveLength(9);
    // The Recon Lance starts on the east sheet, and nobody within three hexes of the river (its last row is 10).
    const south = loaded.units.filter((unit) => unit.side === 0);
    expect(south.every((unit) => unit.row >= 13)).toBe(true);
    expect(south.filter((unit) => /fleming|tong|fielding|bester/.test(unit.id)).every((unit) => unit.column >= 16)).toBe(true);
  });

  it("scores River Crossing: the attackers need both goals by turn 15 (p. 68)", () => {
    const away = { fleming: { edge: "north" as const, turn: 14 }, bester: { edge: "north" as const, turn: 15 } };
    expect(scoreScenario(RIVER_CROSSING, { turn: 15, destroyed: [], exited: away, flags: ["six-fortifications-destroyed"] }).tiers[0]?.label).toBe("Attacker's victory");
    expect(scoreScenario(RIVER_CROSSING, { turn: 15, destroyed: [], exited: away, flags: [] }).tiers[0]).toBeNull();
    expect(scoreScenario(RIVER_CROSSING, { turn: 15, destroyed: ["galt", "tong", "jacobs"], flags: ["attackers-met-neither-goal"] }).tiers[1]?.label).toBe("Defender's victory");
  });

  it("starts Flesh and Steel's lance with the damage of p. 293 and leaves the canyon its mouth", () => {
    const loaded = load(FLESH_AND_STEEL);
    expect(loaded.units.find((unit) => unit.id.endsWith(":shadow-hawk"))?.damage).toBe(10);
    expect(loaded.units.find((unit) => unit.id.endsWith(":stinger-1"))?.damage).toBe(2);
    expect(loaded.units.filter((unit) => unit.role === "infantry")).toHaveLength(13);
    expect(loaded.units.filter((unit) => unit.role === "artillery")).toHaveLength(4);
    const south = loaded.map.hexes.slice(33 * 15).flatMap((hex, index) => (hex.terrain === "cliff" ? [] : [index + 1]));
    expect(south).toEqual([6, 7, 8, 9, 10]);
  });

  it("builds Terminus's 100 hexes' worth of buildings and holds the twelve Vindicators for their roll (p. 336)", () => {
    const loaded = load(TERMINUS);
    const worth = loaded.map.hexes.filter((hex) => hex.terrain === "building").reduce((total, hex) => total + hex.elevation, 0);
    expect(worth).toBe(100);
    expect(loaded.units).toHaveLength(11);
    expect(loaded.held).toHaveLength(12);
    expect(loaded.held.every((one) => one.reason === "roll" && one.arrival?.edge === "north")).toBe(true);
  });
});

describe("the scenario editions", () => {
  it("follows the canon-by-year ruling: FASA-era books printed in or after 1987 are canon, later ones apocryphal", () => {
    const { canon, apocryphal } = scenarioEditions(HIDE_AND_SEEK);
    expect(canon.length).toBeGreaterThan(0);
    expect(apocryphal).toContain("total-warfare");
    expect(availabilityIn(HIDE_AND_SEEK, "total-warfare")).toBe("apocryphal");
    expect(availabilityIn(HIDE_AND_SEEK, canon[0] ?? "")).toBe("canon");
    expect(availabilityIn(HIDE_AND_SEEK, "battledroids")).toBe("not-offered");
    expect(load(HIDE_AND_SEEK, "total-warfare").availability).toBe("apocryphal");
    expect(load(HIDE_AND_SEEK, null).availability).toBeNull();
  });
});

describe("scoring a result", () => {
  it("rates To Save the Dragon on each side's best tier", () => {
    const davion = ["sims", "white", "vane", "trelawny", "gallini"];
    const result = scoreScenario(TO_SAVE_THE_DRAGON, { turn: 12, destroyed: davion, flags: ["rodgers-rescued"] });
    expect(result.tiers[0]?.label).toBe("Spectacular victory (Kurita)");
    expect(result.scores).toEqual([3, 0]);
    const rout = scoreScenario(TO_SAVE_THE_DRAGON, { turn: 9, destroyed: ["rodgers", "takai", "cummings", "yavin", "addison"], flags: [] });
    expect(rout.tiers[1]?.label).toBe("Spectacular victory (Davion)");
  });

  it("rates Dagger's Edge, where both sides may claim a result and a defeat scores below zero", () => {
    const expensive = scoreScenario(DAGGERS_EDGE, { turn: 15, destroyed: ["jones", "falk"] });
    expect(expensive.tiers[0]?.label).toBe("Expensive victory (Kurita)");
    expect(expensive.tiers[1]?.score).toBe(-1);
    const run = scoreScenario(DAGGERS_EDGE, { turn: 9, destroyed: ["addison", "falk"], exited: { jones: { edge: "east", turn: 9 } } });
    expect(run.tiers[1]?.label).toBe("Spectacular victory (Davion)");
    expect(run.tiers[0]?.label).toBe("Defeat (Kurita)");
  });
});
