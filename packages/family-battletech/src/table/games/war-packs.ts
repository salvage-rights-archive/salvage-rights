/**
 * The war packs as a local hot-seat game. The packs are played on one device: the page passes the
 * state to the next player. The map, the units and the small rules are ours; the worlds and the historical owners
 * come from the archive's succession-wars notes (war-pack-data.ts).
 */
import { warPackById, type WarPack, type WarPackId, type WarPackUnitKind } from "./war-pack-data";

/** The Succession Wars and FedCom packs: the Great Houses and Terra are not player sides. */
const HISTORICAL_PACKS: ReadonlySet<WarPackId> = new Set([
  "first-succession",
  "second-succession",
  "third-succession",
  "fourth-succession",
  "war-3039",
  "fedcom-civil-war",
]);

/** The packs where holding Terra wins. */
const TERRA_VICTORY: Readonly<Record<string, readonly string[]>> = {
  jihad: [
    "word-of-blake",
    "comstar",
    "federated-suns",
    "lyran-commonwealth",
    "draconis-combine",
    "free-worlds-league",
    "capellan-confederation",
  ],
  "amaris-civil-war": ["star-league", "amaris-empire"],
};

export interface WarPackUnitCounts {
  mech: number;
  conventional: number;
  militia: number;
}

export interface WarPackRegionState extends WarPackUnitCounts {
  id: string;
  name: string;
  owner: string | null;
}

export interface WarPackPool extends WarPackUnitCounts {
  money: number;
}

export interface WarPackTrial {
  attacker: string;
  defender: string;
  region: string;
  round: number;
  attackerHits: number;
  defenderHits: number;
}

/**
 * A battle still being fought, after The Succession Wars: both sides roll, losses come off together, and it goes on
 * until one side is gone or retreats. The attacking force waits here; the defenders stay on their world.
 */
export interface WarPackBattle {
  from: string;
  to: string;
  attacker: string;
  units: WarPackUnitCounts;
  /** Who is choosing: the attacker declares first, then the defender. */
  step: "attacker" | "defender";
  round: number;
}

export interface WarPackState {
  packId: WarPackId;
  seed: number;
  turn: number;
  activeSide: string;
  regions: WarPackRegionState[];
  pools: Record<string, WarPackPool>;
  log: string[];
  winner: string | null;
  trial: WarPackTrial | null;
  battle?: WarPackBattle | null;
}

export type WarPackAction =
  | { type: "attack"; from: string; to: string; units?: Partial<WarPackUnitCounts> }
  | { type: "build"; kind: WarPackUnitKind }
  | { type: "mobilize"; region: string; kind: WarPackUnitKind }
  | { type: "garrison"; region: string; kind: WarPackUnitKind }
  | { type: "end-turn" }
  | { type: "trial" }
  | { type: "fight-on" }
  | { type: "hold" }
  | { type: "retreat"; to?: string };

export interface WarPackResult {
  state?: WarPackState;
  error?: string;
}

export const BUILD_COST: Readonly<Record<WarPackUnitKind, number>> = { mech: 3, conventional: 2, militia: 1 };
export const UNIT_LABEL: Readonly<Record<WarPackUnitKind, string>> = {
  mech: "'Mech",
  conventional: "conventional",
  militia: "militia",
};
export const WAR_PACK_HIT_ON: Readonly<Record<WarPackUnitKind, number>> = { mech: 5, conventional: 3, militia: 3 };
const UNIT_KINDS: readonly WarPackUnitKind[] = ["mech", "conventional", "militia"];

function nextSeed(seed: number): number {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0;
}

function rollDie(seed: number): { roll: number; seed: number } {
  const next = nextSeed(seed);
  return { roll: 1 + (next % 6), seed: next };
}

function sideName(pack: WarPack, id: string): string {
  return pack.sides.find((side) => side.id === id)?.name ?? id;
}

function regionOf(state: WarPackState, id: string): WarPackRegionState | undefined {
  return state.regions.find((region) => region.id === id);
}

function poolOf(state: WarPackState, id: string): WarPackPool {
  return state.pools[id] ?? { mech: 0, conventional: 0, militia: 0, money: 0 };
}

function totalUnits(counts: WarPackUnitCounts): number {
  return counts.mech + counts.conventional + counts.militia;
}

function applyHits(counts: WarPackUnitCounts, hits: number): WarPackUnitCounts {
  let left = hits;
  const mech = Math.max(0, counts.mech - left);
  left = Math.max(0, left - counts.mech);
  const conventional = Math.max(0, counts.conventional - left);
  left = Math.max(0, left - counts.conventional);
  const militia = Math.max(0, counts.militia - left);
  return { mech, conventional, militia };
}

