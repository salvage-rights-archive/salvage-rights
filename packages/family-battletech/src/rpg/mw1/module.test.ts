// The First Edition module run through the engine, worked against the book's own examples (pages named in each test).
import { describe, expect, it } from "vitest";
import { build } from "../engine/build";
import type { Built } from "../engine/build";
import { newCharacter, pickItem, pickOption, pickRoll, pickSet } from "../engine/character";
import type { Advance, Character, Pick } from "../engine/character";
import { MODULES, moduleOf } from "../engine/registry";
import { sheetModel } from "../engine/sheet";
import { convertCharacter } from "../convert";
import { convertMw1 } from "./convert";
import {
  ABILITY_OPTIONS,
  ACADEMY_SKILLS,
  ATTRIBUTE_COST,
  DAMAGE_CAPACITY,
  FIGHTER_TABLE,
  ITEMS,
  MECH_TABLE,
  SKILLS,
  SKILL_CUMULATIVE,
  TOP_SKILL_IDS,
  UNIVERSITY_SKILLS,
} from "./data";
import { MW1 } from "./module";
import { attributeCost, attributeTarget, backupCost, backupModifier, bonusLevels, damageCapacity, experienceClass, modifierCost, pib, savingTarget } from "./rules";

const mk = (picks: Pick[] = [], advances: Advance[] = []): Character => {
  const c = newCharacter("mw1", "point-buy", "t");
  c.build = picks;
  c.advances = advances;
  return c;
};
const B = (picks: Pick[] = [], advances: Advance[] = []): Built => build(mk(picks, advances));
const attr = (a: string, v: number): Pick => pickSet("attributes", `attr:${a}`, v);
const attrs = (body: number, dex: number, lrn: number, cha: number): Pick[] => [attr("body", body), attr("dex", dex), attr("lrn", lrn), attr("cha", cha)];
const skill = (s: string, v: number): Pick => pickSet("skills", `skill:${s}`, v);
const cls = (id: string, choose?: Record<string, string>): Pick => pickOption("class", id, choose);
const ability = (...options: string[]): Pick => ({ kind: "options", step: "abilities", options });
const ids = (b: Built, level?: "error" | "warning" | "note"): string[] => b.findings.filter((f) => level === undefined || f.level === level).map((f) => f.check);
const cp = (b: Built) => b.budgets.find((x) => x.currency === "cp");
const levels = (b: Built): Record<string, number> => Object.fromEntries(Object.entries(b.skills).filter(([, s]) => s.raw > 0).map(([k, s]) => [k, s.raw]));
const line = (b: Built, key: string) => b.lines.find((l) => l.key === key);
const derived = (b: Built, id: string) => b.derived.find((d) => d.id === id)?.value;

describe("the module", () => {
  it("is registered, and its data has one row for each id", () => {
    expect(moduleOf("mw1")).toBe(MW1);
    expect(MODULES.mw2).toBeUndefined();
    const dupes = (list: string[]): string[] => list.filter((x, i) => list.indexOf(x) !== i);
    expect(dupes(MW1.options.map((o) => `${o.group}/${o.id}`))).toEqual([]);
    expect(dupes(MW1.skills.map((s) => s.id))).toEqual([]);
    expect(dupes((MW1.items ?? []).map((i) => i.id))).toEqual([]);
  });

  it("holds the book's tables as printed (spot checks on page images)", () => {
    expect(SKILLS.filter((s) => s.parent === undefined)).toHaveLength(25);
    expect(SKILLS.filter((s) => s.parent !== undefined)).toHaveLength(12);
    expect(TOP_SKILL_IDS).toHaveLength(25);
    expect(MECH_TABLE.rows).toHaveLength(24);
    expect(FIGHTER_TABLE.rows).toHaveLength(24);
    expect(MW1.printNotes.map((n) => n.cite.page)).toEqual(["p. 17", "p. 19", "p. 23", "p. 23"]);
    expect(ITEMS.filter((i) => i.list === "titles").map((i) => i.cost)).toEqual([1000, 1500, 3000]);
  });
});

