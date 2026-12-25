// Air strikes (Stardate Vol. 3 No. 3, pp. 160-162): the call, the choice of fighters, their arrival, and the attack by Total Warfare, pp. 242-247.
import { beforeAll, describe, expect, it } from "vitest";
import { aeroWeaponFigures } from "../data/aero-weapons";
import { loadCatalog, type Catalog } from "../rules/catalog";
import { AIR_FIGHTERS, airAttackProblem, airCallProblem, airOrder, airPath, airPickProblem, airTerms, dropBombs, loadedThrust, mostBombs, type AirAttackOrder, type AirFighter, type AirOrder } from "./air-strikes";
import { playBoard, type Play } from "./board-actions";
import { armourLeft } from "./damage";
import { hexDistance } from "./fire";
import { emptyMap, setHex } from "./format";
import { AIR_STRIKES_ID, AIR_TABLE, AIR_WEAPONS, airRow } from "./options/air-strikes";
import { NO_RULES, NO_SELECTION, withOption, withScope, withSetting } from "./play-options";
import { rulesFor } from "./play-options-registry";
import { testMech } from "./test-mech";
import { NO_AIR, endTurn, startTurn, type AirSupport, type BoardTurn } from "./turn";
import type { BoardUnit } from "./units";

const map = emptyMap("Field", 9, 9);
const on = withOption(NO_SELECTION, AIR_STRIKES_ID, true);
const rules = rulesFor(on, "total-warfare");
const spot = { column: 5, row: 5 };
const mech = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ side: 1, ...spot, ...patch });
const foot = (patch: Partial<BoardUnit> = {}): BoardUnit => ({ id: "f", name: "Foot Platoon", tons: 0, side: 1, ...spot, facing: 0, role: "infantry", move: 1, spent: 0, troopers: { left: 28, full: 28, divisor: 1, mechanized: false }, ...patch }) as BoardUnit;

const fighter = (name: string): AirFighter => {
  const found = AIR_FIGHTERS.find((one) => one.name.includes(name));
  if (found === undefined) throw new Error(name);
  return found;
};
const lucifer = fighter("LCF-R15");
const seydlitz = fighter("SYD Z1");

const turnWith = (air: Partial<AirSupport>, patch: Partial<BoardTurn> = {}): BoardTurn => ({ ...startTurn(1), turn: 5, air: { ...NO_AIR, ...air }, ...patch });
const play = (units: BoardUnit[], turn: BoardTurn, ground = map, inForce = rules): Play => ({ map: ground, units, turn, rules: inForce, names: ["Red", "Blue"] });
const over = (one: AirFighter, bombs = 0): BoardTurn => turnWith({ wings: [{ side: 0, id: one.id, bombs, due: 5 }] });
const attack = (patch: Partial<AirAttackOrder> = {}): AirAttackOrder => ({ kind: "airAttack", wing: 0, how: "strike", at: spot, side: 0, count: 1, ...patch });

/** The first result, over many seeds, whose lines match. */
function firstLike(units: BoardUnit[], turn: BoardTurn, order: AirOrder, like: RegExp, ground = map): { units: BoardUnit[]; turn: BoardTurn; text: string } {
  for (let seed = 1; seed < 20000; seed += 1) {
    const result = airOrder(play(units, { ...turn, seed }, ground), order, 0);
    if ("error" in result) throw new Error(result.error);
    const text = result.lines?.join(" ") ?? "";
    if (like.test(text)) return { units: result.units ?? units, turn: result.turn ?? turn, text };
  }
  throw new Error(`no seed gives ${String(like)}`);
}

