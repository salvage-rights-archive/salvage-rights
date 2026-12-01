// The P2 contact mission: a 0.4 km yard, one four-trooper fireteam a side, one objective to hold, and every shot
// resolved by the table. Nothing here invents a damage model — a burst is `fireBurst`, which is `resolveAttack`, and
// a burst that penetrates removes the damage in troopers from the stand (§3.6). The engine is pure and seeded, so a
// mission with the same seed always plays out the same way, which is what makes the hand-off checkable.
//
// The arena is deliberately small: 400 m square, two cover walls, an objective in the middle. That is the whole grey
// box P2 needs; the geometry that later seats this in three dimensions reads the same state.

import { fireBurst } from "./aim";
import { sampleUnitById } from "../rules/data";
import { bandFor } from "../rules/ranges";
import type { Rng } from "../rules/dice";
import type { Arc, Defence, UnitDesign } from "../rules/types";
import { CONTACT_VERSION, type ContactResult } from "./contract";

export const YARD_M = 400;
export const OBJECTIVE_RADIUS_M = 25;
export const HOLD_SECONDS = 20;
export const MISSION_SECONDS = 240;
export const FIRE_INTERVAL_S = 4;
/** The red fireteam is slower on the trigger than a player, so a mission is winnable without perfect aim. */
export const RED_FIRE_INTERVAL_S = 6;
export const STAND_TROOPERS = 4;
export const PLAYER_SPEED_MPS = 3.6;
export const BOT_SPEED_MPS = 2.4;
export const RIFLE_ID = "infantry-rifle";
export const GUNNERY = 4;
/** Green-to-regular opposition: enough to punish standing in the open, not enough to end the fight in ten seconds. */
export const RED_GUNNERY = 3;
/** Rounds in a stand's bin: the rifle's own 400-round ceiling for three rifles would be absurd, so 180 is the bin. */
export const ROUNDS_PER_STAND = 180;

export type Side = "blue" | "red";
export type Winner = Side | "draw";

export interface CoverWall {
  readonly id: string;
  readonly x1: number;
  readonly z1: number;
  readonly x2: number;
  readonly z2: number;
}

/** Two walls, so a shot can be refused for a reason the player can see. */
export const COVER_WALLS: readonly CoverWall[] = [
  { id: "west", x1: 150, z1: 140, x2: 150, z2: 260 },
  { id: "east", x1: 250, z1: 140, x2: 250, z2: 260 },
];

export const OBJECTIVE = { x: YARD_M / 2, z: YARD_M / 2 } as const;

/** An infantry stand only ever presents the three ground arcs. */
export type GroundDefence = Readonly<Record<"front" | "side" | "rear", Defence>>;

export interface StandState {
  readonly side: Side;
  readonly name: string;
  readonly design: UnitDesign;
  /** The design's arcs after armour stress; a penetrator still hits the same numbers the table prints. */
  readonly defence: GroundDefence;
  readonly x: number;
  readonly z: number;
  readonly headingDeg: number;
  readonly troopers: number;
  readonly rounds: number;
  /** What the stand arrived with, so the hand-off can report the loss rather than re-derive it from a constant. */
  readonly startTroopers: number;
  readonly startRounds: number;
  /** The armour the contact was issued with; a hit is reported against this, not against the pristine design. */
  readonly baseDefence: GroundDefence;
  /** The battle's own weapon for this stand, so ammunition spent is charged to a weapon the table knows. */
  readonly weaponId: string;
  /** Seconds until this stand may fire again. */
  readonly cooldown: number;
}

export interface MissionState {
  readonly seed: number;
  readonly seconds: number;
  readonly blue: StandState;
  readonly red: StandState;
  readonly heldBy: Side | "none";
  readonly heldSeconds: number;
  readonly log: readonly string[];
  readonly over: boolean;
  readonly winner?: Winner;
}

