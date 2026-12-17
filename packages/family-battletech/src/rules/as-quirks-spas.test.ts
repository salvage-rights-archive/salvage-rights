// Design quirks saved on a unit, pilot abilities used in play, and the optional Alpha Strike rules an Aces game may take.
// Every unit here is invented for the tests.
import { describe, expect, it } from "vitest";
import { abandonUnit, abilityDamage, applyEnd, attackTn, canQuake, earthquakeNow, feedRisk, mapUnit, recordAttack, rollFeed, setUnitPlay, spendAbility, startEnd, toggleSelfDestruct, weaponDamage } from "./aces-combat";
import { newAcesGame, unitsFromForce, withOption } from "./aces-game";
import type { AcesGame, AcesRules } from "./aces-game";
import { initiativeSummary } from "./aces-turn";
import { targetNumber } from "./as-attack";
import { newAsForce } from "./as-force";
import { currentMove, newPlayState } from "./as-play";
import { quirkFindings, quirkIds, quirkPoints, quirksFromClassic, quirkToHitWords } from "./as-quirks";
import { spaIds, spaValue } from "./as-spa";
import { initiativeBonuses, nerveTarget, physicalNow, setHeadhunter, setSlugger, spaActions, spendSpa, usesLeft, weaponNow } from "./as-spa-table";
import { endTurn, newTable, quirkRollOn, resetTable, stageHit, tableInitiative, withQuirks } from "./as-table";
import { terrainCostWith } from "./as-terrain";
import { newAsUnit, parseSpecials } from "./as-unit";
import type { AsCard, AsUnit } from "./as-unit";

const card = (patch: Partial<AsCard> = {}): AsCard => ({ ...newAsUnit("x").card, type: "BM", size: 3, tmm: 2, armor: 6, structure: 3, move: [{ inches: 8, mode: "" }], damage: { s: { value: 4 }, m: { value: 4 }, l: { value: 3 } }, ...patch });
const play = (patch: Partial<AsCard> = {}) => newPlayState(card(patch));

describe("design quirks on a unit (Companion pp. 59-67)", () => {
  const unit: AsUnit = { ...newAsUnit("u"), card: card(), quirks: [{ id: "accurate-weapon", value: 2 }, { id: "low-profile" }] };

  it("travel as ids, with the points beside a quirk bought by the point", () => {
    expect(quirkIds(unit)).toEqual(["accurate-weapon", "accurate-weapon:2", "low-profile"]);
    expect([quirkPoints(quirkIds(unit), "accurate-weapon"), quirkPoints(quirkIds(unit), "inaccurate-weapon"), quirkPoints(["inaccurate-weapon"], "inaccurate-weapon")]).toEqual([2, 0, 1]);
    expect(quirkFindings(unit)).toEqual([]);
    expect(quirkFindings({ ...unit, quirks: [{ id: "variable-range" }, { id: "improved-targeting-long" }] }).map((f) => f.id)).toEqual(["quirk-targeting"]);
  });

  it("come over from a Classic record once each, without the ones Alpha Strike does not have", () => {
    expect(quirksFromClassic(["battle_fists_la", "battle_fists_ra", "cowl", "no_such_quirk"])).toEqual([{ id: "battlefists" }, { id: "cowl" }]);
  });

  it("change the Target Number on both sides, and the table's words leave Sensor Ghosts to the attack row", () => {
    const base = { skill: 4, attackerType: "BM", targetType: "BM", targetTmm: 2, attackerMove: "ground" as const, targetMove: "ground" as const, distance: 10 };
    const plain = targetNumber(base).total;
    expect(targetNumber({ ...base, quirks: { attacker: ["improved-targeting-medium"], target: ["low-profile"] } }).total).toBe(plain);
    expect(targetNumber({ ...base, quirks: { target: ["oversized"] } }).total).toBe(plain - 1);
    expect(quirkToHitWords(["sensor-ghosts", "easy-to-pilot", "protected-actuators"])).toEqual({ attacks: "standard physical -1, other physical -1, Control Rolls -1", target: "Anti-'Mech +1" });
  });

  it("count at the table only while the toggle is on, and a new game keeps the choice", () => {
    const cards = [card(), card()];
    const on = withQuirks(newTable("f", cards), [["cooling-flaws"], []], true);
    expect([on.quirks, on.units[0]!.play.quirks, on.units[1]!.play.quirks]).toEqual([true, ["cooling-flaws"], undefined]);
    const hurt = endTurn(stageHit(on, 0, { damage: 1, physical: true }), cards, () => 10);
    expect(hurt.units[0]!.play.heat).toBe(1);
    expect(hurt.units[0]!.play.coolantLeak).toBe(true);
    expect(resetTable(hurt, cards).units[0]!.play).toMatchObject({ quirks: ["cooling-flaws"], heat: 0 });
    const off = withQuirks(on, [["cooling-flaws"], []], false);
    expect([off.quirks, off.units[0]!.play.quirks]).toEqual([undefined, undefined]);
    expect(endTurn(stageHit(off, 0, { damage: 1, physical: true }), cards, () => 10).units[0]!.play.heat).toBe(0);
  });

  it("weak legs give way on 8 or more, and a feed problem jams on 4 or less for the rest of the game", () => {
    expect(quirkRollOn(play(), card(), "weak-legs", 7).play.moveHits).toEqual([]);
    expect(quirkRollOn(play(), card(), "weak-legs", 8).play.moveHits).toEqual(["mp"]);
    const gunner = card({ specials: parseSpecials("AC2/2/0") });
    expect(quirkRollOn(newPlayState(gunner), gunner, "ammo-feed", 5).play.feedJam).toBeUndefined();
    expect(quirkRollOn(newPlayState(gunner), gunner, "ammo-feed", 4).play.feedJam).toMatch(/^AC/);
  });
});