function addLog(log: readonly string[], line: string): string[] {
  return [line, ...log].slice(0, 80);
}

function refuse(error: string): WarPackResult {
  return { error };
}

/** The units a side holds on the map, not in its off-map pool. */
function fieldUnits(state: WarPackState, side: string): number {
  return state.regions.filter((region) => region.owner === side).reduce((sum, region) => sum + totalUnits(region), 0);
}

function sideIdOf(pack: WarPack, owner: string | null): string | null {
  if (owner === null) return null;
  return pack.sides.find((side) => side.name === owner)?.id ?? owner;
}

export function createWarPack(id: WarPackId, seed: number = Date.now() >>> 0): WarPackState {
  const pack = warPackById(id);
  const regions: WarPackRegionState[] = pack.regions.map((region) => ({
    id: region.id,
    name: region.name,
    owner: sideIdOf(pack, region.owners[pack.startYear] ?? null),
    mech: 0,
    conventional: 0,
    militia: 0,
  }));
  const pools: Record<string, WarPackPool> = {};
  for (const side of pack.sides) {
    pools[side.id] = { mech: side.mech, conventional: side.conventional, militia: side.militia, money: side.player ? 6 : 0 };
  }
  if (id === "serpent") {
    pools["star-league"] = { mech: 12, conventional: 8, militia: 0, money: 0 };
    pools["smoke-jaguar"] = { mech: 0, conventional: 0, militia: 0, money: 2 };
    const huntress = regions.find((region) => region.id === "Huntress");
    if (huntress !== undefined) {
      huntress.mech = 6;
      huntress.conventional = 6;
    }
  }
  if (id === "ilclan") {
    pools["clan-wolf"] = { mech: 18, conventional: 6, militia: 0, money: 0 };
    pools["clan-jade-falcon"] = { mech: 18, conventional: 6, militia: 0, money: 0 };
    pools["republic"] = { mech: 0, conventional: 0, militia: 0, money: 4 };
    const terra = regions.find((region) => region.id === "Terra");
    if (terra !== undefined) {
      terra.mech = 12;
      terra.conventional = 8;
      terra.militia = 6;
    }
  }
  if (id === "clan-invasion") {
    const clanIds = new Set(pack.sides.filter((side) => side.combat === 1).map((side) => side.id));
    for (const region of regions) {
      const source = pack.regions.find((row) => row.id === region.id);
      const owner = source?.owners[pack.endYear] ?? null;
      const ownerId = owner === null ? null : sideIdOf(pack, owner);
      if (ownerId !== null && clanIds.has(ownerId)) region.owner = ownerId;
    }
  }
  const activeSide = pack.sides.find((side) => side.player)?.id ?? pack.sides[0]?.id ?? "";
  return {
    packId: id,
    seed,
    turn: 1,
    activeSide,
    regions,
    pools,
    log: [`${pack.title}: ${pack.years}. ${sideName(pack, activeSide)} moves first.`],
    winner: null,
    trial: null,
  };
}

/** The worlds the acting side may attack now. */
export function legalTargets(state: WarPackState): string[] {
  if (state.winner !== null || state.trial !== null || state.battle) return [];
  const pack = warPackById(state.packId);
  const active = state.activeSide;
  if (state.packId === "serpent") return active === "star-league" ? ["Huntress"] : [];
  if (state.packId === "ilclan") {
    if (active !== "clan-wolf" && active !== "clan-jade-falcon") return [];
    const terra = regionOf(state, "Terra");
    const otherClan = active === "clan-wolf" ? "clan-jade-falcon" : "clan-wolf";
    if (terra?.owner === active || terra?.owner === otherClan) return [];
    return ["Terra"];
  }
  const fortressWall = state.packId === "shatteredfortress" && state.turn <= 3 && active !== "republic";
  const neutral = HISTORICAL_PACKS.has(state.packId);
  const clanInvasion = state.packId === "clan-invasion";
  const clanIds = new Set(pack.sides.filter((side) => side.combat === 1).map((side) => side.id));
  const blocked = (owner: string | null): boolean =>
    (fortressWall && owner === "republic") ||
    (neutral && (owner === "Star League" || owner === "ComStar")) ||
    (clanInvasion && clanIds.has(active) && owner !== null && clanIds.has(owner));
  const owned = state.regions.filter((region) => region.owner === active);
  if (owned.length === 0) {
    return state.regions
      .filter((region) => region.owner !== active && !blocked(region.owner))
      .map((region) => region.id)
      .sort();
  }
  const targets = new Set<string>();
  for (const region of owned) {
    const record = pack.regions.find((row) => row.id === region.id);
    for (const border of record?.borders ?? []) {
      const target = regionOf(state, border);
      if (target !== undefined && target.owner !== active && !blocked(target.owner)) targets.add(target.id);
    }
  }
  return [...targets].sort();
}