describe("attributes (p. 10)", () => {
  it("prices a score from the Attribute Cost Table, credits below 6", () => {
    expect(attributeCost("dex", 7)).toBe(15);
    expect(attributeCost("lrn", 12)).toBe(500);
    expect(attributeCost("body", 2)).toBe(-60);
    expect(attributeCost("cha", 6)).toBe(0);
    expect(Object.values(ATTRIBUTE_COST.body)).toHaveLength(11);
    expect(cp(B([...attrs(8, 6, 7, 5)]))?.spent).toBe(20 + 0 + 20 - 5);
  });

  it("works the saving roll example: BODY 8, DEX 6, LRN 7 give 6, 8, 7", () => {
    const b = B(attrs(8, 6, 7, 6));
    expect([derived(b, "save-body"), derived(b, "save-dex"), derived(b, "save-lrn")]).toEqual([6, 8, 7]);
    expect(savingTarget(12)).toBe(2);
    expect(derived(b, "htk")).toBe(80);
  });
});

describe("skills (pp. 10-11)", () => {
  it("works the page 11 examples: BODY 9 and DEX 6 give 8 and 9, Athletics from both gives 8, LRN 7 with levels 1 and 2 gives 7 and 6", () => {
    const b = B([...attrs(9, 6, 7, 6), skill("engineering", 1), skill("medical", 2)]);
    const target = (k: string) => line(b, k)?.columns["attribute-target"];
    expect(target("brawling")).toBe("8");
    expect(target("survival")).toBe("8");
    expect(target("pistol")).toBe("9");
    expect(target("athletics")).toBe("8");
    expect(line(b, "engineering")?.columns["modified-target"]).toBe("7");
    expect(line(b, "medical")?.columns["modified-target"]).toBe("6");
    expect(attributeTarget([9, 6])).toBe(8);
  });

  it("prices levels cumulatively (level 4 is 80 cp), takes the free levels off, and halves a Natural Aptitude skill", () => {
    expect(SKILL_CUMULATIVE[4]).toBe(80);
    const b = B([skill("gunnery-mech", 3), skill("pistol", 4), skill("rifle", 2)]);
    const cost = (name: string) => cp(b)?.lines.find((l) => l.label.startsWith(name))?.amount;
    expect(cost("Gunnery/Mech")).toBe(50 - 20);
    expect(cost("Pistol")).toBe(80);
    expect(cost("Rifle")).toBe(30);
    const apt = B([skill("pistol", 4), ability("natural-aptitude")].map((p, i) => (i === 1 ? { ...p, choose: { skill: "pistol" } } : p)) as Pick[]);
    expect(cp(apt)?.lines.find((l) => l.label.startsWith("Pistol"))?.amount).toBe(40);
    expect(cp(apt)?.lines.find((l) => l.label === "Natural Aptitude")?.amount).toBe(10);
  });

  it("gives each class its free levels, and a MechWarrior costs nothing to begin", () => {
    const mw = B();
    expect(levels(mw)).toEqual({ "gunnery-mech": 1, "piloting-mech": 1 });
    expect(cp(mw)?.spent).toBe(0);
    expect(levels(B([cls("tech", { "free-either": "engineering" })]))).toEqual({ technician: 1, engineering: 1 });
    expect(levels(B([cls("tech")]))).toEqual({ technician: 1, mechanical: 1 });
    expect(levels(B([cls("aerospace")]))).toEqual({ "piloting-aerospace": 1, "gunnery-aerospace": 1 });
    expect(levels(B([cls("scout", { "free-either": "streetwise" })]))).toEqual({ rogue: 1, streetwise: 1 });
  });

  it("makes the Academy worth 110 cp and the University 180 of skills once the two free levels are the first (p. 15)", () => {
    const worth = (l: Record<string, number>) => Object.entries(l).reduce((sum, [id, n]) => sum + (SKILL_CUMULATIVE[n] ?? 0) - (id === "gunnery-mech" || id === "piloting-mech" ? 20 : 0), 0);
    expect(worth(ACADEMY_SKILLS)).toBe(110);
    expect(worth(UNIVERSITY_SKILLS)).toBe(180);
  });
});

