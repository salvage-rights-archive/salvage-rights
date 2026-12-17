// The Alpha Strike campaign rules (Alpha Strike Companion pp. 168-179, errata v1.6), with the book's own examples where it has one.
import { describe, expect, it } from "vitest";
import { CAMPAIGN_TYPES, CREWS } from "../data/as-campaign";
import { AS_UNIT_TYPES } from "../data/alpha-strike";
import { advanceSkill, affiliationProblems, assignCrew, beyondSalvage, buyUnit, cardNow, closeCampaign, correctDamage, crewDiagnostic, crewFate, daysAgainstNobody, endScenario, exhausted, fieldForce, finishRecovery, grounded, heal, healing, hireCrew, initiativeTerms, isAsCampaign, manHoursADay, newCampaign, purchaseCost, rearm, refuel, repair, repairJobs, reportOf, scrap, scrapValue, skillNow, startingSupport, techSupport, upgradeAllowed } from "./as-campaign";
import type { AsCampaign, CampaignUnit, ScenarioEnd, UnitReport } from "./as-campaign";
import { newAsForce } from "./as-force";
import { newAsUnit, parseSpecials } from "./as-unit";
import type { AsCard, AsUnit } from "./as-unit";

let count = 0;
const id = () => `n${String((count += 1))}`;
const unit = (name: string, card: Partial<AsCard> = {}, more: Partial<AsUnit> = {}): AsUnit => {
  const u = newAsUnit(name);
  return { ...u, name: { chassis: name, model: "" }, card: { ...u.card, size: 2, armor: 6, structure: 3, move: [{ inches: 8, mode: "" }], tmm: 1, damage: { s: { value: 3 }, m: { value: 3 }, l: { value: 1 } }, ...card }, ...more };
};
const setup = { id: "c", name: "Test", affiliations: ["inner-sphere" as const], defensive: false, home: false, quirks: true };
const start = (units: AsUnit[], more: Partial<typeof setup> = {}, skill = 4): AsCampaign =>
  newCampaign({ ...setup, ...more }, { ...newAsForce("f"), members: units.map((u) => ({ unitId: u.id, skill })) }, units, id);
const rolls = (...values: number[]) => () => values.shift() ?? 7;
const only = (c: AsCampaign, i = 0): CampaignUnit => c.units[i]!;
const end = (reports: Record<string, UnitReport>, more: Partial<ScenarioEnd> = {}): ScenarioEnd => ({ outcome: "victory", field: true, days: 5, won: true, reports, enemies: [], ...more });
/** A campaign whose one unit comes back from a scenario with this damage. */
function back(u: AsUnit, change: Partial<UnitReport["damage"]>, more: Partial<UnitReport> = {}, close: Partial<ScenarioEnd> = {}, dice: number[] = [12, 12], base: Partial<typeof setup> = {}): AsCampaign {
  const c = start([u], base);
  const going = fieldForce(c, [only(c).id], [u]).campaign;
  const before = only(going);
  return { ...endScenario(going, end({ [before.id]: { end: "working", crewHits: 0, ...more, damage: { ...before.damage, ...change } } }, close), rolls(...dice), id), sp: 5000 };
}

describe("starting support", () => {
  it("follows the book's example", () => {
    const force = [...Array<string>(12).fill("BM"), ...Array<string>(8).fill("CV"), ...Array<string>(12).fill("CI"), ...Array<string>(6).fill("AF")].map((type, i) => ({ type, skill: i < 11 ? 3 : 4 }));
    // The example's 22,400 for everything but its DropShips, at Regular and mercenary.
    expect(startingSupport(force, ["inner-sphere", "mercenary"])).toEqual({ base: 22400, skill: 4, times: 0.5, sp: 11200 });
    expect(manHoursADay({ startUnits: 37 })).toBe(296);
  });
  it("sets the tech support by the average Skill", () => {
    expect([6, 5, 4, 3, 2, 0].map((s) => techSupport(s).target)).toEqual([9, 9, 7, 6, 5, 5]);
  });
  it("names the affiliations that do not combine", () => {
    expect(affiliationProblems(["inner-sphere", "mercenary"])).toEqual([]);
    expect(affiliationProblems(["comstar"])).toHaveLength(1);
    expect(affiliationProblems(["clan", "mercenary"])).toHaveLength(1);
    expect(affiliationProblems(["clan", "inner-sphere"], 3040)).toHaveLength(1);
    expect(affiliationProblems(["star-league"], 3025)).toHaveLength(1);
  });
  it("has a row for every unit type but a building", () => {
    expect(AS_UNIT_TYPES.filter((t) => !CAMPAIGN_TYPES[t.code]).map((t) => t.code)).toEqual(["BD"]);
    expect(Object.values(CAMPAIGN_TYPES).every((t) => t.crew in CREWS)).toBe(true);
  });
});

