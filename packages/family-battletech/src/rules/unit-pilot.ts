// The pilot a Classic unit is given: the Gunnery and Piloting the sheet's Warrior Data and the Battle Value calculator start from, and
// the name, if there is one. The Character to pilot page (rpg/) writes it from a MechWarrior RPG character; the sheet prints it and the
// calculator opens with its skills. Pure and lenient like the unit's other optional fields: what is not a pilot reads as none.

export interface UnitPilot {
  /** The pilot's name, as the player typed it. */
  name?: string;
  /** Gunnery and Piloting, whole numbers from 0 to 8 (the edge of the BV2 table). */
  gunnery: number;
  piloting: number;
  /** Where the figures came from, in words: "A Time of War, Gunnery/'Mech 4". Shown beside the skills. */
  from?: string;
  /** The saved RPG character the figures came from, where they came from one. */
  characterId?: string;
}

const isWhole = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 8;

export function isUnitPilot(v: unknown): v is UnitPilot {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  const r = v as Record<string, unknown>;
  return isWhole(r.gunnery) && isWhole(r.piloting) && (r.name === undefined || typeof r.name === "string") && (r.from === undefined || typeof r.from === "string") && (r.characterId === undefined || typeof r.characterId === "string");
}

/** A stored pilot with the shape, copied; anything else is no pilot. */
export function readUnitPilot(v: unknown): UnitPilot | undefined {
  return isUnitPilot(v) ? structuredClone(v) : undefined;
}
