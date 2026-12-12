// The Second Edition module run through the engine, worked against the book's own examples and every archetype it prints (pages named in each test).
import { describe, expect, it } from "vitest";
import { build } from "../engine/build";
import type { Built } from "../engine/build";
import { newCharacter, pickOption, pickSet } from "../engine/character";
import type { Advance, Character, Pick } from "../engine/character";
import { MODULES, moduleOf } from "../engine/registry";
import { sheetModel } from "../engine/sheet";
import { convertCharacter } from "../convert";
import { ARCHETYPE_ROWS, ASSETS, ATTRIBUTES, MASTER_TABLE, OPTIONS, SKILLS, archetypeTemplate, attributePoints } from "./data";
import { MW2 } from "./module";
import { characteristicOf, experienceClass, savingTarget, skillCost } from "./rules";

const mk = (picks: Pick[] = [], advances: Advance[] = [], books: string[] = []): Character => {
  const c = newCharacter("mw2", "construction", "t");
  c.build = picks;
  c.advances = advances;
  c.books = books;
  return c;
};
const B = (picks: Pick[] = [], advances: Advance[] = [], books: string[] = []): Built => build(mk(picks, advances, books), MW2);
const attr = (a: string, v: number): Pick => pickSet("attributes", `attr:${a}`, v);
const skill = (s: string, v: number): Pick => pickSet("skills", `skill:${s}`, v);
const priority = (column: string, level: number): Pick => ({ kind: "priority", step: "priorities", column, priority: level });
const derived = (b: Built, id: string) => b.derived.find((d) => d.id === id)?.value;
const target = (b: Built, key: string): number | undefined => {
  const r = b.lines.find((l) => l.key === key)?.resolution;
  return r?.kind === "target" ? r.target : undefined;
};
const errors = (b: Built): string[] => [...new Set(b.findings.filter((f) => f.level === "error").map((f) => f.check))];
const left = (b: Built, currency: string) => b.budgets.find((x) => x.currency === currency)?.left;

describe("the module", () => {
  it("is registered, and its data has one row for each id", () => {
    expect(moduleOf("mw2")).toBe(MW2);
    expect(Object.keys(MODULES).sort()).toEqual(["mw1", "mw2"]);
    const dupes = (list: string[]): string[] => list.filter((x, i) => list.indexOf(x) !== i);
    expect(dupes(OPTIONS.map((o) => `${o.group}/${o.id}`))).toEqual([]);
    expect(dupes(SKILLS.map((s) => s.id))).toEqual([]);
    expect(dupes(ARCHETYPE_ROWS.map((a) => a.id))).toEqual([]);
  });

  it("holds the book's tables as printed (spot checks on page images)", () => {
    // Master Character Table, p. 14.
    expect(MASTER_TABLE.rows.map((r) => r.data?.attributes)).toEqual([18, 21, 24, 27, 30]);
    expect(MASTER_TABLE.rows.map((r) => r.data?.skills)).toEqual([8, 12, 16, 20, 24]);
    expect(MASTER_TABLE.rows.map((r) => r.data?.advantages)).toEqual([0, 1, 2, 3, 4]);
    expect(MASTER_TABLE.rows.map((r) => r.data?.race)).toEqual(["human", "human", "clan-warrior", "clan-pilot", "elemental"]);
    expect(ATTRIBUTES.map((a) => a.id)).toEqual(["bld", "ref", "int", "lrn", "cha"]);
    expect(SKILLS).toHaveLength(68);
    expect([1, 2, 3, 4, 5, 6].map(skillCost)).toEqual([1, 3, 6, 10, 15, 21]);
    expect(ASSETS).toEqual([500, 5000, 50000, 500000]);
    expect(ARCHETYPE_ROWS.filter((a) => a.book === "core")).toHaveLength(16);
    expect(ARCHETYPE_ROWS.filter((a) => a.book === "companion")).toHaveLength(12);
  });
});