export function canBuild(state: WarPackState): boolean {
  const pack = warPackById(state.packId);
  const side = pack.sides.find((row) => row.id === state.activeSide);
  return state.winner === null && state.trial === null && !state.battle && side?.player === true && poolOf(state, state.activeSide).money >= 1;
}

export function canTrial(state: WarPackState): boolean {
  return state.trial !== null && state.winner === null;
}

export function canAttack(state: WarPackState): boolean {
  if (legalTargets(state).length === 0) return false;
  return totalUnits(poolOf(state, state.activeSide)) > 0 || fieldUnits(state, state.activeSide) > 0;
}

export function canMobilize(state: WarPackState): boolean {
  return !state.battle && totalUnits(poolOf(state, state.activeSide)) > 0 && state.regions.some((region) => region.owner === state.activeSide);
}

export function canGarrison(state: WarPackState): boolean {
  return !state.battle && state.regions.some((region) => region.owner === state.activeSide && totalUnits(region) > 0);
}

function attack(state: WarPackState, action: Extract<WarPackAction, { type: "attack" }>): WarPackResult {
  const pack = warPackById(state.packId);
  const active = state.activeSide;
  const target = regionOf(state, action.to);
  if (target === undefined) return refuse("That world is not on this map.");
  if (target.owner === active) return refuse(`You already hold ${target.name}.`);
  if (!legalTargets(state).includes(target.id)) return refuse(`${target.name} is not a legal target now.`);
  const source = action.from === "pool" ? undefined : regionOf(state, action.from);
  if (action.from !== "pool" && (source === undefined || source.owner !== active)) {
    return refuse("Choose a world you hold, or the off-map pool.");
  }
  const available = action.from === "pool" ? poolOf(state, active) : source;
  if (available === undefined) return refuse("Choose a world you hold, or the off-map pool.");
  const units: WarPackUnitCounts = {
    mech: action.units?.mech ?? available.mech,
    conventional: action.units?.conventional ?? available.conventional,
    militia: action.units?.militia ?? available.militia,
  };
  if (units.mech < 0 || units.conventional < 0 || units.militia < 0) return refuse("A unit count cannot be negative.");
  if (units.mech > available.mech || units.conventional > available.conventional || units.militia > available.militia) {
    return refuse("You do not have those units there.");
  }
  if (totalUnits(units) === 0) return refuse("Choose at least one unit to attack with.");
  const sourceAfter: WarPackUnitCounts = {
    mech: available.mech - units.mech,
    conventional: available.conventional - units.conventional,
    militia: available.militia - units.militia,
  };
  const regions = source === undefined
    ? state.regions
    : state.regions.map((region) => (region.id === source.id ? { ...region, ...sourceAfter } : region));
  const pools = action.from === "pool"
    ? { ...state.pools, [active]: { ...poolOf(state, active), ...sourceAfter } }
    : state.pools;
  const opening = `${sideName(pack, active)} attacks ${target.name} from ${action.from === "pool" ? "the off-map pool" : source?.name ?? action.from}`;
  const battle: WarPackBattle = { from: action.from, to: target.id, attacker: active, units, step: "attacker", round: 0 };
  return fightRound({ ...state, regions, pools }, battle, opening);
}

