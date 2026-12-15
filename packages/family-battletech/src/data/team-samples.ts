// The Salvage Rights Archive Team's own transformable samples (data/fan-tro.ts): every figure the page prints, as a
// Classic unit for each mode, so the Fan TROs links open a real record in Classic and a converted card in Alpha Strike.
// The units are Fan-made level and never OFFICIAL. They are offered by the two current Classic editions.
import { CURRENT_EDITIONS } from "./editions";
import type { ReadyMadeDesign } from "./master-rules";
import type { PlacedItem, PrintedPlate } from "../rules/ready-made-mech";
import type { VehiclePlaced } from "./battletechnology-designs";

type Torso = "HD" | "CT" | "LT" | "RT";
type Armor = Readonly<Record<Torso | "LA" | "RA" | "LL" | "RL", PrintedPlate>>;

export const TEAM_SAMPLE_BOOK = "Salvage Rights Archive Team: Fan TROs";
export const TEAM_SAMPLE_CREDIT = "Salvage Rights Archive Team (Salvage Rights Archive Team: Fan TROs). Fan-made sample; never OFFICIAL.";

export interface TeamSampleBase {
  /** The Classic record id and the Alpha Strike preview id. */
  id: string;
  /** The entry in data/fan-tro.ts this variant belongs to. */
  unitId: string;
  /** The mode, where a unit has two records. */
  mode: string;
  name: string;
  chassis: string;
  model: string;
  tons: number;
  year: number;
  /** True where the sample has a built printable record sheet and the Fan TROs page links to it. */
  recordSheet?: true;
  /** A mode note printed in the record sheet's notes box (the class rules a player needs at the table). */
  sheetNote?: string;
}

export interface TeamMechSpec extends TeamSampleBase {
  family: "mech";
  configuration?: "biped" | "tripod";
  engine: number;
  gyro?: string;
  cockpit?: string;
  heatSinks: number;
  armorType?: string;
  armor: Armor;
  mounts: readonly PlacedItem[];
  jump: number;
}

export interface TeamVehicleSpec extends TeamSampleBase {
  family: "vehicle";
  motive: "tracked" | "wheeled" | "hover" | "vtol" | "wige" | "hydrofoil" | "submarine";
  cruise: number;
  engine: "standard" | "xl";
  turret: boolean;
  armorTons: number;
  armor: Readonly<Record<string, number>>;
  mounts: readonly VehiclePlaced[];
}

export interface TeamAeroSpec extends TeamSampleBase {
  family: "aero";
  unitType: "small-craft";
  shape?: "aerodyne" | "spheroid";
  use: "military" | "civilian";
  safeThrust: number;
  fuelTons: number;
  si: number;
  armorTons: number;
  armor: Readonly<Record<string, number>>;
  /** [arc, item id, amount] */
  mounts: readonly (readonly [string, string, number?])[];
}

export type TeamSampleSpec = TeamMechSpec | TeamVehicleSpec | TeamAeroSpec;

const GEAR = "conversion-gear-is";

