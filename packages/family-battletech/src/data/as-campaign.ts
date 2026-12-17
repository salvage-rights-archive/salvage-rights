// The figures of the Alpha Strike campaign rules: "Expanded Repair and Salvage Rules", Alpha Strike Companion pp. 168-179, with its errata
// v1.6. Numbers only, with labels in our own words; what they do is in rules/as-campaign.ts.

export type AffiliationId = "clan" | "inner-sphere" | "comstar" | "star-league" | "periphery" | "mercenary" | "pirate";

/** General affiliations and what each multiplies the starting support by (p. 169). `with`: the only others it may be combined with. */
export const AFFILIATIONS: readonly { id: AffiliationId; name: string; times: number; with: readonly AffiliationId[] }[] = [
  { id: "inner-sphere", name: "Inner Sphere", times: 1, with: ["clan", "comstar", "star-league", "periphery", "mercenary", "pirate"] },
  { id: "clan", name: "Clan", times: 1.25, with: ["inner-sphere"] },
  { id: "comstar", name: "ComStar or Word of Blake", times: 1.5, with: ["inner-sphere", "mercenary"] },
  { id: "star-league", name: "Star League", times: 2, with: ["inner-sphere", "periphery", "mercenary"] },
  { id: "periphery", name: "Periphery state", times: 0.75, with: ["inner-sphere", "star-league", "mercenary", "pirate"] },
  { id: "mercenary", name: "Mercenary", times: 0.5, with: ["inner-sphere", "comstar", "star-league", "periphery"] },
  { id: "pirate", name: "Pirate or independent world", times: 0.25, with: ["inner-sphere", "periphery"] },
];

/** What the starting support is multiplied by for the force's average Skill, 0 to 7 (p. 169). */
export const SUPPORT_BY_SKILL = [3, 2, 1.5, 1.25, 1, 0.5, 0.25, 0.1] as const;

/** What an experience rating adds to the Campaign Initiative, by average Skill 0 to 7 (p. 172). */
export const INITIATIVE_BY_SKILL = [3, 3, 2, 1, 0, -1, -2, -3] as const;

/** Who looks after a unit's people: one row of the healing, hiring and advancement tables. */
export type CrewKind = "pilot" | "proto" | "ba" | "ci" | "vehicle" | "dropship" | "jumpship" | "warship" | "station" | "mobile";

interface TypeRow {
  /** Starting SP (p. 169). */
  start: number;
  /** Added to the crew's diagnostic roll target (p. 173). */
  diagnostic: number;
  /** Base scrap SP (p. 178) and purchase SP (p. 178); `bySize` multiplies both by the Size class, `clan` doubles the scrap of a Clan design. */
  scrap: number;
  buy: number;
  bySize?: true;
  clan?: true;
  crew: CrewKind;
  /** Armor and structure repairs: SP a point, roll modifier, hours a point (p. 175). */
  armor: readonly [number, number, number];
  structure: readonly [number, number, number];
}

const MECH = { armor: [10, -2, 2], structure: [20, 1, 2] } as const;
const DROP = { armor: [20, -2, 2], structure: [20, 1, 2] } as const;
const JUMP = { armor: [40, -2, 4], structure: [40, 2, 4] } as const;
const OTHER = { armor: [5, -2, 1], structure: [10, 2, 1] } as const;

/** By unit type code. A building is not in the book's tables, so it has no row here and stays out of campaigns. */
export const CAMPAIGN_TYPES: Readonly<Record<string, TypeRow>> = {
  BM: { start: 1000, diagnostic: -2, scrap: 250, buy: 500, bySize: true, clan: true, crew: "pilot", ...MECH },
  IM: { start: 500, diagnostic: -1, scrap: 125, buy: 250, bySize: true, crew: "pilot", ...MECH },
  PM: { start: 750, diagnostic: 2, scrap: 200, buy: 375, crew: "proto", armor: [25, -2, 2], structure: [25, 0, 2] },
  CV: { start: 400, diagnostic: 0, scrap: 100, buy: 200, bySize: true, clan: true, crew: "vehicle", ...OTHER },
  SV: { start: 200, diagnostic: 2, scrap: 50, buy: 100, bySize: true, crew: "vehicle", ...OTHER },
  BA: { start: 200, diagnostic: 3, scrap: 50, buy: 100, crew: "ba", armor: [3, -2, 1], structure: [50, 2, 5] },
  CI: { start: 100, diagnostic: 5, scrap: 100, buy: 0, crew: "ci", ...OTHER },
  AF: { start: 1000, diagnostic: 1, scrap: 250, buy: 500, bySize: true, clan: true, crew: "pilot", ...MECH },
  CF: { start: 500, diagnostic: 1, scrap: 125, buy: 250, bySize: true, crew: "pilot", ...MECH },
  SC: { start: 1500, diagnostic: 1, scrap: 375, buy: 750, crew: "vehicle", ...DROP },
  DS: { start: 10000, diagnostic: 1, scrap: 2500, buy: 50000, clan: true, crew: "dropship", ...DROP },
  DA: { start: 10000, diagnostic: 1, scrap: 2500, buy: 50000, clan: true, crew: "dropship", ...DROP },
  JS: { start: 50000, diagnostic: 1, scrap: 12500, buy: 200000, crew: "jumpship", ...JUMP },
  SS: { start: 50000, diagnostic: 1, scrap: 12500, buy: 200000, crew: "station", ...JUMP },
  WS: { start: 100000, diagnostic: 1, scrap: 25000, buy: 500000, crew: "warship", ...JUMP },
  MS: { start: 30000, diagnostic: 0, scrap: 7500, buy: 50000, crew: "mobile", ...OTHER },
};

