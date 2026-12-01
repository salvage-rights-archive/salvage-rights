// The hand-off contract between Tacticalis and the first-person layer. A contact is what the table already knows;
// a result is what the fight did to it. Both are plain JSON with a version, and a result is only accepted when it
// names the battle and seed the contact was issued with — that check is the whole integrity story, and it is enough
// for a table aid.
import type { StarClassId, TerrainId } from "../data/terrain";
import type { CriticalEffect } from "../rules/combat";
import type { MoraleState } from "../rules/morale";
import type { Defence, Environment, Side, UnitDesign } from "../rules/types";

export const CONTACT_VERSION = 1;

/** One stand as the fight receives it: the saved design verbatim, plus the counters the table has marked. */
export interface ContactStand {
  readonly unitId: string;
  readonly design: UnitDesign;
  readonly defence: Readonly<Record<string, Defence>>;
  readonly counters: {
    readonly battery: number;
    readonly ammo: Readonly<Record<string, number>>;
  };
  readonly morale: MoraleState;
  readonly heading?: number;
  readonly altitude?: number;
  /** Troopers in an infantry stand; absent for anything with a hull. */
  readonly troopers?: number;
}

export interface ContactObjectiveLine {
  readonly id: string;
  readonly text: string;
}

export interface Contact {
  readonly version: number;
  readonly kind: "contact";
  readonly battleId: string;
  readonly scenarioId?: string;
  readonly turn: number;
  readonly hexKm: number;
  readonly contact: {
    readonly hex: string;
    readonly radiusKm: number;
    readonly environment: Environment;
    readonly terrainId: TerrainId;
    readonly starClass: StarClassId;
    readonly timeOfDay: "day" | "dusk" | "night";
  };
  readonly blue: readonly ContactStand[];
  readonly red: readonly ContactStand[];
  readonly objectives: readonly ContactObjectiveLine[];
  readonly seed: number;
}

export interface ContactDamage {
  readonly unitId: string;
  readonly arc: string;
  readonly rating: number;
  readonly integrity: number;
  readonly criticals: readonly CriticalEffect[];
  readonly destroyed: boolean;
}

export interface ContactCasualty {
  readonly unitId: string;
  readonly troopersLost: number;
  readonly troopersLeft: number;
}

export interface ContactAmmoSpend {
  readonly unitId: string;
  readonly weaponId: string;
  readonly rounds: number;
}

export interface ContactObjectiveResult {
  readonly id: string;
  readonly held: boolean;
}

export interface ContactResult {
  readonly version: number;
  readonly kind: "contact-result";
  readonly battleId: string;
  readonly hex: string;
  readonly seed: number;
  readonly durationSeconds: number;
  readonly casualties: readonly ContactCasualty[];
  readonly damage: readonly ContactDamage[];
  readonly ammo: readonly ContactAmmoSpend[];
  readonly objectives: readonly ContactObjectiveResult[];
  readonly winner: Side;
  readonly notes: readonly string[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isString = (value: unknown): value is string => typeof value === "string";

const isCritical = (value: unknown): value is CriticalEffect =>
  value === "weapon" ||
  value === "mobility" ||
  value === "sensors" ||
  value === "power" ||
  value === "crew" ||
  value === "catastrophic";

const isStand = (value: unknown): value is ContactStand => {
  if (!isRecord(value)) return false;
  if (!isString(value.unitId) || typeof value.design !== "object" || value.design === null)
    return false;
  if (!isRecord(value.defence) || !isRecord(value.counters)) return false;
  return isNumber(value.counters.battery);
};

export const isContact = (value: unknown): value is Contact => {
  if (!isRecord(value)) return false;
  if (value.version !== CONTACT_VERSION || value.kind !== "contact") return false;
  if (!isString(value.battleId) || !isNumber(value.turn) || !isNumber(value.seed))
    return false;
  if (!isRecord(value.contact) || !isString(value.contact.hex)) return false;
  if (!Array.isArray(value.blue) || !value.blue.every(isStand)) return false;
  if (!Array.isArray(value.red) || !value.red.every(isStand)) return false;
  return Array.isArray(value.objectives);
};

export const isContactResult = (value: unknown): value is ContactResult => {
  if (!isRecord(value)) return false;
  if (value.version !== CONTACT_VERSION || value.kind !== "contact-result")
    return false;
  if (!isString(value.battleId) || !isNumber(value.seed) || !isString(value.hex))
    return false;
  if (value.winner !== "blue" && value.winner !== "red") return false;
  if (!Array.isArray(value.casualties) || !Array.isArray(value.ammo)) return false;
  if (!Array.isArray(value.objectives)) return false;
  if (!Array.isArray(value.notes)) return false;
  if (!Array.isArray(value.damage)) return false;
  return value.damage.every((hit) => {
    if (!isRecord(hit)) return false;
    return (
      isString(hit.unitId) &&
      isString(hit.arc) &&
      isNumber(hit.rating) &&
      isNumber(hit.integrity) &&
      typeof hit.destroyed === "boolean" &&
      Array.isArray(hit.criticals) &&
      hit.criticals.every(isCritical)
    );
  });
};

export const parseContact = (text: string): Contact | undefined => {
  try {
    const value: unknown = JSON.parse(text);
    return isContact(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

export const parseContactResult = (text: string): ContactResult | undefined => {
  try {
    const value: unknown = JSON.parse(text);
    return isContactResult(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

/** A result belongs to the contact it answers only when the battle, the hex and the seed all match. */
export const contactMatches = (
  contact: Contact,
  result: ContactResult,
): boolean =>
  contact.battleId === result.battleId &&
  contact.contact.hex === result.hex &&
  contact.seed === result.seed &&
  contact.version === result.version;