export const TEAM_SAMPLES: readonly TeamSampleSpec[] = [
  // ---- Gabion GBN-2S: tracked emplacement vehicle, 80 tons ------------------------------------------------
  {
    family: "vehicle", id: "team-gabion-gbn-2s", unitId: "gabion-gbn-2s", mode: "", name: "Gabion GBN-2S", chassis: "Gabion", model: "GBN-2S",
    tons: 80, year: 3151, motive: "tracked", cruise: 4, engine: "xl", turret: true, armorTons: 18,
    armor: { f: 70, l: 50, r: 50, b: 40, t: 78 },
    mounts: [
      ["sniper-artillery-is", "t"], ["machine-gun-is", "f", undefined], ["machine-gun-is", "f", undefined], ["machine-gun-is", "b", undefined],
      ["ammo-sniper-artillery-is", "body", 4], ["ammo-machine-gun-half-is", "body", 1], ["case-is", "body", undefined], [GEAR, "body", 5],
    ],
  },
  // ---- Ravelin RVL-1: VTOL to biped 'Mech, 30 tons ---------------------------------------------------------
  {
    family: "vehicle", id: "team-ravelin-rvl-1-vtol", unitId: "ravelin-rvl-1", mode: "VTOL mode", name: "Ravelin RVL-1", chassis: "Ravelin", model: "RVL-1",
    tons: 30, year: 3152, motive: "vtol", cruise: 8, engine: "standard", turret: false, armorTons: 6,
    armor: { f: 30, l: 22, r: 22, b: 20, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["machine-gun-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-machine-gun-half-is", "body", 1], [GEAR, "body", 15],
    ],
  },
  {
    family: "mech", id: "team-ravelin-rvl-1-mech", unitId: "ravelin-rvl-1", mode: "'Mech mode", name: "Ravelin RVL-1", chassis: "Ravelin", model: "RVL-1",
    tons: 30, year: 3152, engine: 120, heatSinks: 10, armor: { HD: 6, CT: { front: 14, rear: 4 }, LT: { front: 10, rear: 4 }, RT: { front: 10, rear: 4 }, LA: 8, RA: 8, LL: 14, RL: 14 },
    mounts: [["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["srm-4-is", "RT"], ["machine-gun-is", "LT"], ["ammo-srm-4-is", "RT"], ["ammo-machine-gun-half-is", "LT"], [GEAR, "CT", 1, undefined, 15]],
    jump: 4,
  },
  // ---- Redoubt RDT-1: Small Craft to superheavy 'Mech, 150 tons --------------------------------------------
  {
    family: "aero", id: "team-redoubt-rdt-1-shuttle", unitId: "redoubt-rdt-1", mode: "Shuttle mode", name: "Redoubt RDT-1", chassis: "Redoubt", model: "RDT-1",
    tons: 150, year: 3152, unitType: "small-craft", shape: "aerodyne", use: "military", safeThrust: 3, fuelTons: 5, si: 15, armorTons: 18,
    armor: { NO: 80, LW: 70, RW: 70, AF: 68 },
    mounts: [["NO", "sniper-artillery-is"], ["NO", "medium-laser-is"], ["NO", "medium-laser-is"], ["NO", "ammo-sniper-artillery-is", 2], ["NO", GEAR, 15]],
  },
  {
    family: "mech", id: "team-redoubt-rdt-1-mech", unitId: "redoubt-rdt-1", mode: "'Mech mode", name: "Redoubt RDT-1", chassis: "Redoubt", model: "RDT-1",
    tons: 150, year: 3152, engine: 300, gyro: "superheavy", cockpit: "superheavy", heatSinks: 10,
    armor: { HD: 12, CT: { front: 48, rear: 15 }, LT: { front: 40, rear: 12 }, RT: { front: 40, rear: 12 }, LA: 26, RA: 26, LL: 29, RL: 30 },
    mounts: [["sniper-artillery-is", "RT"], ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["ammo-sniper-artillery-is", "LT", 1, undefined, 2], [GEAR, "CT", 1, undefined, 15]],
    jump: 0,
  },
  // ---- Palisade PLS-1: hover to WiGE, 50 tons ---------------------------------------------------------------
  {
    family: "vehicle", id: "team-palisade-pls-1-hover", unitId: "palisade-pls-1", mode: "Hover mode", name: "Palisade PLS-1", chassis: "Palisade", model: "PLS-1",
    tons: 50, year: 3152, motive: "hover", cruise: 8, engine: "standard", turret: false, armorTons: 9,
    armor: { f: 45, l: 35, r: 35, b: 29 },
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], [GEAR, "body", 5]],
  },
  {
    family: "vehicle", id: "team-palisade-pls-1-wige", unitId: "palisade-pls-1", mode: "WiGE mode", name: "Palisade PLS-1", chassis: "Palisade", model: "PLS-1",
    tons: 50, year: 3152, motive: "wige", cruise: 6, engine: "standard", turret: false, armorTons: 9,
    armor: { f: 45, l: 35, r: 35, b: 29 },
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], [GEAR, "body", 5]],
  },
  // ---- Bartizan BTZ-1: VTOL to WiGE, 30 tons -----------------------------------------------------------------
  {
    family: "vehicle", id: "team-bartizan-btz-1-vtol", unitId: "bartizan-btz-1", mode: "VTOL mode", name: "Bartizan BTZ-1", chassis: "Bartizan", model: "BTZ-1",
    tons: 30, year: 3152, motive: "vtol", cruise: 8, engine: "standard", turret: false, armorTons: 8,
    armor: { f: 38, l: 30, r: 30, b: 28, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-6-is", "f"], ["tag-is", "f"],
      ["beagle-active-probe-is", "body", undefined], ["ammo-srm-6-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  {
    family: "vehicle", id: "team-bartizan-btz-1-wige", unitId: "bartizan-btz-1", mode: "WiGE mode", name: "Bartizan BTZ-1", chassis: "Bartizan", model: "BTZ-1",
    tons: 30, year: 3152, motive: "wige", cruise: 6, engine: "standard", turret: false, armorTons: 8,
    armor: { f: 38, l: 30, r: 30, b: 28 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-6-is", "f"], ["tag-is", "f"],
      ["beagle-active-probe-is", "body", undefined], ["ammo-srm-6-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  // ---- Buttress BTS-1: tripod to tracked recovery vehicle, 80 tons ------------------------------------------
  {
    family: "mech", id: "team-buttress-bts-1-mech", unitId: "buttress-bts-1", mode: "'Mech mode", name: "Buttress BTS-1", chassis: "Buttress", model: "BTS-1",
    tons: 80, year: 3152, configuration: "tripod", engine: 320, cockpit: "tripod", heatSinks: 10,
    armor: { HD: 9, CT: { front: 33, rear: 8 }, LT: { front: 24, rear: 8 }, RT: { front: 24, rear: 8 }, LA: 21, RA: 21, LL: 34, RL: 34 },
    mounts: [
      ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["machine-gun-is", "LT"], ["machine-gun-is", "RT"], ["ammo-machine-gun-half-is", "LT"],
      ["lift-hoist-is", "RT"], ["cargo-standard-is", "CT", 1, undefined, 12], [GEAR, "CT", 1, undefined, 10],
    ],
    jump: 0,
  },
  {
    family: "vehicle", id: "team-buttress-bts-1-vehicle", unitId: "buttress-bts-1", mode: "Vehicle mode", name: "Buttress BTS-1", chassis: "Buttress", model: "BTS-1",
    tons: 80, year: 3152, motive: "tracked", cruise: 4, engine: "standard", turret: false, armorTons: 14,
    armor: { f: 70, l: 55, r: 55, b: 44 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "l"],
      ["ammo-machine-gun-half-is", "body", 1], ["lift-hoist-is", "body", undefined], ["cargo-standard-is", "body", 12], [GEAR, "body", 10],
    ],
  },
  // ---- Moat DVB-1: hydrofoil to submarine, 30 tons -----------------------------------------------------------
  {
    family: "vehicle", id: "team-moat-dvb-1-hydrofoil", unitId: "moat-dvb-1", mode: "Hydrofoil mode", name: "Moat DVB-1", chassis: "Moat", model: "DVB-1",
    tons: 30, year: 3152, recordSheet: true, sheetNote: "Hydrofoil mode. Dive boat: change mode only in water Depth 1+; takes one full turn with no movement and no fire; counts as a surface vessel during the change. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed lift or dive equipment also locks the mode. Submerged: only medium lasers (0/1-2/3-4/5-6) or torpedoes fire; SRM-4 and LRM-5 cannot fire underwater.",
    motive: "hydrofoil", cruise: 8, engine: "standard", turret: true, armorTons: 8,
    armor: { f: 36, l: 24, r: 24, b: 20, t: 24 },
    mounts: [
      ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-4-is", "f"], ["lrm-5-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-lrm-5-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  {
    family: "vehicle", id: "team-moat-dvb-1-submarine", unitId: "moat-dvb-1", mode: "Submarine mode", name: "Moat DVB-1", chassis: "Moat", model: "DVB-1",
    tons: 30, year: 3152, recordSheet: true, sheetNote: "Submarine mode. Dive boat: change mode only in water Depth 1+; takes one full turn with no movement and no fire; counts as a surface vessel during the change. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed lift or dive equipment also locks the mode. Submerged: only medium lasers (0/1-2/3-4/5-6) or torpedoes fire; SRM-4 and LRM-5 cannot fire underwater.",
    motive: "submarine", cruise: 4, engine: "standard", turret: true, armorTons: 8,
    armor: { f: 36, l: 24, r: 24, b: 20, t: 24 },
    mounts: [
      ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-4-is", "f"], ["lrm-5-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-lrm-5-is", "body", 1], [GEAR, "body", 5],
    ],
  },
];

export const teamSampleSpecOf = (id: string): TeamSampleSpec | undefined => TEAM_SAMPLES.find((one) => one.id === id);

export const teamSamplesForUnit = (unitId: string): readonly TeamSampleSpec[] => TEAM_SAMPLES.filter((one) => one.unitId === unitId);

export const offersTeamSamples = (editionId: string): boolean => CURRENT_EDITIONS.includes(editionId);

const TEAM_SAMPLE_SLIPS: Readonly<Record<string, readonly string[]>> = {
  "team-gabion-gbn-2s": ["The sheet prints 80 tons; the listed parts with CASE come to 80.5 tons. The printed figures are kept."],
  "team-buttress-bts-1-vehicle": ["The sheet prints 80 tons; the listed parts come to 87 tons (a vehicle's 320 standard fusion engine weighs 34 tons, and the 12-ton cargo bay is full). The printed figures are kept."],
  "team-ravelin-rvl-1-mech": ["The sheet is a draft: the listed parts come to 28.5 tons of 30 tons."],
  "team-redoubt-rdt-1-mech": ["The sheet is a draft: the listed parts come to 123 tons of 150 tons, and the 20-slot Sniper is mounted in one torso."],
  "team-buttress-bts-1-mech": ["The sheet is a draft: the cargo bay, the conversion gear and the fixed engine and gyro share the center torso slots as printed."],
};

/** The ready-made list rows the current Classic editions show: every sample with a Classic 'Mech or vehicle record. */
export function teamSampleListFor(editionId: string): readonly ReadyMadeDesign[] {
  if (!offersTeamSamples(editionId)) return [];
  return TEAM_SAMPLES.filter((spec): spec is TeamMechSpec | TeamVehicleSpec => spec.family !== "aero").map((spec) => {
    const slips = TEAM_SAMPLE_SLIPS[spec.id];
    return {
      id: spec.id,
      name: spec.name,
      sheet: 1,
      book: TEAM_SAMPLE_BOOK,
      family: spec.family,
      year: spec.year,
      official: false,
      fanMade: true,
      ...(spec.mode === "" ? {} : { section: `${spec.name}: ${spec.mode}` }),
      note: TEAM_SAMPLE_CREDIT,
      ...(slips === undefined ? {} : { slips: [...slips] }),
    };
  });
}
