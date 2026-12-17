import { describe, expect, it } from "vitest";
import { newAsUnit, parseSpecials, unitFindings } from "./as-unit";
import type { AsCard } from "./as-unit";
import { applyCrit, canFly, isAirborne, land, takeOff, applyEndPhase, attackDamage, canUseIf, crippled, critKind, currentDamage, currentMove, currentSpecials, currentTmm, currentTurret, fireControlModifier, hullDownCost, hullDownDamage, isImmobile, leaveHullDown, tryHullDown, isSubmergedCard, isWaterOnly, motiveResult, waterOnlyNote, newPlayState, recordMove, sprintMove, stage, withdraws } from "./as-play";
import type { PlayState } from "./as-play";
import { eachRow } from "./each-row";

// Invented cards only.
const card = (over: Partial<AsCard> = {}): AsCard => ({
  type: "BM", size: 2, tmm: 2, move: [{ inches: 8, mode: "" }], role: null, pv: 30,
  damage: { s: { value: 3 }, m: { value: 3 }, l: { value: 1 } }, ov: 1, armor: 3, structure: 4, specials: [], ...over,
});
const tank = card({ type: "CV", move: [{ inches: 8, mode: "h" }], tmm: 2, ov: 0 });
const emplacement = card({ type: "BD", tmm: null, move: [], ov: 0, armor: 2, structure: 2, damage: { s: { value: 1 }, m: { value: 1 }, l: { value: 0 } } });
const rolls = (...r: number[]) => () => r.shift() ?? 7;
const withState = (c: AsCard, over: Partial<PlayState>): PlayState => ({ ...newPlayState(c), ...over });

