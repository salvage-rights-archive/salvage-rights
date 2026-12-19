// The Salvage Rights Archive Team's own transformable samples (data/fan-tro.ts): every figure the page prints, as a
// Classic unit for each mode, so the Fan TROs links open a real record in Classic and a converted card in Alpha Strike.
// The units are Fan-made level and never OFFICIAL. The two current Classic editions offer every sample; the older editions offer the
// samples their builders and books support (docs/fan-tro-transformables.md section 9).
import { CURRENT_EDITIONS } from "./editions";
import { rulesetOf } from "./rulesets";
import type { ReadyMadeDesign } from "./master-rules";
import type { PrintedPlate } from "../rules/ready-made-mech";
import type { VehiclePlaced } from "./battletechnology-designs";

/** [id, location, count (default 1), rear, amount, first slot]. The slot is for the superheavy and tripod samples,
 * whose fixed parts leave no room for the loose placement order. */
export type TeamMechMount = readonly [id: string, location: string, count?: number, rear?: true, amount?: number, slot?: number];

type Torso = "HD" | "CT" | "LT" | "RT";
type Armor = Readonly<Record<Torso | "LA" | "RA" | "LL" | "RL", PrintedPlate> & { CL?: PrintedPlate }>;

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
  /** True where the sample has a built printable record sheet and the Fan TROs page links to it. A transformable unit has one sheet in
   * every mode, as a Land-Air 'Mech and a QuadVee have: its 'Mech build's, or its first vehicle mode's; the other modes' records
   * carry only how they move and their Alpha Strike cards, and the sheet prints them on its modes page (rules/transform-modes.ts). */
  recordSheet?: true;
  /** A mode note printed in the record sheet's notes box (the class rules a player needs at the table). */
  sheetNote?: string;
  /** A second-mode record of a unit built once (as a 'Mech): the id of that build, whose sheet the unit is played on in every mode. Its weight is the build's. */
  modeSheetOf?: string;
  /** Our own version of a fan design whose original was never finished: what we took it from, printed on the sheet and the card, its archived page, and the
   * Solaris7 armory (data/solaris7-armories.ts) that listed it, whose page then links here ("" where that armory's list was not saved). */
  inspiredBy?: { readonly text: string; readonly original: string; readonly url: string; readonly armory: string };
}

export interface TeamMechSpec extends TeamSampleBase {
  family: "mech";
  configuration?: "biped" | "tripod" | "lam";
  engine: number;
  engineType?: "standard" | "xl";
  gyro?: string;
  cockpit?: string;
  /** The paper-doll variant for a VTOLAM 'Mech: its biped with the folded rotor across its back. */
  paperDoll?: "vtolam";
  heatSinks: number;
  /** Single where none is named. */
  heatSinkType?: "double";
  armorType?: string;
  armor: Armor;
  mounts: readonly TeamMechMount[];
  jump: number;
}

export interface TeamVehicleSpec extends TeamSampleBase {
  family: "vehicle";
  motive: "tracked" | "wheeled" | "hover" | "vtol" | "wige" | "hydrofoil" | "submarine";
  cruise: number;
  engine: "standard" | "xl";
  /** A shared-chassis rating kept where the mode's own cruise asks for a lower one. */
  engineRating?: number;
  heatSinks?: number;
  crew?: number;
  turret: boolean;
  /** Standard where none is named. */
  armorType?: string;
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
  /** Heat sinks added beyond the engine's free ones (default 10). */
  heatSinks?: number;
  crew?: number;
  bays?: readonly { kind: string; capacity: number; doors: number }[];
  quarters?: Readonly<Record<string, number>>;
  /** [arc, item id, amount] */
  mounts: readonly (readonly [string, string, number?])[];
}

export type TeamSampleSpec = TeamMechSpec | TeamVehicleSpec | TeamAeroSpec;

const GEAR = "conversion-gear-is";

