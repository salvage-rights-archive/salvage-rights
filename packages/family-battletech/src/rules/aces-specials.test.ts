import { describe, expect, it } from "vitest";
import { newAcesGame } from "./aces-game";
import type { AcesGame, SetupUnit } from "./aces-game";
import type { CommandCard } from "./aces-card";
import type { TurnRecords } from "./aces-turn";
import { newAsUnit, parseSpecials } from "./as-unit";
import type { AsCard } from "./as-unit";
import { applyCrit, currentRear, newPlayState } from "./as-play";
import {
  applyEnd,
  attackTn,
  canScanWaypoint,
  combatOf,
  previewEnd,
  recordAttack,
  scanRange,
  scanWaypoint,
  setEndRoll,
  spendPointDefense,
  weaponDamage,
} from "./aces-combat";
import { artilleryUnits, supportPending, supportStep } from "./aces-support";

// Every unit and card here is invented for the tests.
const AT = "2026-01-01T00:00:00Z";

const cardOf = (patch: Partial<AsCard> = {}): AsCard => ({
  ...newAsUnit("x").card,
  type: "BM",
  role: "Brawler",
  pv: 20,
  tmm: 2,
  armor: 4,
  structure: 4,
  damage: { s: { value: 3 }, m: { value: 2 }, l: { value: 1 } },
  move: [{ inches: 6, mode: "" }],
  specials: [],
  ...patch,
});

const unit = (name: string, extra: Partial<SetupUnit> = {}, cardPatch: Partial<AsCard> = {}): SetupUnit => ({
  unitId: name,
  name,
  card: cardOf(cardPatch),
  skill: 4,
  pv: 20,
  ...extra,
});

const command = (): CommandCard => ({
  schema: 1,
  kind: "aces-command",
  id: "cmd-A",
  commander: "Test Commander",
  faction: "Test Force",
  letter: "A",
  position: 1,
  of: 5,
  orders: [],
  colours: { red: [], yellow: [], blue: [] },
  support: { spend: { token: "spend-never" }, emplacements: { rings: [], keys: [] }, artillery: [], bsp: [] },
  strategy: [],
  source: { kind: "entered", at: AT },
});

interface GameOptions {
  player?: SetupUnit[];
  automated?: SetupUnit[];
  commandCards?: CommandCard[];
}

const newGame = ({ player = [unit("P1")], automated = [unit("A1")], commandCards = [] }: GameOptions = {}): AcesGame => {
  const game = newAcesGame({
    id: "g",
    name: "Aces specials test",
    seed: 5,
    at: AT,
    player: { units: player },
    automated: { units: automated },
    cards: [],
    commandCards,
  });
  return { ...game, phase: "combat" };
};