/** One round: both sides roll, then the losses come off together. */
function fightRound(state: WarPackState, battle: WarPackBattle, opening: string): WarPackResult {
  const pack = warPackById(state.packId);
  const target = regionOf(state, battle.to);
  if (target === undefined) return refuse("That world is not on this map.");
  const combat = pack.sides.find((row) => row.id === battle.attacker)?.combat ?? 0;
  const defenderCombat = pack.sides.find((row) => row.id === target.owner)?.combat ?? 0;
  let seed = state.seed;
  let attackerHits = 0;
  let defenderHits = 0;
  for (const kind of UNIT_KINDS) {
    for (let i = 0; i < battle.units[kind]; i += 1) {
      const roll = rollDie(seed);
      seed = roll.seed;
      if (roll.roll <= WAR_PACK_HIT_ON[kind] + combat) attackerHits += 1;
    }
    for (let i = 0; i < target[kind]; i += 1) {
      const roll = rollDie(seed);
      seed = roll.seed;
      if (roll.roll <= WAR_PACK_HIT_ON[kind] + defenderCombat) defenderHits += 1;
    }
  }
  const attackers = applyHits(battle.units, defenderHits);
  const defenders = applyHits(target, attackerHits);
  const regions = state.regions.map((region) => (region.id === target.id ? { ...region, ...defenders } : region));
  const fought: WarPackState = { ...state, seed, regions };
  const line = `${opening}: ${String(attackerHits)} hits to ${String(defenderHits)}.`;
  // With no attacker left the world stays with its owner, even when its defenders fell too.
  if (totalUnits(attackers) === 0) {
    return { state: { ...fought, battle: null, log: addLog(state.log, `${line} ${target.name} holds.`) } };
  }
  if (totalUnits(defenders) === 0) {
    return { state: capture(fought, { ...battle, units: attackers }, line) };
  }
  return {
    state: {
      ...fought,
      battle: { ...battle, units: attackers, step: "attacker", round: battle.round + 1 },
      log: addLog(state.log, `${line} Both forces are still at ${target.name}.`),
    },
  };
}

/** The attacker is alone on the world, so it is theirs. */
function capture(state: WarPackState, battle: WarPackBattle, line: string): WarPackState {
  const pack = warPackById(state.packId);
  const name = regionOf(state, battle.to)?.name ?? battle.to;
  const next: WarPackState = {
    ...state,
    battle: null,
    regions: state.regions.map((region) => (region.id === battle.to ? { ...region, owner: battle.attacker, ...battle.units } : region)),
    log: addLog(state.log, `${line} ${name} falls to ${sideName(pack, battle.attacker)}.`),
  };
  if (state.packId === "serpent" && battle.to === "Huntress" && battle.attacker === "star-league") {
    next.winner = battle.attacker;
    next.log = addLog(next.log, "The Star League holds Huntress. Operation Serpent is won.");
  }
  return next;
}

/** Whose decision the table is waiting for: the side to move, or the side defending in a battle. */
export function actingSide(state: WarPackState): string {
  const owner = state.battle?.step === "defender" ? regionOf(state, state.battle.to)?.owner : null;
  return owner ?? state.activeSide;
}

/** Where the defenders may retreat to: a world beside the battle that their side holds. */
export function retreatWorlds(state: WarPackState): string[] {
  const battle = state.battle;
  if (!battle) return [];
  const owner = regionOf(state, battle.to)?.owner ?? null;
  if (owner === null) return [];
  const record = warPackById(state.packId).regions.find((row) => row.id === battle.to);
  return (record?.borders ?? []).filter((id) => regionOf(state, id)?.owner === owner);
}

/** The attacker stays. A defender that is a player with somewhere to go is asked; any other stands and fights. */
function fightOn(state: WarPackState, battle: WarPackBattle): WarPackResult {
  const pack = warPackById(state.packId);
  const target = regionOf(state, battle.to);
  if (battle.step !== "attacker" || target === undefined) return refuse("The defender is choosing now.");
  const defender = pack.sides.find((side) => side.id === target.owner);
  if (defender?.player === true && retreatWorlds(state).length > 0) {
    return {
      state: {
        ...state,
        battle: { ...battle, step: "defender" },
        log: addLog(state.log, `${sideName(pack, battle.attacker)} stays to fight at ${target.name}.`),
      },
    };
  }
  return fightRound(state, battle, `Round ${String(battle.round + 1)} at ${target.name}`);
}

function retreat(state: WarPackState, battle: WarPackBattle, to: string | undefined): WarPackResult {
  const pack = warPackById(state.packId);
  const target = regionOf(state, battle.to);
  if (target === undefined) return refuse("That world is not on this map.");
  if (battle.step === "attacker") {
    const units = battle.units;
    const home = battle.from === "pool" ? undefined : regionOf(state, battle.from);
    const back = <T extends WarPackUnitCounts>(counts: T): T => ({
      ...counts,
      mech: counts.mech + units.mech,
      conventional: counts.conventional + units.conventional,
      militia: counts.militia + units.militia,
    });
    return {
      state: {
        ...state,
        battle: null,
        regions: home === undefined ? state.regions : state.regions.map((region) => (region.id === home.id ? back(region) : region)),
        pools: home === undefined ? { ...state.pools, [battle.attacker]: back(poolOf(state, battle.attacker)) } : state.pools,
        log: addLog(state.log, `${sideName(pack, battle.attacker)} retreats from ${target.name} to ${home?.name ?? "the off-map pool"}.`),
      },
    };
  }
  if (to === undefined || !retreatWorlds(state).includes(to)) return refuse("Retreat to a world you hold beside the battle.");
  const regions = state.regions.map((region) =>
    region.id === to
      ? {
          ...region,
          mech: region.mech + target.mech,
          conventional: region.conventional + target.conventional,
          militia: region.militia + target.militia,
        }
      : region,
  );
  const line = `${sideName(pack, target.owner ?? "")} retreats from ${target.name} to ${regionOf(state, to)?.name ?? to}.`;
  return { state: capture({ ...state, regions }, battle, line) };
}

