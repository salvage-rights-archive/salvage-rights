// The BattleTechnology items the first audits left out and the owner brought in (2026-12-11): issue 12's Chart 3 torpedo cites, its underwater infantry gear and Special Technology Options, issue 16's
// WS-3-1A, part names and ejection rules, issue 17's PHX-1K, Dual Cockpit Combat rules, Hiring Hall code and Remuneration table. Figures are the issues', read on the page images.
import { beforeAll, describe, expect, it } from "vitest";
import { magazineListFor } from "../data/battletechnology-designs";
import { BATTLETECHNOLOGY_PART_NAMES, DCC_TRAINING, EJECTION_MODIFIERS, HEAVY_MISSILES, HIRING_HALL_CODE, LANDING_MISHAP, MAGAZINE_RULES, MANUAL_ESCAPE_MISHAP, REMUNERATION, dccTargetModifier, editionYear, ejectionDifference, ejectionRoll, hiringHallCode, magazineRuleCanon, magazineRuleLevel, magazineRulesOf, magazineRulesUsed, mishapFor, EJECTION_MISHAP } from "../data/battletechnology-rules";
import { UNDERWATER_EQUIPMENT, UNDERWATER_MELEE, UNDERWATER_TO_HIT, UNDERWATER_WEAPONS, classicDamageText, classicOf } from "../data/battletechnology-underwater";
import { DESIGNS } from "../data/bt16-21/group-a";
import type { MagazineMechSpec } from "../data/battletechnology-designs";
import { SPECIALIZATIONS, specializationOf } from "../data/infantry-tables";
import { rulesetOf } from "../data/rulesets";
import { magazineDesignOf } from "./battletechnology-designs";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { levelItems } from "./levels";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";
import { offered } from "./infantry/platoon";
import { bipedRecord, mount } from "./fixtures";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const FASA = ["compendium-1990", "rules-of-warfare", "master-rules-1998"];
const ISSUE_12 = "BattleTechnology Issue 12";

describe("issue 12, Chart 3: every torpedo row is cited to p. 43", () => {
  it("lists all seven launchers and their ammunition from the books of 1990 and after, with the figures of the chart", () => {
    // [row, heat, tons, shots a ton]
    const chart: readonly (readonly [string, number, number, number])[] = [
      ["lrt-5-is", 2, 2, 24], ["lrt-10-is", 4, 5, 12], ["lrt-15-is", 5, 7, 8], ["lrt-20-is", 6, 10, 6], ["srt-2-is", 2, 1, 50], ["srt-4-is", 3, 2, 25], ["srt-6-is", 4, 3, 15],
    ];
    for (const [id, heat, tons, shots] of chart) {
      const row = catalog.byId(id);
      const ammo = catalog.byId(`ammo-${id}`);
      expect([id, row?.heat, row?.tons, ammo?.shotsPerTon]).toEqual([id, heat, tons, shots]);
      for (const edition of FASA) {
        expect(rulesetOf(edition).equipment?.get(id), `${edition} ${id}`).toMatchObject({ book: ISSUE_12, page: 43 });
        expect(rulesetOf(edition).equipment?.get(`ammo-${id}`), `${edition} ammo-${id}`).toMatchObject({ book: ISSUE_12, page: 43 });
      }
    }
  });
});