describe("Aces specials not triggered by the sortie", () => {
  it("CASE holds an ammunition critical hit to 1 point of damage in the Aces End Phase", () => {
    const cased = newGame({ automated: [unit("Cased", {}, { armor: 4, structure: 4, specials: parseSpecials("CASE") })] });
    const hit = recordAttack(cased, { attackerId: "p1", targetId: "a1", kind: "weapon", tn: 6, roll: 9, hit: true, damage: 5 });
    const rolled = setEndRoll(hit, "a1", 0, 2); // mech roll 2 is an ammunition critical
    const report = previewEnd(rolled).find((r) => r.id === "a1")!;
    expect(report.events.some((e) => e.id === "ammo-case")).toBe(true);
    const ended = applyEnd(rolled);
    const target = ended.sides.automated.units[0]!;
    expect([target.play.armor, target.play.structure, target.play.destroyed]).toEqual([0, 2, false]);

    const plain = newGame({ automated: [unit("Plain", {}, { armor: 4, structure: 4 })] });
    const plainHit = recordAttack(plain, { attackerId: "p1", targetId: "a1", kind: "weapon", tn: 6, roll: 9, hit: true, damage: 5 });
    expect(applyEnd(setEndRoll(plainHit, "a1", 0, 2)).sides.automated.units[0]?.play.destroyed).toBe(true);
  });

  it("PNT spends defensive points on missile attacks each turn and does not engage a laser or a shut-down unit's incoming missiles", () => {
    expect(spendPointDefense(1, "weapon", 4, 1)).toEqual({ damage: 3, spent: 1, eliminated: false, tn: 0 });
    expect(spendPointDefense(1, "weapon", 1, 1)).toEqual({ damage: 1, spent: 0, eliminated: false, tn: 0 });
    expect(spendPointDefense(1, "other", 5, 1)).toEqual({ damage: 2, spent: 1, eliminated: false, tn: 1 });
    expect(spendPointDefense(2, "other", 5, 2)).toEqual({ damage: 0, spent: 2, eliminated: true, tn: 0 });

    const missile = { specials: parseSpecials("LRM1/1/1"), damage: { s: { value: 4 }, m: { value: 3 }, l: { value: 1 } } };
    const game = newGame({
      player: [unit("M1", {}, missile), unit("M2", {}, missile), unit("M3", {}, missile)],
      automated: [unit("Guard", {}, { specials: parseSpecials("PNT2") })],
    });
    let g = recordAttack(game, { attackerId: "p1", targetId: "a1", kind: "weapon", tn: 6, roll: 8, hit: true, damage: 4 });
    g = recordAttack(g, { attackerId: "p2", targetId: "a1", kind: "weapon", tn: 6, roll: 8, hit: true, damage: 4 });
    g = recordAttack(g, { attackerId: "p3", targetId: "a1", kind: "weapon", tn: 6, roll: 8, hit: true, damage: 4 });
    expect(g.sides.automated.units[0]?.play.staged).toEqual([{ damage: 3 }, { damage: 3 }, { damage: 4 }]);
    expect(combatOf(g).pntUsed).toEqual({ a1: 2 });
    expect(g.log.some((l) => l.text.includes("PNT2"))).toBe(true);

    const laser = newGame({
      player: [unit("Laser", {}, { damage: { s: { value: 4 }, m: { value: 3 }, l: { value: 1 } } })],
      automated: [unit("Guard", {}, { specials: parseSpecials("PNT1") })],
    });
    const laserShot = recordAttack(laser, { attackerId: "p1", targetId: "a1", kind: "weapon", tn: 6, roll: 8, hit: true, damage: 4 });
    expect(laserShot.sides.automated.units[0]?.play.staged).toEqual([{ damage: 4 }]);

    const base = newGame({
      player: [unit("M1", {}, missile)],
      automated: [unit("Guard", {}, { specials: parseSpecials("PNT1") })],
    });
    const off = {
      ...base,
      sides: {
        ...base.sides,
        automated: {
          ...base.sides.automated,
          units: base.sides.automated.units.map((u) => ({ ...u, play: { ...u.play, shutdown: true } })),
        },
      },
    };
    const offline = recordAttack(off, { attackerId: "p1", targetId: "a1", kind: "weapon", tn: 6, roll: 8, hit: true, damage: 4 });
    expect(offline.sides.automated.units[0]?.play.staged).toEqual([{ damage: 4 }]);
  });

  it("REAR uses the rear damage figures with +1 TN and no Overheat, and drops to the rear values on a Weapon Hit", () => {
    const game = newGame({
      player: [unit("Rear", {}, { ov: 2, damage: { s: { value: 3 }, m: { value: 2 }, l: { value: 1 } }, specials: parseSpecials("REAR2/1/-") })],
    });
    const attacker = game.sides.player.units[0]!;
    const target = game.sides.automated.units[0]!;
    expect(weaponDamage(attacker, 3, 2)).toMatchObject({ base: 3, ovAdds: 2, total: 5 });
    expect(weaponDamage(attacker, 3, 2, true)).toMatchObject({ base: 2, ovAdds: 0, total: 2 });
    expect(weaponDamage(attacker, 8, 2, true)).toMatchObject({ base: 1, ovAdds: 0, total: 1 });
    expect(weaponDamage(attacker, 30, 2, true)).toMatchObject({ base: 0, total: 0 });
    expect(attackTn(attacker, target, "weapon", 3, ["rear"]).parts).toContainEqual(
      expect.objectContaining({ id: "rear", label: "Using REAR", value: 1 }),
    );
    const hitState = applyCrit(newPlayState(attacker.card), attacker.card, "weapon").state;
    expect(currentRear(hitState, attacker.card)).toEqual({ s: { value: 1 }, m: { value: 0, minimal: true }, l: null });
  });

  it("TAG gives an indirect attack -1 when the spotter has TAG or LTAG and the target is in range", () => {
    const tagParts = (spotterSpecials: string, distance: number) => {
      const game = newGame({
        player: [unit("Lobber", {}, { specials: parseSpecials("IF2") }), unit("Eye", {}, { specials: parseSpecials(spotterSpecials) })],
      });
      const [attacker, spotter] = game.sides.player.units;
      return attackTn(attacker!, game.sides.automated.units[0]!, "indirect", distance, [], undefined, spotter!).parts;
    };
    expect(tagParts("TAG", 12)).toContainEqual(expect.objectContaining({ id: "tag-spotter", label: "Spotter has TAG in range", value: -1 }));
    expect(tagParts("TAG", 24).some((p) => p.id === "tag-spotter")).toBe(true);
    expect(tagParts("TAG", 25).some((p) => p.id === "tag-spotter")).toBe(false);
    expect(tagParts("LTAG", 6).some((p) => p.id === "tag-spotter")).toBe(true);
    expect(tagParts("LTAG", 7).some((p) => p.id === "tag-spotter")).toBe(false);
    expect(tagParts("RCN", 6).some((p) => p.id === "tag-spotter")).toBe(false);
  });

  it("PRB, LPRB and BH extend the Waypoint scan range; RCN alone does not, and scanning is one Waypoint a turn without sprinting", () => {
    const scanGame = newGame({
      player: [
        unit("Probe", {}, { specials: parseSpecials("PRB, RCN") }),
        unit("Recon", {}, { specials: parseSpecials("RCN") }),
        unit("Light", {}, { specials: parseSpecials("LPRB") }),
        unit("Bloodhound", {}, { specials: parseSpecials("BH") }),
      ],
    });
    expect(scanGame.sides.player.units.map((u) => scanRange(u.card))).toEqual([12, 4, 8, 16]);
    expect(canScanWaypoint(scanGame.sides.player.units[0]!, 12)).toBe(true);
    expect(canScanWaypoint(scanGame.sides.player.units[0]!, 13)).toBe(false);
    expect(canScanWaypoint(scanGame.sides.player.units[1]!, 4)).toBe(true);
    expect(canScanWaypoint(scanGame.sides.player.units[1]!, 5)).toBe(false);

    const scanned = scanWaypoint(scanGame, "p1", "A", 12);
    expect(combatOf(scanned).scanned).toEqual({ p1: "A" });
    expect(scanWaypoint(scanned, "p1", "B", 4)).toBe(scanned);
    expect(scanWaypoint(scanGame, "p2", "A", 5)).toBe(scanGame);
    expect(scanWaypoint(scanGame, "p2", "A", 4)).not.toBe(scanGame);

    const sprinting = {
      ...scanGame,
      sides: {
        ...scanGame.sides,
        player: {
          ...scanGame.sides.player,
          units: scanGame.sides.player.units.map((u) => (u.id === "p2" ? { ...u, play: { ...u.play, moved: { mode: "sprint" as const, tmm: 3 } } } : u)),
        },
      },
    };
    expect(scanWaypoint(sprinting, "p2", "A", 4)).toBe(sprinting);
  });

  it("ARTS is picked up as artillery in the Aces support step", () => {
    const cmd = command();
    const game = newGame({ automated: [unit("Gabion", {}, { specials: parseSpecials("ARTS-1") })], commandCards: [cmd] });
    const records: TurnRecords = { cards: [], commands: [cmd], orders: [] };
    expect(artilleryUnits(game).map((u) => u.id)).toEqual(["a1"]);
    expect(supportPending(game)).toBe(true);
    const result = supportStep(game, records);
    expect("decide" in result).toBe(true);
    if ("decide" in result) expect(result.decide.artillery).toBe("p1");
  });

  it("LG gives attacks against a Large target -1 and gives a Large attacker +1 on physical attacks only", () => {
    const partsFor = (attackerPatch: Partial<AsCard>, targetPatch: Partial<AsCard>, kind: "weapon" | "physical", physical?: "standard") => {
      const game = newGame({ player: [unit("Attacker", {}, attackerPatch)], automated: [unit("Target", {}, targetPatch)] });
      return attackTn(game.sides.player.units[0]!, game.sides.automated.units[0]!, kind, 5, [], physical).parts;
    };
    expect(partsFor({ specials: parseSpecials("LG") }, {}, "physical", "standard")).toContainEqual(
      expect.objectContaining({ id: "attacker-large", value: 1 }),
    );
    expect(partsFor({ specials: parseSpecials("LG") }, {}, "weapon").some((p) => p.id === "attacker-large")).toBe(false);
    expect(partsFor({}, { specials: parseSpecials("LG") }, "weapon")).toContainEqual(
      expect.objectContaining({ id: "target-large", label: "Target is large", value: -1 }),
    );
    expect(partsFor({}, { specials: parseSpecials("VLG") }, "weapon").some((p) => p.id === "target-large")).toBe(true);
    expect(partsFor({}, { specials: parseSpecials("SLG") }, "physical", "standard").some((p) => p.id === "target-large")).toBe(true);
    expect(partsFor({}, {}, "weapon").some((p) => p.id === "target-large")).toBe(false);
  });
});
