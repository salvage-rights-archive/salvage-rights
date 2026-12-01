// P6: vehicles and air. A convoy raid along a two-kilometre road, driven from the lead Pronghorn's seat. The ground
// rules are the table's: a shot is `fireBurst` (that is, `resolveAttack`) against the target's arc. Flight is the one
// thing the table already has rules for — altitude bands and the vertical range `rules/space3d` adds — so a Saker at
// 210 m is harder to reach because the range is longer, not because a house rule says so.
//
// Speeds are scaled for a playable strip: 300 km/h across two kilometres is six seconds of screen, so the model keeps
// the ratio between the vehicles and shortens the clock, not the physics.
import { fireBurst } from "./aim";
import { seededRng, type Side, type Winner } from "./mission";
import { sampleUnitById } from "../rules/data";
import type { Rng } from "../rules/dice";
import { presentedArc } from "./mission";
import { altitudeLabel } from "../rules/space3d";
import type { Arc, Defence, UnitDesign } from "../rules/types";
import { CONTACT_VERSION, type ContactResult } from "./contract";

export const ROAD_M = 2000;
export const LANE_M = 7;
/** 72 km/h, in metres per second. */
export const PRONGHORN_MPS = 7.2;
/** A Saker's 300 km/h, scaled to a third so the raid lasts longer than a few frames. */
export const SAKER_MPS = 27;
export const MAX_ALTITUDE = 3;
export const RAIDER_FIRE_INTERVAL_S = 5;
export const PLAYER_FIRE_INTERVAL_S = 3;
export const GUNNERY = 4;
export const RAIDER_GUNNERY = 3;
export const RAID_SECONDS = 240;
export const ROUNDS_PER_VEHICLE = 240;
export const ALTITUDE_M = 70;
/** The Sakers hold fire beyond this range: a raid that opens at two kilometres is a coin toss, not a fight. */
export const RAIDER_ENGAGE_KM = 1.2;

export type GroundDefence = Readonly<Record<"front" | "side" | "rear", Defence>>;

export interface ConvoyVehicle {
  readonly id: string;
  readonly name: string;
  readonly side: Side;
  readonly kind: "vehicle" | "air";
  readonly design: UnitDesign;
  readonly defence: GroundDefence;
  readonly baseDefence: GroundDefence;
  readonly x: number;
  readonly z: number;
  readonly altitude: number;
  readonly speed: number;
  readonly weaponId: string;
  readonly rounds: number;
  readonly startRounds: number;
  readonly cooldown: number;
  readonly destroyed: boolean;
  /** 0–200 m of altitude, for the readout; the band is what the rules use. */
  readonly altitudeM: number;
}

export interface ConvoyState {
  readonly seed: number;
  readonly seconds: number;
  readonly convoy: readonly ConvoyVehicle[];
  readonly raiders: readonly ConvoyVehicle[];
  /** Which convoy vehicle the player is driving. */
  readonly seat: string;
  readonly log: readonly string[];
  readonly over: boolean;
  readonly winner?: Winner;
}

export interface ConvoyIntent {
  /** 0 to brake, 1 to run flat out. */
  readonly throttle: number;
  /** −1 to the left lane edge, 1 to the right. */
  readonly steer: number;
  /** −1 to descend a band, 1 to climb; only a flown seat answers to it. */
  readonly climb: number;
  readonly fire: boolean;
  /** Take a different seat in the convoy; the Saker escort is flyable, not just the lead APC. */
  readonly seat?: string;
}

export const NO_INTENT: ConvoyIntent = { throttle: 0, steer: 0, climb: 0, fire: false };

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

const BLANK: Defence = { rating: 1, integrity: 1 };

const defenceOf = (design: UnitDesign): GroundDefence => ({
  front: design.defence.front ?? BLANK,
  side: design.defence.side ?? BLANK,
  rear: design.defence.rear ?? BLANK,
});