describe("packages (p. 15)", () => {
  it("costs 75 cp for the Academy, fixes its levels and stops purchases in them", () => {
    const b = B([pickOption("package", "academy")]);
    expect(cp(b)?.spent).toBe(75);
    expect(levels(b)).toMatchObject({ "piloting-mech": 2, "gunnery-mech": 2, technician: 2, pistol: 1, leadership: 1, survival: 1 });
    expect(ids(b, "error")).toEqual([]);
    expect(ids(B([pickOption("package", "academy"), skill("gunnery-mech", 3)]), "error")).toContain("barred-raise");
    expect(cp(B([pickOption("package", "academy"), skill("gunnery-mech", 3)]))?.spent).toBe(75);
  });

  it("is refused by class and by LRN, and the University wants a roll of 11 less 1 for each attribute of 9 or more", () => {
    expect(ids(B([cls("scout"), pickOption("package", "academy")]), "error")).toContain("requirement");
    expect(ids(B([cls("aerospace"), pickOption("package", "academy")]), "error")).toContain("requirement");
    expect(B([attr("lrn", 7), pickOption("package", "university")]).findings.find((f) => f.message.includes("LRN of 8"))).toBeDefined();
    const uni = B([...attrs(9, 6, 10, 6), pickOption("package", "university")]);
    expect(uni.findings.find((f) => f.check === "requirement-roll")?.message).toContain("roll of 9 or more");
    const rolled = (dice: number[]) => B([attr("lrn", 8), pickOption("package", "university"), pickRoll("university-entry", "university-entry", dice)]);
    expect(ids(rolled([5, 6]))).not.toContain("requirement-roll");
    expect(ids(rolled([2, 3]), "error")).toContain("requirement-roll");
    expect(ids(rolled([5, 6]), "note")).toContain("requirement-note");
  });

  it("allows one package only", () => {
    expect(ids(B([pickOption("package", "academy"), pickOption("package", "university")]), "error")).toContain("pick-count");
  });

  it("gives an Aerospace Fighter Pilot the Engineering University (p. 18)", () => {
    const b = B([cls("aerospace"), attr("lrn", 8), pickOption("package", "university-engineering"), pickRoll("university-entry", "university-entry", [6, 6])]);
    expect(levels(b)).toMatchObject({ engineering: 3, computer: 2, jumpship: 1, "piloting-aerospace": 2 });
    expect(ids(b, "error")).not.toContain("requirement");
    expect(ids(B([cls("aerospace"), attr("lrn", 8), pickOption("package", "university")]), "error")).toContain("requirement");
  });
});

describe("limits (p. 11) and class minimums", () => {
  it("allows LRN skill areas and LRN x 4 bought levels, counting the free levels as areas but not as bought", () => {
    expect(ids(B([attr("lrn", 5), skill("pistol", 1), skill("rifle", 1), skill("driver", 1), skill("computer", 1)]), "error")).toContain("skill-areas");
    expect(ids(B([attr("lrn", 5), skill("pistol", 1), skill("rifle", 1), skill("driver", 1)]), "error")).not.toContain("skill-areas");
    expect(ids(B([skill("pistol", 8), skill("rifle", 8), skill("driver", 8), skill("computer", 1)]), "error")).toContain("skill-levels");
    expect(ids(B([attr("lrn", 7), skill("pistol", 2), skill("rifle", 2), skill("driver", 2)]), "error")).toEqual([]);
  });

  it("holds each class to its attribute minimums", () => {
    expect(ids(B([attr("dex", 4)]), "error")).toContain("attribute-minimum");
    expect(ids(B([cls("tech"), attr("dex", 4), attr("lrn", 6)]), "error")).toContain("attribute-minimum");
    expect(ids(B([cls("tech"), attr("dex", 4), attr("lrn", 7)]), "error")).toEqual([]);
    expect(ids(B([cls("scout"), attr("cha", 5)]), "error")).toContain("attribute-minimum");
    expect(B([attr("dex", 4)]).findings.find((f) => f.check === "attribute-minimum")?.message).toBe("A MechWarrior may not have DEX under 5; this one has 4.");
  });

  it("reports the points over the allotment and the allotment outside 0 to 250", () => {
    const b = B([attr("body", 12)]);
    expect(cp(b)?.left).toBe(150 - 300);
    expect(ids(b, "error")).toContain("budget-over");
    expect(ids(B([pickSet("allotment", "budget:cp", 251)]), "error")).toContain("budget-allotment");
    expect(cp(B([pickSet("allotment", "budget:cp", 200)]))?.available).toBe(200);
    expect(ids(B(), "note")).toContain("budget-left");
  });

  it("places subskills: three for each Athletics level, none above the parent", () => {
    const sub = (p: string, s: string, n: number) => skill(`${p}/${s}`, n);
    expect(ids(B([skill("athletics", 2), sub("athletics", "acrobatics", 2), sub("athletics", "climbing", 2), sub("athletics", "swimming", 2)]))).not.toContain("subskill-total");
    expect(ids(B([skill("athletics", 1), sub("athletics", "acrobatics", 2)]), "error")).toContain("subskill-level");
    const rogue = ["stealth", "forgery", "bribery", "disguise", "security-systems"].map((s) => sub("rogue", s, 1));
    expect(ids(B([skill("rogue", 1), ...rogue]), "error")).toContain("subskill-total");
    const b = B([attr("body", 9), skill("athletics", 1), sub("athletics", "running", 1)]);
    expect(line(b, "athletics/running")?.columns).toMatchObject({ "attribute-target": "8", "modified-target": "7" });
    expect(b.findings.find((f) => f.check === "subskill-room")?.message).toContain("2 of the 3");
  });
});