export interface PlayerIntent {
  /** −1 to 1 across the yard, +x east. */
  readonly moveX: number;
  /** −1 to 1, +z south (the yard's down). */
  readonly moveZ: number;
  readonly fire: boolean;
}

export const NO_INTENT: PlayerIntent = { moveX: 0, moveZ: 0, fire: false };

/** Deterministic 32-bit RNG, so a contact can be replayed from its seed. */
export const seededRng = (seed: number): Rng => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const DESIGN = sampleUnitById("marine-squad");
const FALLBACK: UnitDesign = {
  id: "marine-squad",
  name: "Marine Squad",
  class: "infantry",
  mass: 6,
  speedKph: 1,
  armourTypeId: "light",
  armour: { front: 2, side: 2, rear: 1 },
  weapons: [{ weaponId: RIFLE_ID, count: 3 }],
  transport: 1,
  defence: {
    front: { rating: 2, integrity: 1 },
    side: { rating: 2, integrity: 1 },
    rear: { rating: 1, integrity: 1 },
  },
  arcs: ["front", "side", "rear"],
  criticals: [],
  traits: [],
  crew: 1,
} as unknown as UnitDesign;

const standDesign = (): UnitDesign => DESIGN ?? FALLBACK;

const BLANK_DEFENCE: Defence = { rating: 1, integrity: 1 };

const defenceOfDesign = (design: UnitDesign): GroundDefence => ({
  front: design.defence.front ?? BLANK_DEFENCE,
  side: design.defence.side ?? BLANK_DEFENCE,
  rear: design.defence.rear ?? BLANK_DEFENCE,
});

/** One stand as a battle hands it over: who it is, how many troopers, how much ammunition, and what it carries. */
export interface StandSetup {
  readonly unitId: string;
  readonly name: string;
  readonly troopers: number;
  readonly rounds: number;
  readonly weaponId?: string;
  readonly defence?: GroundDefence;
}

export interface MissionSetup {
  readonly blue?: StandSetup;
  readonly red?: StandSetup;
}

const setupDesign = (setup: StandSetup | undefined): UnitDesign => {
  const base = standDesign();
  if (setup === undefined) return base;
  const known = sampleUnitById(setup.unitId);
  // A saved design the table has but the sample data does not still has to keep its own id: the result is keyed by it.
  return known === undefined ? { ...base, id: setup.unitId } : known;
};

export const createMission = (seed: number, setup: MissionSetup = {}): MissionState => {
  const stand = (
    side: "blue" | "red",
    given: StandSetup | undefined,
    fallbackName: string,
    x: number,
    z: number,
    headingDeg: number,
  ): StandState => {
    const design = setupDesign(given);
    const defence = given?.defence ?? defenceOfDesign(design);
    const troopers = Math.max(0, given?.troopers ?? STAND_TROOPERS);
    const rounds = Math.max(0, given?.rounds ?? ROUNDS_PER_STAND);
    return {
      side,
      name: given?.name ?? fallbackName,
      design,
      defence,
      baseDefence: defence,
      x,
      z,
      headingDeg,
      troopers,
      rounds,
      startTroopers: troopers,
      startRounds: rounds,
      weaponId: given?.weaponId ?? RIFLE_ID,
      cooldown: 0,
    };
  };
  const blue = stand("blue", setup.blue, "Marine Squad", OBJECTIVE.x - 90, OBJECTIVE.z + 130, -60);
  const red = stand("red", setup.red, "Red Fireteam", OBJECTIVE.x + 80, OBJECTIVE.z - 120, 120);
  return {
    seed,
    seconds: 0,
    blue,
    red,
    heldBy: "none",
    heldSeconds: 0,
    log: ["Contact: the yard is hot. Hold the marker."],
    over: false,
  };
};

const distance = (a: { x: number; z: number }, b: { x: number; z: number }): number =>
  Math.hypot(a.x - b.x, a.z - b.z);

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

