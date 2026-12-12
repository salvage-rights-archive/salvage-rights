import { describe, expect, it } from "vitest";
import {
  atBreakPoint, BT_OPTIONAL_RULES, btOptionalRule, CASUALTY_TABLE, casualtiesFor, COVER_MODIFIERS, HOUSE_MODIFIERS, inclinationResult, kitPrice, leadershipResult, MORALE, moraleTarget, optionalRuleCite, optionalRulesFor,
  optionalRuleStatus, QUICKSAND_WEAPONS, quicksandJumpJets, quicksandWeaponResult, TASK_FORCE_MECH_LANCES, TASK_FORCE_REQUIREMENTS, TASK_FORCE_SUBUNITS, TASK_FORCE_VEHICLES,
} from "./battletechnology-optional-rules";
import { CASUALTY_SLIPS } from "./battletechnology-casualties";

describe("the BattleTechnology optional rules", () => {
  it("are six rules, all off by default, each cited to its issue and first page", () => {
    expect(BT_OPTIONAL_RULES.map((rule) => [rule.id, rule.defaultOn, optionalRuleCite(rule).page])).toEqual([
      ["bt-quicksand", false, 32], ["bt-one-man-one-death", false, 36], ["bt-random-inclinations", false, 42], ["bt-leadership", false, 43], ["bt-field-modification-kits", false, 25], ["bt-task-force", false, 28],
    ]);
    expect(optionalRuleCite(btOptionalRule("bt-leadership")!).book).toBe("BattleTechnology Issue 20");
  });

  it("are hidden in an edition older than the issue, canon in a FASA-era edition from its year, and apocryphal after FASA", () => {
    const quicksand = btOptionalRule("bt-quicksand")!;
    const kits = btOptionalRule("bt-field-modification-kits")!;
    expect(["manual-1987", "compendium-1990"].map((id) => optionalRuleStatus(quicksand, id))).toEqual(["hidden", "hidden"]);
    expect(optionalRuleStatus(quicksand, "master-rules-1998")).toBe("canon");
    expect(["master-rules-revised", "total-warfare", "bcr-tm"].map((id) => optionalRuleStatus(quicksand, id))).toEqual(["apocryphal", "apocryphal", "apocryphal"]);
    expect(optionalRuleStatus(kits, "third-edition")).toBe("canon");
    // the RPG editions: MechWarrior (1986) predates the issues; the second edition with its 1995 Companion and the third are FASA-era; later books are not.
    expect(["mw1", "mw2", "mw3", "classic-rpg", "atow", "destiny"].map((id) => optionalRuleStatus(btOptionalRule("bt-leadership")!, id))).toEqual(["hidden", "canon", "canon", "apocryphal", "apocryphal", "apocryphal"]);
    expect(optionalRulesFor("manual-1987")).toEqual([]);
    expect(optionalRulesFor("total-warfare").every((one) => one.status === "apocryphal")).toBe(true);
  });
});

