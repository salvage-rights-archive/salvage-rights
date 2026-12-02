// Construction is a mass budget, not a free point buy. Every class spends its tonnes on a chassis, armour,
// weapons, batteries, fuel, and support; validation refuses a design that spends more than its budget.
// A mech's chassis fraction rises with walking speed, a vehicle's with road speed, and a space frame has no
// legs at all, so it spends the saved mass on thrusters and fuel instead.
import { arcsFor, totalAv } from "./arcs";
import { armourTypeById, equipmentById, weaponById } from "./catalog";
import { isEnabled } from "./extensions";
import type { Ruleset } from "./extensions";
import type {
  Arc,
  ArmourType,
  Defence,
  MountedEquipment,
  MountedWeapon,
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
  readonly weapons: readonly MountedWeapon[];
  readonly equipment?: readonly MountedEquipment[];
  readonly batteries?: number;
  readonly fuelTons?: number;
  readonly transport?: number;
  readonly crew?: number;
  /** The optional module this record belongs to; absent means core. See `extensions.ts`. */
  readonly extension?: UnitDesign["extension"];
}

export interface Finding {
  readonly code:
    | "mass"
    | "armour"
    | "weapon"
    | "equipment"
    | "crew"
    | "mobility"
    | "transport"
    | "battery"
    | "balance";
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
  // Ground 'Mech frame: 22% of mass plus one point per km/h of walking speed. The old 45% + speed/100 band (55-60%
  // for a 10-15 km/h machine) came from a reading of the workbook that the workbook does not support: David's own
  // F-3 Janissary sheet carries 19 t of weapons on a 55 t chassis before armour or batteries, so a 55-60% frame
  // leaves the canon machine ten tonnes overweight. At 22% + speed the same Janissary built from the sheet's parts
  // comes to 52.8 t and Cassie's Lady Ren to about 39 t, both legal. Recorded in docs 21, §5.
  if (unitClass === "mech")
    return zeroG ? 0.34 : Math.min(0.62, Math.max(0.22, 0.22 + speedKph / 100));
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

/** Fitted systems — shields, designators, sensors — cost tonnage like weapons do. */
export const equipmentMass = (
  equipment: readonly MountedEquipment[] | undefined,
): number =>
  (equipment ?? []).reduce((sum, fitted) => {
    const item = equipmentById(fitted.equipmentId);
    return sum + (item ? item.mass * (fitted.count ?? 1) : 0);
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
  return armour ? totalAv(design) * armour.massPerAv : 0;
};

/** The armament cast into the frame: it is part of the chassis and no pilot may pull it out. */
export const fixedWeapons = (
  design: Pick<UnitDesign, "weapons">,
): readonly MountedWeapon[] =>
  design.weapons.filter((mounted) => mounted.mount === "fixed");

/** The armament loaded for the mission: chosen by the pilot and the crew, and swappable between games. */
export const podWeapons = (
  design: Pick<UnitDesign, "weapons">,
): readonly MountedWeapon[] =>
  design.weapons.filter((mounted) => mounted.mount !== "fixed");

/**
 * Open tonnage: what the pod load already weighs, plus whatever the chassis has not spent. A pilot can refill the
 * whole figure with other weapons between missions and the machine stays legal, so long as the total mass holds.
 */
export const podSpaceTons = (design: UnitDesign): number =>
  Math.max(0, design.mass - massOf(design)) + weaponMass(podWeapons(design));

/**
 * Reloads the pod mounts and leaves the fixed ones alone. Mass is not checked here — `validateUnit` is what says
 * whether the new load fits, and a table that overloads a chassis should see the finding rather than a silent trim.
 */
export const withPodLoad = (
  design: UnitDesign,
  load: readonly MountedWeapon[],
): UnitDesign => ({
  ...design,
  weapons: [
    ...fixedWeapons(design),
    ...load.map((mounted) => ({ ...mounted, mount: "pod" as const })),
  ],
});

export const massOf = (design: UnitDesign): number =>
  design.mass * chassisFraction(design.class, design.speedKph, design.zeroG) +
  armourMass(design) +
  weaponMass(design.weapons) +
  equipmentMass(design.equipment) +
  batteryMass(design) +
  (design.fuelTons ?? 0) +
  design.mass * 0.05;

/**
 * What an underweight chassis buys. A machine below its budget is carrying less frame, less plate and fewer guns than
 * it could, so it is quicker, its batteries last longer, and it answers the stick more precisely. The numbers are
 * ours (docs 02, §2.10) and every one of them is paid for with protection or firepower the design does not have.
 */
export interface SpareCapacity {
  readonly tons: number;
  /** Share of the budget left unspent, 0–1. */
  readonly fraction: number;
  /** Extra battery charges, one per spare tonne to a maximum of six, mechs only. */
  readonly batteryCharges: number;
  /** Added to the design's top speed, capped at +20%. */
  readonly speedBonusKph: number;
  /** +1 to Piloting checks while a tenth of the budget is spare and the load is balanced. */
  readonly handlingBonus: number;
  /** Set when the spare is large enough that missing kit is the likelier explanation. */
  readonly advisory?: string;
}

const EMPTY_SPARE: SpareCapacity = {
  tons: 0,
  fraction: 0,
  batteryCharges: 0,
  speedBonusKph: 0,
  handlingBonus: 0,
};

/** Spare tonnage. Capped so a 90 t skeleton cannot outrun a Kestrel: +20% is the ceiling. */
export const spareCapacity = (
  design: UnitDesign,
  ruleset?: Ruleset,
): SpareCapacity => {
  if (!isEnabled(ruleset, "spare-tonnage")) return EMPTY_SPARE;
  const tons = Math.max(0, design.mass - massOf(design));
  if (tons <= 0) return EMPTY_SPARE;
  const fraction = design.mass > 0 ? tons / design.mass : 0;
  const walks =
    design.class === "mech" || design.class === "vehicle" || design.class === "air";
  const speedBonusKph = walks
    ? Math.round((design.speedKph ?? 0) * Math.min(0.2, fraction / 2))
    : 0;
  // Capped: a half-empty record should not carry a battleship's endurance. Six charges is a long fight.
  const batteryCharges = design.class === "mech" ? Math.min(6, Math.floor(tons)) : 0;
  const balanced = isEnabled(ruleset, "load-balance")
    ? loadBalance(design).balanced
    : true;
  const handlingBonus = fraction >= 0.1 && balanced ? 1 : 0;
  const advisory =
    fraction > 0.25
      ? "More than a quarter of the budget is unspent: check for missing kit or an unfilled pod load before treating this as a deliberately light machine."
      : undefined;
  return {
    tons,
    fraction,
    batteryCharges,
    speedBonusKph,
    handlingBonus,
    ...(advisory === undefined ? {} : { advisory }),
  };
};

/** Top speed with the spare-tonnage bonus applied. Movement uses this, not the sheet figure. */
export const effectiveSpeedKph = (
  design: UnitDesign,
  ruleset?: Ruleset,
): number => (design.speedKph ?? 0) + spareCapacity(design, ruleset).speedBonusKph;

/**
 * Left/right balance. Only mounts that declare a side count; an undeclared mount is central and cannot unbalance the
 * machine. A difference of more than a tonne and more than a tenth of the side-mounted mass is a finding.
 */
export interface LoadBalance {
  readonly left: number;
  readonly right: number;
  readonly centre: number;
  readonly imbalanceTons: number;
  readonly heavySide: "left" | "right" | "even";
  readonly balanced: boolean;
}

export const loadBalance = (
  design: Pick<UnitDesign, "weapons" | "equipment">,
): LoadBalance => {
  let left = 0;
  let right = 0;
  let centre = 0;
  const add = (mass: number, side: "left" | "right" | "centre" | undefined): void => {
    if (side === "left") left += mass;
    else if (side === "right") right += mass;
    else centre += mass;
  };
  for (const mounted of design.weapons) {
    const weapon = weaponOf(mounted.weaponId);
    if (weapon) add(weapon.mass * mounted.count, mounted.side);
  }
  for (const fitted of design.equipment ?? []) {
    const item = equipmentById(fitted.equipmentId);
    if (item) add(item.mass * (fitted.count ?? 1), fitted.side);
  }
  const imbalanceTons = Math.abs(left - right);
  const sideMass = left + right;
  const balanced = imbalanceTons <= Math.max(1, sideMass * 0.1);
  return {
    left,
    right,
    centre,
    imbalanceTons,
    heavySide: left === right ? "even" : left > right ? "left" : "right",
    balanced,
  };
};

const defenceFor = (rating: number, armour: ArmourType): Defence => {
  const safe = Math.max(0, Math.min(armour.maxAv, Math.floor(rating)));
  return { av: safe, integrity: Math.max(1, Math.ceil(safe / 2)) };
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
    ...(input.equipment === undefined ? {} : { equipment: input.equipment }),
    batteries: input.batteries,
    fuelTons: input.fuelTons,
    transport: input.transport,
    crew: input.crew ?? 1,
    ...(input.extension === undefined ? {} : { extension: input.extension }),
  };
};

export const validateUnit = (design: UnitDesign, ruleset?: Ruleset): Finding[] => {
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
    else if (value.av < 0)
      findings.push({
        code: "armour",
        message: `The ${facing} rating is below zero.`,
      });
    else if (armour && value.av > armour.maxAv) {
      findings.push({
        code: "armour",
        message: `The ${facing} rating is above ${String(armour.maxAv)} for ${armour.name}.`,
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
  for (const fitted of design.equipment ?? []) {
    if (!equipmentById(fitted.equipmentId))
      findings.push({
        code: "equipment",
        message: `Unknown equipment "${fitted.equipmentId}".`,
      });
  }
  if (isEnabled(ruleset, "load-balance")) {
    const balance = loadBalance(design);
    if (!balance.balanced)
      findings.push({
        code: "balance",
        message: `The ${balance.heavySide} side carries ${balance.imbalanceTons.toFixed(1)} t more than the other: the load is lopsided, and the machine loses the spare-tonnage handling bonus until it is trimmed.`,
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
  const ratings = totalAv(design);
  const base =
    design.class === "spacecraft"
      ? design.mass * 0.02 + weaponMass(design.weapons) * 0.5 + ratings * 5
      : design.mass * 0.5 + weaponMass(design.weapons) * 8 + ratings * 2;
  return Math.round(base * QUALITY_FACTOR[design.quality]);
};
