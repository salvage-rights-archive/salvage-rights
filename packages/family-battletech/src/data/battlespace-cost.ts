// BattleSpace (FASA 1680, 1993): the Construction Cost Table (Rulebook printed p. 77) and the Labor Cost Table (p. 78), as figures. Read on the English page image and
// checked against the Spanish edition's typeset pages (Battlespace-Ocr.pdf, printed pp. 77-78). Prices are C-bills. Each row is a price as a few terms, so the
// rules can work it out for a craft: `base` a flat price, `perMass` a price for each ton of the craft, `perDropShip` a price for each DropShip the ship carries
// (the K-F drive's), `perThrustMass` a price for each Thrust Point for each hundred tons of the craft (the drive unit), `perOccupant` a price for each passenger
// plus a tenth of the crew (life support). The unit says what the quantity of the row counts. Nothing of the book's text is kept.
//
// Three K-F drive lines are not prices but multiples of the K-F drive components' total: the compact core (x100), the lithium-fusion battery (x10) and the compact
// core's lithium-fusion battery (x1,000); `KF_MULTIPLES` holds them. The book says "multiply total cost of K-F drive components by" and not what the product is
// the price of: the compact core is the drive's own price (a compact core "costs 100 times more", p. 72), the batteries a line of their own. That is our reading.
//
// The Labor Cost Table prints, for a spheroid DropShip "Total component cost x 7", an aerodyne "x 9", a JumpShip "+ 25%", a WarShip "+ 100% (estimated)" and a space
// station "+ 400% (built on site)", to be added to the components' cost (p. 76). Reading the x rows as the labor cost itself and the + rows as that share of the
// components is our reading; the rows are kept here as printed.

export interface BsCostRow {
  id: string;
  name: string;
  /** What the quantity counts. */
  unit: string;
  base?: number;
  perMass?: number;
  perDropShip?: number;
  perThrustMass?: number;
  perOccupant?: number;
  /** The row is part of the K-F drive (the multiples apply to their total). */
  kf?: true;
}

export const BS_COST_PAGE = 77;
export const BS_LABOR_PAGE = 78;