describe("table state", () => {
  it("stages hits, then at the End Phase takes armor first and structure next, rolling a critical for the structure damage", () => {
    const c = card();
    let s = stage(stage(newPlayState(c), { damage: 2 }), { damage: 2 });
    expect([s.armor, s.structure]).toEqual([3, 4]);
    const end = applyEndPhase(s, c, { roll: rolls(6) });
    s = end.state;
    expect([s.armor, s.structure, s.staged.length, s.crits.weapon]).toEqual([0, 3, 0, 1]);
    expect(currentDamage(s, c)).toEqual({ s: { value: 2 }, m: { value: 2 }, l: { value: 0, minimal: true } });
    expect(applyEndPhase(stage(s, { damage: 9 }), c, { roll: rolls() }).state.destroyed).toBe(true);
  });

  it("a vehicle's engine hit halves in the order received among Weapon Hits and MP hits (ASCE errata v7.02, p. 51)", () => {
    const v = card({ type: "CV", move: [{ inches: 5, mode: "h" }], damage: { s: { value: 3 }, m: { value: 3 }, l: { value: 1 } } });
    const hit = (kinds: ("weapon" | "engine" | "mp")[]) => kinds.reduce((s, k) => applyCrit(s, v, k).state, newPlayState(v));
    // damage 3: weapon then engine 3 -> 2 -> 1; engine then weapon 3 -> 1 -> 0*
    expect(currentDamage(hit(["weapon", "engine"]), v).s).toEqual({ value: 1 });
    expect(currentDamage(hit(["engine", "weapon"]), v).s).toEqual({ value: 0, minimal: true });
    // Move 5: MP then engine 5 -> 2 -> 1; engine then MP 5 -> 2 -> 0
    expect(currentMove(hit(["mp", "engine"]), v)[0]?.inches).toBe(1);
    expect(currentMove(hit(["engine", "mp"]), v)[0]?.inches).toBe(0);
  });

  it("a Weapon Hit lowers the damage figures of the specials too, 1 to 0* and 0* to 0 (ASCE errata v7.02, p. 50)", () => {
    const c = card({ specials: parseSpecials("LRM1/1/0*, IF2, FLK1/1/-, CASE") });
    const none = newPlayState(c);
    expect(currentSpecials(none, c)).toBe(c.specials);
    const one = applyCrit(none, c, "weapon").state;
    expect(currentSpecials(one, c).map((s) => s.raw)).toEqual(["LRM0*/0*/0", "IF1", "FLK0*/0*/-", "CASE"]);
    const two = applyCrit(one, c, "weapon").state;
    expect(currentSpecials(two, c).map((s) => s.raw)).toEqual(["LRM0/0/0", "IF0*", "FLK0/0/-", "CASE"]);
  });

  it("keeps a wet-navy unit on the water: a submerged submarine fires only its TUR values and cannot use IF", () => {
    const submarine = card({ type: "CV", ov: 0, move: [{ inches: 8, mode: "s" }], specials: parseSpecials("CONV, IF0*, TUR(1/1/0)") });
    const hydrofoil = { ...submarine, move: [{ inches: 16, mode: "n" }] };
    expect([isWaterOnly(submarine), isWaterOnly(hydrofoil), isWaterOnly(tank)]).toEqual([true, true, false]);
    expect([isSubmergedCard(submarine), isSubmergedCard(hydrofoil)]).toEqual([true, false]);
    expect([canUseIf(submarine), canUseIf(hydrofoil), canUseIf(card({ specials: parseSpecials("IF1") }))]).toEqual([false, true, true]);
    const fresh = newPlayState(submarine);
    expect(currentTurret(fresh, submarine)).toEqual({ s: { value: 1 }, m: { value: 1 }, l: { value: 0 } });
    expect(attackDamage(fresh, submarine)).toEqual({ s: { value: 1 }, m: { value: 1 }, l: { value: 0 } });
    expect(attackDamage(fresh, hydrofoil)).toEqual(submarine.damage);
    // Weapon Hits lower TUR figures too: 1 becomes 0*, and 0 stays 0 (ASCE errata v7.02, p. 50).
    expect(currentTurret(applyCrit(fresh, submarine, "weapon").state, submarine)).toEqual({ s: { value: 0, minimal: true }, m: { value: 0, minimal: true }, l: { value: 0 } });
  });

  it("words a water-only card's note from the card itself, for any vessel, not one design", () => {
    const submarine = card({ type: "CV", ov: 0, move: [{ inches: 8, mode: "s" }], specials: parseSpecials("CONV, IF0*, TUR(1/1/0)") });
    const torpedoBoat = card({ type: "CV", ov: 0, move: [{ inches: 6, mode: "s" }], specials: parseSpecials("TOR2/2/0") });
    expect(waterOnlyNote(card({ type: "CV", move: [{ inches: 10, mode: "n" }] }))).toBe("Water-only: it moves only on the surface of Depth 1+ water, never on land.");
    expect(waterOnlyNote(submarine)).toContain("attacks with its turret's TUR(1/1/0) values");
    expect(waterOnlyNote(torpedoBoat)).toContain("its torpedoes, TOR2/2/0, still fire");
    expect(waterOnlyNote(submarine)).not.toMatch(/hydrofoil|medium laser/i);
    expect(waterOnlyNote(tank)).toBeNull();
  });

  it("pilot abilities in the table: Speed Demon, Hopper and Hot Dog (ASCE pp. 97, 99)", () => {
    const c = card({ move: [{ inches: 8, mode: "" }, { inches: 6, mode: "j" }], tmm: 2 });
    const move = (s: PlayState, spas: string[] = []) => currentMove(s, c, "asce", spas).map((m) => m.inches);
    expect(move(newPlayState(c), ["speed-demon"])).toEqual([10, 8]);
    expect(currentTmm(newPlayState(c), c, "asce", false, ["speed-demon"])).toBe(2); // no change to TMM
    // Hopper: the first MP hit does nothing, the second halves
    const one = applyCrit(newPlayState(c), c, "mp").state;
    expect(move(one)).toEqual([4, 3]);
    expect(move(one, ["hopper"])).toEqual([8, 6]);
    expect(move(applyCrit(one, c, "mp").state, ["hopper"])).toEqual([4, 3]);
    // Hot Dog: heat counts one level lower for Move and TMM, and shutdown comes at heat 5
    const hot = withState(c, { heat: 3 });
    expect(move(hot)).toEqual([2, 6]);
    expect(move(hot, ["hot-dog"])).toEqual([4, 6]);
    const warm = withState(c, { heat: 2 });
    expect([currentTmm(warm, c), currentTmm(warm, c, "asce", false, ["hot-dog"])]).toEqual([1, 2]);
    const four = withState(c, { heat: 3 });
    expect(applyEndPhase(four, c, { roll: rolls(), attacked: true, overheat: 1 }).state.shutdown).toBe(true);
    const spared = applyEndPhase(four, c, { roll: rolls(), attacked: true, overheat: 1, hotDog: true }).state;
    expect([spared.heat, spared.shutdown]).toEqual([4, false]);
    expect(move(spared, ["hot-dog"])).toEqual([2, 6]); // heat 4 acts as level 3: 6 inches off
    expect(applyEndPhase(spared, c, { roll: rolls(), attacked: true, overheat: 1, hotDog: true }).state.shutdown).toBe(true);
  });

  it("a critical check needs at least one point of damage (natural 12, ASCE errata v7.02, p. 45)", () => {
    const c = card();
    const none = applyEndPhase(stage(newPlayState(c), { damage: 0, critCheck: true }), c, { roll: rolls(6) }).state;
    expect([none.armor, none.structure, none.crits.weapon]).toEqual([newPlayState(c).armor, newPlayState(c).structure, 0]);
    const one = applyEndPhase(stage(newPlayState(c), { damage: 1, critCheck: true }), c, { roll: rolls(6) }).state;
    expect([one.armor, one.crits.weapon]).toEqual([newPlayState(c).armor - 1, 1]);
  });

  it("heat slows the unit, a fourth level shuts it down, and the next End Phase restarts it cold", () => {
    const c = card({ move: [{ inches: 8, mode: "" }, { inches: 6, mode: "j" }] });
    const warm = withState(c, { heat: 2 });
    expect(currentMove(warm, c).map((m) => m.inches)).toEqual([4, 6]);
    expect(currentTmm(warm, c)).toBe(1);
    expect(currentTmm(warm, c, "asce", true)).toBe(2);
    const hot = applyEndPhase(withState(c, { heat: 3 }), c, { roll: rolls(), attacked: true, overheat: 1 }).state;
    expect([hot.heat, hot.shutdown, isImmobile(hot, c), currentTmm(hot, c)]).toEqual([4, true, true, -4]);
    const restarted = applyEndPhase(hot, c, { roll: rolls() }).state;
    expect([restarted.heat, restarted.shutdown]).toEqual([0, false]);
    expect(applyEndPhase(warm, c, { roll: rolls() }).state.heat).toBe(0);
  });

  eachRow<[string, (c: AsCard) => void]>([
    ["fire-control", (c) => expect(fireControlModifier(applyCrit(newPlayState(c), c, "fire-control").state)).toBe(2)],
    ["mp", (c) => {
      const s = applyCrit(newPlayState(c), c, "mp").state;
      expect([currentMove(s, c)[0]?.inches, currentTmm(s, c)]).toEqual([4, 1]);
    }],
    ["engine twice", (c) => {
      const once = applyCrit(newPlayState(c), c, "engine").state;
      expect(once.destroyed).toBe(false);
      expect(applyCrit(once, c, "engine").state.destroyed).toBe(true);
    }],
    ["ammo", (c) => {
      expect(applyCrit(newPlayState(c), c, "ammo").state.destroyed).toBe(true);
      const cased = { ...c, specials: parseSpecials("CASE") };
      expect([applyCrit(newPlayState(cased), cased, "ammo").state.armor, applyCrit(newPlayState(cased), cased, "ammo").state.destroyed]).toEqual([2, false]);
      const safe = { ...c, specials: parseSpecials("CASEII") };
      expect(applyCrit(newPlayState(safe), safe, "ammo").state.armor).toBe(3);
    }],
    ["weapon with nothing left to lose", (c) => {
      const spent = { ...c, damage: { s: { value: 0 }, m: { value: 0 }, l: { value: 0 } } };
      const s = applyCrit(newPlayState(spent), spent, "weapon").state;
      expect([s.crits.weapon, s.armor]).toEqual([0, 2]);
    }],
    ["crew-stunned", (c) => {
      const s = applyCrit(newPlayState(c), c, "crew-stunned").state;
      expect([isImmobile(s, c), currentTmm(s, c)]).toEqual([true, -4]);
      expect(applyEndPhase(s, c, { roll: rolls() }).state.stunned).toBe(false);
    }],
  ])("a %s critical hit has its printed effect", (_name, check) => check(card()));

  it("rolls the Aces vehicle critical table instead of the Alpha Strike one only when the game says so", () => {
    expect([critKind("CV", "asce", 6), critKind("CV", "aces", 6), critKind("CV", "aces", 7), critKind("CV", "asce", 7)]).toEqual(["none", "weapon", "mp", "none"]);
    expect([critKind("BM", "aces", 12), critKind("PM", "asce", 10), critKind("CI", "asce", 2), critKind("BD", "aces", 12)]).toEqual(["destroyed", "destroyed", "weapon", "weapon"]);
  });

  it("adds 1 to the motive roll for hover and wheeled, and a vehicle that takes damage rolls it", () => {
    expect([motiveResult("t", 8), motiveResult("h", 8), motiveResult("w", 10), motiveResult("v", 10), motiveResult("t", 12)]).toEqual(["none", "minus", "half", "immobile", "immobile"]);
    const s = applyEndPhase(stage(newPlayState(tank), { damage: 1 }), tank, { roll: rolls(9), variant: "aces" }).state;
    expect([s.armor, s.moveHits]).toEqual([2, ["motive-2"]]);
    expect(currentMove(s, tank)[0]?.inches).toBe(6);
  });

  it("halves a short Move to 0 under the Alpha Strike table and to 1 under the Aces table", () => {
    const slow = { ...tank, move: [{ inches: 2, mode: "h" }], tmm: 1 };
    const s = withState(slow, { moveHits: ["motive-half"] });
    expect([currentMove(s, slow, "asce")[0]?.inches, currentMove(s, slow, "aces")[0]?.inches]).toEqual([0, 1]);
  });

  eachRow<[string, Partial<PlayState>, boolean, boolean]>([
    ["fresh", {}, false, false],
    ["no armor, structure at half", { armor: 0, structure: 2 }, true, true],
    ["no armor, structure above half", { armor: 0, structure: 3 }, false, false],
    ["Medium and Long damage gone", { crits: { engine: 0, fireControl: 0, weapon: 4 } }, true, true],
    ["one MP hit", { moveHits: ["mp"] }, false, false],
    ["two MP hits", { moveHits: ["mp", "mp"] }, true, false],
    ["three MP hits", { moveHits: ["mp", "mp", "mp"] }, true, true],
    ["heat alone", { heat: 3 }, false, false],
  ])("is crippled by the Aces conditions and the Alpha Strike ones: %s", (_name, over, aces, asce) => {
    const c = card();
    expect([crippled(withState(c, over), c, "aces"), crippled(withState(c, over), c, "asce")]).toEqual([aces, asce]);
  });

  it("calls an emplacement crippled at damage 0, rolls only Weapon Hits on it, and never withdraws it", () => {
    const hit = applyEndPhase(stage(newPlayState(emplacement), { damage: 3 }), emplacement, { roll: rolls(12), variant: "aces" }).state;
    expect([hit.structure, hit.crits.weapon, crippled(hit, emplacement)]).toEqual([1, 1, false]);
    const worn = withState(emplacement, { crits: { engine: 0, fireControl: 0, weapon: 2 } });
    expect([crippled(worn, emplacement), withdraws(worn, emplacement)]).toEqual([true, false]);
    expect(withdraws(withState(card(), { armor: 0, structure: 1 }), card())).toBe(true);
    const spent = card({ damage: { s: { value: 2 }, m: { value: 0 }, l: { value: 0 } } });
    expect(crippled(newPlayState(spent), spent)).toBe(false);
  });

  it("accepts a building card with CF and IMMOBILE without findings", () => {
    const unit = { ...newAsUnit("e1"), card: { ...emplacement, specials: parseSpecials("CF4, IMMOBILE") } };
    expect(unitFindings(unit)).toEqual([]);
  });
});

