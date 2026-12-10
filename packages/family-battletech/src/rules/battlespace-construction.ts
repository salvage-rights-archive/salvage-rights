// BattleSpace's construction rules (FASA 1680, Rulebook pp. 64-76): the figures a DropShip, JumpShip or WarShip gets from its mass, thrust and
// structure, read off the page images. They are formulas and tables of our own tabulation; nothing of the book's text is kept. The Rulebook says that
// every ship in the Sourcebook catalog "was constructed using a system other than" these rules, so nothing here is checked against the catalog:
// the editor shows these figures beside a design as what the rules would give a ship of that mass, and a freshly built ship is held to the
// ones it can be (rules/battlespace.ts). The Master Weapons Table (pp. 69-71) is data/battlespace-weapons.ts, the bays built from it are rules/battlespace-bays.ts and the cost steps (pp. 76-78) are rules/battlespace-cost.ts.
//
// Page cut-offs: the scan loses the right-hand edge of several Rulebook pages (the K-F drive integrity formula on p. 72 reads "mass/60 tons)"). The
// worked examples on pp. 64-73 are the check on each such figure (a 95,000-ton JumpShip: drive integrity 2.7, sail 43 tons, sail integrity 3), and
// every test below is one of them.
import type { AeroShape } from "../data/aero";

export const BS_RULEBOOK = "BattleSpace Rulebook";

/** The Maximum Thrust of a craft: its Safe Thrust times 1.5, fractions rounded up (p. 64, again p. 73). */
export const bsMaxThrust = (safe: number): number => Math.ceil(Math.round(safe * 1.5 * 1e6) / 1e6);

type Tech = "inner-sphere" | "clan";
const techOf = (techBase: string): Tech => (techBase === "clan" ? "clan" : "inner-sphere");

const band = <T>(rows: readonly (readonly [number, number, T])[], value: number): T | undefined => rows.find(([lo, hi]) => value >= lo && value <= hi)?.[2];
const round2 = (x: number): number => Math.round(x * 100) / 100;

// ---- DropShips ----------------------------------------------------------------------------------------------------------------------

/** The engine's share of a DropShip's mass for each Thrust Point (p. 64): 6.5 percent, 6.1 percent for a Clan craft. */
export const BS_DROPSHIP_ENGINE_SHARE: Record<Tech, number> = { "inner-sphere": 0.065, clan: 0.061 };

/** Tactical fuel efficiency (p. 65): Thrust Points a ton of fuel gives, by the craft's mass. */
export const BS_DROPSHIP_FUEL_POINTS: readonly (readonly [number, number, number])[] = [
  [100, 399, 16],
  [400, 799, 14],
  [800, 1199, 12],
  [1200, 1899, 10],
  [1900, 2999, 8],
  [3000, 19999, 6],
  [20000, 39999, 4],
  [40000, Infinity, 2],
];

/** Strategic fuel efficiency (p. 65): a military DropShip burns 1.84 tons per G per day; a civilian one by its mass. */
export const BS_MILITARY_BURN_DAY = 1.84;
export const BS_CIVILIAN_BURN_DAY: readonly (readonly [number, number, number])[] = [
  [100, 999, 1.84],
  [1000, 3999, 2.82],
  [4000, 8999, 3.37],
  [9000, 19999, 4.22],
  [20000, 29999, 5.19],
  [30000, 39999, 6.52],
  [40000, 49999, 7.71],
  [50000, 69999, 8.37],
  [70000, 100000, 8.83],
];

/** Armor Points a ton gives a DropShip (p. 67): [from, to, Inner Sphere, Clan], one table by mass for each shape. */
export const BS_DROPSHIP_ARMOR: Record<AeroShape, readonly (readonly [number, number, number, number])[]> = {
  spheroid: [
    [100, 12499, 1.6, 2],
    [12500, 19999, 1.4, 1.7],
    [20000, 34999, 1.2, 1.4],
    [35000, 49999, 1, 1.2],
    [50000, 64499, 0.8, 1],
    // The page prints this row's start as 65,500 (a gap of 1,000 tons above the row before it); read as printed.
    [65500, Infinity, 0.6, 0.7],
  ],
  aerodyne: [
    [100, 5999, 1.6, 2],
    [6000, 9499, 1.4, 1.7],
    [9500, 12499, 1.2, 1.4],
    [12500, 17499, 1, 1.2],
    [17500, 24999, 0.8, 1],
    [25000, 35000, 0.6, 0.7],
  ],
};