export const BS_COST_ROWS: readonly BsCostRow[] = [
  {
    id: "altitude-thruster",
    name: "Altitude thruster",
    unit: "thrusters",
    base: 25_000,
  },
  { id: "armor", name: "Armor", unit: "tons", base: 1_000 },
  { id: "case", name: "CASE", unit: "systems", base: 50_000 },
  { id: "bridge", name: "Bridge", unit: "bridges", base: 200_000, perMass: 10 },
  { id: "computer", name: "Computer", unit: "computers", base: 200_000 },
  {
    id: "docking-collar",
    name: "Docking collar",
    unit: "collars",
    base: 10_000,
  },
  {
    id: "docking-hardpoint",
    name: "Docking hardpoint / JumpShip docking collar",
    unit: "items",
    base: 100_000,
  },
  {
    id: "tug-adapter",
    name: "Tug docking/towing adapter",
    unit: "adapters",
    base: 100_000,
  },
  { id: "door", name: "Door", unit: "doors", base: 1_000 },
  {
    id: "double-heat-sink",
    name: "Double heat sink",
    unit: "sinks",
    base: 6_000,
  },
  { id: "heat-sink", name: "Heat sink", unit: "sinks", base: 2_000 },
  {
    id: "drive-unit",
    name: "Drive unit",
    unit: "drive units",
    perThrustMass: 500,
  },
  {
    id: "energy-batteries",
    name: "Energy storage batteries",
    unit: "batteries",
    base: 1_000_000,
  },
  {
    id: "engine",
    name: "Engine (power plant)",
    unit: "tons of engine",
    base: 1_000,
  },
  {
    id: "engine-control",
    name: "Engine control equipment",
    unit: "sets",
    base: 1_000,
  },
  { id: "escape-pod", name: "Escape pod", unit: "pods", base: 5_000 },
  { id: "fire-control", name: "Fire control", unit: "systems", base: 100_000 },
  { id: "fuel-tank", name: "Fuel tank", unit: "tons", base: 200 },
  {
    id: "grav-deck-small",
    name: "Grav deck (less than 100 meters)",
    unit: "decks",
    base: 5_000_000,
  },
  {
    id: "grav-deck-medium",
    name: "Grav deck (100-250 meters)",
    unit: "decks",
    base: 10_000_000,
  },
  {
    id: "grav-deck-large",
    name: "Grav deck (250+ meters)",
    unit: "decks",
    base: 40_000_000,
  },
  {
    id: "gunnery-control",
    name: "Gunnery control",
    unit: "arcs with weapons",
    base: 10_000,
  },
  {
    id: "kf-coil",
    name: "K-F drive: coil",
    unit: "coils",
    base: 60_000_000,
    perDropShip: 75_000_000,
    kf: true,
  },
  {
    id: "kf-initiator",
    name: "K-F drive: initiator",
    unit: "initiators",
    base: 25_000_000,
    perDropShip: 5_000_000,
    kf: true,
  },
  {
    id: "kf-controller",
    name: "K-F drive: controller",
    unit: "controllers",
    base: 50_000_000,
    kf: true,
  },
  {
    id: "kf-tank",
    name: "K-F drive: tank",
    unit: "points of Integrity",
    base: 50_000,
    kf: true,
  },
  {
    id: "kf-sail",
    name: "K-F drive: sail",
    unit: "tons",
    base: 50_000,
    kf: true,
  },
  {
    id: "kf-charging",
    name: "K-F drive: charging system",
    unit: "systems",
    base: 500_000,
    perDropShip: 200_000,
    kf: true,
  },
  { id: "landing-gear", name: "Landing gear", unit: "sets", perMass: 10 },
  {
    id: "life-support",
    name: "Life support",
    unit: "systems",
    perOccupant: 50_000,
  },
  { id: "lifeboat", name: "Lifeboat", unit: "boats", base: 5_000 },
  {
    id: "mech-cubicle",
    name: "'Mech/Fighter storage cubicle",
    unit: "cubicles",
    base: 20_000,
  },
  {
    id: "vehicle-cubicle",
    name: "Vehicle storage cubicle",
    unit: "vehicles",
    base: 10_000,
  },
  { id: "radar", name: "Radar", unit: "sets", base: 80_000 },
  {
    id: "repair-pressurized",
    name: "Repair facilities (pressurized)",
    unit: "tons of facility",
    base: 10_000,
  },
  {
    id: "repair-unpressurized",
    name: "Repair facilities (unpressurized)",
    unit: "tons of facility",
    base: 5_000,
  },
  { id: "structure", name: "Structure", unit: "SI points", base: 100_000 },
];

/** The K-F drive multiples (see the header): the factor on the K-F drive components' total. */
export const KF_MULTIPLES = {
  compactCore: 100,
  lithiumFusion: 10,
  lithiumFusionCompact: 1_000,
} as const;

export type BsLaborKind =
  | "spheroid-dropship"
  | "aerodyne-dropship"
  | "jumpship"
  | "warship"
  | "station";

/** The Labor Cost Table as printed: `times` is the "x" rows' factor, `plus` the "+" rows' share (1 = 100 percent). */
export const BS_LABOR: Record<
  BsLaborKind,
  { label: string; printed: string; times?: number; plus?: number }
> = {
  "spheroid-dropship": {
    label: "Spheroid DropShip",
    printed: "Total component cost x 7",
    times: 7,
  },
  "aerodyne-dropship": {
    label: "Aerodyne DropShip",
    printed: "Total component cost x 9",
    times: 9,
  },
  jumpship: {
    label: "JumpShip",
    printed: "Total component cost + 25%",
    plus: 0.25,
  },
  warship: {
    label: "WarShip",
    printed: "Total component cost + 100% (estimated)",
    plus: 1,
  },
  station: {
    label: "Space station",
    printed: "Total component cost + 400% (built on site)",
    plus: 4,
  },
};

/**
 * The book's other cost remarks (p. 76), as figures: a ready-made craft costs about 150 percent more than building one; fuel is 500 to 3,000 C-bills a ton and is not in
 * the price. The English scan cuts the line after "approximately 15" (the page edge); the Spanish edition prints 150 percent, which is the figure kept. The app
 * only shows it.
 */
export const BS_COST_REMARKS = {
  readyMadePercentMore: 150,
  fuelPerTon: [500, 3_000] as const,
};