describe("a VTOL coming down (ASCE p. 51) and the Autorotation house rule", () => {
  const vtol = card({ type: "CV", move: [{ inches: 10, mode: "v" }], tmm: 2, ov: 0, armor: 3, structure: 2 });
  const ids = (events: { id: string }[]) => events.map((e) => e.id);

  it("crashes when motive damage leaves it 0 inches of Move: 1 more point of damage, and it is immobilized", () => {
    // 1 point on the armor, then a motive roll of 10 (+2 for a VTOL): immobilized in the air.
    const end = applyEndPhase(stage(newPlayState(vtol), { damage: 1 }), vtol, { roll: rolls(10) });
    expect(ids(end.events)).toContain("vtol-crash");
    expect(end.state.armor).toBe(1);
    expect(ids(end.events)).not.toContain("autorotation-ditch");
  });

  it("with the rule on: tells the players a crash in water is a ditching, and gives the crew of a VTOL shot down a roll", () => {
    const crashed = applyEndPhase(stage(withState(vtol, { autorotation: "on" }), { damage: 1 }), vtol, { roll: rolls(10) });
    expect(crashed.events.find((e) => e.id === "autorotation-ditch")?.text).toMatch(/needing 9 or more/);
    const shot = applyEndPhase(stage(withState(vtol, { autorotation: "dunker" }), { damage: 9 }), vtol, { roll: rolls(7) });
    expect(shot.state.destroyed).toBe(true);
    const crew = shot.events.find((e) => e.id === "autorotation-crew")?.text ?? "";
    expect(crew).toMatch(/crew survival roll 7\. On land it needs 7: the crew walks away\. If it came down in water it needs 6: the crew gets out\./);
    // The plain game gives no crew roll.
    expect(ids(applyEndPhase(stage(newPlayState(vtol), { damage: 9 }), vtol, { roll: rolls(7) }).events)).not.toContain("autorotation-crew");
  });

  it("sprints at ground Move x1.5 rounded up, never for jumping Move, and keeps the TMM (ASCE p. 38)", () => {
    const c = card({ move: [{ inches: 9, mode: "" }, { inches: 6, mode: "j" }], tmm: 2 });
    expect(sprintMove(newPlayState(c), c)).toBe(14);
    expect(recordMove(newPlayState(c), c, "sprint").moved).toEqual({ mode: "sprint", tmm: 2 });
  });
});