describe("the 'Mech and fighter (pp. 17, 19)", () => {
  it("prices the roll modifier, plus 20 cp each and minus a 15 cp credit each, and a backup 'Mech", () => {
    expect(modifierCost(3)).toBe(60);
    expect(modifierCost(8)).toBe(160);
    expect(modifierCost(-6)).toBe(-90);
    expect(backupCost(2)).toBe(90);
    expect(backupModifier(2)).toBe(-4);
    expect(cp(B([pickSet("mech-roll", "mod:mech-roll", 3)]))?.spent).toBe(60);
    expect(cp(B([pickSet("mech-roll", "mod:mech-roll", -6)]))?.left).toBe(240);
    const backup = B([pickOption("backup", "backup-mech"), pickSet("backup-roll", "mod:backup-extra", 2), pickRoll("backup-roll", "mech", [3, 5])]);
    expect(cp(backup)?.spent).toBe(90);
    expect(backup.rolls[0]).toMatchObject({ modifier: -4, total: 4, row: { data: { tons: 25 } } });
  });

  it("reads the Assignment Table: 2D6 plus the modifier, -4 and -3 sharing a row, and the table's top at 20", () => {
    const tons = (picks: Pick[]) => B(picks).rolls[0]?.row?.data?.tons;
    expect(tons([pickRoll("mech-roll", "mech", [3, 4])])).toBe(45);
    expect(tons([pickRoll("mech-roll", "mech", [1, 1]), pickSet("mech-roll", "mod:mech-roll", -6)])).toBe(15);
    expect(tons([pickRoll("mech-roll", "mech", [6, 6]), pickSet("mech-roll", "mod:mech-roll", 8)])).toBe(90);
    expect(tons([pickRoll("mech-roll", "mech", [2, 2]), pickSet("mech-roll", "mod:mech-roll", 9)])).toBe(55);
    expect(tons([pickRoll("mech-roll", "mech", [1, 2]), pickSet("mech-roll", "mod:mech-roll", -6)])).toBe(15);
    const b = B([pickRoll("mech-roll", "mech", [3, 4])]);
    expect(derived(b, "mech-roll")).toBe("45 tons");
    expect(b.derived.find((d) => d.id === "mech-roll")?.working).toContain("Phoenix Hawk");
    expect(ids(B(), "note")).toContain("roll-missing");
  });

  it("reads the Fighter Assignment Table for an Aerospace Fighter Pilot, a -4 coming to the -3 row with the correction noted", () => {
    expect(B([cls("aerospace"), pickRoll("fighter-roll", "fighter", [2, 6])]).rolls[0]?.row?.data?.tons).toBe(60);
    const low = B([cls("aerospace"), pickRoll("fighter-roll", "fighter", [1, 1]), pickSet("fighter-roll", "mod:fighter-roll", -6)]);
    expect(low.rolls[0]).toMatchObject({ total: -4, clamped: "low", row: { data: { tons: 20 } } });
    expect(low.findings.find((f) => f.check === "roll-clamped")?.message).toMatch(/^Corrected from the original print: /);
    expect(ids(B([cls("aerospace")]), "note")).toContain("roll-missing");
  });

  it("flags a modifier past +8 or -6, and notes the corrected print where the modifier is used", () => {
    expect(ids(B([pickSet("mech-roll", "mod:mech-roll", 9)]), "error")).toContain("modifier-range");
    expect(ids(B([pickSet("mech-roll", "mod:mech-roll", -7)]), "error")).toContain("modifier-range");
    expect(ids(B([pickSet("mech-roll", "mod:mech-roll", 8)]), "error")).not.toContain("modifier-range");
    const note = B([pickSet("mech-roll", "mod:mech-roll", 8)]).findings.find((f) => f.check === "print-slip");
    expect(note?.message).toMatch(/^Corrected from the original print: /);
    expect(ids(B())).not.toContain("print-slip");
  });

  it("gives a Tech no 'Mech and a Scout a vehicle and connections for cp", () => {
    const tech = B([cls("tech"), attr("lrn", 7), pickSet("mech-roll", "mod:mech-roll", 5)]);
    expect(cp(tech)?.spent).toBe(20);
    expect(ids(tech, "warning")).toContain("step-not-applicable");
    expect(ids(tech, "note")).toContain("tech-mech");
    const scout = B([cls("scout"), pickOption("scout-kit", "van"), pickItem("connections", "informant"), pickItem("connections", "useful"), pickItem("connections", "prominent")]);
    expect(cp(scout)?.spent).toBe(20 + 50);
    expect(scout.items.map((i) => i.item)).toEqual(["informant", "useful", "prominent"]);
    const afoot = B([pickOption("scout-kit", "jeep"), pickItem("connections", "informant")]);
    expect(ids(afoot, "warning")).toContain("step-not-applicable");
    expect(cp(afoot)?.spent).toBe(0);
    const mech = B([cls("scout"), pickOption("scout-kit", "mech"), pickRoll("mech-roll", "mech", [3, 4])]);
    expect(mech.rolls).toHaveLength(1);
  });

  it("takes a backup 'Mech only for a MechWarrior, and notes it counts toward the 250 cp limit", () => {
    expect(ids(B([pickOption("backup", "backup-mech")]), "note")).toEqual(expect.arrayContaining(["backup-limit", "roll-missing"]));
    const tech = B([cls("tech"), pickOption("backup", "backup-mech")]);
    expect(ids(tech, "warning")).toContain("step-not-applicable");
  });
});