const vehicle = (
  design: UnitDesign,
  side: Side,
  kind: "vehicle" | "air",
  x: number,
  z: number,
  altitude: number,
  speed: number,
): ConvoyVehicle => {
  const defence = defenceOf(design);
  return {
    id: `${design.id}-${side === "blue" ? "convoy" : "raider"}-${String(Math.round(x))}`,
    name: design.name,
    side,
    kind,
    design,
    defence,
    baseDefence: defence,
    x,
    z,
    altitude,
    speed,
    weaponId: design.weapons[0]?.weaponId ?? "light-autocannon",
    rounds: ROUNDS_PER_VEHICLE,
    startRounds: ROUNDS_PER_VEHICLE,
    cooldown: 0,
    destroyed: false,
    altitudeM: altitude * ALTITUDE_M,
  };
};

export const createConvoy = (seed: number): ConvoyState => {
  const apc = sampleUnitById("pronghorn")!;
  const vtol = sampleUnitById("saker")!;
  const convoy = [
    vehicle(apc, "blue", "vehicle", 20, 0, 0, PRONGHORN_MPS),
    vehicle(apc, "blue", "vehicle", -30, -2, 0, PRONGHORN_MPS),
    vehicle(apc, "blue", "vehicle", -80, 2, 0, PRONGHORN_MPS),
  ];
  const raiders = [
    vehicle(vtol, "red", "air", ROAD_M - 320, -4, 2, SAKER_MPS),
    vehicle(vtol, "red", "air", ROAD_M - 420, 5, 1, SAKER_MPS),
  ];
  // A Saker escort flies with the convoy, so the air half of P6 is flyable by the player as well as by the AI.
  const escort = vehicle(vtol, "blue", "air", 0, 0, 2, SAKER_MPS);
  convoy.push(escort);
  return {
    seed,
    seconds: 0,
    convoy,
    raiders,
    seat: convoy[0]!.id,
    log: ["Convoy rolling. Two Sakers on the ridge line."],
    over: false,
  };
};

export interface ConvoyShot {
  readonly state: ConvoyState;
  readonly fired: boolean;
  readonly hit: boolean;
  readonly penetrated: boolean;
  readonly reason?: string;
}

const nearest = (
  from: ConvoyVehicle,
  candidates: readonly ConvoyVehicle[],
): ConvoyVehicle | undefined =>
  candidates
    .filter((candidate) => !candidate.destroyed)
    .reduce<ConvoyVehicle | undefined>(
      (best, candidate) =>
        best === undefined ||
        Math.hypot(candidate.x - from.x, candidate.z - from.z) <
          Math.hypot(best.x - from.x, best.z - from.z)
          ? candidate
          : best,
      undefined,
    );

/**
 * Range in kilometres for the table: a Saker's altitude is range, not a modifier, so the shot's distance is the
 * hypotenuse of the ground gap and the height difference — the same shape `rules/space3d` uses for hexes.
 */
export const rangeTo = (from: ConvoyVehicle, to: ConvoyVehicle): number =>
  Math.hypot(
    Math.hypot(to.x - from.x, to.z - from.z) / 1000,
    Math.abs(to.altitudeM - from.altitudeM) / 1000,
  );

const shotAt = (
  state: ConvoyState,
  shooter: ConvoyVehicle,
  target: ConvoyVehicle,
  gunnery: number,
  rng: Rng,
  interval: number,
): ConvoyShot => {
  if (state.over) return { state, fired: false, hit: false, penetrated: false, reason: "The raid is over." };
  if (shooter.destroyed) return { state, fired: false, hit: false, penetrated: false, reason: "That vehicle is out." };
  if (target.destroyed) return { state, fired: false, hit: false, penetrated: false, reason: "The target is out." };
  if (shooter.rounds <= 0) return { state, fired: false, hit: false, penetrated: false, reason: "Ammunition exhausted." };
  if (shooter.cooldown > 0) return { state, fired: false, hit: false, penetrated: false, reason: "Still cooling." };

  // A vehicle presents its hull arcs; the table treats a Saker's heading the same way from the ground.
  const facing: Arc = presentedArc(0, { x: target.x, z: target.z }, { x: shooter.x, z: shooter.z });
  const targetDesign: UnitDesign = { ...target.design, defence: { ...target.design.defence, ...target.defence } };
  const burst = fireBurst({
    weaponId: shooter.weaponId,
    attackerGunnery: gunnery,
    distanceKm: rangeTo(shooter, target),
    environment: "ground",
    target: targetDesign,
    facing,
    cover: 0,
    rng,
  });
  const spent = Math.min(shooter.rounds, burst.rounds);
  const after: ConvoyVehicle = {
    ...shooter,
    rounds: shooter.rounds - spent,
    cooldown: interval,
  };
  const result = burst.result;
  let targetAfter = target;
  let penetrated = false;
  let hit = false;
  if (result !== undefined && result.hit) {
    hit = true;
    const defence = { ...target.defence, [facing]: result.defenceAfter };
    penetrated = result.penetrated;
    targetAfter = {
      ...target,
      defence,
      destroyed: result.destroyed || target.destroyed,
    };
  }
  const note =
    result === undefined
      ? "That arc is not on the sheet."
      : !hit
        ? `${shooter.name} misses ${target.name} (${String(result.targetNumber)} to hit).`
        : penetrated
          ? `${shooter.name} penetrates ${target.name}'s ${facing} arc for ${String(result.damage)}.`
          : `${shooter.name} hits ${target.name}'s ${facing} plate; it holds.`;
  const replace = (list: readonly ConvoyVehicle[]): readonly ConvoyVehicle[] =>
    list.map((entry) => (entry.id === shooter.id ? after : entry.id === target.id ? targetAfter : entry));
  const next: ConvoyState = {
    ...state,
    convoy: replace(state.convoy),
    raiders: replace(state.raiders),
    log: [note, ...state.log].slice(0, 30),
  };
  return { state: next, fired: true, hit, penetrated };
};