describe("specials the table applies from the card (ASCE pp. 76-79)", () => {
  it("ARM strikes off the first critical hit chance of the scenario, then is spent", () => {
    const c = card({ specials: parseSpecials("ARM") });
    // 5 damage: 3 armor, 2 structure, so a critical roll is called for. The roll is never asked.
    const first = applyEndPhase(stage(newPlayState(c), { damage: 5 }), c, { roll: rolls(12) });
    expect(first.state.armSpent).toBe(true);
    expect(first.state.crits).toEqual({ engine: 0, fireControl: 0, weapon: 0 });
    expect(first.events.map((e) => e.id)).toContain("arm-spent");
    // The next structure hit rolls as usual: a 6 or 7 is a weapon hit on the 'Mech table.
    const second = applyEndPhase(stage(first.state, { damage: 1 }), c, { roll: rolls(6) });
    expect(second.state.crits.weapon).toBe(1);
  });

  it("ARS takes 1 off the Motive Systems Damage roll", () => {
    const plain = card({ type: "CV", move: [{ inches: 8, mode: "h" }], ov: 0 });
    const armored = { ...plain, specials: parseSpecials("ARS") };
    const motive = (c: AsCard) => applyEndPhase(stage(newPlayState(c), { damage: 1 }), c, { roll: rolls(9) }).state.moveHits;
    const expected = (r: number) => ({ none: [], minus: ["motive-2"], half: ["motive-half"], immobile: ["immobile"] })[motiveResult("h", r)];
    expect(motive(plain)).toEqual(expected(9));
    expect(motive(armored)).toEqual(expected(8));
  });

  it("TSM adds 2 inches of ground Move from heat 1, where heat costs nothing; from heat 2 the heat loss is back", () => {
    const c = card({ move: [{ inches: 8, mode: "" }, { inches: 6, mode: "j" }], specials: parseSpecials("TSM") });
    const at = (heat: number) => currentMove(withState(c, { heat }), c).map((m) => m.inches);
    expect(at(0)).toEqual([8, 6]);
    expect(at(1)).toEqual([10, 6]);
    expect(at(2)).toEqual([6, 6]);
  });

  it("FR ignores the heat of an HT attack but takes its damage", () => {
    const c = card({ specials: parseSpecials("FR") });
    const end = applyEndPhase(stage(newPlayState(c), { damage: 1, heat: 2 }), c, { roll: rolls(), attacked: true });
    expect([end.state.armor, end.state.heat]).toEqual([2, 0]);
    expect(end.events.map((e) => e.id)).toContain("fire-resistant");
  });
});

