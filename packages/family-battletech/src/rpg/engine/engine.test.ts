// The engine's fold, standard checks, advancement ledger, sheet model and character reading, on a toy edition with no book behind it.
import { describe, expect, it } from "vitest";
import { build } from "./build";
import type { Built } from "./build";
import { characterFile, newCharacter, pickItem, pickOption, pickRoll, pickSet, readCharacter, readCharacterFile } from "./character";
import type { Advance, Character, Pick } from "./character";
import { sheetModel } from "./sheet";
import { TOY } from "./test-module";
import { isPrintCorrection, isUndetermined, corrected, undetermined } from "../../data/print-correction";

const toy = (picks: Pick[] = [], advances: Advance[] = [], tweak?: (c: Character) => void): Built => {
  const c = newCharacter("atow", "life", "t");
  c.build = picks;
  c.advances = advances;
  tweak?.(c);
  return build(c, TOY);
};
const ids = (b: Built, level?: "error" | "warning" | "note"): string[] => b.findings.filter((f) => level === undefined || f.level === level).map((f) => f.check);
const mod = (module: string, order: number, extra: Partial<Extract<Pick, { kind: "module" }>> = {}): Pick => ({ kind: "module", step: "life", module, order, ...extra });

describe("the fold", () => {
  it("applies the default option, adds a grant, raises to a floor, and lifts a limit", () => {
    const b = toy();
    expect(b.flags.has("club")).toBe(true);
    expect(b.skills.gun?.raw).toBe(20);
    expect(b.skills.gun?.rating).toBe(2);
    expect(b.skills.driving?.raw).toBe(10);
    expect(b.attributes.str).toMatchObject({ min: 2, minFrom: "Club", score: 3 });
  });

  it("takes a set value, adds grants to it, then applies the floor: set 4 + 5 stays under the floor of 10, set 30 + 5 does not", () => {
    expect(toy([pickSet("stats", "skill:driving", 4), mod("mine", 1)]).skills.driving?.raw).toBe(10);
    expect(toy([pickSet("stats", "skill:driving", 30), mod("mine", 1)]).skills.driving?.raw).toBe(35);
  });

  it("lets a fix override what was set and what was added, and bars buying more", () => {
    const b = toy([pickOption("affiliation", "guild"), pickSet("stats", "skill:gun", 50)]);
    expect(b.skills.gun?.raw).toBe(30);
    expect(b.skills.gun?.barred?.label).toBe("Guild");
    expect(ids(b, "error")).toContain("barred-raise");
    expect(ids(toy([pickOption("affiliation", "guild"), pickSet("stats", "skill:gun", 30)]), "error")).not.toContain("barred-raise");
  });

  it("folds modules in their own order with flexible points and the event row the roll lands on, and counts their years", () => {
    const b = toy([mod("farm", 2, { flex: { "skill:driving": 10 }, event: 8 }), mod("mine", 1)]);
    expect(b.attributes.str?.score).toBe(4);
    expect(b.attributes.wil?.score).toBe(4);
    expect(b.skills.driving?.raw).toBe(15);
    expect(b.skills.driving?.sources.map((s) => s.from)).toEqual(["mine", "farm", "club"]);
    expect(b.pools.years).toBe(5);
    expect(toy([mod("farm", 1, { event: 3 })]).attributes.wil?.score).toBe(2);
  });

  it("turns a rating from raw points through the edition's rule, and prices through its price and the rows' own costs", () => {
    const b = toy([pickSet("stats", "skill:gun", 30)]);
    expect(b.skills.gun?.rating).toBe(5);
    const cp = b.budgets.find((x) => x.currency === "cp");
    expect(cp?.lines.map((l) => l.amount)).toEqual([5, 60]);
    expect(cp).toMatchObject({ available: 0, spent: 65, left: -65 });
  });

  it("takes a budget from the options that grant to it", () => {
    const b = toy([{ kind: "options", step: "gifts", options: ["luck"] }]);
    expect(b.budgets[0]?.available).toBe(7);
  });

  it("cancels opposed traits", () => {
    const both = toy([pickSet("stats", "trait:brave", 2), pickSet("stats", "trait:coward", -2)]);
    expect(both.traits.brave).toMatchObject({ active: false, cancelledBy: "coward" });
    expect(both.traits.coward).toMatchObject({ active: false, cancelledBy: "brave" });
    expect(toy([pickSet("stats", "trait:brave", 2)]).traits.brave?.active).toBe(true);
  });

  it("works a step flag set by an option before it decides what applies, and counts nothing entered for a step that does not apply", () => {
    const rolled = pickRoll("luck-roll", "event", [3, 4]);
    const without = toy([rolled]);
    expect(ids(without, "warning")).toContain("step-not-applicable");
    expect(without.rolls).toEqual([]);
    const withGuild = toy([pickOption("affiliation", "guild"), rolled]);
    expect(withGuild.rolls[0]).toMatchObject({ step: "luck-roll", total: 7, row: { result: "Good" } });
    expect(ids(withGuild)).not.toContain("step-not-applicable");
    expect(ids(toy([pickOption("affiliation", "guild")]), "note")).toContain("roll-missing");
  });

  it("keeps money, items and their costs in a ledger", () => {
    const b = toy([pickItem("gear", "rifle", 2)]);
    expect(b.items).toEqual([expect.objectContaining({ item: "rifle", count: 2, name: "Rifle" })]);
    expect(b.money.amount).toBe(-60);
    expect(b.money.lines).toHaveLength(1);
  });
});

