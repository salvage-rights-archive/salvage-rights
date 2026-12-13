import { describe, expect, it } from "vitest";
import { WAR_PACKS, warPackById } from "./war-pack-data";
import { actingSide, createWarPack, legalTargets, warPackAction, warPackView, type WarPackState } from "./war-packs";

function stateOf(result: ReturnType<typeof warPackAction>): WarPackState {
  if (result.state === undefined) throw new Error(result.error ?? "no state");
  return result.state;
}

describe("the war packs", () => {
  it("decides every pack once its last turn is over", () => {
    for (const pack of WAR_PACKS) {
      let state = createWarPack(pack.id, 7);
      const players = pack.sides.filter((side) => side.player).length;
      for (let i = 0; i < pack.turns * players && state.winner === null && state.trial === null; i += 1) {
        state = stateOf(warPackAction(state, { type: "end-turn" }));
      }
      expect(state.winner !== null || state.trial !== null, pack.id).toBe(true);
    }
  });

  it("has symmetric borders and both owners for every region", () => {
    for (const pack of WAR_PACKS) {
      for (const region of pack.regions) {
        expect(region.owners[pack.startYear], `${pack.id} ${region.id} start`).toBeDefined();
        expect(region.owners[pack.endYear], `${pack.id} ${region.id} end`).toBeDefined();
        for (const border of region.borders) {
          const other = pack.regions.find((row) => row.id === border);
          expect(other, `${pack.id} ${region.id} -> ${border}`).toBeDefined();
          expect(other?.borders, `${pack.id} ${border} -> ${region.id}`).toContain(region.id);
        }
      }
    }
  });

  it("shows the 3150 map of The Shattered Fortress", () => {
    const pack = warPackById("shatteredfortress");
    expect(pack.regions).toHaveLength(10);
    expect(pack.regions.find((region) => region.id === "New Avalon")?.owners["3150"]).toBe("Draconis Combine");
    expect(pack.regions.find((region) => region.id === "Skye")?.owners["3150"]).toBe("Wolf Empire");
    expect(pack.regions.find((region) => region.id === "Donegal")?.owners["3150"]).toBe("Republic of the Sphere");
    expect(pack.regions.find((region) => region.id === "Kentares")?.owners["3150"]).toBe("Republic of the Sphere");
  });

  it("starts Operation Serpent with the Star League off the map and the Jaguars on Huntress", () => {
    const state = createWarPack("serpent", 7);
    expect(state.activeSide).toBe("star-league");
    expect(state.pools["star-league"]).toMatchObject({ mech: 12, conventional: 8, money: 0 });
    const huntress = state.regions.find((region) => region.id === "Huntress");
    expect(huntress).toMatchObject({ owner: "smoke-jaguar", mech: 6, conventional: 6 });
    expect(legalTargets(state)).toEqual(["Huntress"]);
    expect(warPackView(state).canAttack).toBe(true);
  });

  it("starts The Shattered Fortress with eleven sides and a legal border", () => {
    const pack = warPackById("shatteredfortress");
    expect(pack.sides).toHaveLength(11);
    expect(pack.sides.every((side) => side.player)).toBe(true);
    const state = createWarPack("shatteredfortress", 7);
    expect(state.activeSide).toBe("federated-suns");
    expect(state.regions).toHaveLength(10);
    expect(state.pools["federated-suns"]).toMatchObject({ mech: 8, conventional: 6, money: 6 });
    expect(legalTargets(state)).toContain("Robinson");
    expect(legalTargets(state)).toContain("Marik");
  });

  it("starts The ilClan Trial with the Clans off the map and the Republic on Terra", () => {
    const state = createWarPack("ilclan", 7);
    expect(state.activeSide).toBe("clan-wolf");
    expect(state.pools["clan-wolf"]).toMatchObject({ mech: 18, conventional: 6 });
    const terra = state.regions.find((region) => region.id === "Terra");
    expect(terra).toMatchObject({ owner: "republic", mech: 12, conventional: 8, militia: 6 });
    expect(legalTargets(state)).toEqual(["Terra"]);
  });

  it("takes Huntress for the Star League and ends Operation Serpent", () => {
    let won: WarPackState | undefined;
    for (let seed = 1; seed <= 5000 && won === undefined; seed += 1) {
      const result = warPackAction(createWarPack("serpent", seed), { type: "attack", from: "pool", to: "Huntress" });
      if (result.state !== undefined && result.state.winner === "star-league") won = result.state;
    }
    if (won === undefined) throw new Error("no seed won Operation Serpent");
    expect(won.regions.find((region) => region.id === "Huntress")?.owner).toBe("star-league");
    expect(warPackView(won).winnerName).toBe("Star League");
    expect(warPackView(won).canEndTurn).toBe(false);
  });

  it("builds and mobilizes in The Shattered Fortress", () => {
    const start = createWarPack("shatteredfortress", 7);
    const built = stateOf(warPackAction(start, { type: "build", kind: "mech" }));
    expect(built.pools["federated-suns"]?.mech).toBe(9);
    expect(built.pools["federated-suns"]?.money).toBe(3);
    const moved = stateOf(warPackAction(built, { type: "mobilize", region: "New Avalon", kind: "mech" }));
    expect(moved.regions.find((region) => region.id === "New Avalon")?.mech).toBe(1);
    expect(moved.pools["federated-suns"]?.mech).toBe(8);
  });

  it("passes the turn and pays the next side", () => {
    const start = createWarPack("shatteredfortress", 7);
    const next = stateOf(warPackAction(start, { type: "end-turn" }));
    expect(next.activeSide).toBe("draconis-combine");
    expect(next.turn).toBe(1);
    expect(next.pools["draconis-combine"]?.money).toBe(11);
  });

  it("scores all eleven sides at the end of turn 5", () => {
    const start = createWarPack("shatteredfortress", 7);
    const last: WarPackState = {
      ...start,
      turn: 5,
      activeSide: "buena-collective",
      regions: start.regions.map((region) =>
        region.id === "New Avalon" || region.id === "Remagen" ? { ...region, owner: "jade-falcon" } : region,
      ),
    };
    const next = stateOf(warPackAction(last, { type: "end-turn" }));
    expect(next.turn).toBe(6);
    expect(next.winner).toBe("jade-falcon");
  });

  it("holds the Fortress Wall for the first three turns", () => {
    const start = createWarPack("shatteredfortress", 7);
    const combine: WarPackState = { ...start, activeSide: "draconis-combine" };
    expect(legalTargets(combine)).not.toContain("Kentares");
    const later: WarPackState = { ...combine, turn: 4 };
    expect(legalTargets(later)).toContain("Kentares");
  });

  it("keeps the Clans from attacking each other before the Trial", () => {
    const start = createWarPack("ilclan", 7);
    const wolfTerra: WarPackState = {
      ...start,
      activeSide: "clan-jade-falcon",
      regions: start.regions.map((region) => (region.id === "Terra" ? { ...region, owner: "clan-wolf" } : region)),
    };
    expect(legalTargets(wolfTerra)).toEqual([]);
    const republicTerra: WarPackState = { ...wolfTerra, regions: start.regions };
    expect(legalTargets(republicTerra)).toEqual(["Terra"]);
  });

  it("gives the Smoke Jaguars two 'Mechs in turn 3", () => {
    let state = createWarPack("serpent", 7);
    for (let i = 0; i < 5; i += 1) state = stateOf(warPackAction(state, { type: "end-turn" }));
    expect(state.turn).toBe(3);
    expect(state.activeSide).toBe("smoke-jaguar");
    expect(state.pools["smoke-jaguar"]?.mech).toBe(2);
  });

  it("sets the ilClan Trial when the Republic loses Terra", () => {
    const start = createWarPack("ilclan", 7);
    const lost: WarPackState = {
      ...start,
      turn: 2,
      activeSide: "republic",
      regions: start.regions.map((region) => (region.id === "Terra" ? { ...region, owner: "clan-wolf" } : region)),
    };
    const next = stateOf(warPackAction(lost, { type: "end-turn" }));
    expect(next.trial).not.toBeNull();
    expect(warPackView(next).canTrial).toBe(true);
    const fought = stateOf(warPackAction(next, { type: "trial" }));
    expect(fought.winner === "clan-wolf" || fought.winner === "clan-jade-falcon").toBe(true);
    expect(fought.regions.find((region) => region.id === "Terra")?.owner).toBe(fought.winner);
  });

  it("has the historical wars in order", () => {
    expect(WAR_PACKS.map((pack) => pack.id)).toEqual([
      "reunification",
      "amaris-civil-war",
      "first-succession",
      "second-succession",
      "third-succession",
      "fourth-succession",
      "war-3039",
      "clan-invasion",
      "serpent",
      "fedcom-civil-war",
      "jihad",
      "wars-of-reaving",
      "shatteredfortress",
      "ilclan",
    ]);
  });

  it("starts the Clan Invasion with the Clans on their corridor worlds", () => {
    const state = createWarPack("clan-invasion", 7);
    expect(state.regions.find((region) => region.id === "Tamar")?.owner).toBe("clan-wolf");
    expect(state.regions.find((region) => region.id === "Rasalhague")?.owner).toBe("clan-wolf");
    expect(state.regions.find((region) => region.id === "Sudeten")?.owner).toBe("clan-jade-falcon");
    expect(state.regions.find((region) => region.id === "Twycross")?.owner).toBe("clan-jade-falcon");
    expect(state.regions.find((region) => region.id === "Alshain")?.owner).toBe("clan-ghost-bear");
    expect(state.regions.find((region) => region.id === "Turtle Bay")?.owner).toBe("smoke-jaguar");
    expect(state.regions.find((region) => region.id === "Tharkad")?.owner).toBe("lyran-commonwealth");
    expect(state.regions.find((region) => region.id === "Luthien")?.owner).toBe("draconis-combine");
  });

  it("starts the Jihad with the Word on Terra, ComStar on Tukayyid and the Houses on their capitals", () => {
    const state = createWarPack("jihad", 7);
    expect(state.regions.find((region) => region.id === "Terra")?.owner).toBe("word-of-blake");
    expect(state.regions.find((region) => region.id === "Tukayyid")?.owner).toBe("comstar");
    expect(state.regions.find((region) => region.id === "New Avalon")?.owner).toBe("federated-suns");
    expect(state.regions.find((region) => region.id === "Tharkad")?.owner).toBe("lyran-commonwealth");
    expect(state.regions.find((region) => region.id === "Luthien")?.owner).toBe("draconis-combine");
    expect(state.regions.find((region) => region.id === "Atreus")?.owner).toBe("free-worlds-league");
    expect(state.regions.find((region) => region.id === "Sian")?.owner).toBe("capellan-confederation");
    expect(warPackById("jihad").sides.filter((side) => side.player)).toHaveLength(7);
  });

  it("scores the First Succession War at the end", () => {
    const start = createWarPack("first-succession", 7);
    const last: WarPackState = { ...start, turn: 5, activeSide: "capellan-confederation" };
    const next = stateOf(warPackAction(last, { type: "end-turn" }));
    expect(next.turn).toBe(6);
    expect(next.winner).not.toBeNull();
  });

  it("starts the Star League-era wars on their historical maps", () => {
    const reunification = createWarPack("reunification", 7);
    expect(reunification.regions.find((region) => region.id === "Taurus")?.owner).toBe("taurian-concordat");
    expect(reunification.regions.find((region) => region.id === "Terra")?.owner).toBe("star-league");
    const amaris = createWarPack("amaris-civil-war", 7);
    expect(amaris.regions.find((region) => region.id === "Terra")?.owner).toBe("amaris-empire");
    expect(amaris.regions.find((region) => region.id === "New Avalon")?.owner).toBe("star-league");
    const reaving = createWarPack("wars-of-reaving", 7);
    expect(reaving.regions.find((region) => region.id === "Strana Mechty")?.owner).toBe("star-adder");
    expect(reaving.regions.find((region) => region.id === "Ironhold")?.owner).toBe("ice-hellion");
    expect(reaving.regions.find((region) => region.id === "Tathis")?.owner).toBe("diamond-shark");
  });

  it("blocks Star League and ComStar worlds in the historical packs", () => {
    const state = createWarPack("first-succession", 7);
    const targets = legalTargets(state);
    expect(targets).not.toContain("Terra");
    expect(targets).not.toContain("Tukayyid");
  });

  it("blocks Clan attacks on other Clans in the Clan Invasion", () => {
    const state: WarPackState = { ...createWarPack("clan-invasion", 7), activeSide: "clan-ghost-bear" };
    const targets = legalTargets(state);
    expect(targets).toContain("Luthien");
    expect(targets).not.toContain("Turtle Bay");
  });

  it("gives the Clan Invasion to a Clan that holds Terra", () => {
    const start = createWarPack("clan-invasion", 7);
    const last: WarPackState = {
      ...start,
      turn: 5,
      activeSide: "draconis-combine",
      regions: start.regions.map((region) => (region.id === "Terra" ? { ...region, owner: "clan-wolf" } : region)),
    };
    const next = stateOf(warPackAction(last, { type: "end-turn" }));
    expect(next.winner).toBe("clan-wolf");
  });

  it("gives the Jihad to the side that holds Terra, House or not", () => {
    const start = createWarPack("jihad", 7);
    const last: WarPackState = { ...start, turn: 5, activeSide: "capellan-confederation" };
    expect(stateOf(warPackAction(last, { type: "end-turn" })).winner).toBe("word-of-blake");
    const kurita = {
      ...last,
      regions: start.regions.map((region) => (region.id === "Terra" ? { ...region, owner: "draconis-combine" } : region)),
    };
    expect(stateOf(warPackAction(kurita, { type: "end-turn" })).winner).toBe("draconis-combine");
  });

  it("gives the Amaris Civil War to the side that holds Terra", () => {
    const start = createWarPack("amaris-civil-war", 7);
    const last: WarPackState = { ...start, turn: 5, activeSide: "amaris-empire" };
    const next = stateOf(warPackAction(last, { type: "end-turn" }));
    expect(next.winner).toBe("amaris-empire");
  });

  it("gives the Reunification War to the Star League when it holds all four capitals", () => {
    const start = createWarPack("reunification", 7);
    const capitals = ["Taurus", "Canopus", "Alpheratz", "Apollo"];
    const regions = start.regions.map((region) =>
      capitals.includes(region.id) ? { ...region, owner: "star-league" } : region,
    );
    const last: WarPackState = { ...start, turn: 5, activeSide: "rim-worlds-republic", regions };
    const next = stateOf(warPackAction(last, { type: "end-turn" }));
    expect(next.winner).toBe("star-league");
  });
});