export const TEAM_SAMPLES: readonly TeamSampleSpec[] = [
  // ---- Gabion GBN-2S: tracked emplacement vehicle, 80 tons ------------------------------------------------
  {
    family: "vehicle", id: "team-gabion-gbn-2s", unitId: "gabion-gbn-2s", mode: "", name: "Gabion GBN-2S", chassis: "Gabion", model: "GBN-2S",
    tons: 80, year: 3151, recordSheet: true, sheetNote: "Emplacement vehicle. Mobile mode: moves and fires the Sniper as a short charge. Locking takes one full turn with no movement and no fire; while locked, direct-fire attacks on the Gabion get -4 to hit and may be aimed shots, and the Sniper fires as full artillery (18 mapsheets, full blast, scatter and flight time).",
    motive: "tracked", cruise: 4, engine: "xl", turret: true, armorTons: 18,
    armor: { f: 70, l: 50, r: 50, b: 40, t: 78 },
    mounts: [
      ["sniper-artillery-is", "t"], ["machine-gun-is", "f", undefined], ["machine-gun-is", "f", undefined], ["machine-gun-is", "b", undefined],
      ["ammo-sniper-artillery-is", "body", 4], ["ammo-machine-gun-half-is", "body", 0.5], ["case-is", "body", undefined], [GEAR, "body", 5],
    ],
  },
  // ---- Ravelin RVL-1: VTOL to biped 'Mech, 30 tons. Built once, as the 'Mech, on one sheet. ------
  {
    family: "vehicle", id: "team-ravelin-rvl-1-vtol", unitId: "ravelin-rvl-1", mode: "VTOL mode", name: "Ravelin RVL-1", chassis: "Ravelin", model: "RVL-1",
    tons: 30, year: 3152, modeSheetOf: "team-ravelin-rvl-1-mech", sheetNote: "VTOL mode of the Ravelin 'Mech build: 15% conversion equipment, the rotor (10%) and the conversion gear (5%). VTOLAM: Change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. Rotor hits apply only in VTOL mode; a destroyed rotor forces a crash. No jump jets: the rotor gives lift, and the VTOL Jet Booster works in VTOL mode only. Thin air (house rule): no VTOL flight in trace atmosphere or vacuum; in thin atmosphere VTOL mode loses 2 Cruising MP, and if under 3 Cruising MP are left it cannot take off and must land at once.",
    motive: "vtol", cruise: 8, engine: "standard", engineRating: 120, heatSinks: 11, crew: 1, turret: false, armorTons: 6.5,
    armor: { f: 32, l: 24, r: 24, b: 22, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["machine-gun-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-machine-gun-half-is", "body", 0.5], [GEAR, "body", 15],
    ],
  },
  {
    family: "mech", id: "team-ravelin-rvl-1-mech", unitId: "ravelin-rvl-1", mode: "'Mech mode", name: "Ravelin RVL-1", chassis: "Ravelin", model: "RVL-1",
    tons: 30, year: 3152, recordSheet: true, sheetNote: "'Mech mode: the Ravelin's one build. 15% conversion equipment: the rotor (10%) and the conversion gear (5%) for VTOL mode. VTOLAM: Change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. No jump jets: the rotor gives lift; the rotor and jet booster work only in VTOL mode. Thin air (house rule): VTOL mode is barred in trace atmosphere or vacuum, and in thin atmosphere whenever it would be left with under 3 Cruising MP; the unit then stays in 'Mech mode. One record sheet in both modes: the other mode's movement, where its hits land and its criticals are on the modes page.",
    engine: 120, heatSinks: 11, paperDoll: "vtolam", armor: { HD: 8, CT: { front: 16, rear: 4 }, LT: { front: 10, rear: 4 }, RT: { front: 10, rear: 4 }, LA: 10, RA: 10, LL: 14, RL: 14 },
    // The SRM-4 sits in the right torso and its ammunition in the left with the machine gun: 2 tons a side, level in flight.
    mounts: [["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["srm-4-is", "RT"], ["machine-gun-is", "LT"], ["ammo-srm-4-is", "LT"], ["ammo-machine-gun-half-is", "LT"], [GEAR, "CT", 1, undefined, 15]],
    jump: 0,
  },
  // ---- Redoubt RDT-1: Small Craft to superheavy 'Mech, 150 tons --------------------------------------------
  {
    family: "aero", id: "team-redoubt-rdt-1-shuttle", unitId: "redoubt-rdt-1", mode: "Shuttle mode", name: "Redoubt RDT-1", chassis: "Redoubt", model: "RDT-1",
    tons: 150, year: 3152, modeSheetOf: "team-redoubt-rdt-1-mech", sheetNote: "Shuttle mode of the Redoubt 'Mech build: 15% conversion equipment (22.5 tons), the flight drive (10%) and the conversion gear (5%: wings, landing frame, avionics and fuel pumps, with 1 ton of fuel); SI 45 is the center torso's internal structure, as a Land-Air 'Mech's; it takes no free Small Craft armor, since that frame is internal structure in 'Mech mode: the 248 points of plating are the same in both modes. Shuttle LAM: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed landing frame or shuttle wings locks the mode until repaired. The Sniper fires only into the nose arc in shuttle mode; in 'Mech mode it may traverse as a turret as the class rule and fire full artillery when standing still. Crew 4: three to run the craft and one gunner.", unitType: "small-craft", shape: "aerodyne", use: "military", safeThrust: 3, fuelTons: 5, si: 45, armorTons: 15.5,
    // The 248 points the build's 15.5 tons buy, and no more. SI 45 is the center torso's internal structure, as a Land-Air 'Mech's (IO:AE
    // p. 102). A Small Craft's free armor (its SI on each facing, TechManual pp. 190-191) is that frame, which in 'Mech mode is the internal
    // structure, so the team's rule leaves it off: the plating is the same 248 points in both modes, and nothing is counted twice.
    armor: { NO: 70, LW: 60, RW: 60, AF: 58 }, crew: 4, heatSinks: 10,
    bays: [{ kind: "infantry-foot", capacity: 1, doors: 0 }],
    quarters: { steerage: 4 },
    mounts: [["NO", "sniper-artillery-is"], ["NO", "medium-laser-is"], ["NO", "medium-laser-is"], ["NO", "ammo-sniper-artillery-is", 2], ["NO", GEAR, 15]],
  },
  {
    family: "mech", id: "team-redoubt-rdt-1-mech", unitId: "redoubt-rdt-1", mode: "'Mech mode", name: "Redoubt RDT-1", chassis: "Redoubt", model: "RDT-1",
    tons: 150, year: 3152, recordSheet: true, sheetNote: "'Mech mode. Shuttle LAM: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed landing frame or shuttle wings locks the mode until repaired. In 'Mech mode the Sniper may traverse as a turret as the class rule and fire full artillery when standing still. The 29-ton hold is the shuttle's, item by item: a foot infantry bay (5 tons, one platoon), steerage quarters for the 4 crew (20 tons; the crew include the gunner) and 4 tons of fuel for the flight drive in a liquid cargo bay; the troops ride in either mode. 15% conversion equipment, 22.5 tons: the flight drive (10%) and the conversion gear (5%: wings, landing frame, avionics and 1 ton of fuel). One record sheet in both modes: the other mode's movement, where its hits land and its criticals are on the modes page.", engine: 300, gyro: "superheavy", cockpit: "superheavy", heatSinks: 10,
    armor: { HD: 12, CT: { front: 41, rear: 13 }, LT: { front: 35, rear: 10 }, RT: { front: 35, rear: 10 }, LA: 22, RA: 22, LL: 24, RL: 24 },
    mounts: [
      ["sniper-artillery-is", "RT", 1, undefined, undefined, 0], ["medium-laser-is", "LA", 1, undefined, undefined, 4], ["medium-laser-is", "RA", 1, undefined, undefined, 4],
      ["ammo-sniper-artillery-is", "LT", 1, undefined, undefined, 0], ["ammo-sniper-artillery-is", "LT", 1, undefined, undefined, 1], [GEAR, "CT", 1, undefined, 15, 5],
      // The shuttle's hold, item by item: four steerage quarters and a foot infantry bay in the left torso; 4 tons of flight fuel in a liquid cargo bay in the center.
      ["transformable-quarters-steerage-is", "LT", 1, undefined, undefined, 2], ["transformable-quarters-steerage-is", "LT", 1, undefined, undefined, 3],
      ["transformable-quarters-steerage-is", "LT", 1, undefined, undefined, 4], ["transformable-quarters-steerage-is", "LT", 1, undefined, undefined, 5],
      ["transformable-bay-infantry-foot-is", "LT", 1, undefined, undefined, 6],
      ["cargo-liquid-is", "CT", 1, undefined, 4, 6],
    ],
    jump: 0,
  },
  // ---- Palisade PLS-1: hover to WiGE, 50 tons ---------------------------------------------------------------
  {
    family: "vehicle", id: "team-palisade-pls-1-hover", unitId: "palisade-pls-1", mode: "Hover mode", name: "Palisade PLS-1", chassis: "Palisade", model: "PLS-1",
    tons: 50, year: 3152, recordSheet: true, sheetNote: "Hover mode. Motive-shift vehicle: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. A destroyed lift assembly locks the current mode until repaired. One record sheet in both modes; the other mode's movement is on the modes page.", motive: "hover", cruise: 8, engine: "standard", engineRating: 175, heatSinks: 14, turret: false, armorTons: 10.5,
    armor: { f: 52, l: 41, r: 41, b: 34 },
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], [GEAR, "body", 5]],
  },
  {
    family: "vehicle", id: "team-palisade-pls-1-wige", unitId: "palisade-pls-1", mode: "WiGE mode", name: "Palisade PLS-1", chassis: "Palisade", model: "PLS-1",
    tons: 50, year: 3152, sheetNote: "WiGE mode. Motive-shift vehicle: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. A destroyed lift assembly locks the current mode until repaired.", motive: "wige", cruise: 6, engine: "standard", engineRating: 175, heatSinks: 14, turret: false, armorTons: 10.5,
    armor: { f: 52, l: 41, r: 41, b: 34 },
    mounts: [["large-laser-is", "f"], ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-4-is", "f"], ["ammo-srm-4-is", "body", 1], [GEAR, "body", 5]],
  },
  // ---- Bartizan BTZ-1: VTOL to WiGE, 30 tons -----------------------------------------------------------------
  {
    family: "vehicle", id: "team-bartizan-btz-1-vtol", unitId: "bartizan-btz-1", mode: "VTOL mode", name: "Bartizan BTZ-1", chassis: "Bartizan", model: "BTZ-1",
    tons: 30, year: 3152, recordSheet: true, sheetNote: "VTOL mode. Rotor-wing vehicle: change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. Rotor hits apply only in VTOL mode; a destroyed rotor forces a crash. The rotor and wing are one shared assembly, so a destroyed rotor leaves no wing: no flight in either mode and no mode change until repaired. Thin air (house rule): no VTOL flight in trace atmosphere or vacuum; in thin atmosphere VTOL mode loses 2 Cruising MP, and if under 3 Cruising MP are left it cannot take off and must land at once. One record sheet in both modes; the other mode's movement is on the modes page.",
    motive: "vtol", cruise: 8, engine: "standard", crew: 1, turret: false, armorTons: 8,
    armor: { f: 38, l: 30, r: 30, b: 28, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-6-is", "f"], ["tag-is", "f"],
      ["beagle-active-probe-is", "body", undefined], ["ammo-srm-6-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  {
    family: "vehicle", id: "team-bartizan-btz-1-wige", unitId: "bartizan-btz-1", mode: "WiGE mode", name: "Bartizan BTZ-1", chassis: "Bartizan", model: "BTZ-1",
    tons: 30, year: 3152, sheetNote: "WiGE mode. Rotor-wing vehicle: change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. The rotor and wing are one shared assembly; rotor hits apply only in VTOL mode. A destroyed rotor or lift assembly grounds the craft in either mode and locks the mode until repaired.",
    motive: "wige", cruise: 6, engine: "standard", crew: 1, turret: false, armorTons: 8,
    armor: { f: 40, l: 30, r: 30, b: 28 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["srm-6-is", "f"], ["tag-is", "f"],
      ["beagle-active-probe-is", "body", undefined], ["ammo-srm-6-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  // ---- Glacis GLC-1: VTOL to biped 'Mech, 60 tons. Built once, as the 'Mech, on one sheet. -------
  {
    family: "vehicle", id: "team-glacis-glc-1-vtol", unitId: "glacis-glc-1", mode: "VTOL mode", name: "Glacis GLC-1", chassis: "Glacis", model: "GLC-1",
    tons: 60, year: 3152, modeSheetOf: "team-glacis-glc-1-mech", sheetNote: "VTOL mode of the Glacis 'Mech build: 15% conversion equipment, the rotor (10%) and the conversion gear (5%). The two arm shields stow against the hull and give no protection in this mode. VTOLAM: Change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. Rotor hits apply only in VTOL mode; a destroyed rotor forces a crash. No jump jets: the rotor gives lift, and the VTOL Jet Booster works in VTOL mode only. Thin air (house rule): no VTOL flight in trace atmosphere or vacuum; in thin atmosphere VTOL mode loses 2 Cruising MP, and if under 3 Cruising MP are left it cannot take off and must land at once.",
    motive: "vtol", cruise: 7, engine: "xl", engineRating: 240, heatSinks: 15, crew: 1, turret: false, armorTons: 11,
    armor: { f: 52, l: 40, r: 40, b: 42, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["lrm-10-is", "f"], ["tag-is", "f"],
      ["ammo-lrm-10-is", "body", 3], ["case-is", "body"], [GEAR, "body", 15], ["vtol-jet-booster-is", "body"],
    ],
  },
  {
    family: "mech", id: "team-glacis-glc-1-mech", unitId: "glacis-glc-1", mode: "'Mech mode", name: "Glacis GLC-1", chassis: "Glacis", model: "GLC-1",
    tons: 60, year: 3152, recordSheet: true, sheetNote: "'Mech mode: the Glacis's one build. 15% conversion equipment: the rotor (10%) and the conversion gear (5%) for VTOL mode. A small shield on each arm (Experimental equipment on this custom design) keeps the weight level for flight. VTOLAM: Change mode only on the ground; takes one full turn with no move or fire, using the old mode; ends in the new mode in the same hex and facing. Conversion gear hit jams the current mode; a hit during a change fails it. No jump jets: the rotor gives lift; the rotor and jet booster work only in VTOL mode. Thin air (house rule): VTOL mode is barred in trace atmosphere or vacuum, and in thin atmosphere whenever it would be left with under 3 Cruising MP; the unit then stays in 'Mech mode. One record sheet in both modes: the other mode's movement, where its hits land and its criticals are on the modes page.",
    engine: 240, engineType: "xl", heatSinks: 15, paperDoll: "vtolam",
    armor: { HD: 8, CT: { front: 28, rear: 6 }, LT: { front: 20, rear: 5 }, RT: { front: 20, rear: 5 }, LA: 18, RA: 18, LL: 24, RL: 24 },
    // Level in flight: each arm a shield and a medium laser (3 tons); each side torso 6.5 tons (the LRM-10, 1 ton of
    // ammunition and CASE on the right; the TAG, 2 tons of ammunition, CASE and three heat sinks on the left).
    mounts: [
      ["shield-small-is", "LA"], ["medium-laser-is", "LA"], ["shield-small-is", "RA"], ["medium-laser-is", "RA"],
      ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT"], ["case-is", "RT"],
      ["tag-is", "LT"], ["ammo-lrm-10-is", "LT", 2], ["case-is", "LT"], ["heat-sink-is", "LT", 3],
      ["vtolam-jet-booster-is", "CT"], ["heat-sink-is", "HD"], ["heat-sink-is", "LL"], ["heat-sink-is", "RL"], [GEAR, "CT", 1, undefined, 15],
    ],
    jump: 0,
  },
  // ---- Barbican BRB-1: tandem-rotor super-heavy VTOL transport, 60 tons ------------------------------------
  {
    family: "vehicle", id: "team-barbican-brb-1", unitId: "barbican-brb-1", mode: "", name: "Barbican BRB-1", chassis: "Barbican", model: "BRB-1",
    tons: 60, year: 3152, recordSheet: true, sheetNote: "Tandem-rotor VTOL (house rule): no tail rotor. Thin atmosphere: -1 Cruising MP instead of -2. A VTOL left with under 3 Cruising MP by the atmosphere cannot take off, and one in the air must land at once. No VTOL flies in trace atmosphere or vacuum.",
    motive: "vtol", cruise: 6, engine: "standard", crew: 3, turret: false, armorTons: 9,
    armor: { f: 44, l: 36, r: 36, b: 26, rot: 2 },
    mounts: [
      ["medium-laser-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "b"], ["ammo-machine-gun-half-is", "body", 0.5],
      ["tandem-rotor-is", "body"], ["compartment-infantry-is", "body", 4], ["cargo-standard-is", "body", 15],
    ],
  },
  // ---- Buttress BTS-1: tripod to tracked recovery vehicle, 80 tons ------------------------------------------
  {
    family: "mech", id: "team-buttress-bts-1-mech", unitId: "buttress-bts-1", mode: "'Mech mode", name: "Buttress BTS-1", chassis: "Buttress", model: "BTS-1",
    tons: 80, year: 3152, recordSheet: true, sheetNote: "'Mech mode: the Buttress's one build, on the QuadVee model. 10% tracks and 5% conversion gear (a modern two-mode unit), each one slot in every leg, give the tracked mode. Tripod vehicle: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex. Conversion gear hit in any leg jams the current mode; a hit during a change fails it. A destroyed leg prevents a change. The lift hoist and cargo bay work in both modes; the 360-degree torso twist applies only in 'Mech mode. One record sheet in both modes, as a QuadVee's: vehicle mode is played by the 'Mech combat rules on this sheet (modes page).", configuration: "tripod", engine: 320, engineType: "xl", cockpit: "tripod", heatSinks: 10,
    armor: { HD: 9, CT: { front: 29, rear: 8 }, LT: { front: 22, rear: 8 }, RT: { front: 22, rear: 8 }, LA: 17, RA: 17, LL: 28, RL: 28, CL: 28 },
    mounts: [
      ["medium-laser-is", "LA", 1, undefined, undefined, 4], ["medium-laser-is", "RA", 1, undefined, undefined, 4],
      ["machine-gun-is", "LT", 1, undefined, undefined, 3], ["machine-gun-is", "RT", 1, undefined, undefined, 3], ["ammo-machine-gun-half-is", "LT", 1, undefined, undefined, 4],
      ["lift-hoist-is", "RT", 1, undefined, undefined, 4], [GEAR, "LL", 1, undefined, 5, 4],
      ["tracks-is", "LL", 1, undefined, undefined, 5], ["tracks-is", "RL", 1, undefined, undefined, 5], ["tracks-is", "CL", 1, undefined, undefined, 5],
      ["cargo-standard-is", "CT", 1, undefined, 2, 10], ["cargo-standard-is", "LT", 1, undefined, 7, 5], ["cargo-standard-is", "RT", 1, undefined, 5, 7],
      ["cargo-standard-is", "LA", 1, undefined, 2.5, 5], ["cargo-standard-is", "RA", 1, undefined, 2.5, 5],
    ],
    jump: 0,
  },
  {
    family: "vehicle", id: "team-buttress-bts-1-vehicle", unitId: "buttress-bts-1", mode: "Vehicle mode", name: "Buttress BTS-1", chassis: "Buttress", model: "BTS-1",
    tons: 80, year: 3152, modeSheetOf: "team-buttress-bts-1-mech", sheetNote: "Vehicle mode of the Buttress 'Mech build: the tracks and conversion gear give this mode. Tripod vehicle: change mode only on the ground; takes one full turn with no movement and no fire, using the old mode; ends in the new mode in the same hex. Conversion gear hit jams the current mode; a hit during a change fails it. The lift hoist and cargo bay work in both modes; there is no turret and no torso twist in vehicle mode.", motive: "tracked", cruise: 4, engine: "xl", engineRating: 320, heatSinks: 10, turret: false, armorTons: 14,
    armor: { f: 70, l: 55, r: 55, b: 44 },
    mounts: [
      ["medium-laser-is", "f"], ["medium-laser-is", "f"], ["machine-gun-is", "f"], ["machine-gun-is", "l"],
      ["ammo-machine-gun-half-is", "body", 0.5], ["lift-hoist-is", "body", undefined], ["cargo-standard-is", "body", 19], [GEAR, "body", 5],
    ],
  },
  // ---- Moat DVB-1: hydrofoil to submarine, 30 tons -----------------------------------------------------------
  {
    family: "vehicle", id: "team-moat-dvb-1-hydrofoil", unitId: "moat-dvb-1", mode: "Hydrofoil mode", name: "Moat DVB-1", chassis: "Moat", model: "DVB-1",
    tons: 30, year: 3152, recordSheet: true, sheetNote: "Hydrofoil mode. Dive boat: water-only, operating only in water Depth 1+, surface or submerged, never on land. Change mode only in water Depth 1+; takes one full turn with no movement and no fire; counts as a surface vessel during the change. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed lift or dive equipment also locks the mode. Submerged: only medium lasers (0/1-2/3-4/5-6) or torpedoes fire; SRM-4 and LRM-5 cannot fire underwater. One record sheet in both modes; the other mode's movement is on the modes page.",
    motive: "hydrofoil", cruise: 8, engine: "standard", turret: true, armorTons: 8,
    armor: { f: 36, l: 24, r: 24, b: 20, t: 24 },
    mounts: [
      ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-4-is", "f"], ["lrm-5-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-lrm-5-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  {
    family: "vehicle", id: "team-moat-dvb-1-submarine", unitId: "moat-dvb-1", mode: "Submarine mode", name: "Moat DVB-1", chassis: "Moat", model: "DVB-1",
    tons: 30, year: 3152, sheetNote: "Submarine mode. Dive boat: water-only, operating only in water Depth 1+, surface or submerged, never on land. Change mode only in water Depth 1+; takes one full turn with no movement and no fire; counts as a surface vessel during the change. Conversion gear hit jams the current mode; a hit during a change fails it. Destroyed lift or dive equipment also locks the mode. Submerged: only medium lasers (0/1-2/3-4/5-6) or torpedoes fire; SRM-4 and LRM-5 cannot fire underwater.",
    motive: "submarine", cruise: 4, engine: "standard", turret: true, armorTons: 8,
    armor: { f: 36, l: 24, r: 24, b: 20, t: 24 },
    mounts: [
      ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-4-is", "f"], ["lrm-5-is", "f"],
      ["ammo-srm-4-is", "body", 1], ["ammo-lrm-5-is", "body", 1], [GEAR, "body", 5],
    ],
  },
  // ---- Duke DUK-1SR: tracked medium tank, 55 tons, our version of Tigershark's unfinished Duke 01 ------------
  {
    family: "vehicle", id: "team-duke-duk-1sr", unitId: "duke-duk-1sr", mode: "", name: "Duke DUK-1SR", chassis: "Duke", model: "DUK-1SR",
    tons: 55, year: 3067, recordSheet: true,
    sheetNote: "Our own version of the Duke 01 by Tigershark, from the old Solaris7 site. The original gives its tonnage, XL engine, speed, ferro-fibrous armor and first four weapons, and says two more weapons were to come. The two Streak SRM 4s, the ammunition, CASE, heat sinks, turret and armor values are ours. Built by the current rules.",
    inspiredBy: { text: "Our own version by the current rules, inspired by the Duke 01 by Tigershark (Solaris7, 2 June 2007), which was never finished.", original: "Duke 01", url: "https://web.archive.org/web/20071012003201/http://www.solaris7.com/TRO/Vehicle/VehicleInfo.asp?ID=1241", armory: "new-1418" },
    motive: "tracked", cruise: 5, engine: "xl", heatSinks: 19, turret: true, armorType: "ferro-fibrous", armorTons: 9,
    armor: { f: 44, l: 30, r: 30, b: 22, t: 35 },
    mounts: [
      ["er-large-laser-is", "t"], ["er-medium-laser-is", "t"], ["small-pulse-laser-is", "f"], ["machine-gun-is", "f"], ["streak-srm-4-is", "f"], ["streak-srm-4-is", "f"],
      ["ammo-streak-srm-4-is", "body", 1], ["ammo-machine-gun-half-is", "body", 0.5], ["case-is", "body"],
    ],
  },
  // ---- MASH Truck Mk-IVSR: wheeled field hospital, 51 tons, our version of ammoman's unfinished MASH truck Mk-IV ----
  {
    family: "vehicle", id: "team-mash-truck-mk-ivsr", unitId: "mash-truck-mk-ivsr", mode: "", name: "MASH Truck Mk-IVSR", chassis: "MASH Truck", model: "Mk-IVSR",
    tons: 51, year: 2750, recordSheet: true,
    sheetNote: "Our own version of the MASH truck Mk-IV by ammoman, from the old Solaris7 site. The original gives 51 tons, wheels, the year 2750, no weapons, a slow speed and its job. The engine, armor, theaters, compartment and cargo are ours. It calls the truck Clan, but there were no Clans in 2750, so ours is Inner Sphere. Built by the current rules.",
    inspiredBy: { text: "Our own version by the current rules, inspired by the MASH truck Mk-IV by ammoman (Solaris7, 31 January 2005), which was never finished.", original: "MASH truck Mk-IV", url: "https://web.archive.org/web/20050215102603/http://solaris7.com:80/TRO/Vehicle/VehicleInfo.asp?ID=530", armory: "new-1058" },
    motive: "wheeled", cruise: 4, engine: "standard", turret: false, armorTons: 8,
    armor: { f: 40, l: 32, r: 32, b: 24 },
    mounts: [
      ["mash-core-unit-is", "b"], ["mash-added-theater-is", "b"], ["mash-added-theater-is", "b"], ["mash-added-theater-is", "b"],
      ["paramedic-equipment-is", "body"], ["paramedic-equipment-is", "body"], ["compartment-infantry-is", "body", 4], ["cargo-standard-is", "body", 12],
    ],
  },
  // ---- Perigrine Falcon PGFL-1SR: Land-Air 'Mech, 55 tons, our version of the Perigrine Falcon PGFL-1 by User B., whose parts need more slots than it has ----
  {
    family: "mech", id: "team-perigrine-falcon-pgfl-1sr", unitId: "perigrine-falcon-pgfl-1sr", mode: "", name: "Perigrine Falcon PGFL-1SR", chassis: "Perigrine Falcon", model: "PGFL-1SR",
    tons: 55, year: 3067, recordSheet: true,
    sheetNote: "Our own version of the Perigrine Falcon PGFL-1 by User B., from the old Solaris7 site. From the original: 55 tons, ten double heat sinks, every armor value, the Guardian ECM Suite and the two ER medium lasers of its Laser configuration. Its XXL engine, endo steel, stealth armor and improved jump jets need 50 slots where 39 are free, and the current rules bar them on a Land-Air 'Mech. The standard engine, speed, plain armor and structure, the medium pulse lasers and the ER small laser are ours. Built by the current rules.",
    inspiredBy: { text: "Our own version by the current rules, inspired by the Perigrine Falcon PGFL-1 by User B., Anti-Clan Technologies (Solaris7, 29 May 2008), whose parts need more slots than it has.", original: "Perigrine Falcon PGFL-1", url: "https://web.archive.org/web/20080531173005/http://www.solaris7.com:80/TRO/HTMLBattleMech/BattleMechInfo.asp?ID=10036", armory: "" },
    configuration: "lam", engine: 275, heatSinks: 10, heatSinkType: "double", jump: 5,
    armor: { HD: 8, CT: { front: 26, rear: 10 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 18, RA: 18, LL: 26, RL: 26 },
    // The landing gear and avionics take the first free slot of their locations: one in the head, one in the center torso, two in each side torso.
    mounts: [
      ["er-medium-laser-is", "LA", 1, undefined, undefined, 4], ["er-medium-laser-is", "RA", 1, undefined, undefined, 4],
      ["medium-pulse-laser-is", "LT", 1, undefined, undefined, 4], ["medium-pulse-laser-is", "RT", 1, undefined, undefined, 4],
      ["guardian-ecm-suite-is", "LT", 1, undefined, undefined, 5], ["er-small-laser-is", "RT", 1, undefined, undefined, 5],
      ["jump-jet-is", "LT", 2, undefined, undefined, 2], ["jump-jet-is", "RT", 2, undefined, undefined, 2], ["jump-jet-is", "CT", 1, undefined, undefined, 11],
    ],
  },
];

export const teamSampleSpecOf = (id: string): TeamSampleSpec | undefined => TEAM_SAMPLES.find((one) => one.id === id);

export const teamSamplesForUnit = (unitId: string): readonly TeamSampleSpec[] => TEAM_SAMPLES.filter((one) => one.unitId === unitId);

const OLDER_GABION_EDITIONS = ["master-rules-revised", "master-rules-1998", "rules-of-warfare", "compendium-1990"] as const;
// The samples older editions offer: the same four vehicle editions offer the Gabion, Ravelin and Moat, and the Manual offers
// the Ravelin and Moat without the Gabion (its tracked vehicle builder lacks Sniper and CASE). Every other sample is current only.
const OLDER_SAMPLE_EDITIONS: Readonly<Record<string, readonly string[]>> = {
  "gabion-gbn-2s": [...CURRENT_EDITIONS, ...OLDER_GABION_EDITIONS],
  "ravelin-rvl-1": [...CURRENT_EDITIONS, ...OLDER_GABION_EDITIONS, "manual-1987"],
  "moat-dvb-1": [...CURRENT_EDITIONS, ...OLDER_GABION_EDITIONS, "manual-1987"],
};

/** Whether an edition offers the sample unit (all its modes). */
export const teamSampleOfferedIn = (unitId: string, editionId: string): boolean =>
  (OLDER_SAMPLE_EDITIONS[unitId] ?? CURRENT_EDITIONS).includes(editionId);

/** Whether an edition offers all samples: true for the two current editions only. */
export const offersTeamSamples = (editionId: string): boolean => CURRENT_EDITIONS.includes(editionId);

/** Whether an edition offers one sample spec, by its record id. */
export const offersTeamSample = (id: string, editionId: string): boolean => {
  const spec = teamSampleSpecOf(id);
  return spec !== undefined && teamSampleOfferedIn(spec.unitId, editionId);
};

// A known slip on a sample sheet, shown beside it in the list; none at present.
const TEAM_SAMPLE_SLIPS: Readonly<Record<string, readonly string[]>> = {
};

/** The ready-made list rows an edition shows: each sample it offers that has a Classic 'Mech or vehicle record. */
export function teamSampleListFor(editionId: string): readonly ReadyMadeDesign[] {
  return TEAM_SAMPLES.filter((spec): spec is TeamMechSpec | TeamVehicleSpec => spec.family !== "aero" && teamSampleOfferedIn(spec.unitId, editionId)).map((spec) => {
    const slips = TEAM_SAMPLE_SLIPS[spec.id];
    return {
      id: spec.id,
      name: spec.name,
      sheet: 1,
      book: TEAM_SAMPLE_BOOK,
      family: spec.family,
      ...(rulesetOf(editionId).dated ? { year: spec.year } : {}),
      official: false,
      fanMade: true,
      ...(spec.mode === "" ? {} : { section: `${spec.name}: ${spec.mode}` }),
      note: TEAM_SAMPLE_CREDIT,
      ...(slips === undefined ? {} : { slips: [...slips] }),
    };
  });
}