describe("the standard checks", () => {
  it("reports a budget spent over, and unspent points where the book wants them all spent", () => {
    expect(ids(toy(), "error")).toContain("budget-over");
    const over = toy([{ kind: "options", step: "gifts", options: ["luck"] }, pickSet("stats", "attr:str", 4)]);
    expect(over.findings.find((f) => f.check === "budget-spend-all")?.message).toContain("2 cp is still unspent");
  });

  it("reports a requirement not met, a book condition as a note, a flag requirement with its own words, and an excluded pair", () => {
    const luck = toy([{ kind: "options", step: "gifts", options: ["luck"] }]);
    expect(luck.findings.find((f) => f.check === "requirement")?.message).toBe("Luck needs STR of 4 or more; this character has 3.");
    expect(ids(luck, "note")).toContain("requirement-note");
    const clash = toy([pickOption("affiliation", "club"), pickOption("affiliation", "guild")]);
    expect(clash.findings.find((f) => f.message === "Not with the club.")).toBeDefined();
    expect(ids(clash, "error")).toEqual(expect.arrayContaining(["excluded-pair", "pick-count"]));
  });

  it("holds a count of picks to a step's limits", () => {
    expect(ids(toy([{ kind: "options", step: "gifts", options: ["luck", "grit"] }]), "error")).toContain("pick-count");
  });

  it("reports an option from a book not in use, until the book is in use", () => {
    const pick = pickOption("affiliation", "hermit");
    expect(ids(toy([pick]), "warning")).toContain("book-not-in-use");
    expect(ids(toy([pick], [], (c) => { c.books = ["extra"]; }))).not.toContain("book-not-in-use");
  });

  it("keeps and reports an id the module does not know, and a choice for a step it does not have", () => {
    const b = toy([pickOption("affiliation", "ghost"), pickSet("stats", "skill:nope", 3), pickItem("gear", "cannon"), pickSet("nowhere", "attr:str", 4), { kind: "weird", step: "x" } as unknown as Pick]);
    expect(ids(b).filter((c) => c === "unknown-id").length).toBeGreaterThanOrEqual(5);
    expect(b.character.build).toHaveLength(5);
  });

  it("reports a skill above the scale's top, and an attribute off its scale", () => {
    const b = toy([pickSet("stats", "skill:gun", 90), pickSet("stats", "attr:wil", 9)]);
    expect(ids(b, "warning")).toEqual(expect.arrayContaining(["skill-level-top", "attribute-scale"]));
  });

  it("shows a row's misprint ruling as a note where the character takes the row, and runs the edition's own checks last", () => {
    const b = toy();
    const slip = b.findings.find((f) => f.check === "print-slip");
    expect(isPrintCorrection(slip?.message ?? "")).toBe(true);
    expect(b.findings[b.findings.length - 1]?.check).toBe("toy-check");
  });

  it("notes when a character was built under older data, naming what changed", () => {
    const b = toy([], [], (c) => { c.dataVersion = "1"; });
    expect(b.findings.find((f) => f.check === "data-changed")?.message).toContain("The club grant was raised.");
    expect(ids(toy([], [], (c) => { c.dataVersion = "2"; }))).not.toContain("data-changed");
  });

  it("builds a character of an edition with no module without throwing", () => {
    const b = build(newCharacter("mw3", ""));
    expect(b.attributes).toEqual({});
    expect(b.findings).toEqual([]);
  });
});

