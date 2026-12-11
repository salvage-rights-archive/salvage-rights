import { describe, expect, it } from "vitest";
import { AS_SPAS } from "../data/as-abilities";
import { AS_SPA_INFO } from "../data/as-spa-info";
import { targetNumber } from "./as-attack";
import type { AttackInput, AttackSpas } from "./as-attack";
import { spaDamage, spaRangeModifier } from "./as-spa";

// Invented units; the figures are the ability texts of ASCE pp. 92-101 and errata v7.02.
const base: AttackInput = { skill: 4, attackerType: "BM", attackerMove: "ground", distance: 3, targetType: "BM", targetTmm: 2, targetMove: "ground" };
const tn = (over: Partial<AttackInput>, spas?: AttackSpas) => targetNumber({ ...base, ...over, ...(spas ? { spas } : {}) }).total;
const plain = (over: Partial<AttackInput> = {}) => tn(over);

describe("every special pilot ability has its rule written down", () => {
  it("has a summary for each ability in the list, and none for a name that is not on it", () => {
    for (const spa of AS_SPAS) expect(AS_SPA_INFO[spa.id]?.summary.length ?? 0, spa.id).toBeGreaterThan(20);
    for (const id of Object.keys(AS_SPA_INFO)) expect(AS_SPAS.some((s) => s.id === id), id).toBe(true);
  });
});

describe("pilot abilities in the Target Number", () => {
  it("Jumping Jack: a +1 attacker movement modifier for jumping instead of +2 (errata v7.02, p. 97)", () => {
    expect(plain({ attackerMove: "jump" })).toBe(4 + 2 + 2);
    expect(tn({ attackerMove: "jump" }, { attacker: ["jumping-jack"] })).toBe(4 + 1 + 2);
    expect(tn({ attackerMove: "ground" }, { attacker: ["jumping-jack"] })).toBe(plain());
  });

  it("Blood Stalker: -1 on the chosen enemy, +2 on any other (p. 93)", () => {
    expect(tn({}, { attacker: ["blood-stalker"], chosenEnemy: true })).toBe(plain() - 1);
    expect(tn({}, { attacker: ["blood-stalker"] })).toBe(plain() + 2);
  });

  it("Melee Specialist takes 1 off physical attacks, and Dodge puts 2 on them (pp. 95, 98)", () => {
    expect(tn({ physical: "standard" }, { attacker: ["melee-specialist"] })).toBe(tn({ physical: "standard" }) - 1);
    expect(tn({ physical: "standard" }, { target: ["dodge"] })).toBe(tn({ physical: "standard" }) + 2);
    expect(tn({}, { attacker: ["melee-specialist"], target: ["dodge"] })).toBe(plain()); // not weapon attacks
  });

  it("Sniper and Range Master read the book's table of range modifiers (pp. 98-99)", () => {
    const row = (spa: Parameters<typeof spaRangeModifier>[1]) => (["S", "M", "L", "E"] as const).map((r) => spaRangeModifier(r, spa));
    expect(row({ sniper: false })).toEqual([0, 2, 4, 6]);
    expect(row({ sniper: true })).toEqual([0, 1, 2, 3]);
    expect(row({ sniper: false, rangeMaster: "M" })).toEqual([2, 0, 4, 6]);
    expect(row({ sniper: false, rangeMaster: "L" })).toEqual([2, 2, 2, 6]);
    expect(row({ sniper: true, rangeMaster: "L" })).toEqual([2, 1, 0, 3]);
    expect(row({ sniper: true, rangeMaster: "M" })).toEqual([2, 0, 2, 3]);
    expect(row({ sniper: true, rangeMaster: "E" })).toEqual([2, 1, 2, 1]);
    // in the calculator: a Medium shot (10 inches) by a Sniper is +1, by a Medium Range Master +0, and a Short shot by the Master +2
    expect(tn({ distance: 10 }, { attacker: ["sniper"] })).toBe(plain({ distance: 10 }) - 1);
    expect(tn({ distance: 10 }, { attacker: ["range-master"], rangeMaster: "M" })).toBe(plain({ distance: 10 }) - 2);
    expect(tn({ distance: 3 }, { attacker: ["range-master"], rangeMaster: "M" })).toBe(plain({ distance: 3 }) + 2);
  });

  it("Sniper does nothing for indirect or artillery attacks", () => {
    expect(tn({ distance: 10, flags: ["indirect"], spotterMove: "ground" }, { attacker: ["sniper"] })).toBe(tn({ distance: 10, flags: ["indirect"], spotterMove: "ground" }));
  });

  it("Oblique Attacker: -1 for indirect IF, or +2 with no spotter in place of the spotter terms (p. 98)", () => {
    const indirect: Partial<AttackInput> = { flags: ["indirect", "also-spotting"], spotterMove: "jump" };
    const without = tn(indirect);
    expect(tn(indirect, { attacker: ["oblique-attacker"] })).toBe(without - 1);
    // no spotter: the spotter movement (+2) and the also-spotting +1 go, the +2 comes in
    expect(tn(indirect, { attacker: ["oblique-attacker"], noSpotter: true })).toBe(without - 2 - 1 + 2);
  });

  it("Oblique Artilleryman takes 1 off an indirect artillery attack; Forward Observer drops the spotter-also-attacks term", () => {
    const art: Partial<AttackInput> = { flags: ["indirect", "artillery-attack"], spotterMove: "ground" };
    expect(tn(art, { attacker: ["oblique-artilleryman"] })).toBe(tn(art) - 1);
    const spotting: Partial<AttackInput> = { flags: ["indirect", "also-spotting"], spotterMove: "ground" };
    expect(tn(spotting, { spotter: ["forward-observer"] })).toBe(tn(spotting) - 1);
  });

  it("Hot Dog counts heat as one level lower (p. 97)", () => {
    expect(tn({ heat: 2 }, { attacker: ["hot-dog"] })).toBe(plain({ heat: 1 }));
    expect(tn({ heat: 4 }, { attacker: ["hot-dog"] })).toBe(plain({ heat: 3 })); // +3 in place of shutting down
    expect(tn({ heat: 0 }, { attacker: ["hot-dog"] })).toBe(plain());
  });

  it("the Terrain Masters, Sea Monster's own attacks and Urban Guerrilla (pp. 100-101)", () => {
    expect(tn({}, { target: ["terrain-master-forest-ranger"], targetTerrain: "woods" })).toBe(plain() + 1);
    expect(tn({}, { target: ["terrain-master-forest-ranger"], targetTerrain: "water" })).toBe(plain());
    expect(tn({}, { target: ["terrain-master-swamp-beast"], targetTerrain: "swamp" })).toBe(plain() + 1);
    expect(tn({ flags: ["underwater"] }, { attacker: ["terrain-master-sea-monster"] })).toBe(plain());
    expect(tn({ targetType: "CI" }, { target: ["urban-guerrilla"] })).toBe(plain({ targetType: "CI" }) + 1);
  });
});