/** A big militia force from the pool against a big one on a world whose owner holds a world beside it. */
function front(seed: number, attackers = 20, defenders = 20) {
  const start = createWarPack("reunification", seed);
  const pack = warPackById("reunification");
  const players = new Set(pack.sides.filter((side) => side.player).map((side) => side.id));
  const ownerOf = (id: string) => start.regions.find((region) => region.id === id)?.owner ?? "";
  const attacker = start.activeSide;
  const to = legalTargets(start).find((id) => players.has(ownerOf(id))) ?? "";
  // A world beside the target, given to the defender so that it has somewhere to go.
  const fallback = pack.regions.find((row) => row.id === to)?.borders.find((border) => ownerOf(border) !== attacker) ?? "";
  const state: WarPackState = {
    ...start,
    regions: start.regions.map((region) => {
      if (region.id === to) return { ...region, mech: 0, conventional: 0, militia: defenders };
      return region.id === fallback ? { ...region, owner: ownerOf(to), mech: 0, conventional: 0, militia: 0 } : region;
    }),
    pools: { ...start.pools, [attacker]: { mech: 0, conventional: 0, militia: attackers, money: 6 } },
  };
  return { state, to, fallback, attacker, defender: ownerOf(to) };
}

const regionIn = (state: WarPackState, id: string) => state.regions.find((region) => region.id === id);