const driveConvoy = (state: ConvoyState, intent: ConvoyIntent, dt: number): readonly ConvoyVehicle[] =>
  state.convoy.map((entry) => {
    if (entry.destroyed) return entry;
    const seated = entry.id === state.seat;
    if (seated && entry.kind === "air") {
      // A flown Saker is the same aircraft the AI flies: altitude bands, and the speed the table gives it.
      const altitude = clamp(entry.altitude + clamp(intent.climb, -1, 1) * 1.5 * dt, 0, MAX_ALTITUDE);
      const speed = SAKER_MPS * clamp(intent.throttle, 0, 1);
      return {
        ...entry,
        x: clamp(entry.x + speed * dt, 0, ROAD_M + 200),
        z: clamp(intent.steer, -1, 1) * (LANE_M - 1.2),
        altitude,
        altitudeM: altitude * ALTITUDE_M,
        speed,
        cooldown: Math.max(0, entry.cooldown - dt),
      };
    }
    const speed = seated ? PRONGHORN_MPS * clamp(intent.throttle, 0, 1) : entry.speed * 0.85;
    const z = seated ? clamp(intent.steer, -1, 1) * (LANE_M - 1.2) : entry.z;
    return {
      ...entry,
      x: entry.x + speed * dt,
      z,
      speed,
      cooldown: Math.max(0, entry.cooldown - dt),
    };
  });

const moveRaiders = (state: ConvoyState, dt: number): readonly ConvoyVehicle[] =>
  state.raiders.map((raider) => {
    if (raider.destroyed) return raider;
    const prey = nearest(raider, state.convoy);
    if (prey === undefined) return raider;
    const dx = prey.x - raider.x;
    const dz = prey.z - raider.z;
    const gap = Math.hypot(dx, dz);
    // A Saker keeps its distance and strafes: it hovers where its laser reaches the convoy and slides sideways.
    const toward = gap > 260 ? 1 : gap < 180 ? -1 : 0;
    const step = SAKER_MPS * dt * 0.6;
    return {
      ...raider,
      x: raider.x + (gap === 0 ? 0 : (dx / gap) * step * toward),
      z: clamp(raider.z + (gap === 0 ? 0 : (dz / gap) * step * toward) + Math.sin(state.seconds + raider.z) * 0.4, -LANE_M, LANE_M),
      altitude: clamp(raider.altitude, 0, MAX_ALTITUDE),
      altitudeM: clamp(raider.altitude, 0, MAX_ALTITUDE) * ALTITUDE_M,
      cooldown: Math.max(0, raider.cooldown - dt),
    };
  });