/** Healing (p. 176): SP, what the SP is counted by, the roll modifier, man-hours and days of recovery. Hiring and one step of Skill (pp. 178-179). */
export const CREWS: Readonly<Record<CrewKind, { name: string; heal: number; per: "unit" | "crew" | "structure" | "damage"; modifier: number; hours: number; days: number; hire: number; advance: number }>> = {
  pilot: { name: "MechWarrior or fighter pilot", heal: 10, per: "unit", modifier: 0, hours: 8, days: 2, hire: 30, advance: 200 },
  // The healing table has no ProtoMech row: we read its pilot as any other pilot.
  proto: { name: "ProtoMech pilot", heal: 10, per: "unit", modifier: 0, hours: 8, days: 2, hire: 500, advance: 400 },
  ba: { name: "Battle armor squad", heal: 10, per: "structure", modifier: -2, hours: 16, days: 3, hire: 25, advance: 800 },
  ci: { name: "Infantry unit", heal: 20, per: "damage", modifier: -1, hours: 24, days: 7, hire: 100, advance: 500 },
  vehicle: { name: "Vehicle or small craft crew", heal: 40, per: "crew", modifier: 1, hours: 24, days: 3, hire: 60, advance: 100 },
  dropship: { name: "DropShip crew", heal: 30, per: "crew", modifier: 2, hours: 30, days: 7, hire: 200, advance: 1000 },
  jumpship: { name: "JumpShip crew", heal: 30, per: "crew", modifier: 2, hours: 30, days: 7, hire: 200, advance: 1000 },
  warship: { name: "WarShip crew", heal: 40, per: "crew", modifier: 3, hours: 40, days: 7, hire: 2000, advance: 1000 },
  station: { name: "Space station crew", heal: 40, per: "crew", modifier: 3, hours: 40, days: 7, hire: 2000, advance: 1000 },
  // No hiring or advancement row of its own: we read it as the space station's crew.
  mobile: { name: "Mobile structure crew", heal: 25, per: "crew", modifier: 4, hours: 30, days: 7, hire: 2000, advance: 1000 },
};

/** Hiring a conventional infantry unit, by how it moves (p. 178). */
export const INFANTRY_HIRE = { foot: 100, motorized: 200, jump: 300 } as const;

/** Critical hits the play state keeps, and the ones only a large aerospace unit takes, which the player counts by hand (p. 175). */
export type HitId = "engine" | "fireControl" | "weapon" | "mp" | "thruster" | "fuel" | "door" | "docking" | "kfBoom" | "kfDrive";
export const HIT_REPAIRS: Readonly<Record<HitId, { name: string; sp: number; modifier: number; hours: number; ships?: true }>> = {
  engine: { name: "Engine Hit", sp: 30, modifier: 1, hours: 6 },
  fireControl: { name: "Fire Control Hit", sp: 30, modifier: 0, hours: 2.5 },
  weapon: { name: "Weapon Hit", sp: 30, modifier: 0, hours: 2 },
  mp: { name: "MP Hit or motive damage", sp: 20, modifier: -1, hours: 2 },
  thruster: { name: "Thruster Hit", sp: 30, modifier: -1, hours: 1.5 },
  fuel: { name: "Fuel Hit", sp: 10, modifier: -2, hours: 3 },
  door: { name: "Door Hit", sp: 20, modifier: -3, hours: 1, ships: true },
  docking: { name: "Docking Collar Hit", sp: 50, modifier: 3, hours: 2, ships: true },
  kfBoom: { name: "KF Boom Hit", sp: 40, modifier: -1, hours: 6, ships: true },
  kfDrive: { name: "KF Drive Hit", sp: 1000, modifier: 5, hours: 240, ships: true },
};
/** A capital weapon takes 3 hours a hit, not 2 (p. 175). */
export const CAPITAL_WEAPON_HOURS = 3;

export const REFUEL = { sp: 5, hours: 0.5 } as const;
export const REARM = { standard: { sp: 10, hours: 0.5 }, alternate: { sp: 50, hours: 0.5 } } as const;

/** What changes a repair: percent of SP, roll modifier, percent of time (p. 175). */
export const REPAIR_CONDITIONS = {
  omni: { name: "modular design (OMNI)", sp: 25, modifier: -2, time: -50 },
  mfb: { name: "a Mobile Field Base", sp: -25, modifier: -2, time: -50 },
  "easy-to-maintain": { name: "Easy to Maintain", sp: -10, modifier: -1, time: -20 },
  "modular-weapons": { name: "Modular Weapons", sp: -10, modifier: -1, time: -50 },
  "difficult-to-maintain": { name: "Difficult to Maintain", sp: 25, modifier: 1, time: 25 },
  "illegal-design": { name: "Illegal Design", sp: 100, modifier: 4, time: 100 },
  obsolete: { name: "Obsolete", sp: 50, modifier: 2, time: 50 },
} as const;

/** What changes a healing: percent of SP, roll modifier, percent of man-hours and of days (p. 176). */
export const HEAL_CONDITIONS = {
  mash: { name: "a MASH", sp: -50, modifier: -2, time: -25 },
  home: { name: "defending the home territory", sp: -25, modifier: -1, time: -10 },
  medicine: { name: "Clan or Star League medicine", sp: -50, modifier: -2, time: -25 },
} as const;

/** The special abilities that use ammunition (p. 176). The artillery family is matched by its letters. */
export const CONSUMABLES: readonly string[] = [
  "AMS", "AC", "BHJ", "BHJ2", "BHJ3", "FLK", "IATM", "INARC", "IF", "LRM", "MSL", "MDS", "CNARC", "SNARC", "SCR", "SRM", "MTAS", "BTAS", "TOR", "DJ", "HJ", "RAMS",
];