function build(state: WarPackState, kind: WarPackUnitKind): WarPackResult {
  const pack = warPackById(state.packId);
  const side = pack.sides.find((row) => row.id === state.activeSide);
  if (side?.player !== true) return refuse("This side does not build.");
  const pool = poolOf(state, state.activeSide);
  const cost = BUILD_COST[kind];
  if (pool.money < cost) return refuse(`A ${UNIT_LABEL[kind]} costs ${String(cost)} money, and you have ${String(pool.money)}.`);
  return {
    state: {
      ...state,
      pools: {
        ...state.pools,
        [state.activeSide]: { ...pool, money: pool.money - cost, [kind]: pool[kind] + 1 },
      },
      log: addLog(state.log, `${sideName(pack, state.activeSide)} builds a ${UNIT_LABEL[kind]} for ${String(cost)} money.`),
    },
  };
}

function mobilize(state: WarPackState, regionId: string, kind: WarPackUnitKind): WarPackResult {
  const pack = warPackById(state.packId);
  const region = regionOf(state, regionId);
  if (region === undefined) return refuse("That world is not on this map.");
  if (region.owner !== state.activeSide) return refuse(`You do not hold ${region.name}.`);
  const pool = poolOf(state, state.activeSide);
  if (pool[kind] < 1) return refuse(`You have no ${UNIT_LABEL[kind]} in the off-map pool.`);
  return {
    state: {
      ...state,
      regions: state.regions.map((row) => (row.id === region.id ? { ...row, [kind]: row[kind] + 1 } : row)),
      pools: { ...state.pools, [state.activeSide]: { ...pool, [kind]: pool[kind] - 1 } },
      log: addLog(state.log, `${sideName(pack, state.activeSide)} moves a ${UNIT_LABEL[kind]} to ${region.name}.`),
    },
  };
}

function garrison(state: WarPackState, regionId: string, kind: WarPackUnitKind): WarPackResult {
  const pack = warPackById(state.packId);
  const region = regionOf(state, regionId);
  if (region === undefined) return refuse("That world is not on this map.");
  if (region.owner !== state.activeSide) return refuse(`You do not hold ${region.name}.`);
  if (region[kind] < 1) return refuse(`There is no ${UNIT_LABEL[kind]} on ${region.name}.`);
  const pool = poolOf(state, state.activeSide);
  return {
    state: {
      ...state,
      regions: state.regions.map((row) => (row.id === region.id ? { ...row, [kind]: row[kind] - 1 } : row)),
      pools: { ...state.pools, [state.activeSide]: { ...pool, [kind]: pool[kind] + 1 } },
      log: addLog(state.log, `${sideName(pack, state.activeSide)} moves a ${UNIT_LABEL[kind]} from ${region.name} to the pool.`),
    },
  };
}

/** The side with the most named worlds; ties go to the most Resource Values, then the tie-break side. */
function mostWorldsWinner(
  pack: WarPack,
  regions: readonly WarPackRegionState[],
  tieBreak?: string,
): string | null {
  const score = pack.sides.map((side) => {
    const held = regions.filter((region) => region.owner === side.id);
    const value = held.reduce((sum, region) => sum + (pack.regions.find((row) => row.id === region.id)?.value ?? 0), 0);
    return { id: side.id, worlds: held.length, value };
  });
  const mostWorlds = Math.max(...score.map((row) => row.worlds));
  const top = score.filter((row) => row.worlds === mostWorlds);
  const mostValue = Math.max(...top.map((row) => row.value));
  const valueTop = top.filter((row) => row.value === mostValue);
  return valueTop.find((row) => row.id === tieBreak)?.id ?? valueTop[0]?.id ?? null;
}