describe("hull down (ASCE p. 38)", () => {
  it("takes 7+ on 2D6, or 5+ in rough ground or by an elevation change, and gives TMM +0 until it leaves", () => {
    const c = card();
    expect(tryHullDown(newPlayState(c), 6, false).hullDown).toBeUndefined();
    expect(tryHullDown(newPlayState(c), 5, true).hullDown).toBe(true);
    const down = tryHullDown(newPlayState(c), 7, false);
    expect(currentTmm(down, c)).toBe(0);
    expect(currentTmm(leaveHullDown(down), c)).toBe(2);
    expect([hullDownCost(c), hullDownCost(card({ type: "BA" }))]).toEqual([4, 2]);
  });

  it("a 'Mech fires 1 lower (not below 0*), another unit half, and a vehicle only from its turret", () => {
    const mech = card({ damage: { s: { value: 3 }, m: { value: 1 }, l: { value: 0, minimal: true } } });
    expect(hullDownDamage(newPlayState(mech), mech)).toEqual({ s: { value: 2 }, m: { value: 0, minimal: true }, l: { value: 0, minimal: true } });
    const ba = card({ type: "BA", damage: { s: { value: 3 }, m: { value: 2 }, l: { value: 0 } } });
    expect(hullDownDamage(newPlayState(ba), ba)).toEqual({ s: { value: 1 }, m: { value: 1 }, l: { value: 0 } });
    expect(hullDownDamage(newPlayState(tank), tank)).toBeNull();
    const turreted = { ...tank, specials: parseSpecials("TUR(2/1/0)") };
    expect(hullDownDamage(newPlayState(turreted), turreted)?.s).toEqual({ value: 2 });
  });
});

