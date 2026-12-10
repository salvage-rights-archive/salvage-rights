// The cost of a BattleSpace craft by the Rulebook's cost steps (pp. 76-78): each component's price from the Construction Cost Table (data/battlespace-cost.ts), the
// weapons' prices from the Master Weapons Table, the K-F drive's multiples, and the Labor Cost Table's addition for a craft larger than a fighter. A worksheet, not a
// check: the Sourcebook prints each design's cost and its ships were not built by these steps, so the figures are shown beside a design and never held against it.
// The quantities the record can give (the engine's tons, the structure's SI points, the fuel tank, the K-F drive's integrity and sail) start filled in; the player
// sets the rest (`bs.costQuantities`), and a quantity the player has set wins. The labor and the K-F multiples are read as the data file says ("our reading").
import { BS_COST_ROWS, BS_LABOR, KF_MULTIPLES } from "../data/battlespace-cost";
import type { BsCostRow, BsLaborKind } from "../data/battlespace-cost";
import { bsWeaponById } from "../data/battlespace-weapons";
import type { AeroRecord } from "./aero";
import { bsDropShip, bsLarge, bsMaxThrust } from "./battlespace-construction";
import type { BsSection } from "./battlespace-section";

/** The craft's own figures the prices read. */
export interface BsCostFigures {
  mass: number;
  safeThrust: number;
  /** The DropShips a ship carries at most (the K-F drive's price grows with it). */
  dropShips: number;
  passengers: number;
  crew: number;
}

/** The price of one unit of a row for a craft of these figures. */
export function bsRowPrice(row: BsCostRow, f: BsCostFigures): number {
  return (
    (row.base ?? 0) +
    (row.perMass ?? 0) * f.mass +
    (row.perDropShip ?? 0) * f.dropShips +
    (row.perThrustMass === undefined
      ? 0
      : row.perThrustMass * f.safeThrust * (f.mass / 100)) +
    (row.perOccupant === undefined
      ? 0
      : row.perOccupant * (f.passengers + f.crew / 10))
  );
}

export const bsLaborKindOf = (
  record: Pick<AeroRecord, "unitType" | "shape">,
): BsLaborKind | undefined => {
  switch (record.unitType) {
    case "dropship":
      return record.shape === "spheroid"
        ? "spheroid-dropship"
        : "aerodyne-dropship";
    case "jumpship":
      return "jumpship";
    case "warship":
      return "warship";
    case "space-station":
      return "station";
    default:
      return undefined;
  }
};

export interface BsCostLine {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  /** The quantity came from the record (true) or the player set it (false). */
  derived: boolean;
  price: number;
  total: number;
}

export interface BsCostSheet {
  figures: BsCostFigures;
  lines: BsCostLine[];
  /** Weapons built from single weapons, priced from the Master Weapons Table (ammunition is not counted: BattleSpace keeps none). */
  weaponsCost: number;
  /** Weapon bays taken from the Sourcebook (a class with figures, not weapons): they cannot be priced. */
  unpricedBays: number;
  /** The K-F drive components' total at the table's prices, and the extra the compact core and the lithium-fusion battery add (our reading). */
  kfDrive: number;
  kfExtra: number;
  components: number;
  laborKind: BsLaborKind;
  labor: number;
  total: number;
}

/** The quantities a record can give a worksheet: its figures from the construction rules where it is a ship the rules build. */
export function bsCostDefaults(record: AeroRecord): Record<string, number> {
  const bs = record.bs;
  const out: Record<string, number> = {};
  if (bs === undefined || record.tons <= 0) return out;
  const maxThrust = bsMaxThrust(record.thrust.safe);
  const si = record.si ?? Math.max(1, maxThrust);
  out.bridge = 1;
  out.structure = si;
  out["fuel-tank"] = record.fuelTons;
  if (bs.heatSinks !== undefined) out["heat-sink"] = bs.heatSinks;
  const arcs = new Set(bs.weapons.map((line) => line.arc));
  out["gunnery-control"] = arcs.size;
  out["life-support"] = 1;
  out["drive-unit"] = 1;
  if (bs.kind === "dropship") {
    out["landing-gear"] = 1;
    out.engine = bsDropShip({
      mass: record.tons,
      shape: record.shape === "spheroid" ? "spheroid" : "aerodyne",
      use: record.use === "military" ? "military" : "civilian",
      techBase: record.techBase,
      safeThrust: record.thrust.safe,
      si,
    }).engineTons;
  } else if (bs.kind === "jumpship" || bs.kind === "warship") {
    const f = bsLarge({
      kind: bs.kind,
      mass: record.tons,
      techBase: record.techBase,
      safeThrust: record.thrust.safe,
      si,
      compactCore: bs.kind === "warship",
    });
    out.engine = f.engineTons;
    out["kf-coil"] = 1;
    out["kf-initiator"] = 1;
    out["kf-controller"] = 1;
    out["kf-charging"] = 1;
    out["kf-tank"] = Math.round(bs.kfDriveIntegrity ?? f.kfDriveIntegrity);
    out["kf-sail"] = f.sailTons;
    out["compact-core"] = bs.kind === "warship" ? 1 : 0;
  }
  return out;
}

/** The worksheet of a ship, or undefined for a craft the Labor Cost Table does not price (a fighter or small craft). */
export function bsCostSheet(record: AeroRecord): BsCostSheet | undefined {
  const bs: BsSection | undefined = record.bs;
  const laborKind = bsLaborKindOf(record);
  if (bs === undefined || laborKind === undefined) return undefined;
  const figures: BsCostFigures = {
    mass: record.tons,
    safeThrust: record.thrust.safe,
    dropShips: bs.dropShipCapacity ?? 0,
    passengers: bs.passengers ?? 0,
    crew: record.crew ?? 0,
  };
  const defaults = bsCostDefaults(record);
  const set = bs.costQuantities ?? {};
  const lines: BsCostLine[] = BS_COST_ROWS.map((row) => {
    const own = set[row.id];
    const quantity = own ?? defaults[row.id] ?? 0;
    const price = bsRowPrice(row, figures);
    return {
      id: row.id,
      name: row.name,
      unit: row.unit,
      quantity,
      derived: own === undefined,
      price,
      total: price * quantity,
    };
  });
  let weaponsCost = 0;
  let unpricedBays = 0;
  for (const line of bs.weapons) {
    if (line.parts === undefined || line.parts.length === 0) {
      unpricedBays += 1;
      continue;
    }
    for (const part of line.parts)
      weaponsCost += (bsWeaponById(part.weapon)?.cost ?? 0) * part.count;
  }
  const kfDrive = lines
    .filter(
      (line) => BS_COST_ROWS.find((row) => row.id === line.id)?.kf === true,
    )
    .reduce((sum, line) => sum + line.total, 0);
  const compact = (set["compact-core"] ?? defaults["compact-core"] ?? 0) > 0;
  const lithium = (set["lithium-fusion"] ?? 0) > 0;
  const kfExtra =
    (compact ? kfDrive * (KF_MULTIPLES.compactCore - 1) : 0) +
    (lithium
      ? kfDrive *
        (compact
          ? KF_MULTIPLES.lithiumFusionCompact
          : KF_MULTIPLES.lithiumFusion)
      : 0);
  const components =
    lines.reduce((sum, line) => sum + line.total, 0) + weaponsCost + kfExtra;
  const rule = BS_LABOR[laborKind];
  const labor = components * (rule.times ?? rule.plus ?? 0);
  return {
    figures,
    lines,
    weaponsCost,
    unpricedBays,
    kfDrive,
    kfExtra,
    components,
    laborKind,
    labor,
    total: components + labor,
  };
}