describe("priorities (pp. 14-15)", () => {
  it("each level reads the table: attribute, skill and advantage points, the race and the vehicle", () => {
    const b = B([priority("race", 3), priority("attributes", 2), priority("skills", 4), priority("advantages", 1), priority("vehicle", 0)]);
    expect(b.budgets.find((x) => x.currency === "attributes")?.available).toBe(24);
    expect(b.budgets.find((x) => x.currency === "skills")?.available).toBe(24);
    expect(b.budgets.find((x) => x.currency === "advantages")?.available).toBe(1);
    expect(b.picked.race).toEqual(["clan-pilot"]);
    expect(b.flags.has("clan")).toBe(true);
    // The Clan fighter pilot's changes (p. 16) come on top of what is bought: -1 BLD, +2 REF, +1 INT.
    expect(b.attributes.ref?.score).toBe(3);
    expect(b.attributes.bld?.score).toBe(0);
    expect(b.attributes.ref?.max).toBe(8);
    expect(b.attributes.bld?.max).toBe(5);
  });

  it("the standard way wants each level once; the flexible way wants ten points in all", () => {
    const twice = B([priority("race", 0), priority("attributes", 2), priority("skills", 2), priority("advantages", 1), priority("vehicle", 3)]);
    expect(errors(twice)).toContain("priority-levels");
    const flexible = B([pickOption("priority-method", "flexible"), priority("race", 0), priority("attributes", 3), priority("skills", 3), priority("advantages", 3), priority("vehicle", 3)]);
    expect(errors(flexible)).toContain("priority-total");
    expect(errors(flexible)).not.toContain("priority-levels");
    const fine = B([priority("race", 0), priority("attributes", 3), priority("skills", 2), priority("advantages", 1), priority("vehicle", 4)]);
    expect(errors(fine)).not.toContain("priority-levels");
    expect(derived(fine, "priority-points")).toBe(10);
  });
});

describe("attributes (p. 15)", () => {
  it("cost a point each, Intuition double, and an attribute left alone stands at 1", () => {
    expect([attributePoints("bld", 5), attributePoints("int", 5)]).toEqual([5, 10]);
    const b = B([priority("attributes", 2), attr("bld", 4), attr("ref", 6), attr("int", 5), attr("lrn", 4)]);
    // 4 + 6 + 10 + 4 = 24, and CHA left at 1 is 1 more.
    expect(b.budgets.find((x) => x.currency === "attributes")?.spent).toBe(25);
    expect(left(b, "attributes")).toBe(-1);
    expect(errors(b)).toContain("budget-over");
  });

  it("go no higher than the race allows, and the minimums for a MechWarrior apply (p. 15, p. 16)", () => {
    const human7 = B([attr("bld", 7)]);
    expect(human7.findings.map((f) => f.check)).toContain("attribute-scale");
    const exceptional = B([attr("bld", 7), { kind: "options", step: "advantages", options: ["exceptional-attribute-bld"] }]);
    expect(exceptional.findings.map((f) => f.check)).not.toContain("attribute-scale");
    const slow = B([attr("ref", 3), attr("int", 5), skill("gunnery-battlemech", 1)]);
    expect(errors(slow)).toContain("mechwarrior-minimum");
    const primary = B([priority("race", 2), attr("ref", 4), attr("int", 4), { kind: "option", step: "package", option: "primary-clan-warrior" }]);
    // REF 5 and INT 5 with the Clan MechWarrior's +1 each: they meet the Primary's 5.
    expect(errors(primary)).not.toContain("mechwarrior-minimum");
    const low = B([priority("race", 2), attr("ref", 3), attr("int", 4), { kind: "option", step: "package", option: "primary-clan-warrior" }]);
    expect(errors(low)).toContain("mechwarrior-minimum");
  });
});