describe("VTOL and WiGE in the air (ASCE pp. 35-36, 51)", () => {
  const wige = card({ type: "CV", move: [{ inches: 10, mode: "g" }], ov: 0 });
  const vtol = card({ type: "CV", move: [{ inches: 10, mode: "v" }], ov: 0 });

  it("a VTOL starts in the air and a WiGE on the ground; taking off and landing switch it", () => {
    expect([isAirborne(newPlayState(vtol), vtol), isAirborne(newPlayState(wige), wige)]).toEqual([true, false]);
    expect(isAirborne(takeOff(newPlayState(wige)), wige)).toBe(true);
    expect(isAirborne(land(newPlayState(vtol), true), vtol)).toBe(false);
    expect([canFly(wige), canFly(tank)]).toEqual([true, false]);
  });

  it("landing on forbidden ground is a crash: 1 point staged and immobilized", () => {
    const down = land(takeOff(newPlayState(wige)), false);
    expect([down.airborne, down.staged, isImmobile(down, wige)]).toEqual([false, [{ damage: 1 }], true]);
  });

  it("a WiGE in the air knocked to 0 inches of Move crashes; one on the ground does not", () => {
    // 2 damage takes the armor and 1 structure: a crit roll (7, none), then a motive roll of 12, immobile.
    const hit = (s: PlayState) => applyEndPhase(stage(s, { damage: 4 }), wige, { roll: rolls(7, 12, 7) });
    expect(hit(takeOff(newPlayState(wige))).events.map((e) => e.id)).toContain("vtol-crash");
    expect(hit(newPlayState(wige)).events.map((e) => e.id)).not.toContain("vtol-crash");
  });
});