describe("a war pack battle, as The Succession Wars fights one", () => {
  it("keeps both forces in the fight while both still stand, and allows nothing else", () => {
    const { state, to, attacker, defender } = front(7);
    const after = stateOf(warPackAction(state, { type: "attack", from: "pool", to }));
    expect(after.battle).toMatchObject({ from: "pool", to, attacker, step: "attacker", round: 1 });
    expect(after.battle?.units.militia).toBeGreaterThan(0);
    expect(regionIn(after, to)?.militia).toBeGreaterThan(0);
    expect(regionIn(after, to)?.owner).toBe(defender);
    expect(after.pools[attacker]?.militia).toBe(0);
    expect(legalTargets(after)).toEqual([]);
    expect(warPackAction(after, { type: "end-turn" }).error).toMatch(/Finish the battle/);
    expect(warPackAction(after, { type: "build", kind: "militia" }).error).toMatch(/Finish the battle/);
  });

  it("brings the attacker's survivors home when the attacker retreats", () => {
    const { state, to, attacker, defender } = front(7);
    const fought = stateOf(warPackAction(state, { type: "attack", from: "pool", to }));
    const home = stateOf(warPackAction(fought, { type: "retreat" }));
    expect(home.battle).toBeNull();
    expect(home.pools[attacker]?.militia).toBe(fought.battle?.units.militia);
    expect(regionIn(home, to)?.owner).toBe(defender);
  });

  it("lets the defender retreat to a world it holds once the attacker stays", () => {
    const { state, to, fallback, attacker, defender } = front(7);
    const fought = stateOf(warPackAction(state, { type: "attack", from: "pool", to }));
    const stayed = stateOf(warPackAction(fought, { type: "fight-on" }));
    expect(stayed.battle?.step).toBe("defender");
    expect(actingSide(stayed)).toBe(defender);
    expect(warPackAction(stayed, { type: "retreat", to }).error).toBeDefined();
    const gone = stateOf(warPackAction(stayed, { type: "retreat", to: fallback }));
    expect(gone.battle).toBeNull();
    expect(regionIn(gone, fallback)?.militia).toBe(regionIn(fought, to)?.militia);
    expect(regionIn(gone, to)).toMatchObject({ owner: attacker, militia: fought.battle?.units.militia });
  });

  it("ends a battle fought to the finish with only one side left, and takes a world only then", () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const { state, to, attacker, defender } = front(seed, 6, 6);
      let now = stateOf(warPackAction(state, { type: "attack", from: "pool", to }));
      for (let i = 0; i < 100 && now.battle; i += 1) {
        now = stateOf(warPackAction(now, { type: now.battle.step === "attacker" ? "fight-on" : "hold" }));
      }
      expect(now.battle).toBeNull();
      const world = regionIn(now, to);
      if (world?.owner === attacker) expect(world.militia).toBeGreaterThan(0);
      else expect(world?.owner).toBe(defender);
    }
  });

  it("takes an undefended world at once", () => {
    const { state, to, attacker } = front(7, 3, 0);
    const after = stateOf(warPackAction(state, { type: "attack", from: "pool", to }));
    expect(after.battle ?? null).toBeNull();
    expect(regionIn(after, to)).toMatchObject({ owner: attacker, militia: 3 });
  });
});