function endTurn(state: WarPackState): WarPackResult {
  const pack = warPackById(state.packId);
  if (state.winner !== null) return refuse(`${sideName(pack, state.winner)} already won.`);
  if (state.trial !== null) return refuse("Fight the ilClan Trial first.");
  if (state.battle) return refuse("Finish the battle first.");
  const players = pack.sides.filter((side) => side.player).map((side) => side.id);
  const index = players.indexOf(state.activeSide);
  const nextIndex = index + 1;
  const turn = nextIndex < players.length ? state.turn : state.turn + 1;
  const activeSide = players[nextIndex] ?? players[0] ?? state.activeSide;
  const income = 2 + state.regions
    .filter((region) => region.owner === activeSide)
    .reduce((sum, region) => sum + (pack.regions.find((row) => row.id === region.id)?.value ?? 0), 0);
  const pools = {
    ...state.pools,
    [activeSide]: { ...poolOf(state, activeSide), money: poolOf(state, activeSide).money + income },
  };
  let next: WarPackState = {
    ...state,
    turn,
    activeSide,
    pools,
    log: addLog(state.log, `${sideName(pack, state.activeSide)} ends the turn. ${sideName(pack, activeSide)} takes ${String(income)} money.`),
  };
  if (state.packId === "serpent" && activeSide === "smoke-jaguar" && turn === 3) {
    const jaguar = poolOf(next, "smoke-jaguar");
    next = {
      ...next,
      pools: { ...next.pools, "smoke-jaguar": { ...jaguar, mech: jaguar.mech + 2 } },
      log: addLog(next.log, "The Smoke Jaguars receive 2 'Mechs in turn 3."),
    };
  }
  if (state.packId === "serpent" && turn > pack.turns) {
    const huntress = regionOf(next, "Huntress");
    const winner = huntress?.owner === "star-league" ? "star-league" : "smoke-jaguar";
    next = { ...next, winner, log: addLog(next.log, `${sideName(pack, winner)} wins Operation Serpent.`) };
  }
  if (state.packId === "shatteredfortress" && turn > pack.turns) {
    const winner = mostWorldsWinner(pack, next.regions, "republic");
    if (winner !== null) {
      const worlds = next.regions.filter((region) => region.owner === winner).length;
      next = {
        ...next,
        winner,
        log: addLog(next.log, `${sideName(pack, winner)} wins The Shattered Fortress with ${String(worlds)} named worlds.`),
      };
    }
  }
  if ((HISTORICAL_PACKS.has(state.packId) || state.packId === "wars-of-reaving") && turn > pack.turns) {
    const winner = mostWorldsWinner(pack, next.regions);
    if (winner !== null) {
      next = {
        ...next,
        winner,
        log: addLog(next.log, `${sideName(pack, winner)} wins ${pack.title} with the most named worlds.`),
      };
    }
  }
  if (state.packId === "clan-invasion" && turn > pack.turns) {
    const terraOwner = regionOf(next, "Terra")?.owner ?? null;
    const clanIds = pack.sides.filter((side) => side.combat === 1).map((side) => side.id);
    const clan = terraOwner !== null && clanIds.includes(terraOwner) ? terraOwner : null;
    const winner = clan ?? mostWorldsWinner(pack, next.regions);
    if (winner !== null) {
      next = {
        ...next,
        winner,
        log: addLog(
          next.log,
          clan !== null
            ? `${sideName(pack, clan)} holds Terra. The Clan wins the invasion.`
            : `${sideName(pack, winner)} wins the Clan Invasion with the most named worlds.`,
        ),
      };
    }
  }
  const terraSides = TERRA_VICTORY[state.packId];
  if (terraSides !== undefined && turn > pack.turns) {
    const terraOwner = regionOf(next, "Terra")?.owner ?? null;
    const winner = terraOwner !== null && terraSides.includes(terraOwner)
      ? terraOwner
      : mostWorldsWinner(pack, next.regions);
    if (winner !== null) {
      next = {
        ...next,
        winner,
        log: addLog(next.log, `${sideName(pack, winner)} holds Terra and wins ${pack.title}.`),
      };
    }
  }
  if (state.packId === "reunification" && turn > pack.turns) {
    const capitals = ["Taurus", "Canopus", "Alpheratz", "Apollo"];
    const starLeague = capitals.every((id) => regionOf(next, id)?.owner === "star-league");
    const winner = starLeague ? "star-league" : mostWorldsWinner(pack, next.regions);
    if (winner !== null) {
      next = {
        ...next,
        winner,
        log: addLog(next.log, `${sideName(pack, winner)} wins ${pack.title}.`),
      };
    }
  }
  if (state.packId === "ilclan" && turn > 2) {
    const terra = regionOf(next, "Terra");
    if (terra?.owner === "republic") {
      next = {
        ...next,
        winner: "republic",
        log: addLog(next.log, "The Republic holds Terra at the end of turn 2. The Republic wins."),
      };
    } else {
      next = {
        ...next,
        trial: {
          attacker: "clan-jade-falcon",
          defender: "clan-wolf",
          region: "Terra",
          round: 1,
          attackerHits: 0,
          defenderHits: 0,
        },
        log: addLog(next.log, "The Republic has lost Terra. The ilClan Trial begins: the Wolves defend, the Falcons attack."),
      };
    }
  }
  return { state: next };
}

