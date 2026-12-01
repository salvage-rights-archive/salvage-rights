// The issuing half of the hand-off. Tacticalis turns its record into the contact the first-person layer receives, and
// turns a contact back into the mission the yard plays. Both directions are pure and take only what the record says:
// no second roster, no second damage model, and no number that the battle did not already carry.
import {
  CONTACT_VERSION,
  type Contact,
  type ContactStand,
} from "../contact/contract";
import {
  ROUNDS_PER_STAND,
  STAND_TROOPERS,
  YARD_M,
  type GroundDefence,
  type MissionSetup,
  type StandSetup,
} from "../contact/mission";
import { scenarioById } from "../data/scenarios";
import type { StarClassId, TerrainId } from "../data/terrain";
import type { PlayUnit } from "../data/counters";
import type { Defence, Side, UnitDesign } from "../rules/types";
import { hexDistance, hexLabel } from "../rules/hex";
import type { PlayState } from "./storage";

const GROUND_ARCS = ["front", "side", "rear"] as const;

/** Half the yard, in kilometres: the radius a contact covers on the battle map. */
export const CONTACT_RADIUS_KM = YARD_M / 1000 / 2;

const BLANK: Defence = { rating: 1, integrity: 1 };

export interface IssueOptions {
  readonly battleId: string;
  readonly hex: string;
  readonly seed: number;
  /** Resolves a play record's unit id to the design the table is using. */
  readonly designs: (unitId: string) => UnitDesign | undefined;
  readonly timeOfDay?: "day" | "dusk" | "night";
}

const groundDefence = (defence: Readonly<Record<string, Defence>>): GroundDefence => ({
  front: defence.front ?? BLANK,
  side: defence.side ?? BLANK,
  rear: defence.rear ?? BLANK,
});

const firstAmmo = (
  ammo: Readonly<Record<string, number>>,
): readonly [string, number] | undefined => {
  for (const entry of Object.entries(ammo)) return entry;
  return undefined;
};

const standFor = (
  unitId: string,
  track: PlayUnit,
  design: UnitDesign,
): ContactStand => ({
  unitId,
  design,
  defence: track.defence,
  counters: { battery: track.counters.battery, ammo: track.counters.ammo },
  morale: track.morale,
  troopers: STAND_TROOPERS,
  ...(track.heading === undefined ? {} : { heading: track.heading }),
  ...(track.altitude === undefined ? {} : { altitude: track.altitude }),
});

/**
 * A contact for the hex the table is standing on. Every unit in the record goes in on its own side; the caller decides
 * which hex the fight is about, because only the player knows which hex was contested.
 */
export const contactForBattle = (
  play: PlayState,
  options: IssueOptions,
): Contact | undefined => {
  const blue: ContactStand[] = [];
  const red: ContactStand[] = [];
  for (const [unitId, track] of Object.entries(play.units)) {
    const design = options.designs(unitId);
    if (design === undefined) continue;
    const side: Side = play.sides?.[unitId] ?? "blue";
    (side === "red" ? red : blue).push(standFor(unitId, track, design));
  }
  if (blue.length === 0 && red.length === 0) return undefined;

  const scenario = play.scenarioId === undefined ? undefined : scenarioById(play.scenarioId);
  return {
    version: CONTACT_VERSION,
    kind: "contact",
    battleId: options.battleId,
    ...(scenario === undefined ? {} : { scenarioId: scenario.id }),
    turn: play.turn,
    hexKm: scenario?.hexKm ?? 1,
    contact: {
      hex: options.hex,
      radiusKm: CONTACT_RADIUS_KM,
      environment: scenario?.environment ?? "ground",
      terrainId: play.terrainId as TerrainId,
      starClass: play.starClass as StarClassId,
      timeOfDay: options.timeOfDay ?? "day",
    },
    blue,
    red,
    objectives: scenario?.objectives ?? [],
    seed: options.seed,
  };
};

const standSetup = (stand: ContactStand | undefined): StandSetup | undefined => {
  if (stand === undefined) return undefined;
  const ammo = firstAmmo(stand.counters.ammo);
  return {
    unitId: stand.unitId,
    name: stand.design.name,
    troopers: Math.max(0, stand.troopers ?? STAND_TROOPERS),
    rounds: Math.max(0, ammo?.[1] ?? ROUNDS_PER_STAND),
    ...(ammo === undefined ? {} : { weaponId: ammo[0] }),
    defence: groundDefence(stand.defence),
  };
};

export interface MissionForContact {
  readonly battleId: string;
  readonly hex: string;
  readonly seed: number;
  readonly setup: MissionSetup;
}

/** What the yard needs to play a received contact: its identity, its seed and the two stands' own counters. */
export const missionForContact = (contact: Contact): MissionForContact => ({
  battleId: contact.battleId,
  hex: contact.contact.hex,
  seed: contact.seed,
  setup: {
    ...(contact.blue[0] === undefined ? {} : { blue: standSetup(contact.blue[0]) }),
    ...(contact.red[0] === undefined ? {} : { red: standSetup(contact.red[0]) }),
  },
});

/** Rounds in a stand's bin, for the page's strength line. */
export const roundsOf = (stand: ContactStand): number =>
  firstAmmo(stand.counters.ammo)?.[1] ?? ROUNDS_PER_STAND;

export const GROUND_ARC_LIST = GROUND_ARCS;

/**
 * The contact prompt: an enemy a hex away from the active unit is the case Tacticalis has no procedure for, so the
 * console offers the hand-off. Pure, and it names the hex so the prompt can be checked against the map.
 */
export interface ContactPrompt {
  readonly attackerId: string;
  readonly enemyId: string;
  readonly hex: string;
}

export const contactPrompt = (play: PlayState): ContactPrompt | undefined => {
  const attackerId = play.activeUnitId;
  if (attackerId === undefined) return undefined;
  const mine = play.units[attackerId]?.position;
  if (mine === undefined) return undefined;
  const mineSide = play.sides?.[attackerId] ?? "blue";
  for (const [unitId, track] of Object.entries(play.units)) {
    if (unitId === attackerId || track.position === undefined) continue;
    if ((play.sides?.[unitId] ?? "blue") === mineSide) continue;
    if (hexDistance(track.position, mine) <= 1) {
      return { attackerId, enemyId: unitId, hex: hexLabel(track.position) };
    }
  }
  return undefined;
};
