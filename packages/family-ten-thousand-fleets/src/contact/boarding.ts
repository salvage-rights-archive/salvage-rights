// P5: boarding. A corridor fight in zero gravity, using the same stand rules as the yard: every burst is `fireBurst`
// (that is, `resolveAttack`), a penetrator removes troopers, and armour stress is written back to the arc. What is new
// is the ground: three compartments, two bulkheads, no friction, and a hull you can put a charge through. A breached
// compartment vents, and a stand in vacuum cannot fire and loses troopers to it.
//
// It exists because Tacticalis has no tabletop procedure for boarding. Nothing here adds a rule to the table — it is
// the same rules applied to a corridor, with the corridor's own facts (hatches, bulkheads, vacuum) as terrain.
import { fireBurst } from "./aim";
import { presentedArc, seededRng, type Side, type Winner } from "./mission";
import { sampleUnitById } from "../rules/data";
import type { Rng } from "../rules/dice";
import type { Arc, Defence, UnitDesign } from "../rules/types";
import { CONTACT_VERSION, type ContactResult } from "./contract";

export const CORRIDOR_M = 60;
export const HALF_WIDTH_M = 3;
export const THRUST_MPS2 = 4;
export const MAX_SPEED_MPS = 4;
/** Zero gravity, so nothing stops a drifting stand: this is the very small drag of brushing a bulkhead. */
export const DRIFT_DAMPING = 0.12;
export const HOLD_SECONDS = 15;
export const BOARDING_SECONDS = 210;
export const FIRE_INTERVAL_S = 4;
export const RED_FIRE_INTERVAL_S = 6;
export const START_TROOPERS = 4;
export const ROUNDS_PER_STAND = 180;
export const GUNNERY = 4;
export const RED_GUNNERY = 3;
/** Seconds between casualties in vacuum. */
export const VENT_INTERVAL_S = 4;
export const CHARGES = 2;
export const RIFLE_ID = "infantry-rifle";

export interface Compartment {
  readonly id: string;
  readonly name: string;
  readonly from: number;
  readonly to: number;
}

/** The spine, the two bulkheads and the bridge. Blue comes in at the airlock and has to take the bridge. */
export const COMPARTMENTS: readonly Compartment[] = [
  { id: "airlock", name: "Airlock", from: 0, to: 20 },
  { id: "spine", name: "Spine", from: 20, to: 40 },
  { id: "bridge", name: "Bridge", from: 40, to: CORRIDOR_M },
];

/** Bulkheads at the compartment joins; a shot across one is blocked unless that bulkhead is open. */
export const BULKHEADS: readonly number[] = [20, 40];

export type GroundDefence = Readonly<Record<"front" | "side" | "rear", Defence>>;
export type { Side, Winner } from "./mission";

export interface Boarder {
  readonly side: Side;
  readonly name: string;
  readonly design: UnitDesign;
  readonly defence: GroundDefence;
  readonly baseDefence: GroundDefence;
  readonly x: number;
  readonly z: number;
  readonly vx: number;
  readonly vz: number;
  readonly headingDeg: number;
  readonly troopers: number;
  readonly startTroopers: number;
  readonly rounds: number;
  readonly startRounds: number;
  readonly weaponId: string;
  readonly cooldown: number;
}

export interface BoardingState {
  readonly seed: number;
  readonly seconds: number;
  readonly blue: Boarder;
  readonly red: Boarder;
  /** Compartments that have been opened to vacuum. */
  readonly breached: readonly string[];
  readonly charges: number;
  readonly heldBy: Side | "none";
  readonly heldSeconds: number;
  readonly log: readonly string[];
  readonly over: boolean;
  readonly winner?: Winner;
}

export interface BoardingIntent {
  readonly thrustX: number;
  readonly thrustZ: number;
  readonly fire: boolean;
  /** Put a charge through the hull of the compartment the boarding team is in. */
  readonly breach: boolean;
}

export const NO_INTENT: BoardingIntent = { thrustX: 0, thrustZ: 0, fire: false, breach: false };

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

const BLANK: Defence = { rating: 1, integrity: 1 };

