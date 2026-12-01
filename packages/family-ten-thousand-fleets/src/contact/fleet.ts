// The fleet layer's action: the Home Fleet's carrier group against a Torean ark, fought at long range where a sensor
// lock is the whole game. Everything a shot costs comes from `rules/fleet.ts` (sections, breaches, capital criticals) and
// from the table's own attack resolver; this file only decides who shoots whom and writes the log.
import { weaponById } from "../rules/catalog";
import { resolveAttack } from "../rules/combat";
import { sampleUnitById } from "../rules/data";
import type { Rng } from "../rules/dice";
import {
  burnThrust,
  capitalHit,
  interceptSalvo,
  sensorLock,
  warshipFor,
  type CapitalSystem,
  type Warship,
} from "../rules/fleet";
import type { Arc, UnitDesign } from "../rules/types";
import { seededRng } from "./mission";

/** The engagement is fought at long range: one light second, which is the naval laser's reach. */
export const FLEET_KM = 150_000;
/** A line crew's gunnery and sensor skill, the values the cockpit also falls back to. */
export const CREW_GUNNERY = 4;
export const CREW_PILOTING = 4;

export type FleetSide = "blue" | "red";

/** A hull built on the simplified three facings is struck on its front; a six-arc hull on its fore section. */
const facingFor = (target: FleetShip): Arc => (target.ship.design.defence.fore ? "fore" : "front");

export interface FleetShip {
  readonly id: string;
  readonly name: string;
  readonly side: FleetSide;
  readonly ship: Warship;
}

export interface FleetState {
  readonly ships: readonly FleetShip[];
  /** Attacker id to the target it holds a lock on. A lock persists until broken. */
  readonly locks: Readonly<Record<string, string>>;
  readonly log: readonly string[];
  readonly over: boolean;
  readonly winner?: FleetSide;
}

export const fleetRng = seededRng;

const requireDesign = (id: string): UnitDesign => {
  const design = sampleUnitById(id);
  if (design === undefined) throw new Error(`The fleet layer needs the ${id} record.`);
  return design;
};

const entry = (designId: string, name: string, side: FleetSide): FleetShip => {
  const design = requireDesign(designId);
  return { id: `${designId}-${side}`, name, side, ship: warshipFor(design, `${designId}-${side}`) };
};

/** The Home Fleet's carrier group — the carrier *Galba* and the destroyer *Verina* — against a Torean ark. */
export const createFleetAction = (): FleetState => ({
  ships: [
    entry("iss-carrier", "Galba", "blue"),
    entry("iss-destroyer", "Verina", "blue"),
    entry("torean-ark", "Torean ark", "red"),
  ],
  locks: {},
  log: [
    "Long range, one light second: no shot lands without a sensor lock.",
    "The ark closes on the carrier group.",
  ],
  over: false,
});

/** Point defence is the hull's anti-missile turrets: their rating plus one per extra mount. */
export const pointDefenceRating = (design: UnitDesign): number => {
  const mount = design.weapons.find((mounted) => mounted.weaponId === "point-defense");
  const weapon = weaponById("point-defense");
  if (mount === undefined || weapon === undefined) return 0;
  return weapon.rating + mount.count;
};

/** A hull's ECM is its sensor rating; the sample records carry none, so a lock meets the base target. */
const ecmOf = (ship: Warship): number => (ship.systems["point-defence"] > 0 ? -1 : 0);

const find = (state: FleetState, id: string): FleetShip | undefined =>
  state.ships.find((candidate) => candidate.id === id);

const replace = (state: FleetState, id: string, ship: Warship): readonly FleetShip[] =>
  state.ships.map((candidate) => (candidate.id === id ? { ...candidate, ship } : candidate));

const sideLost = (state: FleetState, side: FleetSide): boolean =>
  state.ships.filter((candidate) => candidate.side === side).every((candidate) => candidate.ship.lost);

const settle = (state: FleetState, ships: readonly FleetShip[], log: readonly string[]): FleetState => {
  const next: FleetState = { ...state, ships, log, over: false };
  if (sideLost(next, "red")) {
    return { ...next, over: true, winner: "blue", log: ["The ark breaks up. The lane is the Fleet's.", ...log] };
  }
  if (sideLost(next, "blue")) {
    return { ...next, over: true, winner: "red", log: ["The carrier group is gone. The ark holds the lane.", ...log] };
  }
  return next;
};

const clock = (log: readonly string[], line: string): readonly string[] => [line, ...log].slice(0, 24);

const systemText = (system: CapitalSystem): string =>
  system === "point-defence" ? "point defence" : system;

/** Take a lock: a Piloting (sensor) test against the target's ECM. Without one, nothing fires at long range. */
export const lockOn = (
  state: FleetState,
  attackerId: string,
  targetId: string,
  rng: Rng,
): FleetState => {
  const attacker = find(state, attackerId);
  const target = find(state, targetId);
  if (state.over || attacker === undefined || target === undefined) return state;
  const result = sensorLock(CREW_PILOTING, ecmOf(target.ship), rng);
  const line = result.success
    ? `${attacker.name} holds a lock on the ${target.name}.`
    : `${attacker.name} cannot hold the ${target.name} (${String(result.total)} against ${String(result.targetNumber)}).`;
  return {
    ...state,
    locks: result.success ? { ...state.locks, [attackerId]: targetId } : state.locks,
    log: clock(state.log, line),
  };
};