describe("the figures", () => {
  let catalog: Catalog;
  beforeAll(async () => {
    catalog = await loadCatalog();
  });

  it("are the magazine's table (p. 162)", () => {
    expect(AIR_TABLE.map((one) => [one.roll, one.tons, one.distance])).toEqual([
      [-1, 35, 60], [0, 45, 36], [1, 40, 30], [2, 50, 24], [3, 70, 40], [4, 90, 18], [5, 80, 24], [6, 100, 12], [7, 100, 20],
      [8, 105, 16], [9, 135, 20], [10, 120, 12], [11, 150, 12], [12, 140, 8], [13, 180, 10], [14, 160, 8], [15, 200, 6],
    ]);
    expect([-1, 5, 14, 15].map((roll) => airRow(roll).tons)).toEqual([35, 80, 160, 200]);
  });

  it("give each weapon the attack value and type of the catalog", () => {
    for (const [id, weapon] of Object.entries(AIR_WEAPONS)) {
      expect([id, Number(aeroWeaponFigures(catalog, id, "tw-tm-so")?.attack)]).toEqual([id, weapon.attack]);
      expect([id, catalog.byId(id)?.type, catalog.byId(id)?.name]).toEqual([id, weapon.type, weapon.name]);
    }
  });

  it("cover every weapon of every fighter on the list, and each fighter once", async () => {
    const { AERO_READY_MADE } = await import("../data/aero-ready-made");
    const carried = AERO_READY_MADE.filter((spec) => spec.edition === "aerotech2" && spec.unitType === "aerospace-fighter").flatMap((spec) => spec.mounts.map(([, id]) => id));
    expect([...new Set(carried)].filter((id) => !id.startsWith("ammo-") && AIR_WEAPONS[id] === undefined)).toEqual([]);
    expect(new Set(AIR_FIGHTERS.map((one) => one.id)).size).toBe(AIR_FIGHTERS.length);
    expect(AIR_FIGHTERS.length).toBeGreaterThan(40);
  });
});

describe("calling a strike", () => {
  it("rolls for the tons, with strategic superiority for one side and against the other", () => {
    const calls = (side: 0 | 1, value: number): number | null | undefined => {
      const strong = rulesFor(withSetting(on, AIR_STRIKES_ID, "superiority", value), "total-warfare");
      const result = airOrder(play([mech()], { ...startTurn(1), seed: 7 }, map, strong), { kind: "airCall" }, side);
      return "error" in result ? undefined : result.turn?.air?.calls[side];
    };
    const at = AIR_TABLE.findIndex((one) => one.tons === calls(0, 0));
    expect(calls(0, 2)).toBe(AIR_TABLE[at + 2]?.tons);
    expect(calls(1, 2)).toBe(AIR_TABLE[at - 2]?.tons);
  });

  it("is held to the setting, and to one open call", () => {
    expect(airCallProblem(rules, [], startTurn(1), 0)).toBeNull();
    expect(airCallProblem(NO_RULES, [], startTurn(1), 0)).toContain("not switched on");
    expect(airCallProblem(rules, [], turnWith({ made: [1, 0] }), 0)).toContain("its one air strike");
    expect(airCallProblem(rules, [], turnWith({ made: [1, 0] }), 1)).toBeNull();
    expect(airCallProblem(rules, [], turnWith({ made: [1, 0], calls: [90, null] }), 0)).toContain("Choose the fighters");
    const two = rulesFor(withSetting(on, AIR_STRIKES_ID, "calls", 2), "total-warfare");
    expect(airCallProblem(two, [], turnWith({ made: [1, 0] }), 0)).toBeNull();
  });

  it("belongs only to the side the rule is given to", () => {
    const blue = rulesFor(withScope(on, AIR_STRIKES_ID, { kind: "side", side: 1 }), "total-warfare");
    expect(airCallProblem(blue, [], startTurn(1), 0)).toContain("not switched on");
    expect(airCallProblem(blue, [], startTurn(1), 1)).toBeNull();
  });
});