/** The Heat Sink Table for spheroids (p. 67): the divisor by engine mass, for a military and a civilian craft. The civilian column prints no row for 520 to 619 tons (between divisors 18 and 20). */
export const BS_SPHEROID_HEAT_DIVISORS: readonly { divisor: number; military?: readonly [number, number]; civilian?: readonly [number, number] }[] = [
  { divisor: 1, military: [0, 19] },
  { divisor: 2, military: [20, 49] },
  { divisor: 3, military: [50, 99], civilian: [0, 19] },
  { divisor: 4, military: [100, 159], civilian: [20, 39] },
  { divisor: 5, military: [160, 229], civilian: [40, 49] },
  { divisor: 6, military: [230, 299], civilian: [50, 69] },
  { divisor: 7, military: [300, 389], civilian: [70, 89] },
  { divisor: 8, military: [390, 499], civilian: [90, 119] },
  { divisor: 9, military: [500, 619], civilian: [120, 149] },
  { divisor: 10, military: [620, 899], civilian: [150, 219] },
  { divisor: 12, military: [900, 1239], civilian: [220, 299] },
  { divisor: 14, military: [1240, 1639], civilian: [300, 389] },
  { divisor: 16, military: [1640, 2099], civilian: [390, 489] },
  { divisor: 18, military: [2100, 2599], civilian: [490, 519] },
  { divisor: 20, military: [2600, 4099], civilian: [620, 979] },
  { divisor: 25, military: [4100, 5999], civilian: [980, 1399] },
  { divisor: 30, military: [6000, 8499], civilian: [1400, 1919] },
  { divisor: 35, military: [8500, 10999], civilian: [1920, 2499] },
  { divisor: 40, military: [11000, 13499], civilian: [2500, 3199] },
  { divisor: 45, military: [13500, 16999], civilian: [3200, 3999] },
  { divisor: 50, military: [17000, Infinity], civilian: [4000, 5799] },
  { divisor: 60, civilian: [5800, 7799] },
  { divisor: 70, civilian: [7800, 10499] },
  { divisor: 80, civilian: [10500, 12999] },
  { divisor: 90, civilian: [13000, 15999] },
  { divisor: 100, civilian: [16000, Infinity] },
];

export interface BsDropShipInput {
  mass: number;
  shape: AeroShape;
  use: "military" | "civilian";
  techBase: string;
  safeThrust: number;
  /** The Structural Integrity the player assigns (at least the Maximum Thrust). */
  si: number;
  /** A tug: its structure is 10 percent heavier (p. 66). */
  tug?: boolean;
}

export interface BsDropShipFigures {
  maxThrust: number;
  engineTons: number;
  fuelPointsPerTon: number | undefined;
  tonsPerBurnDay: number | undefined;
  /** The least fuel space: 20 times the burn-day value (p. 66). */
  minFuelTons: number | undefined;
  structureTons: number;
  bridgeTons: number;
  /** Engine heat sinks that cost no mass; for a spheroid, rounded up. Undefined where the table has no row. */
  freeHeatSinks: number | undefined;
  armorPointsPerTon: number | undefined;
  /** The armor a DropShip of this integrity may carry, as the page prints the formula. */
  armorLimitTons: number;
  /** The Armor Points added to each facing by the Structural Integrity (a tenth of it, rounded). */
  armorPerFacingBonus: number;
}

/** The figures the construction rules give a DropShip (pp. 64-67). */
export function bsDropShip(input: BsDropShipInput): BsDropShipFigures {
  const tech = techOf(input.techBase);
  const engineTons = round2(input.mass * input.safeThrust * BS_DROPSHIP_ENGINE_SHARE[tech]);
  const burn = input.use === "military" ? BS_MILITARY_BURN_DAY : band(BS_CIVILIAN_BURN_DAY, input.mass);
  const structure = (input.si * input.mass) / (input.shape === "spheroid" ? 500 : 200);
  let freeHeatSinks: number | undefined;
  if (input.shape === "aerodyne") freeHeatSinks = Math.floor(engineTons / (input.use === "military" ? 20 : 60));
  else {
    const row = BS_SPHEROID_HEAT_DIVISORS.find((r) => {
      const span = input.use === "military" ? r.military : r.civilian;
      return span !== undefined && engineTons >= span[0] && engineTons <= span[1] + 0.999;
    });
    freeHeatSinks = row === undefined ? undefined : Math.ceil(engineTons / row.divisor);
  }
  const armorRow = BS_DROPSHIP_ARMOR[input.shape].find(([lo, hi]) => input.mass >= lo && input.mass <= hi);
  return {
    maxThrust: bsMaxThrust(input.safeThrust),
    engineTons,
    fuelPointsPerTon: band(BS_DROPSHIP_FUEL_POINTS, input.mass),
    tonsPerBurnDay: burn,
    minFuelTons: burn === undefined ? undefined : round2(burn * 20),
    structureTons: round2(structure * (input.tug === true ? 1.1 : 1)),
    bridgeTons: round2(input.mass * 0.0075),
    freeHeatSinks,
    armorPointsPerTon: armorRow === undefined ? undefined : armorRow[tech === "clan" ? 3 : 2],
    armorLimitTons: round2(input.si * (input.shape === "spheroid" ? 4.5 : 3.6)),
    armorPerFacingBonus: Math.round(input.si / 10),
  };
}