describe("the advancement ledger", () => {
  it("earns into a pool and its total, converts at the pool's rate, and reports an odd remainder", () => {
    const withRate = { ...TOY, pools: [{ currency: "xp", name: "XP", total: "xp-all", convertTo: { currency: "pts", per: 10 } }, { currency: "pts", name: "Points", ledger: true }] };
    const c = newCharacter("atow", "life", "t");
    c.advances = [
      { kind: "earn", id: "a", currency: "xp", amount: 100, why: "scenario" },
      { kind: "convert", id: "b", from: "xp", to: "pts", amount: 55 },
      { kind: "adjust", id: "c", stat: "pool:xp", amount: -5, why: "spent on a roll" },
    ];
    const b = build(c, withRate);
    expect(b.pools).toMatchObject({ xp: 40, "xp-all": 100, pts: 5 });
    expect(ids(b, "warning")).toContain("convert-remainder");
    expect(b.budgets.find((x) => x.currency === "pts")).toMatchObject({ available: 5, left: 5 });
    const c2 = newCharacter("atow", "life", "t");
    c2.advances = [{ kind: "convert", id: "b", from: "xp", to: "gold", amount: 5 }];
    expect(ids(build(c2, withRate), "warning")).toContain("unknown-conversion");
  });

  it("prices a spend through advancePrice, lowers the pool, and applies the change; a free spend costs nothing", () => {
    const priced = {
      ...TOY,
      pools: [{ currency: "pts", name: "Points", ledger: true }],
      rules: { ...TOY.rules, advancePrice: () => [{ currency: "pts", amount: 3, label: "Gun", working: "table" }] },
    };
    const c = newCharacter("atow", "life", "t");
    c.advances = [
      { kind: "earn", id: "a", currency: "pts", amount: 5, why: "x" },
      { kind: "spend", id: "s1", pick: pickSet("stats", "skill:gun", 10) },
      { kind: "spend", id: "s2", pick: pickSet("stats", "skill:gun", 10), free: true },
      { kind: "spend", id: "s3", pick: pickSet("stats", "attr:wil", 1) },
    ];
    const b = build(c, priced);
    expect(b.skills.gun?.raw).toBe(40);
    expect(b.skills.gun?.created).toBe(20);
    expect(b.attributes.wil?.score).toBe(4);
    expect(b.pools.pts).toBe(5 - 3 - 3);
    const ledger = b.budgets.find((x) => x.currency === "pts");
    expect(ledger?.lines.map((l) => l.advance)).toEqual(["s1", "s3"]);
    expect(ledger).toMatchObject({ available: 5, spent: 6, left: -1 });
    expect(ids(b, "error")).toContain("budget-over");
  });

  it("reports a pool that falls below zero", () => {
    const c = newCharacter("atow", "life", "t");
    c.advances = [{ kind: "adjust", id: "a", stat: "pool:xp", amount: -3, why: "x" }];
    expect(ids(build(c, TOY), "error")).toContain("pool-negative");
  });
});

describe("the sheet model", () => {
  it("draws the layout's blocks as plain rows", () => {
    const c = newCharacter("atow", "life", "t");
    c.boxes = { notes: "a scar" };
    const m = sheetModel(build(c, TOY));
    const attrs = m.pages[0]?.blocks[0];
    expect(attrs?.header).toEqual(["", "score", "min"]);
    expect(attrs?.rows[0]?.cells).toEqual(["Strength", "3", "2"]);
    expect(m.pages[0]?.blocks[1]).toMatchObject({ kind: "box", title: "Notes", text: "a scar" });
  });
});