describe("after a scenario", () => {
  it("finds the diagnostic targets of the book's two examples", () => {
    const c = start([unit("Mech"), unit("Squad", { type: "BA", armor: 2, structure: 2 })]);
    const pilot: CampaignUnit = { ...only(c), crew: { kind: "pilot", skill: 2, wounded: true } };
    const squad: CampaignUnit = { ...only(c, 1), crew: { kind: "ba", skill: 3 } };
    const target = (u: CampaignUnit, armor: number, structure: number) => crewDiagnostic(u, { end: "working", crewHits: 0, damage: { ...u.damage, armor, structure } }).reduce((s, p) => s + p.value, 0);
    expect(target(pilot, 2, 3)).toBe(4);
    expect(target(squad, 0, 1)).toBe(10);
    expect([crewFate(10, 10), crewFate(7, 10), crewFate(6, 10), crewFate(5, 10)]).toEqual(["unharmed", "wounded", "wounded", "killed"]);
  });
  it("asks no roll of an undamaged unit and one of a damaged one", () => {
    expect(back(unit("Mech"), {}).log.some((l) => l.text.startsWith("Crew of"))).toBe(false);
    const hurt = back(unit("Mech"), { armor: 1 }, {}, {}, [3]);
    expect(only(hurt).crew?.wounded).toBe(true);
    expect(skillNow(only(hurt).crew!)).toBe(5);
    expect(only(back(unit("Mech"), { armor: 0, structure: 1 }, {}, {}, [2])).crew).toBeUndefined();
  });
  it("salvages a wreck by the roll: repairable, scrap, or nothing", () => {
    const wreck = (roll: number) => back(unit("Mech"), { armor: 0, structure: 0 }, { end: "destroyed" }, {}, [12, roll]);
    expect(only(wreck(9)).raised).toBe(true);
    expect(grounded(only(wreck(9)))).toMatch(/wreck/);
    expect(only(wreck(8)).wreck).toBe(true);
    expect(wreck(8).spare).toHaveLength(1);
    expect(scrapValue(wreck(8), only(wreck(8)))).toBe(100);
    expect(wreck(6).units).toHaveLength(0);
    expect(wreck(6).spare).toHaveLength(1);
  });
  it("loses what lies on an enemy field, and wrecks when there is a day or less", () => {
    const lost = back(unit("Mech"), { armor: 0, structure: 0 }, { end: "destroyed" }, { field: false });
    expect([lost.units.length, lost.spare.length]).toEqual([0, 0]);
    expect(back(unit("Mech"), { armor: 0, structure: 0 }, { end: "destroyed" }, { days: 1 }).units).toHaveLength(0);
  });
  it("knows what can never be salvaged", () => {
    const report: UnitReport = { end: "destroyed", crewHits: 0, damage: only(start([unit("x")])).damage };
    expect(beyondSalvage(unit("Fighter", { type: "AF" }).card, { ...report, crashed: true })).toMatch(/aerospace/);
    expect(beyondSalvage(unit("Mech").card, { ...report, ammoHit: true })).toMatch(/CASE/);
    expect(beyondSalvage(unit("Mech", { specials: parseSpecials("CASEII") }).card, { ...report, ammoHit: true })).toBeNull();
    expect(beyondSalvage(unit("Mech").card, { ...report, area: true })).toMatch(/area/);
    expect(beyondSalvage(unit("Mech").card, report)).toBeNull();
  });
  it("takes enemy units left on our field", () => {
    const c = start([unit("Mech")]);
    const foe = unit("Foe");
    const report: UnitReport = { end: "fallen", crewHits: 0, damage: only(start([foe])).damage };
    const held = endScenario(fieldForce(c, [], []).campaign, end({}, { enemies: [{ unit: foe, report }] }), rolls(), id);
    expect(held.units.map((u) => [u.name, u.crew === undefined])).toEqual([["Mech", false], ["Foe", true]]);
    expect(endScenario(fieldForce(c, [], []).campaign, end({}, { field: false, enemies: [{ unit: foe, report }] }), rolls(), id).units).toHaveLength(1);
  });
  it("counts the Campaign Initiative and the days", () => {
    const c = start([unit("Mech", { specials: parseSpecials("MHQ4") }), unit("Copter", { type: "CV", move: [{ inches: 12, mode: "v" }] })], { defensive: true, home: true });
    expect(initiativeTerms(c, "victory").reduce((s, t) => s + t.value, 0)).toBe(2 + 3 + 2 + 2 + 4);
    const dice = [1, 6, 6, 3, 6, 4];
    expect(daysAgainstNobody(() => dice.shift() ?? 1).days).toBe(26);
    expect([upgradeAllowed(13, true, true), upgradeAllowed(14, true, false), upgradeAllowed(14, false, false), upgradeAllowed(14, false, true), upgradeAllowed(21, false, false)]).toEqual([false, true, false, true, true]);
  });
});