describe("the record sheet's figures", () => {
  it("works PIB from DEX, LRN, Tactics and Leadership (p. 71)", () => {
    const base = { body: 6, dex: 6, lrn: 6, cha: 6 };
    expect(pib({ ...base, dex: 8 }, {})).toBe(1);
    expect(pib({ ...base, dex: 12, lrn: 10 }, {})).toBe(4);
    expect(pib({ ...base, dex: 5 }, {})).toBe(-1);
    expect(pib({ ...base, dex: 2, lrn: 5 }, {})).toBe(-3);
    expect(pib(base, { tactics: 3, leadership: 4 })).toBe(4);
    expect(derived(B([attr("dex", 8), skill("tactics", 2)]), "pib")).toBe(3);
  });

  it("gives damage capacity from the table (p. 83) and the book's percentages off it, Thick Skin counting as BODY +2", () => {
    expect(damageCapacity(7)).toEqual({ head: 7, torso: 21, arm: 10, leg: 11 });
    for (let body = 2; body <= 12; body++) {
      const row = DAMAGE_CAPACITY[body];
      expect(damageCapacity(body)).toEqual({ head: row?.[0], torso: row?.[1], arm: row?.[2], leg: row?.[3] });
      expect([body, 3 * body, Math.floor(1.5 * body), Math.ceil(1.5 * body)]).toEqual(row);
    }
    expect(damageCapacity(14)).toEqual({ head: 14, torso: 42, arm: 21, leg: 21 });
    const thick = B([attr("body", 7), ability("thick-skin")]);
    expect(derived(thick, "damage-torso")).toBe(27);
    expect(derived(thick, "htk")).toBe(70);
  });

  it("fills the skill grid with the attribute target and the target less the level", () => {
    const b = B([...attrs(9, 6, 7, 6), skill("engineering", 1)]);
    expect(b.lines).toHaveLength(37);
    expect(line(b, "engineering")).toMatchObject({ rating: "1", columns: { level: "1", "attribute-target": "8", "modified-target": "7" }, resolution: { kind: "target", target: 7 } });
    expect(line(b, "pistol")?.columns).toMatchObject({ level: "", "modified-target": "" });
    const sheet = sheetModel(b);
    const skills = sheet.pages[0]?.blocks.find((x) => x.kind === "skills");
    expect(skills?.rows.filter((r) => r.sub !== true)).toHaveLength(25);
    expect(sheet.pages[0]?.blocks.find((x) => x.kind === "attributes")?.rows[0]?.cells).toEqual(["BODY", "9", "5", "8"]);
  });

  it("lists the levels some skills add on top", () => {
    expect(bonusLevels({ diplomacy: 3, leadership: 4, pistol: 2 })).toHaveLength(3);
    expect(bonusLevels({ diplomacy: 2 })).toEqual([]);
  });

  it("keeps the inborn abilities' prices as the chart prints them (p. 16)", () => {
    expect(ABILITY_OPTIONS.map((a) => a.cost?.[0]?.amount)).toEqual([20, -15, 15, 20, 25, -15, 10]);
    expect(cp(B([ability("glass-jaw", "family-feud")]))?.spent).toBe(-30);
    expect(ids(B([ability("natural-aptitude")]), "warning")).toContain("choice-missing");
    expect(cp(B([pickOption("handedness", "both")]))?.spent).toBe(40);
  });
});