describe("pilot abilities in play (ASCE pp. 92-101, errata v7.02)", () => {
  it("carry the setting they were taken with", () => {
    const ids = spaIds([{ id: "lucky", points: 3 }, { id: "environmental-specialist", choice: "wind" }, { id: "sniper" }]);
    expect(ids).toEqual(["lucky", "lucky:3", "environmental-specialist", "environmental-specialist:wind", "sniper"]);
    expect(spaValue(ids, "lucky")).toBe("3");
  });

  it("count their uses, and the turns until they are ready again", () => {
    const spas = [...spaIds([{ id: "lucky", points: 2 }]), "combat-intuition"];
    let p = spendSpa(play(), spas, "lucky", 1);
    expect(usesLeft(p, spas, "lucky")).toBe(1);
    p = spendSpa(spendSpa(p, spas, "lucky", 1), spas, "lucky", 1);
    expect(usesLeft(p, spas, "lucky")).toBe(0);
    p = spendSpa(p, spas, "combat-intuition", 2);
    const ready = (turn: number) => spaActions(p, spas, turn).find((a) => a.id === "combat-intuition")!.ready;
    expect([ready(3), ready(4), ready(5)]).toEqual([false, false, true]);
    expect(usesLeft(play(), [], "lucky")).toBe(0);
  });

  it("work on an enemy's nerve against a number of their own", () => {
    expect(nerveTarget("demoralizer", 4, 3)).toBe(9);
    expect(nerveTarget("demoralizer", 4, 3, { distracting: true, resists: true })).toBe(10);
    expect(nerveTarget("animal-mimicry", 4, 3, { distracting: true })).toBe(9);
    expect(nerveTarget("antagonizer", 4, 3)).toBe(9);
  });

  it("an intimidated unit loses 2 inches from the next End Phase on, for one turn", () => {
    const cards = [card()];
    let t = newTable("f", cards);
    t = { ...t, units: [{ ...t.units[0]!, play: { ...t.units[0]!.play, cowing: "intimidated" } }] };
    expect(currentMove(t.units[0]!.play, cards[0]!)[0]!.inches).toBe(8);
    t = endTurn(t, cards, () => 7);
    expect(currentMove(t.units[0]!.play, cards[0]!)[0]!.inches).toBe(6);
    expect(currentMove(endTurn(t, cards, () => 7).units[0]!.play, cards[0]!)[0]!.inches).toBe(8);
  });

  it("add to Initiative: the best Headhunter, and the commander's quirk with four units in play", () => {
    const hunter = { name: "a", play: setHeadhunter(play(), 2), commander: false };
    const boss = { name: "b", play: { ...play(), quirks: ["battle-computer", "command-mech"] }, commander: true };
    const other = { name: "c", play: play(), commander: false };
    expect(initiativeBonuses([hunter, boss, other, other]).map((p) => p.value)).toEqual([2, 2]);
    expect(initiativeBonuses([hunter, boss, other]).map((p) => p.value)).toEqual([2]);
    expect(tableInitiative(newTable("f", [card()]), { ours: 6, theirs: 7, theirUnits: 1, bonus: 2 }).winner).toBe("us");
  });

  it("give the damage of a physical attack and of weapons now", () => {
    expect(physicalNow(play(), card(), ["melee-master"]).find((p) => p.type === "standard")!.damage).toBe(5);
    expect(physicalNow(setSlugger(play(), true), card(), ["slugger"]).some((p) => p.type === "melee")).toBe(true);
    expect(physicalNow(play(), card(), ["slugger"]).some((p) => p.type === "melee")).toBe(false);
    const missiles = card({ specials: parseSpecials("LRM1/1/1") });
    expect(weaponNow(newPlayState(missiles), missiles, ["sandblaster"])).toEqual({ damage: "6/5/4", notes: ["Sandblaster"] });
    expect(weaponNow(play(), card(), ["sandblaster"])).toBeNull();
  });

  it("make ground cheaper in the terrain calculator", () => {
    expect(terrainCostWith("heavy-woods", "mech", "terrain-master-forest-ranger")).toBe(1);
    expect(terrainCostWith("light-woods", "infantry", "foot-cavalry")).toBe(0);
    expect(terrainCostWith("swamp", "mech", "terrain-master-forest-ranger")).toBe(1);
    expect(terrainCostWith("light-woods", "wheeled", "cross-country")).toBe(3);
    expect(terrainCostWith("light-woods", "tracked", "cross-country")).toBe(1);
    expect(terrainCostWith("water-2", "tracked", "cross-country")).toBeNull();
    expect(terrainCostWith("water-2", "mech", "terrain-master-frogman")).toBe(2);
  });
});