export const advanceConvoy = (
  state: ConvoyState,
  intent: ConvoyIntent,
  dt: number,
  rng: Rng,
): ConvoyState => {
  if (state.over) return state;

  const seconds = state.seconds + dt;
  const wanted = intent.seat;
  const switching =
    wanted !== undefined && state.convoy.some((entry) => entry.id === wanted && !entry.destroyed)
      ? { seat: wanted }
      : {};
  let next: ConvoyState = {
    ...state,
    ...switching,
    seconds,
    convoy: driveConvoy({ ...state, ...switching }, intent, dt),
    raiders: moveRaiders(state, dt),
  };

  const seat = next.convoy.find((entry) => entry.id === next.seat);
  // Getting through is decided the moment the lead crosses the line: a Saker does not get a parting shot at a convoy
  // that is already past it.
  const arrived = next.convoy.find((entry) => entry.kind === "vehicle" && !entry.destroyed);
  if (arrived !== undefined && arrived.x >= ROAD_M) {
    return {
      ...next,
      over: true,
      winner: "blue",
      log: ["Raid ends: the convoy gets through.", ...next.log].slice(0, 30),
    };
  }
  if (intent.fire && seat !== undefined) {
    const target = nearest(seat, next.raiders);
    if (target !== undefined) {
      next = shotAt(next, seat, target, GUNNERY, rng, PLAYER_FIRE_INTERVAL_S).state;
    }
  }

  for (const raider of next.raiders) {
    if (raider.destroyed || raider.cooldown > 0) continue;
    const prey = nearest(raider, next.convoy);
    if (prey === undefined) break;
    if (rangeTo(raider, prey) > RAIDER_ENGAGE_KM) continue;
    next = shotAt(next, raider, prey, RAIDER_GUNNERY, rng, RAIDER_FIRE_INTERVAL_S).state;
  }

  // The convoy gets through when the lead APC does, whoever is flying the escort at the time.
  const lead = next.convoy.find((entry) => entry.kind === "vehicle");
  const raidersLeft = next.raiders.filter((entry) => !entry.destroyed).length;
  const winner: Winner | undefined =
    lead === undefined || lead.destroyed
      ? "red"
      : lead.x >= ROAD_M
        ? "blue"
        : raidersLeft === 0
          ? "blue"
          : seconds >= RAID_SECONDS
            ? "draw"
            : undefined;

  if (winner !== undefined) {
    next = {
      ...next,
      over: true,
      winner,
      log: [
        `Raid ends: ${winner === "blue" ? "the convoy gets through" : winner === "red" ? "the lead is lost" : "the clock runs out"}.`,
        ...next.log,
      ].slice(0, 30),
    };
  }
  return next;
};

export const convoyResultOf = (
  state: ConvoyState,
  meta: { battleId: string; hex: string },
): ContactResult => {
  const all = [...state.convoy, ...state.raiders];
  return {
    version: CONTACT_VERSION,
    kind: "contact-result",
    battleId: meta.battleId,
    hex: meta.hex,
    seed: state.seed,
    durationSeconds: Math.round(state.seconds),
    casualties: all.map((entry) => ({
      unitId: entry.design.id,
      troopersLost: entry.destroyed ? (entry.design.crew ?? 1) : 0,
      troopersLeft: entry.destroyed ? 0 : (entry.design.crew ?? 1),
    })),
    damage: all.flatMap((entry) =>
      (["front", "side", "rear"] as const).flatMap((arc) => {
        const before = entry.baseDefence[arc];
        const after = entry.defence[arc];
        if (before === undefined || after === undefined) return [];
        if (after.rating === before.rating && after.integrity === before.integrity) return [];
        return [
          {
            unitId: entry.design.id,
            arc: arc as Arc,
            rating: after.rating,
            integrity: after.integrity,
            criticals: [],
            destroyed: entry.destroyed,
          },
        ];
      }),
    ),
    ammo: all.flatMap((entry) => {
      const spent = entry.startRounds - entry.rounds;
      return spent > 0 ? [{ unitId: entry.design.id, weaponId: entry.weaponId, rounds: spent }] : [];
    }),
    objectives: [{ id: "convoy", held: state.winner === "blue" }],
    winner: state.winner === "red" ? "red" : "blue",
    notes: state.log.slice(0, 6),
  };
};

export const convoyRng = seededRng;
export const altitudeText = (vehicleEntry: ConvoyVehicle): string =>
  vehicleEntry.kind === "air"
    ? `${String(vehicleEntry.altitudeM)} m · band ${altitudeLabel(vehicleEntry.altitude)}`
    : "ground";
export type { Side, Winner };