describe("Quicksand (issue 20, pp. 32-34)", () => {
  it("reads the jump jet table at every roll from 2 to 12, and the weapon tables so that every roll has exactly one row", () => {
    expect([2, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((roll) => quicksandJumpJets(roll)?.result)).toEqual(["explodes", "explodes", "collapse", "collapse", "disabled", "disabled", "clogged", "clogged", "cleared", "cleared"]);
    for (const weapon of ["autocannon", "missile-rack"] as const) {
      for (const muck of ["wet", "dry"] as const) {
        for (let roll = 2; roll <= 12; roll += 1) expect(QUICKSAND_WEAPONS.filter((row) => row.weapon === weapon && row.muck === muck && roll >= row.from && roll <= row.to), `${weapon} ${muck} ${String(roll)}`).toHaveLength(1);
      }
    }
    expect(quicksandWeaponResult("autocannon", "wet", 9)?.result).toBe("clears");
    expect(quicksandWeaponResult("autocannon", "dry", 11)?.result).toBe("partial-explosion");
    expect(quicksandWeaponResult("missile-rack", "dry", 9)?.result).toBe("explodes-in-rack");
    // a coated bore adds 2: a dry autocannon rolling 10 clears at 12
    expect(quicksandWeaponResult("autocannon", "dry", 10, true)?.result).toBe("clears");
  });
});

describe("One Man, One Death (issue 20, pp. 36-40)", () => {
  it("holds the 41 rows of the casualty table, each running to the last column, never falling as the roll rises, and states its three print slips", () => {
    expect(CASUALTY_TABLE).toHaveLength(41);
    const slipRows = new Set(CASUALTY_SLIPS.map(([id]) => id));
    for (const row of CASUALTY_TABLE) {
      expect(row.from + row.values.length, row.id).toBe(18);
      if (!slipRows.has(row.id)) expect(row.values.every((value, index) => index === 0 || value >= (row.values[index - 1] ?? 0)), row.id).toBe(true);
    }
    expect([...slipRows].every((id) => CASUALTY_TABLE.some((row) => row.id === id))).toBe(true);
    expect(CASUALTY_TABLE.filter((row) => row.clanOnly).map((row) => row.name)).toEqual(["Cluster AC/2", "Cluster AC/5", "Cluster AC/10", "Cluster AC/20"]);
  });

  it("reads casualties for a weapon and an adjusted roll: none below the row's first column, the last column's figure past the edge, the cover modifier added by the caller", () => {
    expect([casualtiesFor("ballistic-ac-20", 1), casualtiesFor("ballistic-ac-20", 2), casualtiesFor("ballistic-ac-20", 17), casualtiesFor("ballistic-ac-20", 30)]).toEqual([0, 1, 20, 20]);
    expect(casualtiesFor("artillery-arrow-iv", 7 + COVER_MODIFIERS.open)).toBe(18);
    expect(casualtiesFor("no-such-row", 7)).toBeUndefined();
  });

  it("works out a morale target from the class and its modifiers, and checks only at a break point just passed", () => {
    expect(MORALE.green.jumpBreakPoints).toBeUndefined();
    expect(moraleTarget("regular", ["in-open", "facing-multiple-mechs"])).toBe(10);
    expect(moraleTarget("elite", ["prepared-position-unknown", "in-building-or-prepared-position"])).toBe(3);
    expect([atBreakPoint("regular", false, 22, 21), atBreakPoint("regular", false, 25, 22), atBreakPoint("regular", true, 16, 15)]).toEqual([true, false, true]);
  });
});

describe("Random Inclinations and Leadership (issue 20, pp. 42-43)", () => {
  it("rolls a natural 2 again, taking the starred result on a second total of 5 or less and the 2-4 band on 6 or more", () => {
    expect([inclinationResult("courage", 2, [], 3), inclinationResult("courage", 2, [], 6), inclinationResult("care", 2, ["veteran"], 5), inclinationResult("aggression", 2, [], 5)]).toEqual(["Yellow", "Chicken", "Careless/Clumsy", "A Saint"]);
    expect([inclinationResult("courage", 8), inclinationResult("courage", 12), inclinationResult("courage", 12, ["kuritan"]), inclinationResult("aggression", 11, ["liao"])]).toEqual(["Brave/Bold", "Gung Ho", "Suicidally Brave", "Psychotic"]);
  });

  it("gives the leadership result from the margin (MechWarrior II) or the roll made (MechWarrior and BattleTech), the two columns reading alike", () => {
    expect([4, 3, 1, -1, -2, -5].map((margin) => leadershipResult(margin, "mw2-margin").id)).toEqual(["total-obedience", "follows", "follows-cautiously", "supports-own-style", "comm-problems", "out-of-control"]);
    expect([5, 4, 2, 0, -1, -3].map((made) => leadershipResult(made, "mw1-made").id)).toEqual(["total-obedience", "follows", "follows-cautiously", "supports-own-style", "comm-problems", "out-of-control"]);
    expect(leadershipResult(4, "mw2-margin").targetChange).toBe(-2);
  });
});

describe("Field Modification Kits and the task force (issue 19)", () => {
  it("prices a kit at the new equipment times 3 plus the House Modifier, or 3 times it, and holds the six house figures", () => {
    expect(HOUSE_MODIFIERS).toEqual({ davion: 1.8, kurita: 2, liao: 2.3, marik: 1.5, periphery: 2.2, steiner: 1.6 });
    expect(kitPrice(1_000_000, "steiner")).toBe(4_600_000);
    expect(kitPrice(1_000_000, "steiner", "product")).toBe(4_800_000);
  });

  it("has twenty sub-units whose 'Mech lances add up to the design counts the page lists", () => {
    expect(TASK_FORCE_SUBUNITS).toHaveLength(20);
    const totals: Record<string, number> = {};
    for (const force of Object.values(TASK_FORCE_MECH_LANCES)) {
      for (const lance of force) for (const member of TASK_FORCE_SUBUNITS.find((sub) => sub.id === lance)?.members ?? []) totals[member.name] = (totals[member.name] ?? 0) + member.count;
    }
    expect(totals).toEqual(TASK_FORCE_REQUIREMENTS);
  });

  it("lists the vehicles and prices of p. 37 with the package pages' differing figures named as slips", () => {
    expect(TASK_FORCE_VEHICLES.find((one) => one.name.startsWith("Long Tom"))?.price).toBe(14_211_000);
    expect(TASK_FORCE_VEHICLES.filter((one) => one.slip !== undefined).map((one) => one.name)).toEqual(["Sniper (100 t)", "Long Tom (100 t)", "Improved AA/M (100 t)", "AA Hover (50 t)"]);
  });
});