describe("reading characters", () => {
  it("reads leniently: junk mended, unknown keys and unknown picks kept, a non-character or unknown edition refused", () => {
    expect(readCharacter({ kind: "x" }, "f")).toBeUndefined();
    expect(readCharacter({ kind: "rpg-character", edition: "mw9" }, "f")).toBeUndefined();
    const read = readCharacter({ kind: "rpg-character", edition: "mw1", name: 4, procedure: 7, build: [{ kind: "set", step: "a", stat: "attr:dex", value: "x" }, { kind: "weird", step: "b" }, 5, { kind: "set" }], future: { a: 1 }, advances: [{ kind: "nope" }, { kind: "earn", currency: "xp", amount: 5 }], identity: { age: "30" } }, "fallback");
    expect(read).toMatchObject({ id: "fallback", edition: "mw1", procedure: "", future: { a: 1 }, identity: { name: "", age: "30" } });
    expect(read?.build).toEqual([{ kind: "set", step: "a", stat: "attr:dex", value: 0 }, { kind: "weird", step: "b" }]);
    expect(read?.advances).toEqual([{ kind: "earn", id: "", currency: "xp", amount: 5, why: "" }]);
  });

  it("round-trips through the file format and refuses another file", () => {
    const c = newCharacter("mw1", "point-buy", "z");
    c.identity = { name: "Jeff" };
    c.build = [pickOption("class", "tech", { "free-either": "engineering" }), pickSet("attributes", "attr:dex", 7)];
    c.advances = [{ kind: "earn", id: "e1", currency: "xp", amount: 10, why: "game" }];
    expect(readCharacterFile(JSON.stringify(characterFile(c)), "q")).toEqual(c);
    expect(readCharacterFile("not json", "q")).toBeUndefined();
    expect(readCharacterFile(JSON.stringify({ app: "other", kind: "rpg-character", character: c }), "q")).toBeUndefined();
  });
});

describe("print slips", () => {
  it("tells a correction from an undetermined figure", () => {
    expect(corrected("x")).toBe("Corrected from the original print: x");
    expect(undetermined("y")).toBe("Undetermined: y");
    expect(isUndetermined(undetermined("y"))).toBe(true);
    expect(isUndetermined(corrected("y"))).toBe(false);
  });
});

describe("priority picks", () => {
  // A priority step reads the row of its table for a level: a number in the column is the budget of that name, a name is an option of that group.
  const cite = { book: "Toy Rules", page: "p. 1" };
  const tables = {
    ...TOY.tables,
    levels: {
      id: "levels",
      dice: { count: 1, sides: 6 as const },
      cite,
      rows: [
        { from: 0, to: 0, result: "Priority 0", data: { points: 10, kind: "plain" } },
        { from: 1, to: 1, result: "Priority 1", data: { points: 20, kind: "gifted" } },
      ],
    },
  };
  const procedure = TOY.procedures[0];
  const withPriority = {
    ...TOY,
    options: [...TOY.options, { id: "plain", name: "Plain", group: "kind", cite }, { id: "gifted", name: "Gifted", group: "kind", cite, sets: ["gifted"], grants: [{ stat: "attr:wil", amount: 2 }] }],
    tables,
    procedures: [
      {
        ...(procedure as NonNullable<typeof procedure>),
        budgets: [{ currency: "points", name: "Points", from: "fixed" as const, amount: 0 }],
        steps: [{ kind: "priority" as const, id: "levels", title: "Levels", table: "levels" }, { kind: "review" as const, id: "review", title: "Review" }],
      },
    ],
  };
  const pri = (column: string, priority: number): Pick => ({ kind: "priority", step: "levels", column, priority });
  const run = (picks: Pick[]): Built => {
    const c = newCharacter("atow", "life", "t");
    c.build = picks;
    return build(c, withPriority);
  };

  it("sets the budget of a numeric column and applies the option a named column lands on", () => {
    const b = run([pri("points", 1), pri("kind", 1)]);
    expect(b.priorities).toEqual({ points: 1, kind: 1 });
    expect(b.budgets.find((x) => x.currency === "points")?.available).toBe(20);
    expect(b.picked.kind).toEqual(["gifted"]);
    expect(b.flags.has("gifted")).toBe(true);
    expect(b.attributes.wil?.score).toBe(5);
    expect(ids(b)).not.toContain("unsupported-pick");
  });

  it("reports a level that is not on the table, and keeps it", () => {
    const b = run([pri("points", 7)]);
    expect(ids(b, "warning")).toContain("priority-unknown");
    expect(b.budgets.find((x) => x.currency === "points")?.available).toBe(0);
  });
});