describe("advancement (pp. 21-24)", () => {
  const earn = (id: string, amount: number): Advance => ({ kind: "earn", id, currency: "xp", amount, why: "play" });
  const convert = (amount: number): Advance => ({ kind: "convert", id: "cv", from: "xp", to: "adv-cp", amount });
  const spend = (id: string, pick: Pick, free?: true): Advance => ({ kind: "spend", id, pick, ...(free ? { free } : {}) });

  it("adds each xp earned to Total xp and xp Available: the p. 22 example (70 + 90 + 20 + 20) comes to 200", () => {
    const b = B([], [earn("a", 70), earn("b", 90), earn("c", 20), earn("d", 20)]);
    expect(b.pools).toMatchObject({ xp: 200, "xp-total": 200 });
  });

  it("sets the experience class by Total xp, which spending does not lower, 100,000 reading as Elite and noted as undetermined", () => {
    expect([0, 3000, 3001, 15000, 15001, 99999, 100000].map((x) => experienceClass(x).id)).toEqual(["GRN", "GRN", "REG", "REG", "VET", "VET", "EL"]);
    const b = B([], [earn("a", 5000), convert(4000)]);
    expect(b.pools).toMatchObject({ xp: 1000, "xp-total": 5000, "adv-cp": 400 });
    expect(derived(b, "experience-class")).toBe("REG");
    const edge = B([], [earn("a", 100000)]);
    expect(derived(edge, "experience-class")).toBe("EL");
    expect(edge.findings.find((f) => f.check === "class-undetermined")?.message).toMatch(/^Undetermined: /);
    expect(ids(B([], [earn("a", 100001)]))).not.toContain("class-undetermined");
    expect(ids(B([], [earn("a", 5000)]), "note")).toContain("class-bonus");
  });

  it("prices attribute increases (BODY 6 to 10 is 660), converting 10 xp for 1 cp", () => {
    const b = B([], [earn("a", 6600), convert(6600), spend("s", pickSet("attributes", "attr:body", 4))]);
    expect(b.attributes.body).toMatchObject({ raw: 10, created: 6 });
    expect(b.budgets.find((x) => x.currency === "adv-cp")).toMatchObject({ available: 660, spent: 660, left: 0 });
    expect(b.pools).toMatchObject({ xp: 0, "adv-cp": 0 });
    expect(ids(b, "error")).toEqual([]);
    const stepwise = B([], [earn("a", 9999), convert(9990), spend("s1", pickSet("attributes", "attr:body", 2)), spend("s2", pickSet("attributes", "attr:body", 2))]);
    expect(stepwise.budgets.find((x) => x.currency === "adv-cp")?.lines.map((l) => l.amount)).toEqual([180, 480]);
  });

  it("prices skill levels after creation (including skills not yet learned) from the page 24 table", () => {
    const money = [earn("a", 20000), convert(20000)];
    const pistol = B([], [...money, spend("s", pickSet("skills", "skill:pistol", 4))]);
    expect(pistol.skills.pistol?.raw).toBe(4);
    expect(pistol.budgets.find((x) => x.currency === "adv-cp")?.spent).toBe(425);
    const raise = B([], [...money, spend("s", pickSet("skills", "skill:gunnery-mech", 1))]);
    expect(raise.skills["gunnery-mech"]).toMatchObject({ raw: 2, created: 1 });
    expect(raise.budgets.find((x) => x.currency === "adv-cp")?.spent).toBe(125 - 50);
    const past = B([], [...money, spend("s", pickSet("skills", "skill:pistol", 9))]);
    expect(ids(past, "warning")).toContain("skill-level-top");
  });

  it("prices contacts at double for a class other than Scout, and titles", () => {
    const money = [earn("a", 20000), convert(20000)];
    const spent = (picks: Pick[], extra: Pick) => B(picks, [...money, spend("s", extra)]).budgets.find((x) => x.currency === "adv-cp")?.spent;
    expect(spent([], pickItem("contacts", "useful"))).toBe(30);
    expect(spent([cls("scout")], pickItem("contacts", "useful"))).toBe(15);
    expect(spent([], pickItem("titles", "knight"))).toBe(1000);
    expect(ids(B([], [...money, spend("s", pickItem("titles", "baron"))]), "note")).toContain("title");
  });

  it("takes class bonuses as free advances, and xp spent on a roll at the table as an adjustment", () => {
    const b = B([], [earn("a", 3500), spend("f1", pickSet("attributes", "attr:dex", 1), true), spend("f2", pickSet("skills", "skill:pistol", 1), true), { kind: "adjust", id: "r", stat: "pool:xp", amount: -50, why: "a +1 on a roll" }]);
    expect(b.attributes.dex?.score).toBe(7);
    expect(b.skills.pistol?.raw).toBe(1);
    expect(b.pools.xp).toBe(3450);
    expect(b.pools["xp-total"]).toBe(3500);
    expect(b.budgets.find((x) => x.currency === "adv-cp")?.spent).toBe(0);
  });

  it("flags more converted or spent than earned, and an odd remainder of xp", () => {
    expect(ids(B([], [earn("a", 100), convert(200)]), "error")).toContain("pool-negative");
    expect(ids(B([], [earn("a", 1000), convert(100), spend("s", pickSet("attributes", "attr:lrn", 1))]), "error")).toContain("budget-over");
    expect(ids(B([], [earn("a", 1000), convert(105)]), "warning")).toContain("convert-remainder");
    expect(ids(B([], [earn("a", 100000), convert(100000), spend("s", pickSet("attributes", "attr:body", 7))]), "warning")).toContain("attribute-increase-count");
  });
});

