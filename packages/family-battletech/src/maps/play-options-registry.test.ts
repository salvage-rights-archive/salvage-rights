// The play-option registry: what an option is, which editions offer it and how it stands there, how a table's selection is read and kept, and the extension point a later batch of rules uses.
import { afterEach, describe, expect, it } from "vitest";
import { standingInEdition } from "../data/optional-rules";
import { emptyMap, setHex } from "./format";
import {
  NO_RULES,
  NO_SELECTION,
  allowanceWith,
  bracketAt,
  clusterFor,
  damageFor,
  groundAt,
  readSelection,
  resolveSettings,
  stepCostWith,
  toHitParts,
  turnHeatParts,
  weaponBarredBy,
  withOption,
  withSetting,
  type PlayOption,
} from "./play-options";
import { PLAY_OPTIONS, playOption, playOptionOfficial, playOptionStanding, playOptionsFor, registerPlayOption, rulesFor } from "./play-options-registry";
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";

const laser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };
const unit: BoardUnit = { id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 4, spent: 0 };
const undoers: (() => void)[] = [];
afterEach(() => {
  while (undoers.length > 0) undoers.pop()?.();
});

describe("the registry", () => {
  it("holds well-formed options: unique ids, off by default, never OFFICIAL by level, tables that are rectangular", () => {
    const ids = PLAY_OPTIONS.map((option) => option.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(["extended-range-0103-a", "low-gravity-0103-b", "vacuum-heat-0103-b", "atmosphere-thin-air", "autorotation", "reverse-omnimech", "clubbing-stardate-0302", "infantry-against-mechs-stardate-0304", "mech-salvage-stardate-0304", "ejection-stardate-0302", "air-strikes-stardate-0303"]);
    for (const option of PLAY_OPTIONS) {
      expect(option.defaultOn).toBe(false);
      expect(option.level).toBe(option.houseRule === true ? "fan-made" : "licensed-noncanon");
      expect(option.year).toBeGreaterThan(1983);
      expect(option.page).toBeGreaterThan(0);
      for (const table of option.tables) for (const row of table.rows) expect(row).toHaveLength(table.columns.length);
      for (const setting of option.settings ?? []) {
        expect(setting.default).toBeGreaterThanOrEqual(setting.min);
        expect(setting.default).toBeLessThanOrEqual(setting.max);
      }
    }
    expect(playOption("extended-range-0103-a")?.page).toBe(46);
    expect(playOption("nothing")).toBeUndefined();
  });

  it("offers each option by edition: canon in a FASA-era book printed in or after 1988, Licensed non-canon in a later book, hidden in an older one", () => {
    const extended = playOption("extended-range-0103-a");
    if (extended === undefined) throw new Error("the extended range option is missing");
    for (const edition of ["compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"]) {
      expect(playOptionStanding(extended, edition)).toBe("canon");
      expect(playOptionOfficial(extended, edition)).toBe(true);
    }
    for (const edition of ["total-warfare", "bcr-tm"]) {
      expect(playOptionStanding(extended, edition)).toBe("licensed-noncanon");
      expect(playOptionOfficial(extended, edition)).toBe(false);
    }
    for (const edition of ["manual-1987", "second-edition", "battledroids", "gothic", undefined]) {
      expect(playOptionStanding(extended, edition)).toBeUndefined();
    }
    for (const edition of ["second-edition", "battledroids", "gothic", undefined]) expect(playOptionsFor(edition)).toEqual([]);
    // Stardate printed its five rules in 1987, the year of the BattleTech Manual.
    expect(playOptionsFor("manual-1987").map((offer) => [offer.option.id, offer.standing])).toEqual([["clubbing-stardate-0302", "canon"], ["infantry-against-mechs-stardate-0304", "canon"], ["mech-salvage-stardate-0304", "canon"], ["ejection-stardate-0302", "canon"], ["air-strikes-stardate-0303", "canon"]]);
    expect(playOptionsFor("total-warfare").map((offer) => offer.standing)).toEqual(["licensed-noncanon", "licensed-noncanon", "licensed-noncanon", "fan-made", "fan-made", "fan-made", "licensed-noncanon", "licensed-noncanon", "licensed-noncanon", "licensed-noncanon", "licensed-noncanon"]);
    // The team's house rule is offered only in the current editions, and never as canon.
    const air = playOption("atmosphere-thin-air");
    if (air === undefined) throw new Error("the atmosphere option is missing");
    expect(playOptionStanding(air, "bcr-tm")).toBe("fan-made");
    expect(playOptionStanding(air, "compendium-1990")).toBeUndefined();
    expect(playOptionOfficial(air, "total-warfare")).toBe(false);
    expect(standingInEdition(1985, "second-edition")).toBe("canon");
  });

  it("never lets an option made from outside figures stand as canon, in any edition", () => {
    const outside: PlayOption = { ...(playOption("low-gravity-0103-b") as PlayOption), id: "test-outside", reconstructed: true };
    undoers.push(registerPlayOption(outside));
    expect(playOptionStanding(outside, "compendium-1990")).toBe("licensed-noncanon");
    expect(playOptionOfficial(outside, "compendium-1990")).toBe(false);
  });
});

describe("a table's selection", () => {
  it("is read leniently: what can be read is kept, an unknown id is kept, junk is the empty selection", () => {
    expect(readSelection(undefined)).toEqual(NO_SELECTION);
    expect(readSelection("x")).toEqual(NO_SELECTION);
    expect(readSelection({ enabled: ["a", "a", 7, "", "future-rule"], settings: { a: { gravity: 0.2, bad: "x", worse: Number.NaN }, b: 3, c: null } })).toEqual({ enabled: ["a", "future-rule"], settings: { a: { gravity: 0.2 } } });
  });

  it("switches an option on and off and sets a figure without changing the selection it was given", () => {
    const on = withOption(NO_SELECTION, "extended-range-0103-a", true);
    expect(on.enabled).toEqual(["extended-range-0103-a"]);
    expect(NO_SELECTION.enabled).toEqual([]);
    expect(withOption(on, "extended-range-0103-a", true).enabled).toEqual(["extended-range-0103-a"]);
    expect(withOption(on, "extended-range-0103-a", false).enabled).toEqual([]);
    expect(withSetting(on, "low-gravity-0103-b", "gravity", 0.12).settings).toEqual({ "low-gravity-0103-b": { gravity: 0.12 } });
  });

  it("is turned into the rules in force: the options the edition offers, with figures kept inside their limits", () => {
    const selection = withSetting(withOption(withOption(NO_SELECTION, "low-gravity-0103-b", true), "future-rule", true), "low-gravity-0103-b", "gravity", 7);
    const rules = rulesFor(selection, "total-warfare");
    expect(rules.map((one) => one.option.id)).toEqual(["low-gravity-0103-b"]);
    expect(rules[0]?.settings).toEqual({ gravity: 0.95 });
    expect(rulesFor(selection, "manual-1987")).toEqual([]);
    expect(rulesFor(undefined, "total-warfare")).toEqual([]);
    expect(selection.enabled).toContain("future-rule");
    const [gravity] = PLAY_OPTIONS.filter((option) => option.id === "low-gravity-0103-b");
    expect(resolveSettings(gravity as PlayOption, undefined)).toEqual({ gravity: 0.5 });
  });
});

describe("the extension point", () => {
  it("lets a later rule register data and effect functions and have every hook reached with no change to the board's modules", () => {
    const probe: PlayOption = {
      id: "probe",
      label: "Probe",
      note: "Touches every hook.",
      book: "A test book",
      page: 1,
      year: 1990,
      level: "licensed-noncanon",
      defaultOn: false,
      settings: [{ id: "n", label: "N", min: 0, max: 5, step: 1, default: 2 }],
      tables: [],
      effects: {
        brackets: (weapon, brackets, s) => [...brackets, { id: "far", label: "far", upTo: weapon.long + (s.n ?? 0), modifier: 6, cite: "p. 1" }],
        weaponBarred: (weapon, _unit, s) => (weapon.name === "Medium Laser" && s.n === 2 ? "Barred by the probe." : null),
        toHit: (shot, s) => [{ label: `probe ${shot.bracket.id}`, value: s.n ?? 0, cite: "p. 1" }],
        cluster: (shot) => (shot.missiles === 6 ? { hits: 3, cite: "p. 1" } : undefined),
        damage: (shot) => ({ points: shot.points * 2, note: "Doubled." }),
        allowance: (_unit, mode, base, s) => (mode === "run" ? base + (s.n ?? 0) : base),
        stepCost: (step) => step.cost + 1,
        terrain: (ground, kind) => (kind === "woods" ? { ...ground, cost: 9 } : ground),
        turnHeat: (u, ground) => [{ label: `probe at ${ground?.kind ?? "nowhere"} for ${u.name}`, value: 1 }],
      },
    };
    undoers.push(registerPlayOption(probe));
    const rules = rulesFor(withOption(NO_SELECTION, "probe", true), "total-warfare");
    expect(rules.map((one) => one.option.id)).toEqual(["probe"]);

    expect(bracketAt(laser, 10, rules)?.id).toBe("far");
    expect(bracketAt(laser, 10, NO_RULES)).toBeNull();
    expect(weaponBarredBy(laser, unit, rules)).toBe("Barred by the probe.");
    const shot = { shooter: unit, target: unit, weapon: laser, bracket: bracketAt(laser, 9, rules) ?? { id: "long", label: "long", upTo: 9, modifier: 4, cite: "p. 118" }, distance: 9, targetGround: null };
    expect(toHitParts(shot, rules)).toEqual([{ label: "probe long", value: 2, cite: "p. 1" }]);
    expect(clusterFor({ ...shot, missiles: 6, roll: 7 }, rules)).toEqual({ hits: 3, cite: "p. 1" });
    expect(clusterFor({ ...shot, missiles: 4, roll: 7 }, rules)).toBeUndefined();
    expect(damageFor({ ...shot, points: 5 }, rules)).toEqual({ points: 10, notes: ["Doubled."] });
    expect(allowanceWith(unit, "run", 6, rules)).toBe(8);
    expect(allowanceWith(unit, "walk", 4, rules)).toBe(4);
    expect(stepCostWith({ unit, ground: { label: "Clear", fill: "", cost: 1, impassable: false, cover: 0 }, kind: "clear", climb: 0, turned: 0, cost: 1 }, rules)).toBe(2);
    const woods = setHex(emptyMap("Probe ground", 3, 3), 2, 2, { terrain: "woods" });
    expect(groundAt(woods, 2, 2, rules)?.rule.cost).toBe(9);
    expect(groundAt(woods, 2, 2, NO_RULES)?.rule.cost).toBe(2);
    expect(turnHeatParts(unit, groundAt(woods, 2, 2, rules), rules)).toEqual([{ label: "probe at woods for Marauder MAD-3R", value: 1 }]);
  });
});