const defenceOfDesign = (design: UnitDesign): GroundDefence => ({
  front: design.defence.front ?? BLANK,
  side: design.defence.side ?? BLANK,
  rear: design.defence.rear ?? BLANK,
});

const stand = (side: Side, name: string, design: UnitDesign, x: number, z: number, headingDeg: number): Boarder => {
  const defence = defenceOfDesign(design);
  return {
    side,
    name,
    design,
    defence,
    baseDefence: defence,
    x,
    z,
    vx: 0,
    vz: 0,
    headingDeg,
    troopers: START_TROOPERS,
    startTroopers: START_TROOPERS,
    rounds: ROUNDS_PER_STAND,
    startRounds: ROUNDS_PER_STAND,
    weaponId: RIFLE_ID,
    cooldown: 0,
  };
};

export const compartmentAt = (x: number): Compartment | undefined =>
  COMPARTMENTS.find((entry) => x >= entry.from && x < entry.to) ?? COMPARTMENTS[COMPARTMENTS.length - 1];

export const createBoarding = (seed: number): BoardingState => {
  const design = sampleUnitById("marine-squad") ?? sampleUnitById("t3-tyro")!;
  return {
    seed,
    seconds: 0,
    blue: stand("blue", "Boarding team", design, 6, 0, 0),
    red: stand("red", "Hull watch", design, CORRIDOR_M - 6, 0, 180),
    breached: [],
    charges: CHARGES,
    heldBy: "none",
    heldSeconds: 0,
    log: ["Airlock cycles. The corridor is dark and the gravity is off."],
    over: false,
  };
};

const distance = (a: { x: number; z: number }, b: { x: number; z: number }): number =>
  Math.hypot(a.x - b.x, a.z - b.z);

/** A closed bulkhead between the two stands blocks the shot, and the log says which one. */
export const blockedByBulkhead = (from: number, to: number): number | undefined =>
  BULKHEADS.find((at) => (from < at && to > at) || (from > at && to < at));

export const inVacuum = (state: BoardingState, standAt: number): boolean => {
  const compartment = compartmentAt(standAt);
  return compartment !== undefined && state.breached.includes(compartment.id);
};

export interface BoardingShot {
  readonly state: BoardingState;
  readonly fired: boolean;
  readonly hit: boolean;
  readonly penetrated: boolean;
  readonly reason?: string;
}

/** One burst. The same resolver the yard uses: nothing about boarding changes the attack. */
export const fireInCorridor = (state: BoardingState, shooter: Side, rng: Rng): BoardingShot => {
  const from = shooter === "blue" ? state.blue : state.red;
  const to = shooter === "blue" ? state.red : state.blue;
  if (state.over) return { state, fired: false, hit: false, penetrated: false, reason: "The boarding action is over." };
  if (from.troopers <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "No troopers left." };
  if (to.troopers <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "The other stand is down." };
  if (from.rounds <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "Ammunition exhausted." };
  if (from.cooldown > 0) return { state, fired: false, hit: false, penetrated: false, reason: "Still cooling." };
  if (inVacuum(state, from.x)) {
    return { state, fired: false, hit: false, penetrated: false, reason: "Vacuum: nothing to breathe, let alone fire." };
  }
  const bulkhead = blockedByBulkhead(from.x, to.x);
  if (bulkhead !== undefined) {
    return {
      state,
      fired: false,
      hit: false,
      penetrated: false,
      reason: `A closed bulkhead at ${String(bulkhead)} m blocks the shot.`,
    };
  }

  const facing = presentedArc(to.headingDeg, { x: to.x, z: to.z }, { x: from.x, z: from.z });
  const target: UnitDesign = { ...to.design, defence: { ...to.design.defence, ...to.defence } };
  const burst = fireBurst({
    weaponId: from.weaponId,
    attackerGunnery: shooter === "blue" ? GUNNERY : RED_GUNNERY,
    distanceKm: distance(from, to) / 1000,
    environment: "ground",
    target,
    facing,
    cover: 0,
    rng,
  });
  const spent = Math.min(from.rounds, burst.rounds);
  const shooterAfter: Boarder = {
    ...from,
    rounds: from.rounds - spent,
    cooldown: shooter === "blue" ? FIRE_INTERVAL_S : RED_FIRE_INTERVAL_S,
  };
  const result = burst.result;
  let targetAfter = to;
  let penetrated = false;
  let hit = false;
  if (result !== undefined && result.hit) {
    hit = true;
    const stressed = result.defenceAfter;
    const defence = { ...to.defence, [facing]: stressed };
    if (result.penetrated) {
      penetrated = true;
      targetAfter = { ...to, troopers: Math.max(0, to.troopers - result.damage), defence };
    } else {
      targetAfter = { ...to, defence };
    }
  }
  const note =
    result === undefined
      ? "That arc is not on the sheet."
      : !hit
        ? `${shooter === "blue" ? "Blue" : "Red"} burst misses (${String(result.targetNumber)} to hit).`
        : penetrated
          ? `${shooter === "blue" ? "Blue" : "Red"} burst tears through the ${facing} arc for ${String(result.damage)}.`
          : `${shooter === "blue" ? "Blue" : "Red"} burst rings off the ${facing} plate.`;
  const next: BoardingState = {
    ...state,
    ...(shooter === "blue" ? { blue: shooterAfter, red: targetAfter } : { red: shooterAfter, blue: targetAfter }),
    log: [note, ...state.log].slice(0, 30),
  };
  return { state: next, fired: true, hit, penetrated };
};