describe("skills and packages (pp. 16-19)", () => {
  it("a level costs its own number in points, and none starts above LRN", () => {
    const b = B([priority("skills", 1), attr("lrn", 3), skill("medtech", 3), skill("tactics", 4)]);
    // Level 3 is 6 points and level 4 is 10.
    expect(b.budgets.find((x) => x.currency === "skills")?.spent).toBe(16);
    expect(errors(b)).toContain("skill-over-learn");
  });

  it("a Clan package costs a third less, an Inner Sphere package a quarter, and building on it costs the usual", () => {
    const full = (id: string): number => {
      const pkg = OPTIONS.find((o) => o.id === id);
      return (pkg?.grants ?? []).reduce((sum, g) => sum + skillCost(g.amount), 0);
    };
    const cost = (id: string): number => OPTIONS.find((o) => o.id === id)?.cost?.[0]?.amount ?? 0;
    for (const id of ["primary-clan-warrior", "secondary-clan-warrior", "clan-pilot-package", "elemental-package"]) expect(cost(id)).toBe((full(id) * 2) / 3);
    expect([9, 15, 12, 18]).toEqual(["basic-academy", "advanced-academy", "basic-university", "advanced-university"].map(cost));
    const b = B([priority("race", 2), { kind: "option", step: "package", option: "primary-clan-warrior" }, skill("gunnery-battlemech", 5)]);
    // 20 for the package and 5 more for the fifth level of Gunnery/BattleMech.
    expect(b.budgets.find((x) => x.currency === "skills")?.spent).toBe(25);
    expect(b.skills["gunnery-battlemech"]?.raw).toBe(5);
  });

  it("an academy package gives a level to each skill chosen for its slots, and the chosen training lists are checked", () => {
    const pkg: Pick = { kind: "option", step: "package", option: "basic-academy", choose: { mos1: "bm-pilot", s1: "gunnery-battlemech", s2: "piloting-battlemech", s3: "medtech", s4: "small-arms" } };
    const b = B([attr("lrn", 4), pkg]);
    expect(b.skills["gunnery-battlemech"]?.raw).toBe(2);
    expect(b.skills.medtech?.raw).toBe(2);
    expect(b.skills["small-arms"]?.raw).toBe(1);
    expect(b.findings.map((f) => f.check)).toContain("package-slots");
    const off: Pick = { kind: "option", step: "package", option: "basic-academy", choose: { mos1: "bm-pilot", s1: "gunnery-battlemech", s2: "medtech" } };
    expect(B([off]).findings.map((f) => f.check)).toContain("package-required");
  });

  it("Piloting/Battlesuit is Athletic with the Companion and Physical without it", () => {
    const picks = [attr("bld", 6), attr("ref", 6), attr("int", 5), skill("piloting-battlesuit", 2)];
    // Athletic 18 - 12 = 6; Physical 18 - 11 = 7.
    expect(target(B(picks), "piloting-battlesuit")).toBe(5);
    expect(target(B(picks, [], ["companion"]), "piloting-battlesuit")).toBe(4);
  });
});

describe("characteristics and rolls (pp. 10, 19)", () => {
  it("works the book's example: Physical 8 and Gunnery level 4 give a target of 4", () => {
    // Physical is 18 less REF and INT: REF 5 and INT 5 give 8.
    const b = B([attr("ref", 5), attr("int", 5), skill("gunnery-battlemech", 4)]);
    expect(derived(b, "physical")).toBe("8+");
    expect(target(b, "gunnery-battlemech")).toBe(4);
    expect(characteristicOf(5, 5)).toBe(8);
    expect(b.lines.find((l) => l.key === "gunnery-battlemech")?.columns.roll).toBe("4+");
  });

  it("rolls an untrained skill on three dice, the lowest two, against the characteristic", () => {
    const b = B([attr("ref", 5), attr("int", 5)]);
    const r = b.lines.find((l) => l.key === "stealth")?.resolution;
    expect(r).toMatchObject({ kind: "target", target: 8, dice: { count: 3, keep: { n: 2, which: "low" } } });
  });

  it("prints the saving roll as the stat blocks do, 12 less the score", () => {
    expect(savingTarget(5)).toBe(7);
    expect(derived(B([attr("bld", 4)]), "save-bld")).toBe("8+");
  });
});

