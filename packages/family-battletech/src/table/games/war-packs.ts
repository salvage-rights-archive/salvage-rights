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
  jihad: ["word-of-blake", "comstar"],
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
}

export type WarPackAction =
  | { type: "attack"; from: string; to: string; units?: Partial<WarPackUnitCounts> }
  | { type: "build"; kind: WarPackUnitKind }
  | { type: "mobilize"; region: string; kind: WarPackUnitKind }
  | { type: "garrison"; region: string; kind: WarPackUnitKind }
  | { type: "end-turn" }
  | { type: "trial" };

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
  if (state.winner !== null || state.trial !== null) return [];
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
  return state.winner === null && state.trial === null && side?.player === true && poolOf(state, state.activeSide).money >= 1;
}

export function canTrial(state: WarPackState): boolean {
  return state.trial !== null && state.winner === null;
}

export function canAttack(state: WarPackState): boolean {
  if (legalTargets(state).length === 0) return false;
  return totalUnits(poolOf(state, state.activeSide)) > 0 || fieldUnits(state, state.activeSide) > 0;
}

export function canMobilize(state: WarPackState): boolean {
  return totalUnits(poolOf(state, state.activeSide)) > 0 && state.regions.some((region) => region.owner === state.activeSide);
}

export function canGarrison(state: WarPackState): boolean {
  return state.regions.some((region) => region.owner === state.activeSide && totalUnits(region) > 0);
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
  const side = pack.sides.find((row) => row.id === active);
  const combat = side?.combat ?? 0;
  const defenderCombat = pack.sides.find((row) => row.id === target.owner)?.combat ?? 0;
  let seed = state.seed;
  let attackerHits = 0;
  let defenderHits = 0;
  for (const kind of UNIT_KINDS) {
    for (let i = 0; i < units[kind]; i += 1) {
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
  const attackerSurvivors = applyHits(units, defenderHits);
  const defenderSurvivors = applyHits(target, attackerHits);
  const taken = attackerHits > defenderHits && totalUnits(attackerSurvivors) > 0;
  const sourceAfter: WarPackUnitCounts = {
    mech: available.mech - units.mech,
    conventional: available.conventional - units.conventional,
    militia: available.militia - units.militia,
  };
  const regions = state.regions.map((region) => {
    if (region.id === target.id) {
      return { ...region, owner: taken ? active : region.owner, ...(taken ? attackerSurvivors : defenderSurvivors) };
    }
    if (source !== undefined && region.id === source.id) return { ...region, ...sourceAfter };
    return region;
  });
  const pools = action.from === "pool"
    ? { ...state.pools, [active]: { ...poolOf(state, active), ...sourceAfter } }
    : state.pools;
  const line = `${sideName(pack, active)} attacks ${target.name} from ${action.from === "pool" ? "the off-map pool" : source?.name ?? action.from}: ${String(attackerHits)} hits to ${String(defenderHits)}. ${taken ? `${target.name} falls to ${sideName(pack, active)}.` : `${target.name} holds.`}`;
  const next: WarPackState = { ...state, seed, regions, pools, log: addLog(state.log, line) };
  if (taken && state.packId === "serpent" && target.id === "Huntress" && active === "star-league") {
    next.winner = active;
    next.log = addLog(next.log, "The Star League holds Huntress. Operation Serpent is won.");
  }
  return { state: next };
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

export interface WarPackView {
  pack: WarPack;
  turn: number;
  turns: number;
  activeSide: string;
  activeSideName: string;
  winner: string | null;
  winnerName: string | null;
  trial: WarPackTrial | null;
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
    headline,
    note,
    log: state.log,
    regions,
    sides,
    legal,
    canTrial: canTrial(state),
    canBuild: canBuild(state),
    canEndTurn: state.winner === null && state.trial === null,
    canAttack: canAttack(state),
    canMobilize: canMobilize(state),
    canGarrison: canGarrison(state),
    mine,
    fieldUnits: fieldUnits(state, active),
    unitCount: state.regions.reduce((sum, region) => sum + totalUnits(region), 0),
  };
}