function fightTrial(state: WarPackState): WarPackResult {
  const pack = warPackById(state.packId);
  const trial = state.trial;
  if (trial === null) return refuse("The ilClan Trial is not ready.");
  if (state.winner !== null) return refuse(`${sideName(pack, state.winner)} already won.`);
  const attacker = pack.sides.find((side) => side.id === trial.attacker);
  const defender = pack.sides.find((side) => side.id === trial.defender);
  if (attacker === undefined || defender === undefined) return refuse("The Trial sides are missing.");
  let seed = state.seed;
  let attackerHits = 0;
  let defenderHits = 0;
  for (let round = 0; round < 3; round += 1) {
    for (let i = 0; i < 18; i += 1) {
      const roll = rollDie(seed);
      seed = roll.seed;
      if (roll.roll <= 5 + attacker.combat) attackerHits += 1;
    }
    for (let i = 0; i < 18; i += 1) {
      const roll = rollDie(seed);
      seed = roll.seed;
      if (roll.roll <= 5 + defender.combat) defenderHits += 1;
    }
  }
  const winner = attackerHits > defenderHits ? attacker.id : defender.id;
  const regions = state.regions.map((region) => (region.id === trial.region ? { ...region, owner: winner } : region));
  return {
    state: {
      ...state,
      seed,
      regions,
      winner,
      trial: { ...trial, round: 3, attackerHits, defenderHits },
      log: addLog(
        state.log,
        `The ilClan Trial: ${attacker.name} ${String(attackerHits)} hits, ${defender.name} ${String(defenderHits)} hits. ${sideName(pack, winner)} takes Terra and the ilClanship.`,
      ),
    },
  };
}

export function warPackAction(state: WarPackState, action: WarPackAction): WarPackResult {
  const pack = warPackById(state.packId);
  if (state.winner !== null) return refuse(`${sideName(pack, state.winner)} already won.`);
  if (state.trial !== null && action.type !== "trial") return refuse("Fight the ilClan Trial first.");
  const battle = state.battle;
  if (action.type === "fight-on" || action.type === "hold" || action.type === "retreat") {
    if (!battle) return refuse("There is no battle now.");
    if (action.type === "retreat") return retreat(state, battle, action.to);
    if (action.type === "fight-on") return fightOn(state, battle);
    if (battle.step !== "defender") return refuse("The attacker is choosing now.");
    return fightRound(state, battle, `Round ${String(battle.round + 1)} at ${regionOf(state, battle.to)?.name ?? battle.to}`);
  }
  if (battle) return refuse(`Finish the battle at ${regionOf(state, battle.to)?.name ?? battle.to} first.`);
  if ((action.type === "build" || action.type === "mobilize" || action.type === "garrison") && !UNIT_KINDS.includes(action.kind)) {
    return refuse("There is no such unit.");
  }
  if (action.type === "attack" && Object.values(action.units ?? {}).some((count) => !Number.isInteger(count))) {
    return refuse("A unit count is a whole number.");
  }
  switch (action.type) {
    case "attack":
      return attack(state, action);
    case "build":
      return build(state, action.kind);
    case "mobilize":
      return mobilize(state, action.region, action.kind);
    case "garrison":
      return garrison(state, action.region, action.kind);
    case "end-turn":
      return endTurn(state);
    case "trial":
      return fightTrial(state);
    default:
      return refuse("That is not an action in this war pack.");
  }
}

export interface WarPackSideView {
  id: string;
  name: string;
  player: boolean;
  active: boolean;
  mech: number;
  conventional: number;
  militia: number;
  money: number;
  regions: number;
  value: number;
  pool: WarPackUnitCounts;
}