describe("pilot abilities in the damage an attack delivers", () => {
  const at = (over: Partial<Parameters<typeof spaDamage>[0]>) => spaDamage({ attacker: [], attack: "weapon", base: 4, ...over });

  it("Marksman halves the damage after standing still, rounded down to at least 1, and adds a critical check at margin 3 (p. 97)", () => {
    expect(at({ attacker: ["marksman"], stoodStill: true }).damage).toBe(2);
    expect(at({ attacker: ["marksman"], stoodStill: true, base: 1 }).damage).toBe(1);
    expect(at({ attacker: ["marksman"], stoodStill: true }).criticalAtMargin3).toBe(true);
    expect(at({ attacker: ["marksman"] }).damage).toBe(4);
  });

  it("Sharpshooter keeps full damage and adds the critical check (p. 99)", () => {
    const r = at({ attacker: ["sharpshooter"], stoodStill: true });
    expect([r.damage, r.criticalAtMargin3]).toEqual([4, true]);
  });

  it("Cluster Hitter adds 1 to a FLK, LRM or SRM attack after standing still (p. 93)", () => {
    expect(at({ attacker: ["cluster-hitter"], stoodStill: true, specials: ["LRM"] }).damage).toBe(5);
    expect(at({ attacker: ["cluster-hitter"], stoodStill: true, specials: ["AC"] }).damage).toBe(4);
    expect(at({ attacker: ["cluster-hitter"], specials: ["LRM"] }).damage).toBe(4);
  });

  it("Sandblaster adds 1, or 2 at Short, with an AC, FLK, IATM, LRM, SRM or TOR special (errata v7.02, p. 98)", () => {
    expect(at({ attacker: ["sandblaster"], specials: ["SRM"], range: "S" }).damage).toBe(6);
    expect(at({ attacker: ["sandblaster"], specials: ["SRM"], range: "M" }).damage).toBe(5);
    expect(at({ attacker: ["sandblaster"], specials: ["HT"], range: "S" }).damage).toBe(4);
  });

  it("Multi-Tasker and Weapon Specialist halve, rounded down to at least 1 (pp. 98, 101)", () => {
    expect(at({ attacker: ["multi-tasker"], divided: true, base: 3 }).damage).toBe(1);
    expect(at({ attacker: ["weapon-specialist"], missedByOne: true }).damage).toBe(2);
    expect(at({ attacker: ["weapon-specialist"], base: 1, missedByOne: true }).damage).toBe(1);
    expect(at({ attacker: ["weapon-specialist"] }).damage).toBe(4);
  });

  it("the physical abilities: Melee Master, Zweihander, Fist Fire, Swordsman and Heavy Horse", () => {
    const phys = (attacker: string[], over: Partial<Parameters<typeof spaDamage>[0]> = {}) => spaDamage({ attacker, attack: "standard", base: 3, size: 3, shortDamage: 3, ...over });
    expect(phys(["melee-master"]).damage).toBe(3 + 2); // half of Size 3, rounded up
    expect(phys(["melee-master"], { attack: "dfa" }).damage).toBe(5); // any physical attack
    expect(phys(["zweihander"]).damage).toBe(4);
    expect(phys(["zweihander"], { attack: "charge" }).damage).toBe(3); // not charges or Death from Above
    expect(phys(["fist-fire"]).damage).toBe(3 + 2); // half of Short 3, rounded up
    expect(phys(["fist-fire"], { attack: "charge" }).damage).toBe(3);
    expect(phys(["swordsman"], { attack: "melee", hasMel: true }).swordsmanCriticalOption).toBe(true);
    expect(phys(["swordsman"], { attack: "melee" }).swordsmanCriticalOption).toBe(false);
    expect(phys(["heavy-horse"], { inBaseContact: true }).damage).toBe(4);
    expect(phys(["heavy-horse"]).damage).toBe(3);
  });

  it("Urban Guerrilla takes 1 off an attack on it in cover (p. 101)", () => {
    expect(at({ target: ["urban-guerrilla"], targetInCover: true }).damage).toBe(3);
    expect(at({ target: ["urban-guerrilla"] }).damage).toBe(4);
  });
});