describe("saved characters and the converter", () => {
  it("feeds the converter the DEX, LRN and levels the character has now", () => {
    const b = B([attr("dex", 7), attr("lrn", 7), skill("gunnery-mech", 3), skill("piloting-mech", 3)]);
    expect(b.pilot()).toEqual({ edition: "mw1", dex: 7, lrn: 7, gunneryLevel: 3, pilotingLevel: 3 });
    expect(convertCharacter(b.pilot()).gunnery.value).toBe(5);
    expect(convertCharacter(B().pilot()).gunnery.value).toBe(8);
    expect(convertMw1({ dex: 7, lrn: 7, gunneryLevel: 3, pilotingLevel: 3 }).piloting.value).toBe(convertCharacter(b.pilot()).piloting.value);
    const grown = B([], [{ kind: "spend", id: "s", free: true, pick: pickSet("skills", "skill:gunnery-mech", 1) }, { kind: "spend", id: "d", free: true, pick: pickSet("attributes", "attr:dex", 1) }]);
    expect(grown.pilot()).toMatchObject({ dex: 7, gunneryLevel: 2 });
  });

  it("rebuilds the same character from its choices every time, and a corrected table reaches it without a migration", () => {
    const picks = [...attrs(8, 7, 8, 6), skill("pistol", 2), pickOption("package", "academy")];
    const a = B(picks);
    const b = B(picks);
    expect(b.findings).toEqual(a.findings);
    expect(cp(b)?.spent).toBe(cp(a)?.spent);
    const old = mk(picks);
    old.dataVersion = "2026-01-01.1";
    expect(build(old).findings.find((f) => f.check === "data-changed")).toBeDefined();
    expect(ids(build({ ...old, dataVersion: MW1.dataVersion }))).not.toContain("data-changed");
  });
});