describe("choosing the fighters", () => {
  it("stays within the tons and the bombs each lifts: one for 5 tons, 1 thrust off for 5 or part of 5", () => {
    expect([lucifer.tons, lucifer.thrust, seydlitz.tons, seydlitz.thrust]).toEqual([65, 5, 20, 11]);
    expect([0, 1, 5, 6, 13].map((bombs) => loadedThrust(lucifer, bombs))).toEqual([5, 4, 4, 3, 2]);
    expect([mostBombs(lucifer), mostBombs(seydlitz)]).toEqual([13, 4]);
    const force = [lucifer, lucifer, seydlitz].map((one) => ({ id: one.id, bombs: 0 }));
    expect(airPickProblem(160, force)).toBeNull();
    expect(airPickProblem(149, force)).toContain("150 tons, and 149 are available");
    expect(airPickProblem(160, [])).toContain("at least one");
    expect(airPickProblem(160, [{ id: lucifer.id, bombs: 14 }])).toContain("0 to 13 bombs");
    expect(airPickProblem(160, [{ id: "x", bombs: 0 }])).toContain("not a fighter");
  });

  it("plays the magazine's example: 24 points off, the Seydlitz comes in 3 turns and the Lucifers in 5 (p. 162)", () => {
    const wings = [lucifer, lucifer, seydlitz].map((one) => ({ id: one.id, bombs: 0 }));
    const { turn, text } = firstLike([mech()], turnWith({ made: [1, 0], calls: [160, null] }), { kind: "airPick", wings }, /are 24 Distance Points/);
    expect(text).toContain("at thrust 11 in 3 turns");
    expect(turn.air?.wings.map((wing) => wing.due)).toEqual([15, 15, 11]);
    expect(turn.air?.calls).toEqual([null, null]);
    // Three of the caller's own turns later the Seydlitz may attack, and not before.
    const strike = attack({ wing: 2 });
    expect(airAttackProblem({ map, units: [mech()], turn: { ...turn, turn: 9 } }, 0, strike)).toContain("has not arrived");
    expect(airAttackProblem({ map, units: [mech()], turn: { ...turn, turn: 11 } }, 0, strike)).toBeNull();
    expect(endTurn(turn).air).toEqual(turn.air);
  });

  it("needs a call first", () => {
    expect(airOrder(play([mech()], startTurn(1)), { kind: "airPick", wings: [{ id: lucifer.id, bombs: 0 }] }, 0)).toEqual({ error: "Call an air strike first." });
  });
});

