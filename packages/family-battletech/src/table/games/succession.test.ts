import { describe, expect, it } from "vitest";
import {
  ATTACK_COST,
  DEFENCE_CEILING,
  POINTS_CEILING,
  POINTS_PER_TURN,
  successionTable,
  type SuccessionState,
} from "./succession";
import { CONTESTED, WORLDS, worldById } from "./succession-worlds";

const newTable = (seed = 7): SuccessionState => successionTable.create(["Alice", "Bob"], seed);

function attack(state: SuccessionState, target: string, seat: 0 | 1 = 0) {
  return successionTable.act(state, { seat, id: "attack", target });
}

/** A seed whose first attack on the target takes the world, or one whose attack fails. */
function seedWhere(taken: boolean, target = "benjamin"): number {
  for (let seed = 1; seed <= 4000; seed += 1) {
    const result = attack(newTable(seed), target);
    if (!("state" in result)) continue;
    if ((result.state.worlds.find((world) => world.id === target)?.owner === "davion") === taken) return seed;
  }
  throw new Error(`no seed where the attack ${taken ? "takes" : "keeps"} ${target}`);
}

function stateOf(result: ReturnType<typeof attack>): SuccessionState {
  if (!("state" in result)) throw new Error(result.error);
  return result.state;
}

describe("the map of the Succession Wars", () => {
  it("has no broken lane", () => {
    for (const world of WORLDS) {
      for (const lane of world.lanes) {
        expect(worldById(lane), `${world.id} leads to ${lane}`).toBeDefined();
        expect(lane).not.toBe(world.id);
      }
    }
  });

  it("lists every lane at both ends", () => {
    for (const world of WORLDS) {
      for (const lane of world.lanes) {
        expect(worldById(lane)?.lanes, `${lane} does not lead back to ${world.id}`).toContain(world.id);
      }
    }
  });

  it("reaches every world from every other", () => {
    for (const start of WORLDS) {
      const seen = new Set([start.id]);
      const queue = [start.id];
      for (let i = 0; i < queue.length; i += 1) {
        const id = queue[i];
        if (id === undefined) continue;
        for (const next of worldById(id)?.lanes ?? []) {
          if (seen.has(next)) continue;
          seen.add(next);
          queue.push(next);
        }
      }
      expect(seen.size, `${start.id} cannot reach the whole map`).toBe(WORLDS.length);
    }
  });
});

describe("a new table", () => {
  it("starts both Houses with their own worlds, six points and a border", () => {
    const state = newTable();
    expect(state.turn).toBe(1);
    expect(state.active).toBe(0);
    expect(state.winner).toBeNull();
    expect(state.worlds).toHaveLength(WORLDS.length);
    expect(state.points.davion).toBe(6);
    expect(state.points.kurita).toBe(6);
    for (const seat of [0, 1] as const) {
      const other: 0 | 1 = seat === 0 ? 1 : 0;
      const mine = CONTESTED[seat];
      const theirs = CONTESTED[other];
      const own = state.worlds.filter((world) => world.owner === mine);
      expect(own.length).toBe(WORLDS.filter((world) => world.house === mine).length);
      const border = own.some((world) =>
        (worldById(world.id)?.lanes ?? []).some((id) => state.worlds.find((row) => row.id === id)?.owner === theirs),
      );
      expect(border, `${mine} has no border with ${theirs}`).toBe(true);
    }
  });

  it("shows the acting seat its attacks and its end of turn", () => {
    const view = successionTable.view(newTable(), 0);
    expect(view.headline).toContain("turn 1");
    expect(view.seats[0]?.name).toBe("Alice");
    expect(view.seats[0]?.lines.join(" ")).toContain("Federated Suns");
    expect(view.actions.some((action) => action.id === "attack")).toBe(true);
    expect(view.actions.some((action) => action.id === "endTurn")).toBe(true);
    expect(successionTable.view(newTable(), 1).actions).toHaveLength(0);
  });
});

describe("an attack", () => {
  it("takes the world when the dice and the points are enough", () => {
    const next = stateOf(attack(newTable(seedWhere(true)), "benjamin"));
    expect(next.worlds.find((world) => world.id === "benjamin")?.owner).toBe("davion");
    expect(next.points.davion).toBe(6 - ATTACK_COST);
    expect(next.log[0]).toContain("takes Benjamin");
  });

  it("keeps the world and still costs the points when the dice are short", () => {
    const next = stateOf(attack(newTable(seedWhere(false)), "benjamin"));
    expect(next.worlds.find((world) => world.id === "benjamin")?.owner).toBe("kurita");
    expect(next.points.davion).toBe(6 - ATTACK_COST);
    expect(next.log[0]).toContain("is held");
  });

  it("is refused without the points to pay for it", () => {
    const base = newTable();
    const result = attack({ ...base, points: { ...base.points, davion: 2 } }, "benjamin");
    expect("error" in result && result.error).toMatch(/costs 3 resource points/);
  });

  it("is refused on a world that is not next to one you hold", () => {
    const result = attack(newTable(), "tharkad");
    expect("error" in result && result.error).toMatch(/not next to a world you hold/);
  });

  it("is refused on a world you already hold", () => {
    const result = attack(newTable(), "new-avalon");
    expect("error" in result && result.error).toMatch(/already hold New Avalon/);
  });
});