export interface WarPackRegionView extends WarPackRegionState {
  ownerName: string;
  value: number;
  capital: string | null;
  x: number;
  y: number;
  borders: readonly string[];
  legal: boolean;
}

export interface WarPackBattleView {
  toName: string;
  attackerName: string;
  defenderName: string;
  step: "attacker" | "defender";
  attacking: WarPackUnitCounts;
  defending: WarPackUnitCounts;
  retreats: { id: string; name: string }[];
}

export interface WarPackView {
  pack: WarPack;
  turn: number;
  turns: number;
  activeSide: string;
  activeSideName: string;
  winner: string | null;
  winnerName: string | null;
  trial: WarPackTrial | null;
  battle: WarPackBattleView | null;
  actingSideName: string;
  headline: string;
  note: string;
  log: string[];
  regions: WarPackRegionView[];
  sides: WarPackSideView[];
  legal: string[];
  canTrial: boolean;
  canBuild: boolean;
  canEndTurn: boolean;
  canAttack: boolean;
  canMobilize: boolean;
  canGarrison: boolean;
  mine: WarPackPool;
  fieldUnits: number;
  unitCount: number;
}

export function warPackView(state: WarPackState): WarPackView {
  const pack = warPackById(state.packId);
  const legal = legalTargets(state);
  const active = state.activeSide;
  const mine = poolOf(state, active);
  const regions: WarPackRegionView[] = state.regions.map((region) => {
    const record = pack.regions.find((row) => row.id === region.id);
    return {
      ...region,
      ownerName: region.owner === null ? "Neutral" : sideName(pack, region.owner),
      value: record?.value ?? 0,
      capital: record?.capital ?? null,
      x: record?.x ?? 0,
      y: record?.y ?? 0,
      borders: record?.borders ?? [],
      legal: legal.includes(region.id),
    };
  });
  const sides: WarPackSideView[] = pack.sides.map((side) => {
    const pool = poolOf(state, side.id);
    const held = state.regions.filter((region) => region.owner === side.id);
    const value = held.reduce((sum, region) => sum + (pack.regions.find((row) => row.id === region.id)?.value ?? 0), 0);
    return {
      id: side.id,
      name: side.name,
      player: side.player,
      active: side.id === active,
      mech: pool.mech + held.reduce((sum, region) => sum + region.mech, 0),
      conventional: pool.conventional + held.reduce((sum, region) => sum + region.conventional, 0),
      militia: pool.militia + held.reduce((sum, region) => sum + region.militia, 0),
      money: pool.money,
      regions: held.length,
      value,
      pool: { mech: pool.mech, conventional: pool.conventional, militia: pool.militia },
    };
  });
  const fighting = state.battle ? regionOf(state, state.battle.to) : undefined;
  const battle: WarPackBattleView | null = state.battle && fighting
    ? {
        toName: fighting.name,
        attackerName: sideName(pack, state.battle.attacker),
        defenderName: fighting.owner === null ? "Neutral" : sideName(pack, fighting.owner),
        step: state.battle.step,
        attacking: state.battle.units,
        defending: { mech: fighting.mech, conventional: fighting.conventional, militia: fighting.militia },
        retreats: retreatWorlds(state).map((id) => ({ id, name: regionOf(state, id)?.name ?? id })),
      }
    : null;
  const winnerName = state.winner === null ? null : sideName(pack, state.winner);
  const headline = winnerName === null
    ? `${pack.title} — turn ${String(state.turn)} of ${String(pack.turns)}, ${sideName(pack, active)}`
    : `${pack.title} — ${winnerName} wins`;
  const note = winnerName !== null
    ? pack.victory
    : state.trial !== null
      ? "The Republic has lost Terra. Fight the ilClan Trial."
      : `Attack a neighbouring world, or build and mobilize. ${pack.victory}`;
  return {
    pack,
    turn: state.turn,
    turns: pack.turns,
    activeSide: active,
    activeSideName: sideName(pack, active),
    winner: state.winner,
    winnerName,
    trial: state.trial,
    battle,
    actingSideName: sideName(pack, actingSide(state)),
    headline,
    note,
    log: state.log,
    regions,
    sides,
    legal,
    canTrial: canTrial(state),
    canBuild: canBuild(state),
    canEndTurn: state.winner === null && state.trial === null && !state.battle,
    canAttack: canAttack(state),
    canMobilize: canMobilize(state),
    canGarrison: canGarrison(state),
    mine,
    fieldUnits: fieldUnits(state, active),
    unitCount: state.regions.reduce((sum, region) => sum + totalUnits(region), 0),
  };
}