describe("issue 12, pp. 43-45: underwater infantry", () => {
  it("keeps the BattleTroops columns of Chart 5 and Chart 6 as printed and the new gear as infantry rows with the Classic conversion, never the MechWarrior dice, and the price lines of p. 45", () => {
    const heavy = UNDERWATER_WEAPONS.find((one) => one.name === "Heavy SRT-Pack");
    expect(heavy?.battleTroops).toEqual({ range: [26, 80], damage: "12,6,3,1L" });
    expect(heavy).not.toHaveProperty("mechWarrior");
    expect(UNDERWATER_WEAPONS).toHaveLength(14);
    expect(UNDERWATER_WEAPONS.map((one) => [one.name, one.battleTroops.range, one.battleTroops.damage])).toEqual([
      ["Light Spear Gun", [2, 7], "1L"], ["Heavy Spear Gun", [4, 9], "2L"], ["Tranq Gun", [2, 6], "special"], ["Laser Pistol", [4, 8], "4L"], ["Laser Rifle", [8, 36], "5L"], ["Blazer", [8, 36], "10L"],
      ["SRT Pack", [20, 90], "8,4,2 L"], ["Man Pack PPC", [14, 45], "8L"], ["Semi Portable PPC", [30, 80], "12L"], ["Semi Portable Laser", [20, 80], "11L"], ["Semi Portable Heavy Laser", [30, 100], "14L"],
      ["LAW-T", [6, 24], "7,3,1L"], ["VLAW-T", [4, 44], "3/2/1L"], ["Heavy SRT-Pack", [26, 80], "12,6,3,1L"],
    ]);
    expect(UNDERWATER_MELEE.map((one) => [one.name, one.battleTroops])).toEqual([["Dagger", "1L"], ["Sword", "2L"], ["Vibrodagger", "2L"], ["Vibroblade", "3L"], ["Stunstick", "1L"], ["Bang Stick", "4L"]]);
    for (const weapon of UNDERWATER_WEAPONS.filter((one) => one.introduced === true)) {
      const row = catalog.byId(weapon.row ?? "");
      expect([weapon.name, row?.units, row?.damage, row?.range, row?.cite]).toEqual([weapon.name, ["infantry"], classicDamageText(weapon), undefined, { book: ISSUE_12, page: 43 }]);
      expect(row?.damage, `${weapon.name} carries no MechWarrior dice`).not.toMatch(/D6/);
    }
    expect(catalog.byId("underwater-bang-stick-is")).toMatchObject({ damage: "1", cite: { book: ISSUE_12, page: 44 } });
    expect(catalog.byId("underwater-bang-stick-is")?.damage).not.toMatch(/D6/);
    expect(catalog.byId("underwater-scuba-is")?.tons).toBe(UNDERWATER_EQUIPMENT.scuba.kg / 1000);
    expect([UNDERWATER_EQUIPMENT.wetSuit.cost, UNDERWATER_EQUIPMENT.jumpPack.cost, UNDERWATER_EQUIPMENT.mammal.cost, UNDERWATER_EQUIPMENT.mammal.monthly]).toEqual([75, 10_500, 2_500_000, 7_500]);
    expect(catalog.byId("underwater-aquatic-mammal-is")?.cite.page).toBe(45);
  });

  it("converts each Chart 5 weapon to Classic BattleTech by the printed rule (BattleTroops p. 24: 12 dots a hex, 4 L a point) held to the cap of Chart 2 (laser 0-2 hexes, SMT launcher 0-6)", () => {
    expect(UNDERWATER_TO_HIT).toEqual({ laser: [2, 5, 7], smt: [3, 4, 4, 6, 6, 8, 8] });
    // [weapon, damage in points (impact dot first), the BattleTroops short and long ranges in whole hexes, the longest range after the cap, the to-hit by hex]
    const table: readonly (readonly [string, number[], number[], number, number[] | undefined])[] = [
      ["Light Spear Gun", [0.25], [0, 0], 0, undefined],
      ["Heavy Spear Gun", [0.5], [0, 0], 0, undefined],
      ["Tranq Gun", [], [0, 0], 0, undefined],
      ["Laser Pistol", [1], [0, 0], 0, [2]],
      ["Laser Rifle", [1.25], [0, 3], 2, [2, 5, 7]],
      ["Blazer", [2.5], [0, 3], 2, [2, 5, 7]],
      ["SRT Pack", [2, 1, 0.5], [1, 7], 6, [3, 4, 4, 6, 6, 8, 8]],
      ["Man Pack PPC", [2], [1, 3], 2, [2, 5, 7]],
      ["Semi Portable PPC", [3], [2, 6], 2, [2, 5, 7]],
      ["Semi Portable Laser", [2.75], [1, 6], 2, [2, 5, 7]],
      ["Semi Portable Heavy Laser", [3.5], [2, 8], 2, [2, 5, 7]],
      ["LAW-T", [1.75, 0.75, 0.25], [0, 2], 2, [3, 4, 4]],
      ["VLAW-T", [0.75, 0.5, 0.25], [0, 3], 3, [3, 4, 4, 6]],
      ["Heavy SRT-Pack", [3, 1.5, 0.75, 0.25], [2, 6], 6, [3, 4, 4, 6, 6, 8, 8]],
    ];
    for (const [name, damage, hexes, max, toHit] of table) {
      const weapon = UNDERWATER_WEAPONS.find((one) => one.name === name);
      if (weapon === undefined) throw new Error(name);
      const figures = classicOf(weapon);
      expect([name, figures.damage, figures.hexes, figures.maxHexes, figures.toHit]).toEqual([name, damage, hexes, max, toHit]);
    }
    expect(table.map(([name]) => name)).toEqual(UNDERWATER_WEAPONS.map((one) => one.name));
  });

  it("carries the VLAW-T BattleTroops range as printed, 4/44, with no slip claimed and nothing waiting on the owner (owner ruling 2026-12-12)", () => {
    const vlaw = UNDERWATER_WEAPONS.find((one) => one.name === "VLAW-T");
    expect(vlaw?.battleTroops.range).toEqual([4, 44]);
    expect(vlaw).not.toHaveProperty("open");
    expect(vlaw?.note).toBe("BattleTroops range as printed, 4/44; no slip is claimed (owner ruling 2026-12-12).");
    expect(vlaw?.note).not.toMatch(/await|corrected|4\/14/i);
    expect(UNDERWATER_WEAPONS.filter((one) => "open" in one)).toEqual([]);
    // The Dagger's print slip and minimum are the MechWarrior column's: see rpg/gear/bt-12-underwater-weapons.test.ts.
  });

  it("lists the gear and the weapons as canon in the FASA-era books of 1990 and after, marks the converted Classic figures reconstructed, and offers it all at Licensed non-canon in the current books (owner ruling 2026-12-12)", () => {
    for (const edition of FASA) expect(rulesetOf(edition).equipment?.get("underwater-scuba-is"), edition).toMatchObject({ level: "standard", book: ISSUE_12, page: 45 });
    for (const edition of FASA) {
      for (const [id, page] of [["underwater-law-t-is", 43], ["underwater-light-spear-gun-is", 43], ["underwater-vlaw-t-is", 43], ["underwater-bang-stick-is", 44]] as const) {
        expect(rulesetOf(edition).equipment?.get(id), `${edition} ${id}`).toEqual({ level: "standard", book: ISSUE_12, page });
      }
    }
    // The Compendium of 1990 is the first book printed in or after the issue; none of the earlier ones lists them.
    for (const edition of ["manual-1987", "third-edition"]) expect(rulesetOf(edition).equipment?.has("underwater-law-t-is"), edition).toBeFalsy();
    // The Classic figure is converted, so each row and each conversion says so.
    for (const weapon of UNDERWATER_WEAPONS) expect([weapon.name, classicOf(weapon).reconstructed]).toEqual([weapon.name, true]);
    for (const weapon of UNDERWATER_WEAPONS.filter((one) => one.introduced === true)) expect(catalog.byId(weapon.row ?? "")?.printedNote, weapon.name).toMatch(/^Reconstructed: .*BattleTroops p\. 24/);
    expect(catalog.byId("underwater-bang-stick-is")?.printedNote).toMatch(/^Reconstructed: /);
    const row = catalog.byId("underwater-heavy-srt-pack-is");
    expect(row?.rulesLevel).toBe("licensed-noncanon");
    expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: 3050, unit: "infantry", level: "licensed-noncanon" }).some((one) => one.id === "underwater-heavy-srt-pack-is")).toBe(true);
  });

  it("adds underwater troops as a specialty of foot infantry at Licensed non-canon, with the printed 8 kg and the standard SCUBA row's other figures marked as ours", () => {
    const spec = specializationOf("underwater-bt12");
    expect([spec?.addedTons, spec?.motives, spec?.level, spec?.figuresOf, spec?.cite]).toEqual([0.008, ["foot"], "licensed-noncanon", "scuba-standard", { book: ISSUE_12, page: 45 }]);
    const scuba = SPECIALIZATIONS.find((one) => one.id === "scuba-standard");
    expect([spec?.maxSquad, spec?.maxPlatoon, spec?.costFactor, spec?.bvModifier]).toEqual([scuba?.maxSquad, scuba?.maxPlatoon, scuba?.costFactor, scuba?.bvModifier]);
    if (spec === undefined) throw new Error("no specialty");
    expect([offered("advanced", 3050, spec), offered("licensed-noncanon", 3050, spec), offered("advanced", 3050, spec, true)]).toEqual([false, true, true]);
  });
});