/** The arc a stand presents to a shooter: front within 60°, rear beyond 120°, side between. */
export const presentedArc = (headingDeg: number, from: { x: number; z: number }, to: { x: number; z: number }): Arc => {
  const bearing = (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;
  const diff = Math.abs(((bearing - headingDeg + 540) % 360) - 180);
  if (diff <= 60) return "front";
  if (diff >= 120) return "rear";
  return "side";
};

const segmentsCross = (
  a: { x: number; z: number },
  b: { x: number; z: number },
  wall: CoverWall,
): boolean => {
  const p = { x: wall.x1, z: wall.z1 };
  const q = { x: wall.x2, z: wall.z2 };
  const r = { x: b.x - a.x, z: b.z - a.z };
  const s = { x: q.x - p.x, z: q.z - p.z };
  const denom = r.x * s.z - r.z * s.x;
  if (Math.abs(denom) < 1e-9) return false;
  const t = ((p.x - a.x) * s.z - (p.z - a.z) * s.x) / denom;
  const u = ((p.x - a.x) * r.z - (p.z - a.z) * r.x) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
};

/** True when a wall stands between the two points. */
export const blockedByCover = (from: { x: number; z: number }, to: { x: number; z: number }): boolean =>
  COVER_WALLS.some((wall) => segmentsCross(from, to, wall));

/** Light cover for hugging a wall: the table's +2 when the shot crosses the wall's line is the sight map's job. */
export const coverAt = (point: { x: number; z: number }): number => {
  const near = COVER_WALLS.some((wall) => {
    const mid = { x: (wall.x1 + wall.x2) / 2, z: (wall.z1 + wall.z2) / 2 };
    return distance(point, mid) < 30;
  });
  return near ? 2 : 0;
};

const newState = (state: MissionState, patch: Partial<MissionState>): MissionState => ({
  ...state,
  ...patch,
});

const spend = (stand: StandState, patch: Partial<StandState>): StandState => ({ ...stand, ...patch });

export interface ShotReport {
  readonly state: MissionState;
  readonly fired: boolean;
  readonly hit: boolean;
  readonly penetrated: boolean;
  readonly reason?: string;
}

/**
 * One burst. A shot is refused with a reason when the line is blocked, the weapon is empty, the target is down or the
 * interval has not elapsed — the same refusals the table makes, said out loud.
 */
export const fireAt = (
  state: MissionState,
  shooter: Side,
  rng: Rng,
): ShotReport => {
  const from = shooter === "blue" ? state.blue : state.red;
  const to = shooter === "blue" ? state.red : state.blue;
  if (state.over) return { state, fired: false, hit: false, penetrated: false, reason: "The contact is over." };
  if (from.troopers <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "No troopers left to fire." };
  if (to.troopers <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "The target is down." };
  if (from.rounds <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "Ammunition exhausted." };
  if (from.cooldown > 0) return { state, fired: false, hit: false, penetrated: false, reason: "The weapon is still cooling." };
  if (blockedByCover(from, to)) {
    return { state, fired: false, hit: false, penetrated: false, reason: "The wall blocks the shot." };
  }

  const rangeKm = distance(from, to) / 1000;
  if (bandFor(rangeKm, "ground") === "extreme" && rangeKm > 1) {
    return { state, fired: false, hit: false, penetrated: false, reason: "Out of range." };
  }

  const facing = presentedArc(to.headingDeg, to, from);
  const target: UnitDesign = { ...to.design, defence: { ...to.design.defence, ...to.defence } };
  const burst = fireBurst({
    weaponId: from.weaponId,
    attackerGunnery: shooter === "blue" ? GUNNERY : RED_GUNNERY,
    distanceKm: rangeKm,
    environment: "ground",
    target,
    facing,
    cover: coverAt(to),
    rng,
  });

  const spent = Math.min(from.rounds, burst.rounds);
  const shooterAfter = spend(from, {
    rounds: from.rounds - spent,
    cooldown: shooter === "blue" ? FIRE_INTERVAL_S : RED_FIRE_INTERVAL_S,
  });
  const result = burst.result;

  if (result === undefined) {
    const next = newState(state, shooter === "blue" ? { blue: shooterAfter } : { red: shooterAfter });
    return { state: next, fired: true, hit: false, penetrated: false, reason: "That arc is not on the sheet." };
  }

  let targetAfter = to;
  const hit = result.hit;
  let penetrated = false;
  if (hit) {
    // A non-penetrating hit is armour stress: the rating drops exactly as the sheet's stepper writes it.
    const stressed = result.defenceAfter;
    const defence = { ...to.defence, [facing]: stressed };
    if (result.penetrated) {
      penetrated = true;
      const lost = Math.min(to.troopers, result.damage);
      targetAfter = spend(to, { troopers: to.troopers - lost, defence, headingDeg: to.headingDeg });
    } else {
      targetAfter = spend(to, { defence });
    }
  }

  const note = !hit
    ? `${shooter === "blue" ? "Blue" : "Red"} burst misses (${String(result.targetNumber)} to hit).`
    : penetrated
      ? `${shooter === "blue" ? "Blue" : "Red"} burst penetrates the ${facing} arc for ${String(result.damage)}.`
      : `${shooter === "blue" ? "Blue" : "Red"} burst hits the ${facing} arc; the plate holds.`;

  const log = [note, ...state.log].slice(0, 30);
  const next = newState(state, {
    ...(shooter === "blue"
      ? { blue: shooterAfter, red: targetAfter }
      : { red: shooterAfter, blue: targetAfter }),
    log,
  });
  return { state: next, fired: true, hit, penetrated };
};

/** A stand's heading follows the way it moved, so the arc it presents is the arc the geometry implies. */
const headingTo = (from: { x: number; z: number }, to: { x: number; z: number }): number =>
  (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;

const moveStand = (stand: StandState, x: number, z: number, speed: number, dt: number): StandState => {
  const dx = x - stand.x;
  const dz = z - stand.z;
  const length = Math.hypot(dx, dz);
  if (length < 1e-6) return stand;
  const step = Math.min(length, speed * dt);
  return {
    ...stand,
    x: stand.x + (dx / length) * step,
    z: stand.z + (dz / length) * step,
    headingDeg: headingTo(stand, { x, z }),
  };
};

const holding = (stand: StandState): boolean =>
  stand.troopers > 0 && distance(stand, OBJECTIVE) <= OBJECTIVE_RADIUS_M;

/**
 * Advance the contact by `dt` seconds. The player's stand takes the intent; the red fireteam walks the marker and
 * fires when it has a shot. Everything is a pure function of the previous state, the intent and the seed's stream, so
 * two runs of the same seed are identical.
 */
export const advance = (
  state: MissionState,
  intent: PlayerIntent,
  dt: number,
  rng: Rng = seededRng(state.seed + Math.floor(state.seconds * 1000)),
): MissionState => {
  if (state.over) return state;
  const seconds = state.seconds + dt;

  let blue = state.blue;
  let red = state.red;
  let log = state.log;
  const cooldownBlue = Math.max(0, blue.cooldown - dt);
  const cooldownRed = Math.max(0, red.cooldown - dt);

  // Blue moves as the player asks, clamped to the yard.
  const moveLength = Math.hypot(intent.moveX, intent.moveZ);
  if (moveLength > 0.01 && blue.troopers > 0) {
    const target = {
      x: clamp(blue.x + (intent.moveX / moveLength) * 40, 8, YARD_M - 8),
      z: clamp(blue.z + (intent.moveZ / moveLength) * 40, 8, YARD_M - 8),
    };
    blue = moveStand(blue, target.x, target.z, PLAYER_SPEED_MPS, dt);
  }
  blue = spend(blue, { cooldown: cooldownBlue });

  // Red walks at the marker, then reacts.
  if (red.troopers > 0) {
    red = moveStand(red, OBJECTIVE.x, OBJECTIVE.z, BOT_SPEED_MPS, dt);
    red = spend(red, { cooldown: cooldownRed });
  }

  let next = newState(state, { seconds, blue, red, log });

  if (intent.fire) {
    const shot = fireAt(next, "blue", rng);
    if (shot.fired) {
      next = shot.state;
      log = next.log;
    } else if (shot.reason !== undefined && shot.reason !== "The weapon is still cooling.") {
      log = [shot.reason, ...log].slice(0, 30);
      next = newState(next, { log });
    }
  }

  // The red fireteam shoots on its own clock, and only when it has a clear line.
  if (next.red.cooldown <= 0 && next.red.troopers > 0 && next.blue.troopers > 0) {
    const shot = fireAt(next, "red", rng);
    if (shot.fired) next = shot.state;
  }

  const blueHolds = holding(next.blue);
  const redHolds = holding(next.red);
  const heldBy: Side | "none" = blueHolds ? "blue" : redHolds ? "red" : "none";
  const heldSeconds =
    heldBy !== "none" && heldBy === next.heldBy ? next.heldSeconds + dt : heldBy === "none" ? 0 : dt;

  const blueDown = next.blue.troopers <= 0;
  const redDown = next.red.troopers <= 0;
  const heldHome = heldSeconds >= HOLD_SECONDS;

  let winner: Winner | undefined;
  let over = false;
  if (blueDown && !redDown) {
    winner = "red";
    over = true;
  } else if (redDown && !blueDown) {
    winner = "blue";
    over = true;
  } else if (heldHome && heldBy !== "none") {
    winner = heldBy;
    over = true;
  } else if (seconds >= MISSION_SECONDS) {
    winner = heldBy === "none" ? "draw" : heldBy;
    over = true;
  }

  return newState(next, {
    heldBy,
    heldSeconds,
    over,
    ...(winner === undefined ? {} : { winner }),
    ...(over && winner !== undefined
      ? { log: [`Contact ends: ${winner === "draw" ? "nobody holds the marker" : `${winner} holds`}.`, ...log].slice(0, 30) }
      : {}),
  });
};

export interface ResultMeta {
  readonly battleId: string;
  readonly hex: string;
  readonly scenarioId?: string;
}

/** The hand-off object: the same schema Tacticalis accepts, built from the state, never from a second damage model. */
export const resultOf = (state: MissionState, meta: ResultMeta): ContactResult => {
  const stands = [state.blue, state.red];
  // Every stand reports against what it was issued with: both sides' losses and armour are the battle's business.
  const damage = stands.flatMap((stand) =>
    (["front", "side", "rear"] as const).flatMap((arc) => {
      const before = stand.baseDefence[arc];
      const after = stand.defence[arc];
      if (before === undefined || after === undefined) return [];
      if (after.rating === before.rating && after.integrity === before.integrity) return [];
      return [
        {
          unitId: stand.design.id,
          arc,
          rating: after.rating,
          integrity: after.integrity,
          criticals: [],
          destroyed: stand.troopers <= 0,
        },
      ];
    }),
  );

  return {
    version: CONTACT_VERSION,
    kind: "contact-result",
    battleId: meta.battleId,
    ...(meta.scenarioId === undefined ? {} : { scenarioId: meta.scenarioId }),
    hex: meta.hex,
    seed: state.seed,
    durationSeconds: Math.round(state.seconds),
    casualties: stands.map((stand) => ({
      unitId: stand.design.id,
      troopersLost: Math.max(0, stand.startTroopers - stand.troopers),
      troopersLeft: stand.troopers,
    })),
    damage,
    ammo: stands.flatMap((stand) => {
      const spent = stand.startRounds - stand.rounds;
      return spent > 0
        ? [{ unitId: stand.design.id, weaponId: stand.weaponId, rounds: spent }]
        : [];
    }),
    objectives: [{ id: "hold", held: state.heldBy === "blue" }],
    winner: state.winner === "red" ? "red" : "blue",
    notes: state.log.slice(0, 6),
  };
};