describe("the attack", () => {
  it("adds movement, a jump, woods and an immobile target, and never prone or cover (p. 242)", () => {
    const values = (unit: BoardUnit, how: "strafe" | "strike", ground = map): number[] => airTerms(ground, unit, how).map((term) => term.value);
    expect(values(mech(), "strafe")).toEqual([4]);
    expect(values(mech({ prone: true }), "strike")).toEqual([2]);
    expect(values(mech({ hexes: 5, jumped: true }), "strike", setHex(map, 5, 5, { terrain: "woods" }))).toEqual([2, 2, 1, 1]);
  });

  it("refuses what cannot be flown", () => {
    const why = (order: Partial<AirAttackOrder>, one = lucifer, bombs = 0, units = [mech()]): string | null => airAttackProblem({ map, units, turn: over(one, bombs) }, 0, attack(order));
    expect(why({})).toBeNull();
    expect(why({ wing: 1 })).toContain("not one of this side's");
    expect(airAttackProblem({ map, units: [mech()], turn: over(lucifer) }, 1, attack())).toContain("not one of this side's");
    expect(why({ at: { column: 2, row: 2 } })).toContain("no unit on the ground there");
    expect(why({ at: { column: 0, row: 2 } })).toContain("off the map");
    expect(why({ how: "bomb" })).toContain("carries no bombs");
    expect(why({ how: "bomb", count: 4 }, lucifer, 3)).toContain("1 to 3 bombs");
    expect(why({ how: "strafe", count: 6 })).toContain("1 to 5 hexes");
    expect(why({ how: "strafe", count: 5, at: { column: 5, row: 3 } })).toContain("leaves the map");
    expect(why({ how: "strafe", count: 2, at: { column: 5, row: 3 } })).toContain("no unit on the ground in the path");
    expect(why({ how: "strafe" }, fighter("TR-11"))).toContain("no energy weapon");
    expect(why({}, lucifer, 0, [mech({ role: "vtol" })])).toContain("no unit on the ground there");
  });

  it("strafes with energy weapons alone, at friend and foe in the line, and then the fighter is gone", () => {
    const own = mech({ id: "own", name: "Friend", side: 0, column: 5, row: 6 });
    const aside = mech({ id: "off", name: "Bystander", column: 2, row: 2 });
    const { turn, text, units } = firstLike([mech({ name: "Foe" }), own, aside], over(lucifer), attack({ how: "strafe", at: { column: 5, row: 6 }, count: 2 }), /Friend.*hits.*Foe.*hits/);
    expect(text).toContain("strafes 2 hexes from column 5, row 6, flying north");
    expect(text).toContain("Gunnery 4 + strafing 4 = 8");
    expect(text).not.toContain("LRM");
    expect(text).not.toContain("Bystander");
    expect(armourLeft(units[0] as BoardUnit)).toBeLessThan(armourLeft(mech()));
    expect(turn.air?.wings).toEqual([]);
  });

  it("strikes one unit with everything in the nose and wings, a missile rack in 5-point groups, on the side it came from", () => {
    // Facing north and struck by a fighter flying north: from behind.
    const { text } = firstLike([mech({ facing: 0 })], over(lucifer), attack(), /LRM 20 hits/);
    expect(text).toContain("rear arc");
    expect(text).toMatch(/LRM 20 hits on \d+: 5 [^.]*, 5 [^.]*, 2 /);
    const all = [...text.matchAll(/(Large Laser|LRM 20|Small Laser)/g)].length;
    expect(all).toBe(7);
  });

  it("strikes a platoon by the table for weapons against infantry", () => {
    const { units, text } = firstLike([foot()], over(seydlitz), attack(), /Large Laser hits/);
    // 8 points of a direct-fire energy weapon take 1 trooper, doubled in the open (p. 216).
    expect(text).toContain("8 damage on the Non-Infantry Weapon Damage Against Infantry Table: 1 (p. 216)");
    expect(units[0]?.troopers?.left).toBe(26);
  });

  it("bombs all in the hex for 10 a bomb, in 5-point groups, on the front or the back (pp. 246-247)", () => {
    const { text, units, turn } = firstLike([mech()], over(lucifer, 5), attack({ how: "bomb", count: 2 }), /takes 20 points from 2 bombs/);
    expect(text).toContain("Gunnery 4 + bombing 2 = 6 for each bomb");
    expect(text).toMatch(/on its (front, on a [123]|back, on a [456]) /);
    expect(armourLeft(units[0] as BoardUnit)).toBeLessThan(armourLeft(mech()));
    expect(turn.air?.wings).toEqual([]);
  });

  it("doubles a bomb on infantry, and again in the open", () => {
    const { units, text } = firstLike([foot()], over(lucifer, 1), attack({ how: "bomb" }), /damage from bombs/);
    expect(text).toContain("doubled for an area-effect weapon: 20");
    expect(units[0]?.troopers?.left).toBe(0);
    const woods = firstLike([foot()], over(lucifer, 1), attack({ how: "bomb" }), /damage from bombs/, setHex(map, 5, 5, { terrain: "woods" }));
    expect(woods.units[0]?.troopers?.left).toBe(8);
  });

  it("scatters a miss by the margin of failure", () => {
    let scattered = 0;
    for (let seed = 1; seed < 400; seed += 1) {
      const { hexes, words } = dropBombs(spot, 1, 9, seed);
      const roll = Number(/^\d+/.exec(words[0] ?? "")?.[0]);
      expect(hexDistance(spot, hexes[0]?.at ?? spot)).toBe(Math.max(0, 9 - roll));
      if (roll < 9) scattered += 1;
    }
    expect(scattered).toBeGreaterThan(200);
  });

  it("runs a path straight over the hexes, or not at all past the edge", () => {
    expect(airPath(map, { column: 3, row: 5 }, 0, 3)).toEqual([{ column: 3, row: 5 }, { column: 3, row: 4 }, { column: 3, row: 3 }]);
    const slant = airPath(map, { column: 2, row: 5 }, 1, 5) ?? [];
    expect(hexDistance(slant[0] ?? spot, slant[4] ?? spot)).toBe(4);
    expect(airPath(map, { column: 3, row: 2 }, 0, 3)).toBeNull();
  });
});

describe("an order at the board", () => {
  it("is taken from the side whose turn it is, and kept with the turn", () => {
    const board = { map: map.name, mapFile: map, units: [mech(), mech({ id: "red", side: 0, column: 1, row: 1 })], turn: startTurn(3), options: on, edition: "total-warfare" };
    const refused = playBoard(board, 1, { kind: "airCall" }, 11);
    expect("error" in refused).toBe(true);
    const called = playBoard(board, 0, { kind: "airCall" }, 11);
    if ("error" in called) throw new Error(called.error);
    expect(called.board.turn?.air?.made).toEqual([1, 0]);
    const sent = playBoard(called.board, 0, { kind: "airPick", wings: [{ id: seydlitz.id, bombs: 1 }] }, 12);
    if ("error" in sent) throw new Error(sent.error);
    expect(sent.board.turn?.air?.wings).toHaveLength(1);
    expect(sent.lines[0]).toContain("with 1 bomb at thrust 10");
  });
});