const move = (boarder: Boarder, thrustX: number, thrustZ: number, dt: number): Boarder => {
  const vx = (boarder.vx + thrustX * THRUST_MPS2 * dt) * (1 - DRIFT_DAMPING * dt);
  const vz = (boarder.vz + thrustZ * THRUST_MPS2 * dt) * (1 - DRIFT_DAMPING * dt);
  const speed = Math.hypot(vx, vz);
  const scale = speed > MAX_SPEED_MPS ? MAX_SPEED_MPS / speed : 1;
  const x = clamp(boarder.x + vx * scale * dt, 0.5, CORRIDOR_M - 0.5);
  const z = clamp(boarder.z + vz * scale * dt, -HALF_WIDTH_M + 0.5, HALF_WIDTH_M - 0.5);
  return {
    ...boarder,
    x,
    z,
    vx: vx * scale,
    vz: vz * scale,
    headingDeg: Math.hypot(vx, vz) < 0.05 ? boarder.headingDeg : (Math.atan2(vx, vz) * 180) / Math.PI,
  };
};

/** The red hull watch thrusts towards the boarding team and fires when the corridor is clear. */
const redThrust = (state: BoardingState): { x: number; z: number } => {
  const dx = state.blue.x - state.red.x;
  const dz = state.blue.z - state.red.z;
  const length = Math.hypot(dx, dz);
  if (length < 8) return { x: 0, z: 0 };
  const speed = Math.hypot(state.red.vx, state.red.vz);
  if (speed > 2) return { x: 0, z: 0 };
  return { x: dx / length, z: dz / length };
};

const holdingBridge = (boarder: Boarder): boolean =>
  boarder.troopers > 0 && boarder.x >= 40;

/**
 * Advance the boarding action by `dt`. The player's suit takes the intent; the red watch closes and fires. Breaches
 * vent: a stand in vacuum loses a trooper every `VENT_INTERVAL_S` and cannot shoot. Pure, so a seed replays exactly.
 */