describe("the magazine's optional rules", () => {
  it("are canon (Experimental) in the FASA-era books printed in or after their issue and Licensed non-canon in every other edition", () => {
    const rule = (id: string) => MAGAZINE_RULES.find((one) => one.id === id);
    const sto = rule("bt12-sto-double-heat-sinks");
    const ejection = rule("bt16-ejection");
    if (sto === undefined || ejection === undefined) throw new Error("rule missing");
    expect(editionYear("compendium-1990")).toBe(1990);
    // The Compendium (1990) is the year of issue 12 and a year before issue 16.
    // Where the edition has no Experimental level the rule stands at the edition's highest canon level.
    expect([magazineRuleLevel(sto, rulesetOf("compendium-1990")), magazineRuleLevel(ejection, rulesetOf("compendium-1990"))]).toEqual(["standard", "licensed-noncanon"]);
    expect(rulesetOf("master-rules-1998").levels.includes(magazineRuleLevel(ejection, rulesetOf("master-rules-1998")))).toBe(true);
    expect(magazineRuleCanon(ejection, rulesetOf("master-rules-1998"))).toBe(true);
    expect([magazineRuleCanon(ejection, rulesetOf("total-warfare")), magazineRuleLevel(ejection, rulesetOf("total-warfare")), magazineRuleLevel(sto, rulesetOf("master-rules-revised"))]).toEqual([false, "licensed-noncanon", "licensed-noncanon"]);
  });

  it("offer the dual cockpit rules only on a 'Mech that mounts the dual combat cockpit, and are off until switched on", () => {
    const ruleset = rulesetOf("total-warfare");
    expect(magazineRulesOf(ruleset).map((rule) => rule.id)).toEqual(["bt12-sto-double-heat-sinks", "bt12-sto-improved-tracking", "bt12-sto-heavy-missiles", "bt16-ejection"]);
    expect(magazineRulesOf(ruleset, "mech", ["dual-combat-cockpit-is"]).map((rule) => rule.id)).toContain("bt17-dual-cockpit-combat");
    expect(magazineRulesOf(ruleset, "vehicle")).toEqual([]);
    expect(magazineRulesOf(rulesetOf("gothic"))).toEqual([]);
    const base = bipedRecord({ editionId: "total-warfare", rulesLevel: "licensed-noncanon" });
    expect(magazineRulesUsed(ruleset, base)).toEqual([]);
    const on: MechRecord = { ...base, alternativeRules: ["bt16-ejection", "bt17-dual-cockpit-combat"], mounts: [...base.mounts, mount("dcc", "dual-combat-cockpit-is", "HD", 3)] };
    expect(magazineRulesUsed(ruleset, on).map((rule) => rule.id)).toEqual(["bt16-ejection", "bt17-dual-cockpit-combat"]);
    expect(levelItems(on, catalog).filter((item) => item.where.field === "alternativeRules").map((item) => [item.level, item.cite?.book])).toEqual([["licensed-noncanon", "BattleTechnology Issue 16"], ["licensed-noncanon", "BattleTechnology Issue 17"]]);
  });

  it("hold the printed figures of the Special Technology Options, the ejection tables, the dual cockpit rules, the Hiring Hall code and the Remuneration table", () => {
    expect(HEAVY_MISSILES).toMatchObject({ damagePerHit: 2, weightFactor: 2, shotsPerTon: { 5: 12, 10: 6, 15: 4, 20: 3 } });
    // Ejection: 2D6 plus the piloting modifier and the modifiers; 7 or more is a mishap, by how far past 6.
    expect(EJECTION_MODIFIERS).toHaveLength(15);
    expect(EJECTION_MODIFIERS.find(([name]) => name.startsWith("Gyro"))?.[1]).toBe(2);
    const roll = ejectionRoll(5, 1, [1, 2]);
    expect([roll, ejectionDifference(roll)]).toEqual([9, 3]);
    expect(mishapFor(EJECTION_MISHAP, 3)?.result).toMatch(/takes 3 hits/);
    expect(mishapFor(EJECTION_MISHAP, 12)?.result).toMatch(/killed instantly/);
    expect(mishapFor(EJECTION_MISHAP, 0)).toBeUndefined();
    // The Landing Mishap table is cut off at row 11 in the print: nothing is made up for it.
    expect([LANDING_MISHAP.length, mishapFor(LANDING_MISHAP, 11)]).toEqual([10, undefined]);
    expect([mishapFor(MANUAL_ESCAPE_MISHAP, 5)?.trapped, mishapFor(MANUAL_ESCAPE_MISHAP, 8)?.result]).toEqual([2, "No manual escape possible. MechWarrior takes 4 hits."]);
    // Dual Cockpit Combat.
    expect([0, 2, 3, 6, 9, 10, 14].map(dccTargetModifier)).toEqual([1, 1, 2, 3, 4, 5, 5]);
    expect([DCC_TRAINING.newCharacterCost, DCC_TRAINING.level3.damageBeforeRoll]).toEqual([{ points: 3, levels: 3 }, 30]);
    // Hiring Hall.
    expect(hiringHallCode("H/F/L")).toEqual({ need: "H", pay: "F", conditions: "L" });
    expect(hiringHallCode("HFL")).toBeUndefined();
    expect(HIRING_HALL_CODE.fields).toEqual(["need", "pay", "conditions"]);
    expect(REMUNERATION.map((row) => [row.role, row.veteranElite, row.regular, row.green])).toEqual([
      ["Infantry, Armor", 12_000, 8_000, 6_000], ["Artillery", 10_000, 5_000, 2_000], ["MechWarriors, AeroSpace Pilots", 2_000, 1_200, 750], ["Engineers", 2_000, 1_000, 500], ["Support (Tech)", 1_500, 1_000, 750],
    ]);
  });
});