describe("the recovery", () => {
  it("prices a repair, with everything that changes it", () => {
    const hurt = { armor: 4, crits: { engine: 1, fireControl: 0, weapon: 0 } };
    const plain = back(unit("Mech"), hurt);
    expect(repairJobs(plain, only(plain)).map((j) => [j.id, j.sp, j.hours, j.target])).toEqual([["armor", 20, 4, 5], ["engine", 30, 6, 8]]);
    const omni = back(unit("Mech", { specials: parseSpecials("OMNI, MFB") }, { quirks: [{ id: "easy-to-maintain" }] }), hurt);
    // +25% -25% -10% of the SP, -50% -50% -20% of the time (a tenth at least), -2 -2 -1 on the roll.
    expect(repairJobs(omni, only(omni)).map((j) => [j.sp, j.hours, j.target])).toEqual([[18, 0.4, 0], [27, 0.6, 3]]);
    const off = back(unit("Mech", {}, { quirks: [{ id: "obsolete" }] }), hurt, {}, {}, [12], { quirks: false });
    expect(repairJobs(off, only(off))[0]?.sp).toBe(20);
  });
  it("mends on the target, half mends 1 below it, and fails under that", () => {
    const hurt = back(unit("Mech"), { armor: 2, crits: { engine: 1, fireControl: 1, weapon: 0 }, moveHits: ["mp"] });
    const who = only(hurt).id;
    const good = repair(hurt, who, "armor", 5);
    expect([only(good).damage.armor, good.sp, good.hours]).toEqual([6, 4960, 5 * 8 - 8]);
    const half = repair(hurt, who, "armor", 4);
    expect([only(half).damage.armor, cardNow(only(half)).armor]).toEqual([5, 5]);
    expect(repair(half, who, "armor", 12)).toBe(half);
    const none = repair(hurt, who, "armor", 3);
    expect([only(none).damage.armor, repairJobs(none, only(none))[0]?.tried]).toEqual([2, true]);
    const engine = repair(hurt, who, "engine", 7);
    expect(cardNow(only(engine)).damage).toEqual({ s: { value: 2 }, m: { value: 2 }, l: { value: 0 } });
    expect(cardNow(only(repair(hurt, who, "mp", 5))).move[0]?.inches).toBe(6);
    expect(fieldForce(repair(hurt, who, "fireControl", 6), [], []).force.members).toEqual([]);
  });
  it("lets a half repair be put right after the next scenario", () => {
    const u = unit("Mech");
    const half = repair(back(u, { armor: 2 }), "", "armor", 4);
    const who = only(half).id;
    const tried = repair(half, who, "armor", 4);
    const next = endScenario(fieldForce(finishRecovery(rearm(tried, who, "standard")), [who], [u]).campaign, end({}), rolls(), id);
    const job = repairJobs(next, only(next))[0];
    expect([job?.id, job?.sp, job?.tried]).toEqual(["armor", 10, false]);
    expect(cardNow(only(repair(next, who, "armor", 12))).armor).toBe(6);
  });
  it("will not work without the SP, the hours or the recovery", () => {
    const hurt = back(unit("Mech"), { armor: 2 });
    const who = only(hurt).id;
    expect(repair({ ...hurt, sp: 10 }, who, "armor", 12).units[0]?.damage.armor).toBe(2);
    expect(repair({ ...hurt, hours: 1 }, who, "armor", 12).units[0]?.damage.armor).toBe(2);
    expect(repair({ ...hurt, stage: "ready" }, who, "armor", 12).units[0]?.damage.armor).toBe(2);
  });
  it("fights on dry or stays home unfueled", () => {
    const missile = back(unit("Missile", { specials: parseSpecials("IF2, CASE") }), {});
    expect(only(missile).unarmed).toBe(true);
    expect(cardNow(only(missile)).specials.map((s) => s.code)).toEqual(["CASE"]);
    expect(cardNow(only(missile)).damage.s).toEqual({ value: 2 });
    expect(cardNow(only(rearm(missile, only(missile).id, "standard"))).damage.s).toEqual({ value: 3 });
    expect(only(rearm(missile, only(missile).id, "alternate")).alternate).toBe(true);
    const energy = back(unit("Laser", { specials: parseSpecials("ENE") }), {});
    expect(only(energy).unarmed).toBeUndefined();
    const fighter = back(unit("Fighter", { type: "AF", move: [{ inches: 8, mode: "a" }] }), {});
    expect(grounded(only(fighter))).toMatch(/refueled/);
    expect(grounded(only(refuel(fighter, only(fighter).id)))).toBeNull();
  });
  it("heals at once when the days are there, later when they are not", () => {
    const hurt = back(unit("Mech"), { armor: 2 }, {}, { days: 5 }, [3]);
    const who = only(hurt).id;
    expect(healing(hurt, only(hurt).crew!, only(hurt))).toEqual({ sp: 10, hours: 8, days: 2, target: 7 });
    expect(only(heal(hurt, who, 7)).crew?.wounded).toBeUndefined();
    const failed = heal(hurt, who, 6);
    expect([only(failed).crew?.wounded, heal(failed, who, 12)]).toEqual([true, failed]);
    const short = heal({ ...hurt, days: 0.5 }, who, 7);
    expect([only(short).crew?.wounded, only(short).crew?.recovering]).toEqual([true, 1.5]);
    const later = endScenario(fieldForce(finishRecovery(short), [], []).campaign, end({}), rolls(), id);
    expect(only(later).crew?.wounded).toBeUndefined();
  });
  it("gives a healed infantry unit its losses back", () => {
    const squad = back(unit("Foot", { type: "CI", armor: 1, structure: 2, move: [{ inches: 2, mode: "f" }] }), { armor: 0, structure: 1 }, {}, { days: 8 }, [12]);
    expect(squad.units).toHaveLength(1);
    const who = only(squad).id;
    expect(healing(squad, only(squad).crew!, only(squad)).sp).toBe(40);
    expect(only(heal(squad, who, 12)).damage).toMatchObject({ armor: 1, structure: 2 });
  });
  it("scraps, buys, hires and trains", () => {
    const u = unit("Mech", {}, { techBase: "clan" });
    const c = back(u, { armor: 4 }, {}, { days: 21 });
    const who = only(c).id;
    expect(scrapValue(c, only(c))).toBe(2 * 250 * 2 - 20);
    expect(scrap(c, who)).toMatchObject({ sp: 5980, units: [], spare: [{ kind: "pilot" }] });
    expect(purchaseCost(c, u)).toBe(2000);
    expect(purchaseCost(c, unit("Foot", { type: "CI", move: [{ inches: 2, mode: "j" }] }))).toBe(300);
    const ordered = hireCrew(buyUnit(c, u, id), "pilot", false, id);
    expect([ordered.sp, ordered.arrivals.length]).toEqual([2970, 2]);
    const once = endScenario(fieldForce(finishRecovery(ordered), [], []).campaign, end({}), rolls(), id);
    expect(once.units).toHaveLength(1);
    const twice = endScenario(fieldForce(finishRecovery(once), [], []).campaign, end({}), rolls(), id);
    expect([twice.units.length, twice.spare[0]?.skill]).toEqual([2, 5]);
    expect(assignCrew(twice, 0, twice.units[1]!.id).units[1]?.crew?.skill).toBe(5);
    expect(endScenario(fieldForce(finishRecovery(ordered), [], []).campaign, end({}, { outcome: "defeat" }), rolls(), id).arrivals).toEqual([]);
    const up = advanceSkill(c, who);
    expect([up.sp, only(up).crew?.skill, up.support]).toEqual([4800, 3, 3]);
    expect(advanceSkill(up, who)).toBe(up);
    expect(advanceSkill(twice, only(twice).id).sp).toBe(twice.upgrade ? twice.sp - 600 : twice.sp);
    expect(buyUnit({ ...c, upgrade: false }, u, id).arrivals).toEqual([]);
  });
  it("closes with 30 days of repairs and new support", () => {
    const closing = closeCampaign(back(unit("Mech"), { armor: 4 }));
    expect([closing.days, closing.hours, closing.upgrade]).toEqual([30, 240, true]);
    expect(finishRecovery(closing)).toMatchObject({ sp: 1000, stage: "ready" });
    expect(exhausted({ ...closing, sp: 0, units: [] })).toBe(true);
  });
});