export const advanceBoarding = (
  state: BoardingState,
  intent: BoardingIntent,
  dt: number,
  rng: Rng,
): BoardingState => {
  if (state.over) return state;

  const seconds = state.seconds + dt;
  let blue = move(state.blue, intent.thrustX, intent.thrustZ, dt);
  let red = move(state.red, redThrust(state).x, redThrust(state).z, dt);
  let breached = [...state.breached];
  let charges = state.charges;
  const log = [...state.log];

  if (intent.breach && charges > 0) {
    const compartment = compartmentAt(blue.x);
    if (compartment !== undefined && !breached.includes(compartment.id)) {
      breached = [...breached, compartment.id];
      charges -= 1;
      log.unshift(
        `Charge on the ${compartment.name} hull: it opens to vacuum. ${String(charges)} charges left.`,
      );
    }
  }

  const ventTick = Math.floor(seconds / VENT_INTERVAL_S) > Math.floor((seconds - dt) / VENT_INTERVAL_S);
  if (ventTick) {
    if (breached.includes(compartmentAt(blue.x)?.id ?? "")) {
      blue = { ...blue, troopers: Math.max(0, blue.troopers - 1) };
      log.unshift("The boarding team loses a trooper to the vent.");
    }
    if (breached.includes(compartmentAt(red.x)?.id ?? "")) {
      red = { ...red, troopers: Math.max(0, red.troopers - 1) };
      log.unshift("The hull watch loses a trooper to the vent.");
    }
  }

  blue = { ...blue, cooldown: Math.max(0, blue.cooldown - dt) };
  red = { ...red, cooldown: Math.max(0, red.cooldown - dt) };

  let next: BoardingState = { ...state, seconds, blue, red, breached, charges, log: log.slice(0, 30) };

  if (intent.fire) {
    const shot = fireInCorridor(next, "blue", rng);
    next = shot.state;
  }
  if (next.red.cooldown <= 0) {
    const shot = fireInCorridor(next, "red", rng);
    next = shot.state;
  }

  // Holding the bridge means owning the compartment: the enemy may still be alive, but not in the bridge with you.
  const held = holdingBridge(next.blue) && !holdingBridge(next.red);
  const heldSeconds = held ? next.heldSeconds + dt : 0;
  const heldBy: Side | "none" = held ? "blue" : "none";
  next = { ...next, heldBy, heldSeconds };

  const decided = (): Winner | undefined => {
    if (next.blue.troopers <= 0 || next.red.troopers <= 0) {
      return next.blue.troopers <= 0 ? "red" : "blue";
    }
    if (heldSeconds >= HOLD_SECONDS) return "blue";
    if (seconds >= BOARDING_SECONDS) return "draw";
    return undefined;
  };
  const winner = decided();
  if (winner !== undefined) {
    next = {
      ...next,
      over: true,
      winner,
      log: [
        `Boarding ends: ${winner === "draw" ? "nobody holds the bridge" : `${winner === "blue" ? "Blue" : "Red"} holds the ship`}.`,
        ...next.log,
      ].slice(0, 30),
    };
  }
  return next;
};

export interface BoardingResultMeta {
  readonly battleId: string;
  readonly hex: string;
  readonly scenarioId?: string;
}

/** The same hand-off object the yard emits, so a boarding action is a contact the table already knows. */
export const boardingResultOf = (state: BoardingState, meta: BoardingResultMeta): ContactResult => {
  const stands = [state.blue, state.red];
  return {
    version: CONTACT_VERSION,
    kind: "contact-result",
    battleId: meta.battleId,
    ...(meta.scenarioId === undefined ? {} : { scenarioId: meta.scenarioId }),
    hex: meta.hex,
    seed: state.seed,
    durationSeconds: Math.round(state.seconds),
    casualties: stands.map((boarder) => ({
      unitId: boarder.design.id,
      troopersLost: Math.max(0, boarder.startTroopers - boarder.troopers),
      troopersLeft: boarder.troopers,
    })),
    damage: stands.flatMap((boarder) =>
      (["front", "side", "rear"] as const).flatMap((arc) => {
        const before = boarder.baseDefence[arc];
        const after = boarder.defence[arc];
        if (before === undefined || after === undefined) return [];
        if (after.rating === before.rating && after.integrity === before.integrity) return [];
        return [
          {
            unitId: boarder.design.id,
            arc: arc as Arc,
            rating: after.rating,
            integrity: after.integrity,
            criticals: [],
            destroyed: boarder.troopers <= 0,
          },
        ];
      }),
    ),
    ammo: stands.flatMap((boarder) => {
      const spent = boarder.startRounds - boarder.rounds;
      return spent > 0 ? [{ unitId: boarder.design.id, weaponId: boarder.weaponId, rounds: spent }] : [];
    }),
    objectives: [{ id: "bridge", held: state.heldBy === "blue" }],
    winner: state.winner === "red" ? "red" : "blue",
    notes: state.log.slice(0, 6),
  };
};

export const boardingRng = seededRng;