describe("a reinforcement", () => {
  it("raises the defence by one, and no further at the ceiling", () => {
    const base = newTable();
    const once = stateOf(successionTable.act(base, { seat: 0, id: "reinforce", target: "new-avalon" }));
    expect(once.worlds.find((world) => world.id === "new-avalon")?.defence).toBe(DEFENCE_CEILING);
    expect(once.points.davion).toBe(6 - 2);
    const twice = successionTable.act(once, { seat: 0, id: "reinforce", target: "new-avalon" });
    expect("error" in twice && twice.error).toMatch(/as strong as its works allow/);
  });

  it("is refused on a world you do not hold", () => {
    const result = successionTable.act(newTable(), { seat: 0, id: "reinforce", target: "luthien" });
    expect("error" in result && result.error).toMatch(/do not hold Luthien/);
  });
});

describe("the turn", () => {
  it("lets only the acting seat act", () => {
    const result = attack(newTable(), "new-avalon", 1);
    expect("error" in result && result.error).toMatch(/House Davion's turn/);
  });

  it("passes to the other House and gives it four points, up to the ceiling", () => {
    const base = newTable();
    const next = stateOf(successionTable.act(base, { seat: 0, id: "endTurn" }));
    expect(next.active).toBe(1);
    expect(next.turn).toBe(2);
    expect(next.points.kurita).toBe(6 + POINTS_PER_TURN);
    const full: SuccessionState = { ...base, points: { ...base.points, kurita: POINTS_CEILING } };
    const kept = stateOf(successionTable.act(full, { seat: 0, id: "endTurn" }));
    expect(kept.points.kurita).toBe(POINTS_CEILING);
  });

  it("refuses an action it does not have", () => {
    const result = successionTable.act(newTable(), { seat: 0, id: "surrender" });
    expect("error" in result && result.error).toMatch(/not an action/);
  });
});

describe("the dice", () => {
  it("gives the same result on both devices from the same seed", () => {
    const seed = seedWhere(true);
    expect(attack(newTable(seed), "benjamin")).toEqual(attack(newTable(seed), "benjamin"));
    const next = stateOf(attack(newTable(seed), "benjamin"));
    expect(next.seed).not.toBe(seed);
  });
});

describe("the end of the war", () => {
  it("stops when one House holds every world", () => {
    const base = newTable();
    const oneLeft: SuccessionState = {
      ...base,
      worlds: base.worlds.map((world) =>
        world.id === "benjamin" ? { ...world, owner: "kurita", defence: 1 } : { ...world, owner: "davion" },
      ),
    };
    let won: SuccessionState | undefined;
    for (let seed = 1; seed <= 4000 && won === undefined; seed += 1) {
      const result = attack({ ...oneLeft, seed }, "benjamin");
      if ("state" in result && result.state.winner === "davion") won = result.state;
    }
    if (won === undefined) throw new Error("no seed won the war");
    expect(successionTable.view(won, 0).actions).toHaveLength(0);
    expect(successionTable.view(won, 0).note).toContain("every world");
    const after = attack(won, "luthien");
    expect("error" in after && after.error).toMatch(/already holds every world/);
  });

  it("keeps the table small enough for a room", () => {
    expect(JSON.stringify(newTable()).length).toBeLessThan(64 * 1024);
  });
});

describe("naming a war a second player has joined", () => {
  it("puts the two names on the seats and leaves the war alone", () => {
    const state = stateOf(attack(newTable(seedWhere(true)), "benjamin"));
    const renamed = successionTable.rename(state, ["Alice", "Bob"]);
    expect(renamed.seats).toEqual(["Alice", "Bob"]);
    expect(renamed.worlds).toEqual(state.worlds);
    expect(renamed.points).toEqual(state.points);
    expect(renamed.log).toEqual(state.log);
    expect(renamed.turn).toBe(state.turn);
    expect(renamed.active).toBe(state.active);
    expect(renamed.winner).toBe(state.winner);
  });

  it("keeps the House names, which belong to the game and not to the players", () => {
    const state = newTable();
    const renamed = successionTable.rename(state, ["Alice", "Bob"]);
    expect(successionTable.view(renamed, 0).seats[0]?.lines.join(" ")).toContain("Federated Suns");
    expect(successionTable.view(renamed, 0).seats[0]?.lines).toEqual(successionTable.view(state, 0).seats[0]?.lines);
  });
});