describe("advantages (p. 21; Companion pp. 11-12)", () => {
  it("cost their points, set the figures they change, and are listed as traits for the sheet", () => {
    const b = B([priority("advantages", 4), { kind: "options", step: "advantages", options: ["extra-edge-2", "wealth-1", "well-equipped-1"] }]);
    expect(b.budgets.find((x) => x.currency === "advantages")?.spent).toBe(4);
    expect(derived(b, "edge")).toBe(3);
    expect(derived(b, "assets")).toBe(5000);
    expect(derived(b, "equipment-allowance")).toBe(1000);
    expect(b.traits["extra-edge"]?.points).toBe(2);
  });

  it("Natural Aptitude costs 3 for a combat skill and 2 for any other, and asks which", () => {
    const combat = B([{ kind: "options", step: "advantages", options: ["natural-aptitude-combat"], choose: { "aptitude-skill": "gunnery-battlemech" } }]);
    expect(combat.budgets.find((x) => x.currency === "advantages")?.spent).toBe(3);
    expect(combat.chosen["natural-aptitude-combat.aptitude-skill"]).toBe("gunnery-battlemech");
    expect(B([{ kind: "options", step: "advantages", options: ["natural-aptitude"] }]).findings.map((f) => f.check)).toContain("choice-missing");
  });

  it("a Clan character may not take Exceptional Attribute, an Elemental has Toughness already, and a DropShip needs Priority 4 on Vehicle", () => {
    const clan = B([priority("race", 2), { kind: "options", step: "advantages", options: ["exceptional-attribute-ref"] }]);
    expect(errors(clan)).toContain("requirement");
    const elemental = B([priority("race", 4), { kind: "options", step: "advantages", options: ["toughness"] }]);
    expect(errors(elemental)).toContain("requirement");
    expect(elemental.traits.toughness?.points).toBe(4);
    const ship = B([priority("vehicle", 2), { kind: "options", step: "advantages", options: ["dropship-1"] }], [], ["companion"]);
    expect(errors(ship)).toContain("requirement");
    expect(errors(B([priority("vehicle", 4), { kind: "options", step: "advantages", options: ["dropship-1"] }], [], ["companion"]))).not.toContain("requirement");
  });
});

// What each archetype's print differs from the figures the rules give, ruled on page by page (the audit has the pictures). A deviation is
// written "name rules (printed print)"; nothing outside this table may differ.
const SLIPS: Record<string, string[]> = {
  "bounty-hunter": ["social 10 (printed 11)"],
  "grizzled-veteran": ["unarmed-combat 8 (printed 7)"],
  scoundrel: ["throwing-weapons 5 (printed 6)"],
  elemental: ["mental 8 (printed 9)", "medtech 7 (printed 8)", "survival 7 (printed 8)", "tactics 7 (printed 8)", "technician-battlesuit 7 (printed 8)"],
  pilot: ["mental 7 (printed 6)", "medtech 6 (printed 5)", "tactics 5 (printed 4)", "technician-aerospace 5 (printed 4)", "edge 3 (printed 2)"],
  scientist: ["edge 2 (printed 1)"],
  "dropship-captain": ["zero-g-operations 4 (printed 7)"],
  marine: ["zero-g-operations 6 (printed 5)"],
  "dropship-jumpship-pilot-companion": ["zero-g-operations 5 (printed 8)"],
  merchant: ["zero-g-operations 8 (printed 11)"],
};
// The archetypes whose own figures break the budget the book gives them.
const OVER: Record<string, string[]> = {
  "grizzled-veteran": ["budget-over"],
  scoundrel: ["priority-total"],
  elemental: ["budget-over"],
  tech: ["budget-over"],
};