/** The naval laser: the table's attack, then one breach on the section it struck. */
export const fireLaser = (
  state: FleetState,
  attackerId: string,
  targetId: string,
  rng: Rng,
): FleetState => {
  const attacker = find(state, attackerId);
  const target = find(state, targetId);
  if (state.over || attacker === undefined || target === undefined) return state;
  if (state.locks[attackerId] !== targetId) {
    return { ...state, log: clock(state.log, `${attacker.name} has no lock to shoot on.`) };
  }
  const result = resolveAttack({
    weaponId: "naval-laser",
    attackerGunnery: CREW_GUNNERY,
    distanceKm: FLEET_KM,
    environment: "space",
    target: target.ship.design,
    facing: facingFor(target),
    rng,
  });
  if (result === undefined) return state;
  if (!result.inRange) {
    return { ...state, log: clock(state.log, `${attacker.name}'s naval laser cannot reach.`) };
  }
  if (!result.hit) {
    return {
      ...state,
      log: clock(
        state.log,
        `${attacker.name} fires and misses (${String(result.roll.total)} against ${String(result.targetNumber)}).`,
      ),
    };
  }
  const hit = capitalHit(target.ship, facingFor(target), result.penetrated, rng);
  const ships = replace(state, targetId, hit.ship);
  return settle(
    state,
    ships,
    clock(state.log, `${attacker.name} hits the ${target.name}'s ${facingFor(target)} section. ${hit.text}`),
  );
};

/** A capital salvo: point defence first, then a lock at impact, then the capital damage. */
export const launchSalvo = (
  state: FleetState,
  attackerId: string,
  targetId: string,
  rng: Rng,
): FleetState => {
  const attacker = find(state, attackerId);
  const target = find(state, targetId);
  if (state.over || attacker === undefined || target === undefined) return state;
  if (state.locks[attackerId] !== targetId) {
    return { ...state, log: clock(state.log, `${attacker.name} launches blind: no lock, no salvo.`) };
  }
  const defence = interceptSalvo(pointDefenceRating(target.ship.design), 15, rng);
  if (defence.intercepted) {
    return {
      ...state,
      log: clock(state.log, `${attacker.name} launches at the ${target.name}. ${defence.text}`),
    };
  }
  const impact = sensorLock(CREW_PILOTING, ecmOf(target.ship), rng);
  if (!impact.success) {
    return {
      ...state,
      log: clock(
        state.log,
        `${attacker.name} launches; the salvo loses the lock at impact and burns out.`,
      ),
    };
  }
  const result = resolveAttack({
    weaponId: "capital-missile",
    attackerGunnery: CREW_GUNNERY,
    distanceKm: FLEET_KM,
    environment: "space",
    target: target.ship.design,
    facing: facingFor(target),
    rng,
  });
  if (result === undefined || !result.hit) {
    return {
      ...state,
      log: clock(state.log, `${defence.text} The salvo still misses.`),
    };
  }
  const hit = capitalHit(target.ship, facingFor(target), result.penetrated, rng);
  const ships = replace(state, targetId, hit.ship);
  return settle(
    state,
    ships,
    clock(
      state.log,
      `${attacker.name}'s salvo gets through: ${hit.text}${hit.critical === undefined ? "" : ` ${systemText(hit.critical)} hit.`}`,
    ),
  );
};

/**
 * The ark answers every order with one shot of its own: a lock, then its naval laser at the first blue hull still
 * fighting. Without this the board teaches what a hit costs and never what one costs to take.
 */
export const returnFire = (state: FleetState, rng: Rng): FleetState => {
  if (state.over) return state;
  const attacker = state.ships.find((ship) => ship.side === "red" && !ship.ship.lost);
  const target = state.ships.find((ship) => ship.side === "blue" && !ship.ship.lost);
  if (attacker === undefined || target === undefined) return state;
  const lock = sensorLock(CREW_PILOTING, ecmOf(target.ship), rng);
  if (!lock.success) {
    return {
      ...state,
      log: clock(state.log, `${attacker.name} cannot find the range (${String(lock.total)} against ${String(lock.targetNumber)}).`),
    };
  }
  const result = resolveAttack({
    weaponId: "naval-laser",
    attackerGunnery: CREW_GUNNERY,
    distanceKm: FLEET_KM,
    environment: "space",
    target: target.ship.design,
    facing: facingFor(target),
    rng,
  });
  if (result === undefined || !result.hit) {
    return { ...state, log: clock(state.log, `${attacker.name} fires at the ${target.name} and misses.`) };
  }
  const hit = capitalHit(target.ship, facingFor(target), result.penetrated, rng);
  return settle(
    state,
    replace(state, target.id, hit.ship),
    clock(state.log, `The ${attacker.name} hits ${target.name}'s ${facingFor(target)} section. ${hit.text}`),
  );
};

/** Burn thrust points from a hull's tank (four a tonne, spent a turn at a time). */
export const burn = (state: FleetState, shipId: string, points: number): FleetState => {
  const ship = find(state, shipId);
  if (ship === undefined || state.over) return state;
  const next = burnThrust(ship.ship, points);
  const spent = ship.ship.thrust - next.thrust;
  return {
    ...state,
    ships: replace(state, shipId, next),
    log: clock(state.log, `${ship.name} burns ${String(spent)} thrust; ${String(next.thrust)} points left.`),
  };
};