describe("to the table and back", () => {
  it("carries damage, wounds and the changed card, and reads the result", () => {
    const u = unit("Missile", { specials: parseSpecials("IF2") }, { quirks: [{ id: "obsolete" }] });
    const hurt = back(u, { armor: 2, moveHits: ["mp"] }, {}, {}, [3]);
    const { force, table, campaign } = fieldForce(finishRecovery(hurt), [only(hurt).id], [u]);
    expect(force).toMatchObject({ id: "campaign-c", name: "Test: scenario 2", members: [{ unitId: "Missile", skill: 5 }] });
    expect(force.members[0]?.pilot).toMatch(/wounded/);
    expect(table.units[0]?.play).toMatchObject({ armor: 2, moveHits: ["mp"], quirks: ["obsolete"] });
    expect(table.units[0]?.mode?.card.specials).toEqual([]);
    const play = table.units[0]!.play;
    expect(reportOf(only(campaign), { ...play, destroyed: true }).end).toBe("destroyed");
    expect(reportOf(only(campaign), { ...play, abandoned: true }).end).toBe("fallen");
    expect(reportOf(only(campaign), { ...play, armor: 0, structure: 1, escaped: true }).end).toBe("working");
  });
  it("takes damage put in by hand and reads back what it saves", () => {
    const c = start([unit("Mech")]);
    const fixed = correctDamage(c, only(c).id, { armor: 99, structure: 1, hits: { engine: 1, mp: 2, fuel: 1 } });
    expect(only(fixed)).toMatchObject({ damage: { armor: 6, structure: 1, crits: { engine: 1 }, moveHits: ["mp", "mp"] }, hits: { fuel: 1 } });
    expect(isAsCampaign(JSON.parse(JSON.stringify(fixed)))).toBe(true);
    expect(isAsCampaign({ ...fixed, units: [{}] })).toBe(false);
  });
});