describe("the archetypes (core pp. 33-48; Companion pp. 27-38)", () => {
  const rebuild = (id: string): { row: (typeof ARCHETYPE_ROWS)[number]; b: Built } => {
    const row = ARCHETYPE_ROWS.find((r) => r.id === id);
    if (!row) throw new Error(id);
    return { row, b: B([pickOption("archetype", id), ...archetypeTemplate(row)], [], row.book === "companion" ? ["companion"] : []) };
  };

  it.each(ARCHETYPE_ROWS.map((r) => [r.id]))("%s rebuilds from its template to the printed targets, except where the print is ruled on", (id) => {
    const { row, b } = rebuild(id as string);
    const seen: string[] = [];
    row.attrs.forEach((v, i) => {
      const a = ATTRIBUTES[i]?.id ?? "";
      expect(b.attributes[a]?.score, `${a} of ${row.name}`).toBe(v);
    });
    ["athletic", "physical", "mental", "social"].forEach((ch, i) => {
      const got = String(derived(b, ch)).replace("+", "");
      if (Number(got) !== row.chars[i]) seen.push(`${ch} ${got} (printed ${String(row.chars[i])})`);
    });
    for (const [skill, level, printed] of row.skills) {
      expect(b.skills[skill]?.raw, `${skill} of ${row.name}`).toBe(level);
      const t = target(b, skill);
      if (t !== printed) seen.push(`${skill} ${String(t)} (printed ${String(printed)})`);
    }
    // No skill the print does not list.
    expect(Object.entries(b.skills).filter(([k, s]) => s.raw > 0 && !row.skills.some((x) => x[0] === k)).map(([k]) => k)).toEqual([]);
    if (derived(b, "edge") !== row.edge) seen.push(`edge ${String(derived(b, "edge"))} (printed ${String(row.edge)})`);
    expect(seen, row.name).toEqual(SLIPS[id] ?? []);
    expect(errors(b), row.name).toEqual(OVER[id] ?? []);
    expect(derived(b, "assets")).toBe(row.assets);
  });

  it("an archetype with the printed priorities spends the points of its columns and no more, except the four ruled on", () => {
    for (const row of ARCHETYPE_ROWS) {
      const { b } = rebuild(row.id);
      const over = b.budgets.filter((x) => ["attributes", "skills", "advantages"].includes(x.currency) && x.left < 0).map((x) => x.currency);
      const expected = { "grizzled-veteran": ["skills"], elemental: ["attributes"], tech: ["skills"] }[row.id as string] ?? [];
      expect(over, row.name).toEqual(expected);
    }
  });

  it("Clan Primary MechWarrior: Gunnery 4 and Piloting 3 come to 2+ and 3+ (p. 41)", () => {
    const { b } = rebuild("primary-mechwarrior");
    expect(b.derived.find((d) => d.id === "physical")?.value).toBe("6+");
    expect(target(b, "gunnery-battlemech")).toBe(2);
    expect(target(b, "piloting-battlemech")).toBe(3);
    expect(b.picked.race).toEqual(["clan-warrior"]);
  });

  it("Bounty Hunter: Gunnery 3 and Piloting 3 come to 4+ and 4+ and reach the converter (p. 33)", () => {
    const { b } = rebuild("bounty-hunter");
    expect(target(b, "gunnery-battlemech")).toBe(4);
    expect(target(b, "piloting-battlemech")).toBe(4);
    expect(b.pilot()).toEqual({ edition: "mw2", kind: "levels", reflexes: 6, intuition: 5, gunneryLevel: 3, pilotingLevel: 3 });
    const made = convertCharacter(b.pilot());
    expect(made.gunnery.value).toBe(4);
    expect(made.piloting.value).toBe(4);
  });

  it("an archetype taken replaces the steps it fills in and leaves the rest", () => {
    const row = ARCHETYPE_ROWS.find((r) => r.id === "scout");
    expect(row).toBeDefined();
    const template = archetypeTemplate(row as (typeof ARCHETYPE_ROWS)[number]);
    expect(template.filter((p) => p.kind === "priority")).toHaveLength(5);
    expect(template.every((p) => p.step !== "archetype")).toBe(true);
  });
});