/** Fuel pumps: 2 percent of the fuel tank space, rounded up to a whole ton (pp. 66, 73; the examples print 7 for 337 and 8 for 400). */
export const bsPumpTons = (fuelTons: number): number => Math.ceil(Math.round(fuelTons * 0.02 * 1e6) / 1e6);

// ---- JumpShips and WarShips ---------------------------------------------------------------------------------------------------------

/** Fuel (p. 73): Thrust Points a ton of fuel gives a JumpShip or WarShip, by mass. */
export const BS_LARGE_FUEL_POINTS: readonly (readonly [number, number, number])[] = [
  [5500, 89999, 4],
  [90000, 109999, 2],
  [110999, 249999, 1],
  [250000, Infinity, 0.5],
];
/** Heat-expansion fuel (p. 73): tons per burn-day by mass. */
export const BS_LARGE_BURN_DAY: readonly (readonly [number, number, number])[] = [
  [5500, 49999, 2.82],
  [50000, 99999, 9.77],
  [100000, 199999, 19.75],
  [200000, Infinity, 39.52],
];
/** Armor Points a ton gives a JumpShip or WarShip (p. 74): [from, to, Inner Sphere, Clan]. */
export const BS_LARGE_ARMOR: readonly (readonly [number, number, number, number])[] = [
  [5500, 14999, 1.6, 2],
  [15000, 149999, 0.8, 1],
  [150000, 249999, 0.6, 0.7],
  [250000, Infinity, 0.4, 0.5],
];

export interface BsLargeInput {
  kind: "jumpship" | "warship";
  mass: number;
  techBase: string;
  /** Safe Thrust: a JumpShip's station-keeping drive gives 0.2 (0.1 G) to 0.4; a WarShip's is a DropShip's. */
  safeThrust: number;
  /** A WarShip (or any ship) with the compact core (p. 72). A JumpShip's is the standard core. */
  compactCore?: boolean;
  si: number;
}

export interface BsLargeFigures {
  maxThrust: number;
  kfDriveTons: number;
  kfDriveIntegrity: number;
  sailTons: number;
  sailIntegrity: number;
  /** 1.2 percent of the mass for each 0.2 of Safe Thrust (p. 73; 1,140 tons for 0.2 on a 95,000-ton ship). */
  engineTons: number;
  fuelPointsPerTon: number | undefined;
  tonsPerBurnDay: number | undefined;
  structureTons: number;
  bridgeTons: number;
  /** 45 plus the square root of twice the engine's mass (p. 74), rounded down. */
  freeHeatSinks: number;
  armorPointsPerTon: number | undefined;
  /** A JumpShip carries a ton of armor for each 12 tons of structure, a WarShip a ton for each 50 (p. 74). */
  armorLimitTons: number;
}

/** The figures the construction rules give a JumpShip or WarShip (pp. 72-74). */
export function bsLarge(input: BsLargeInput): BsLargeFigures {
  const tech = techOf(input.techBase);
  const compact = input.compactCore === true;
  const kfDriveTons = round2(input.mass * (compact ? 0.4525 : 0.95));
  const kfDriveIntegrity = compact ? 2 + kfDriveTons / 25000 : 1.2 + kfDriveTons / 60000;
  const sailTons = compact ? 30 + input.mass / 20000 : 30 + input.mass / 7500;
  const sailRounded = Math.round(sailTons);
  const engineTons = round2(input.mass * 0.012 * (input.safeThrust / 0.2));
  const structureTons = input.kind === "warship" || compact ? (input.si / 10) * (input.mass / 100) : input.mass / 150;
  const armorRow = BS_LARGE_ARMOR.find(([lo, hi]) => input.mass >= lo && input.mass <= hi);
  return {
    maxThrust: bsMaxThrust(input.safeThrust),
    kfDriveTons,
    kfDriveIntegrity: round2(kfDriveIntegrity),
    sailTons: sailRounded,
    sailIntegrity: Math.round(1 + sailRounded / 20),
    engineTons,
    fuelPointsPerTon: band(BS_LARGE_FUEL_POINTS, input.mass),
    tonsPerBurnDay: band(BS_LARGE_BURN_DAY, input.mass),
    structureTons: round2(structureTons),
    bridgeTons: round2(input.mass * 0.0025),
    freeHeatSinks: Math.floor(45 + Math.sqrt(engineTons * 2)),
    armorPointsPerTon: armorRow === undefined ? undefined : armorRow[tech === "clan" ? 3 : 2],
    armorLimitTons: round2(structureTons / (input.kind === "warship" ? 50 : 12)),
  };
}

/** The mass limits of each craft the Rulebook builds (pp. 64, 72): DropShips 100 to 100,000 tons (an aerodyne to 35,000), JumpShips to 500,000, WarShips to 2,500,000. */
export const BS_MASS_LIMITS = {
  spheroid: { min: 100, max: 100000 },
  aerodyne: { min: 100, max: 35000 },
  jumpship: { min: undefined, max: 500000 },
  warship: { min: undefined, max: 2500000 },
} as const;