describe("submerged units (ASCE pp. 48-51)", () => {
  it("every hit on a submerged unit is a hull breach check, even on armor", () => {
    const c = card();
    // 1 damage to armor: no critical normally; submerged, one crit roll (a 6 is a weapon hit on the 'Mech table).
    expect(applyEndPhase(stage(newPlayState(c), { damage: 1 }), c, { roll: rolls(6) }).state.crits.weapon).toBe(0);
    expect(applyEndPhase(stage(withState(c, { submerged: "full" }), { damage: 1 }), c, { roll: rolls(6) }).state.crits.weapon).toBe(1);
  });

  it("partly submerged, a hull breach roll at Skill +2 saves it", () => {
    const c = card();
    const partly = stage(withState(c, { submerged: "partial" }), { damage: 1 });
    // Skill 4: needs 6. The first roll is the breach roll, the second the crit roll.
    expect(applyEndPhase(partly, c, { roll: rolls(6, 6), skill: 4 }).state.crits.weapon).toBe(0);
    expect(applyEndPhase(partly, c, { roll: rolls(5, 6), skill: 4 }).state.crits.weapon).toBe(1);
  });

  it("completely submerged, it sinks when its armor is gone", () => {
    const c = card();
    const end = applyEndPhase(stage(withState(c, { submerged: "full" }), { damage: 3 }), c, { roll: rolls() });
    expect([end.state.destroyed, end.events.map((e) => e.id)]).toEqual([true, ["sunk"]]);
  });
});

describe("aerospace critical hits (ASCE p. 187)", () => {
  const fighter = card({ type: "AF", tmm: null, move: [{ inches: 7, mode: "a" }] });
  const dropship = card({ type: "DS", tmm: null, move: [{ inches: 4, mode: "a" }], ov: 0 });

  it("fighters and DropShips roll on their own tables", () => {
    expect([2, 4, 12].map((r) => critKind("AF", "asce", r))).toEqual(["fuel", "engine", "crew-killed"]);
    expect([2, 7, 9, 12].map((r) => critKind("DS", "asce", r))).toEqual(["kf-boom", "thruster", "door", "crew-hit"]);
  });

  it("a fighter's engine hit halves its Thrust and the second crashes it", () => {
    const one = applyCrit(newPlayState(fighter), fighter, "engine").state;
    expect(currentMove(one, fighter)[0]?.inches).toBe(3);
    expect(applyCrit(one, fighter, "engine").state.destroyed).toBe(true);
  });

  it("a DropShip loses 25% then 50% of its Thrust, crashes on the third engine hit, and takes one Thruster Hit only", () => {
    let s = applyCrit(newPlayState(dropship), dropship, "engine").state;
    expect(currentMove(s, dropship)[0]?.inches).toBe(3);
    s = applyCrit(s, dropship, "engine").state;
    expect([currentMove(s, dropship)[0]?.inches, s.destroyed]).toEqual([2, false]);
    s = applyCrit(s, dropship, "thruster").state;
    s = applyCrit(s, dropship, "thruster").state;
    expect(currentMove(s, dropship)[0]?.inches).toBe(1);
    expect(applyCrit(s, dropship, "engine").state.destroyed).toBe(true);
  });

  it("the first crew hit adds 2 to weapon attacks, the second kills the crew; a fuel hit destroys", () => {
    const once = applyCrit(newPlayState(dropship), dropship, "crew-hit").state;
    expect(fireControlModifier(once)).toBe(2);
    expect(applyCrit(once, dropship, "crew-hit").state.destroyed).toBe(true);
    expect(applyCrit(newPlayState(fighter), fighter, "fuel").state.destroyed).toBe(true);
  });
});