describe("the optional Alpha Strike rules in an Aces game", () => {
  const shooter = card({ specials: parseSpecials("AC2/2/0") });
  const setup = (rules: Partial<AcesRules>, mine: { quirks?: string[]; spas?: string[] } = {}, theirs: { quirks?: string[]; spas?: string[] } = {}): AcesGame => ({
    ...newAcesGame({ id: "g", name: "G", seed: 7, at: "2026-01-01T00:00:00Z", rules, player: { units: [{ unitId: "m", name: "Mine", card: shooter, skill: 4, ...mine }] }, automated: { units: [{ unitId: "t", name: "Theirs", card: card(), skill: 4, ...theirs }] }, cards: [] }),
    phase: "combat",
  });
  const sides = (g: AcesGame) => [g.sides.player.units[0]!, g.sides.automated.units[0]!] as const;

  it("Extreme and Horizon range come and go together, and reach only as far as the game says (ASCE p. 163)", () => {
    expect(withOption({}, "horizonRange", true)).toEqual({ horizonRange: true, extremeRange: true });
    expect(withOption({ horizonRange: true, extremeRange: true }, "extremeRange", false)).toEqual({});
    const at = (rules: Partial<AcesRules>, distance: number) => { const [a, t] = sides(setup(rules)); return { tn: attackTn(a, t, "weapon", distance, []), damage: weaponDamage(a, distance, 0).total }; };
    expect(at({}, 50).tn.blocked?.id).toBe("out-of-range");
    const long = at({ extremeRange: true }, 40);
    const extreme = at({ extremeRange: true }, 50);
    expect(extreme.tn.total - long.tn.total).toBe(2);
    expect([long.damage, extreme.damage]).toEqual([3, 2]);
    expect(at({ extremeRange: true }, 70).tn.blocked?.id).toBe("out-of-range");
    expect(at({ extremeRange: true, horizonRange: true }, 70).tn.blocked).toBeUndefined();
  });

  it("quirks and abilities reach play only in a game that counts them, and change the attack there", () => {
    const off = setup({}, { spas: ["sniper"], quirks: ["improved-targeting-long"] });
    expect([off.sides.player.units[0]!.play.spas, off.sides.player.units[0]!.play.quirks]).toEqual([undefined, undefined]);
    const on = setup({ quirks: true, pilotAbilities: true }, { spas: ["sniper"], quirks: ["improved-targeting-long"] });
    const tn = (g: AcesGame) => { const [a, t] = sides(g); return attackTn(a, t, "weapon", 30, []).total; };
    expect(tn(off) - tn(on)).toBe(3);
  });

  it("fills both from a saved force", () => {
    const unit: AsUnit = { ...newAsUnit("u"), card: card(), quirks: [{ id: "cowl" }] };
    const force = { ...newAsForce("f", "F"), members: [{ unitId: "u", skill: 3, spas: [{ id: "range-master", choice: "L" }] }] };
    expect(unitsFromForce(force, new Map([["u", unit]]))[0]).toMatchObject({ quirks: ["cowl"], spas: ["range-master", "range-master:L"] });
  });

  it("a Blood Stalker's terms wait for the chosen enemy", () => {
    const game = setup({ pilotAbilities: true }, { spas: ["blood-stalker"] });
    const tn = (g: AcesGame) => { const [a, t] = sides(g); return attackTn(a, t, "weapon", 10, []).total; };
    const [a, t] = sides(game);
    const chosen = setUnitPlay(game, a.id, { ...a.play, chosenEnemy: t.id }, "picked", "");
    const another = setUnitPlay(game, a.id, { ...a.play, chosenEnemy: "someone" }, "picked", "");
    expect([tn(chosen) - tn(game), tn(another) - tn(game)]).toEqual([-1, 2]);
  });

  it("damage abilities change the hit, a near miss still does damage, and a critical check is staged", () => {
    const game = setup({ pilotAbilities: true }, { spas: ["sandblaster", "lucky", "lucky:1"] });
    const [a, t] = sides(game);
    expect(abilityDamage(a, t, { kind: "weapon", distance: 4, damage: 4 })?.damage).toBe(6);
    expect(abilityDamage(a, t, { kind: "indirect", distance: 4, damage: 4 })).toBeNull();
    expect(abilityDamage(...sides(setup({})), { kind: "weapon", distance: 4, damage: 4 })).toBeNull();
    const near = recordAttack(game, { attackerId: a.id, targetId: t.id, kind: "weapon", tn: 8, roll: 7, hit: false, damage: 0, nearMiss: { damage: 2, name: "Weapon Specialist", cite: "ASCE p. 101" } });
    expect(near.sides.automated.units[0]!.play.staged).toEqual([{ damage: 2 }]);
    const crit = recordAttack(game, { attackerId: a.id, targetId: t.id, kind: "weapon", tn: 5, roll: 9, hit: true, damage: 4, critCheck: true });
    expect(crit.sides.automated.units[0]!.play.staged).toEqual([{ damage: 4, critCheck: true }]);
    const spent = spendAbility(game, a.id, "lucky");
    expect(usesLeft(spent.sides.player.units[0]!.play, ["lucky", "lucky:1"], "lucky")).toBe(0);
    expect(spendAbility(spent, a.id, "lucky")).toBe(spent);
  });

  it("an intimidated unit is at +1 against the enemy that did it, from the next turn", () => {
    const game = setup({ pilotAbilities: true });
    const [a, t] = sides(game);
    const cowed = setUnitPlay(game, a.id, { ...a.play, cowed: "intimidated", cowedBy: t.id }, "x", "");
    expect(attackTn(...sides(cowed), "weapon", 10, []).parts.some((p) => p.id === "intimidated" && p.value === 1)).toBe(true);
    const byAnother = setUnitPlay(game, a.id, { ...a.play, cowed: "intimidated", cowedBy: "z" }, "x", "");
    expect(attackTn(...sides(byAnother), "weapon", 10, []).parts.some((p) => p.id === "intimidated")).toBe(false);
  });

  it("the ammunition feed is rolled once a game at most, and weak legs after a Death from Above", () => {
    const game = setup({ quirks: true }, { quirks: ["ammo-feed", "weak-legs"] });
    const [a, t] = sides(game);
    expect(feedRisk(a)).toBe(true);
    const fed = rollFeed(game, a.id);
    expect(fed.log.at(-1)!.text).toMatch(/Ammunition feed/);
    expect(fed.turnState!.rollCount).toBe(1);
    expect(feedRisk({ ...a, play: { ...a.play, feedJam: "AC" } })).toBe(false);
    const dfa = recordAttack(game, { attackerId: a.id, targetId: t.id, kind: "physical", physical: "dfa", tn: 7, roll: 3, hit: false, attackerDamage: 1 });
    expect(dfa.log.some((l) => /Weak Legs/.test(l.text))).toBe(true);
    expect(dfa.sides.player.units[0]!.play.staged).toEqual([{ damage: 1 }]);
  });

  it("a crew leaves, and a self-destruct goes off an End Phase after it was announced (ASCE pp. 161-162)", () => {
    const game = setup({ ejection: true });
    const [a] = sides(game);
    expect(abandonUnit(setup({}), a.id).sides.player.units[0]!.play.abandoned).toBeUndefined();
    expect(abandonUnit(game, a.id).sides.player.units[0]!.play.abandoned).toBe(true);
    const stays = abandonUnit(mapUnit(game, a.id, (u) => ({ ...u, play: { ...u.play, quirks: ["no-ejection"] } })), a.id);
    expect(stays.sides.player.units[0]!.play.abandoned).toBeUndefined();
    let g = toggleSelfDestruct(game, a.id);
    expect(g.sides.player.units[0]!.selfDestruct).toBe("announced");
    g = applyEnd(startEnd(g));
    expect([g.sides.player.units[0]!.selfDestruct, g.sides.player.units[0]!.play.destroyed]).toEqual(["armed", false]);
    g = applyEnd(startEnd({ ...g, phase: "combat" }));
    expect(g.sides.player.units[0]!.play.destroyed).toBe(true);
    expect(g.log.some((l) => /Self-destruct/.test(l.text))).toBe(true);
  });

  it("an earthquake may be rolled once, before anyone moves, where the game plays with them (ASCE p. 62)", () => {
    const game: AcesGame = { ...setup({ earthquakes: true }), phase: "initiative" };
    expect([canQuake(game), canQuake({ ...setup({}), phase: "initiative" }), canQuake(setup({ earthquakes: true }))]).toEqual([true, false, false]);
    const shaken = earthquakeNow(game);
    const strength = shaken.sides.player.units[0]!.play.environment!.quake!;
    expect(strength).toBeGreaterThanOrEqual(2);
    expect(shaken.sides.player.units[0]!.play.armor).toBe(strength >= 8 ? 5 : 6);
    expect(canQuake(shaken)).toBe(false);
  });

  it("the commander's Battle Computer adds 2 to Initiative with four units in play (Companion p. 62)", () => {
    const four = [1, 2, 3, 4].map((n) => ({ unitId: `m${String(n)}`, name: `Mine ${String(n)}`, card: card(), skill: 4, ...(n === 1 ? { quirks: ["battle-computer"] } : {}) }));
    const game = newAcesGame({ id: "g", name: "G", seed: 7, at: "2026-01-01T00:00:00Z", rules: { quirks: true }, player: { units: four }, automated: { units: [{ unitId: "t", name: "Theirs", card: card(), skill: 4 }] }, cards: [] });
    const led = { ...game, sides: { ...game.sides, player: { ...game.sides.player, commanderUnitId: game.sides.player.units[0]!.id } } };
    expect(initiativeSummary(led).player.parts).toEqual([expect.objectContaining({ label: "Battle Computer", value: 2 })]);
  });
});