describe("issue 16 and 17 designs and names", () => {
  const spec = (model: string) => DESIGNS.find((one): one is MagazineMechSpec => one.family === "mech" && one.model === model);

  it("builds the WS-3-1A (issue 16, p. 50) and the PHX-1K (issue 17, p. 35) as designs that are never OFFICIAL, with the armor of the box and the lasers of the text", () => {
    const phx = spec("PHX-1K");
    const variant = spec("WS-3-1A");
    if (phx === undefined || variant === undefined) throw new Error("design missing");
    const sum = (one: MagazineMechSpec) => Object.values(one.armor).reduce<number>((total, plate) => total + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
    expect([sum(phx), phx.armorFactor, phx.tons, phx.engine, phx.heatSinks]).toEqual([152, 152, 45, 270, 13]);
    expect(phx.mounts.map(([id, where]) => `${id}@${where}`)).toEqual(["large-laser-is@RA", "medium-laser-is@RA", "medium-laser-is@LA", "small-laser-is@CT"]);
    const ws = (id: string) => variant.mounts.filter(([one]) => one === id).length;
    expect([ws("medium-laser-is"), ws("small-pulse-laser-is"), ws("medium-pulse-laser-is"), ws("jump-jet-is")]).toEqual([3, 1, 0, 4]);
    for (const [id, edition] of [["battletechnology-17-phx-1k", "master-rules-1998"], ["battletechnology-16-ws-3-1a", "rules-of-warfare"], ["battletechnology-17-phx-1k", "total-warfare"]] as const) {
      expect(magazineListFor(edition).some((one) => one.id === id), `${edition} ${id}`).toBe(true);
      const unit = magazineDesignOf(id, edition, catalog) as MechRecord;
      expect([id, officialState(unit).official]).toEqual([id, false]);
      expect(unit.tons).toBe(id.includes("phx") ? 45 : 25);
    }
    // The 45-ton frame's weights add up: the box's armor is its maxima and the engine is the 270 the 6 walking MP need.
    expect(weights(magazineDesignOf("battletechnology-17-phx-1k", "master-rules-1998", catalog) as MechRecord, catalog.factsOf).total).toBeLessThanOrEqual(45.5);
  });

  it("names the armor and jump jets the issue 16 sheets give, in the notes of the designs that carry them", () => {
    expect(BATTLETECHNOLOGY_PART_NAMES.map(([name]) => name)).toEqual(["Starshield", "Protech Ultra", "Valiant Buckler", "Hildco Model 10.5"]);
    for (const [name, , model] of BATTLETECHNOLOGY_PART_NAMES) expect((spec(model)?.slips ?? DESIGNS.find((one) => one.model === model)?.slips ?? []).some((slip) => slip.includes(name)), `${name} on ${model}`).toBe(true);
  });

  it("cites issue 17 p. 48 on the issue 11 TIA-1A record, which it reprints, and makes no second record", () => {
    expect(DESIGNS.filter((one) => one.model === "TIA-1A")).toEqual([]);
    const listed = magazineListFor("master-rules-1998").find((one) => one.name.includes("TI-1A"));
    expect(listed?.slips?.some((slip) => slip.includes("issue 17 (p. 48)"))).toBe(true);
  });
});
