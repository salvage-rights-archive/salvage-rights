// Construction is a mass budget, not a free point buy. Every class spends its tonnes on a chassis, armour,
// weapons, batteries, fuel, and support; validation refuses a design that spends more than its budget.
// A mech's chassis fraction rises with walking speed, a vehicle's with road speed, and a space frame has no
// legs at all, so it spends the saved mass on thrusters and fuel instead.
import { arcsFor, totalRating } from "./arcs";
import { armourTypeById, weaponById } from "./catalog";
import type {
  Arc,
  ArmourType,
  Defence,
  Quality,
  UnitClass,
  UnitDesign,
  Weapon,
} from "./types";

export interface UnitInput {
  readonly id: string;
  readonly name: string;
  readonly class: UnitClass;
  readonly mass: number;
  readonly quality?: Quality;
  readonly speedKph?: number;
  readonly thrust?: number;
  readonly zeroG?: boolean;
  readonly armourTypeId: string;
  /** Only the arcs given are built: three for the table game, six for a full space record. */
  readonly armour: Readonly<Partial<Record<Arc, number>>>;
  readonly arcs?: readonly Arc[];
  readonly weapons: readonly {
    readonly weaponId: string;
    readonly count: number;
  }[];
  readonly batteries?: number;
  readonly fuelTons?: number;
  readonly transport?: number;
  readonly crew?: number;
}

export interface Finding {
  readonly code:
    | "mass"
    | "armour"
    | "weapon"
    | "crew"
    | "mobility"
    | "transport"
    | "battery";
  readonly message: string;
}

const QUALITY_FACTOR: Readonly<Record<Quality, number>> = {
  green: 0.8,
  regular: 1,
  veteran: 1.2,
  elite: 1.5,
};

const chassisFraction = (
  unitClass: UnitClass,
  speedKph = 0,
  zeroG = false,
): number => {
  if (unitClass === "mech")
    return zeroG ? 0.34 : Math.min(0.85, Math.max(0.5, 0.45 + speedKph / 100));
  if (unitClass === "vehicle")
    return Math.min(0.75, Math.max(0.4, 0.35 + speedKph / 200));
  if (unitClass === "air")
    return Math.min(0.6, Math.max(0.3, 0.3 + speedKph / 500));
  if (unitClass === "spacecraft") return 0.35;
  return 0.1;
};

const weaponOf = (id: string): Weapon | undefined => weaponById(id);

export const weaponMass = (
  weapons: readonly { readonly weaponId: string; readonly count: number }[],
): number =>
  weapons.reduce((sum, mounted) => {
    const weapon = weaponOf(mounted.weaponId);
    return sum + (weapon ? weapon.mass * mounted.count : 0);
  }, 0);

const batteryMass = (
  design: Pick<UnitDesign, "class" | "mass" | "batteries">,
): number =>
  design.class === "mech"
    ? (design.batteries ?? Math.round(design.mass / 10))
    : 0;

const armourMass = (
  design: Pick<UnitDesign, "defence" | "armourTypeId">,
): number => {
  const armour = armourTypeById(design.armourTypeId);
  return armour ? totalRating(design) * armour.massPerRating : 0;
};

export const massOf = (design: UnitDesign): number =>
  design.mass * chassisFraction(design.class, design.speedKph, design.zeroG) +
  armourMass(design) +
  weaponMass(design.weapons) +
  batteryMass(design) +
  (design.fuelTons ?? 0) +
  design.mass * 0.05;

const defenceFor = (rating: number, armour: ArmourType): Defence => {
  const safe = Math.max(0, Math.min(armour.maxRating, Math.floor(rating)));
  return { rating: safe, integrity: Math.max(1, Math.ceil(safe / 2)) };
};

export const buildUnit = (input: UnitInput): UnitDesign => {
  const armour = armourTypeById(input.armourTypeId);
  if (!armour) throw new Error(`Unknown armour type: ${input.armourTypeId}`);
  const defence: Partial<Record<Arc, Defence>> = {};
  for (const [arc, rating] of Object.entries(input.armour)) {
    if (rating === undefined) continue;
    defence[arc as Arc] = defenceFor(rating, armour);
  }
  return {
    id: input.id,
    name: input.name,
    class: input.class,
    mass: input.mass,
    quality: input.quality ?? "regular",
    speedKph: input.speedKph,
    thrust: input.thrust,
    zeroG: input.zeroG,
    armourTypeId: input.armourTypeId,
    defence,
    ...(input.arcs === undefined ? {} : { arcs: input.arcs }),
    weapons: input.weapons,
    batteries: input.batteries,
    fuelTons: input.fuelTons,
    transport: input.transport,
    crew: input.crew ?? 1,
  };
};

export const validateUnit = (design: UnitDesign): Finding[] => {
  const findings: Finding[] = [];
  const armour = armourTypeById(design.armourTypeId);
  if (!armour)
    findings.push({
      code: "armour",
      message: `Unknown armour type "${design.armourTypeId}".`,
    });
  const arcs = arcsFor(design);
  if (arcs.length === 0)
    findings.push({
      code: "armour",
      message: "A unit needs at least one facing.",
    });
  for (const facing of arcs) {
    const value = design.defence[facing];
    if (!value)
      findings.push({
        code: "armour",
        message: `The ${facing} facing has no rating.`,
      });
    else if (value.rating < 0)
      findings.push({
        code: "armour",
        message: `The ${facing} rating is below zero.`,
      });
    else if (armour && value.rating > armour.maxRating) {
      findings.push({
        code: "armour",
        message: `The ${facing} rating is above ${String(armour.maxRating)} for ${armour.name}.`,
      });
    }
  }
  for (const mounted of design.weapons) {
    if (!weaponOf(mounted.weaponId))
      findings.push({
        code: "weapon",
        message: `Unknown weapon "${mounted.weaponId}".`,
      });
    if (mounted.count < 1)
      findings.push({
        code: "weapon",
        message: `"${mounted.weaponId}" is mounted ${String(mounted.count)} times; it needs at least one.`,
      });
  }
  if (massOf(design) > design.mass + 0.1)
    findings.push({
      code: "mass",
      message: `The parts use ${massOf(design).toFixed(1)} t of a ${design.mass.toFixed(1)} t budget.`,
    });
  if (design.crew < 1)
    findings.push({
      code: "crew",
      message: "A unit needs at least one crew member.",
    });
  if (
    design.class !== "infantry" &&
    design.class !== "spacecraft" &&
    !design.zeroG &&
    (design.speedKph ?? 0) <= 0
  )
    findings.push({
      code: "mobility",
      message: "A ground or air unit needs a speed.",
    });
  if (design.class === "spacecraft" && (design.thrust ?? 0) <= 0)
    findings.push({ code: "mobility", message: "A spacecraft needs thrust." });
  if ((design.transport ?? 0) < 0)
    findings.push({
      code: "transport",
      message: "Transport capacity cannot be negative.",
    });
  if ((design.batteries ?? 0) < 0)
    findings.push({
      code: "battery",
      message: "Battery count cannot be negative.",
    });
  return findings;
};

/** Requisition is the table's budget number. Spacecraft use a fleet scale instead of the ground formula. */
export const requisitionValue = (design: UnitDesign): number => {
  const ratings = totalRating(design);
  const base =
    design.class === "spacecraft"
      ? design.mass * 0.02 + weaponMass(design.weapons) * 0.5 + ratings * 5
      : design.mass * 0.5 + weaponMass(design.weapons) * 8 + ratings * 2;
  return Math.round(base * QUALITY_FACTOR[design.quality]);
};