describe("advancement (p. 51)", () => {
  const earn = (currency: string, amount: number): Advance => ({ kind: "earn", id: `e-${currency}`, currency, amount, why: "" });
  const spend = (pick: Pick, marks?: Record<string, boolean>): Advance => ({ kind: "spend", id: `s-${String(Math.random())}`, pick, ...(marks ? { marks } : {}) });
  const base = (): Pick[] => [attr("lrn", 4), attr("int", 4), skill("medtech", 1)];

  it("a skill level costs 10 Skill Points and AP equal to the new level; a new skill 10 and 1", () => {
    const b = B(base(), [earn("ap", 10), earn("sp", 40), spend(pickSet("advance", "skill:medtech", 1)), spend(pickSet("advance", "skill:stealth", 1))]);
    expect(b.skills.medtech?.raw).toBe(2);
    expect(b.skills.stealth?.raw).toBe(1);
    // Medtech 1 to 2 is 2 AP, Stealth 0 to 1 is 1 AP.
    expect(b.pools.ap).toBe(7);
    expect(b.pools.sp).toBe(20);
    expect(b.pools["ap-total"]).toBe(10);
  });

  it("without AP a level costs 10 times the AP in Skill Points; without Skill Points the AP is doubled; neither past LRN", () => {
    const noAp = B(base(), [earn("sp", 100), spend(pickSet("advance", "skill:medtech", 1), { "no-ap": true })]);
    expect(noAp.pools.sp).toBe(80);
    expect(noAp.pools.ap).toBe(0);
    const noSp = B(base(), [earn("ap", 10), spend(pickSet("advance", "skill:medtech", 1), { "no-sp": true })]);
    expect(noSp.pools.ap).toBe(6);
    const past = B([attr("lrn", 2), skill("medtech", 2)], [earn("sp", 100), spend(pickSet("advance", "skill:medtech", 1), { "no-ap": true })]);
    expect(errors(past)).toContain("advance-over-learn");
  });

  it("an attribute costs 10 times its new value in AP, Intuition twice that, and Edge 10 times the new score", () => {
    const b = B([attr("bld", 3), attr("int", 3)], [earn("ap", 400), spend(pickSet("advance", "attr:bld", 1)), spend(pickSet("advance", "attr:int", 1)), spend({ kind: "item", step: "advance", item: "edge", count: 1 })]);
    // BLD 3 to 4 is 40, INT 3 to 4 is 80, and Edge 1 to 2 is 20.
    expect(b.pools.ap).toBe(400 - 40 - 80 - 20);
    expect(b.attributes.bld?.score).toBe(4);
    expect(b.attributes.int?.score).toBe(4);
    expect(derived(b, "edge")).toBe(2);
    const edge = B([], [earn("ap", 200), spend({ kind: "item", step: "advance", item: "edge", count: 2 })]);
    expect(derived(edge, "edge")).toBe(3);
    expect(edge.pools.ap).toBe(200 - 20 - 30);
  });

  it("Total AP sets the experience class (p. 50)", () => {
    expect([0, 4, 5, 12, 13, 24, 25, 99].map((n) => experienceClass(n).name)).toEqual(["Green", "Green", "Regular", "Regular", "Veteran", "Veteran", "Elite", "Elite"]);
    expect(derived(B([], [earn("ap", 13)]), "experience-class")).toBe("Veteran");
  });
});

describe("the record sheet", () => {
  it("lists what the book's form lists: figures, advantages, the skills held, the damage thresholds and the condition monitor", () => {
    const row = ARCHETYPE_ROWS.find((r) => r.id === "hotshot");
    const b = B([...archetypeTemplate(row as (typeof ARCHETYPE_ROWS)[number])]);
    const model = sheetModel(b);
    const blocks = model.pages.flatMap((p) => p.blocks);
    const attrs = blocks.find((x) => x.kind === "attributes");
    expect(attrs?.rows.map((r) => r.cells)).toContainEqual(["Reflexes (REF)", "6", "6+"]);
    const skills = blocks.find((x) => x.kind === "skills");
    expect(skills?.rows.map((r) => r.cells[0])).toContain("Gunnery/BattleMech");
    expect(skills?.rows.find((r) => r.cells[0] === "Gunnery/BattleMech")?.cells.slice(1, 3)).toEqual(["3", "4+"]);
    expect(blocks.find((x) => x.kind === "traits")?.rows.map((r) => r.cells[0])).toContain("Extra Edge");
    expect(blocks.filter((x) => x.kind === "track")).toHaveLength(5);
    expect(blocks.find((x) => x.kind === "locations")?.rows[0]?.cells).toEqual(["Head", "8"]);
  });
});

describe("saving and reading", () => {
  it("rebuilds the same character from its choices, and keeps a choice for something the book does not have", () => {
    const row = ARCHETYPE_ROWS.find((r) => r.id === "house-regular");
    const picks = archetypeTemplate(row as (typeof ARCHETYPE_ROWS)[number]);
    expect(B(picks).findings).toEqual(B(picks).findings);
    const odd = B([...picks, { kind: "option", step: "package", option: "no-such-package" }]);
    expect(odd.findings.map((f) => f.check)).toContain("unknown-id");
  });
});
