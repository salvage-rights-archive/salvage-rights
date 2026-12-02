// The starting catalogue. Ratings run 1-20: a light laser is 4, a naval laser 16, a spinal cannon 20.
// Ranges are real kilometres and deliberately much longer than a BattleTech-style table: 3 km for an
// autocannon, 9 km for a light laser, 370 km for a railgun, 8,000 km for a long-range missile, and a
// light-second (300,000 km) for capital guns. The story's own gear has ids here too — see
// docs/ten-thousand-fleets/07-equipment.md for the chapter each was found in.
import { availableUnder } from "./extensions";
import type { Ruleset } from "./extensions";
import type { ArmourType, Equipment, UnitClass, Weapon } from "./types";

export const WEAPONS: readonly Weapon[] = [
  {
    id: "light-autocannon",
    domain: "ground",
    name: "Light Autocannon",
    ap: 3,
    damage: 1,
    mass: 0.5,
    rangeKm: { ground: 3, space: 3 },
    ammoPerTon: 600,
    traits: ["ballistic"],
  },
  {
    id: "rotary-autocannon",
    domain: "ground",
    name: "30mm Rotary Autocannon",
    ap: 4,
    damage: 1,
    mass: 1.5,
    rangeKm: { ground: 3, space: 3 },
    ammoPerTon: 800,
    traits: ["ballistic"],
  },
  {
    // Ch. 55, 84: fixed bayonets on Na'xir rifles, cadet blades in the duel. Included as a weapon rather than prose so
    // an unarmed scene has something to roll; the table's smallest line.
    id: "combat-knife",
    domain: "infantry",
    name: "Combat Knife",
    ap: 1,
    damage: 1,
    mass: 0.0004,
    rangeKm: { ground: 0.05 },
    traits: ["anti-personnel"],
    extension: "field-kit",
  },
  {
    // Ch. 26: the gas-dispersal riot variant swaps nozzles on the flamethrower mount. Crowd control, not a war crime
    // button: it suppresses and stuns, and a sealed suit ignores it.
    id: "riot-gas-dispersal",
    domain: "ground",
    name: "Riot Gas Dispersal",
    ap: 1,
    damage: 1,
    mass: 0.8,
    rangeKm: { ground: 0.12 },
    traits: ["area", "suppression", "anti-personnel"],
    extension: "field-kit",
  },
  {
    id: "flechette-rifle",
    domain: "infantry",
    name: "Flechette Rifle",
    ap: 3,
    damage: 1,
    mass: 0.15,
    rangeKm: { ground: 1.2 },
    ammoPerTon: 400,
    traits: ["ballistic"],
  },
  {
    id: "light-laser",
    domain: "ground",
    name: "Light Laser",
    ap: 4,
    damage: 1,
    mass: 2,
    rangeKm: { ground: 9, space: 15 },
    battery: 1,
    traits: ["energy"],
  },
  {
    id: "medium-laser",
    domain: "ground",
    name: "Medium Laser",
    ap: 5,
    damage: 2,
    mass: 4,
    rangeKm: { ground: 12, space: 18 },
    battery: 1,
    traits: ["energy"],
  },
  {
    // Canon: "CO-4 laser rifles have a twelve-klick range" and a CO-4 is called a "mech grade laser rifle" (ch. 135).
    id: "co-4-laser-rifle",
    domain: "ground",
    name: "CO-4 Laser Rifle",
    ap: 6,
    damage: 2,
    mass: 4,
    rangeKm: { ground: 12, space: 18 },
    battery: 2,
    traits: ["energy"],
  },
  {
    // Workbook, F-3 Janissary: "Thermic Labs Mech Grade Flamethrower — Weight: 1 ton, Effective Range: 170 meters,
    // 32 shots". Ours said 3 t at 200 m — three times the mass, and the reason a Janissary could not be given the
    // arm-mounted flamethrower the serial says it carries (ch. 26).
    id: "flamethrower",
    domain: "ground",
    name: "Flamethrower",
    ap: 5,
    damage: 2,
    mass: 1,
    rangeKm: { ground: 0.17 },
    battery: 3,
    traits: ["energy"],
  },
  {
    id: "heavy-laser",
    domain: "ground",
    name: "Heavy Laser",
    ap: 7,
    damage: 3,
    mass: 8.5,
    rangeKm: { ground: 15, space: 20 },
    battery: 4,
    traits: ["energy"],
  },
  {
    id: "organic-lens-laser",
    domain: "ground",
    name: "Organic-Lens Laser",
    ap: 6,
    damage: 2,
    mass: 6,
    rangeKm: { ground: 4, space: 6 },
    battery: 2,
    traits: ["energy"],
  },
  {
    id: "plasma-accelerator",
    domain: "ground",
    name: "Plasma Accelerator",
    ap: 8,
    damage: 3,
    mass: 5,
    rangeKm: { ground: 2, space: 3 },
    battery: 5,
    traits: ["energy"],
  },
  {
    // Workbook, Lady Ren sheet: "2x IMT Plasma Blades — Weight: 0.5 tons each". Ours said 3 t each, which is what
    // made Cassie's refit look overweight.
    id: "plasma-blade",
    domain: "ground",
    name: "Plasma Blade",
    ap: 9,
    damage: 4,
    mass: 0.5,
    rangeKm: { ground: 0.05 },
    battery: 2,
    traits: ["energy"],
  },
  {
    // Workbook, Revenant Wolf: "4x Integrated Kotetsu Sonics Ultrasonic Claws — 0.5 tons each". A claw is a fingertip
    // replacement, not a two-tonne weapon.
    id: "ultrasonic-claws",
    domain: "ground",
    name: "Ultrasonic Claws",
    ap: 7,
    damage: 3,
    mass: 0.5,
    rangeKm: { ground: 0.05 },
    battery: 2,
    traits: ["energy"],
  },
  {
    id: "railgun",
    domain: "ground",
    name: "Railgun",
    ap: 12,
    damage: 4,
    mass: 8,
    rangeKm: { ground: 370, space: 370 },
    ammoPerTon: 150,
    traits: ["ballistic", "capital"],
  },
  {
    id: "short-range-missiles",
    domain: "ground",
    name: "Short-Range Missiles",
    ap: 6,
    damage: 2,
    cluster: 2,
    mass: 1,
    rangeKm: { ground: 36, space: 36 },
    ammoPerTon: 10,
    traits: ["missile"],
  },
  {
    id: "long-range-missiles",
    domain: "ground",
    name: "Long-Range Missiles",
    ap: 9,
    damage: 3,
    cluster: 3,
    mass: 1,
    rangeKm: { ground: 8000, space: 8000 },
    ammoPerTon: 5,
    traits: ["missile"],
  },
  {
    // Ch. 34: a Tagma's techs "pull the laser cannon on his shoulder ... for an antimissile turret" when the machine
    // has to survive a missile duel — a shoulder-mount swap, so it stays a ground weapon here. The 1.486 km figure is
    // ours (one mile); canon gives the fitting, not a range.
    id: "anti-missile",
    domain: "ground",
    name: "Anti-Missile Turret",
    ap: 2,
    damage: 1,
    mass: 0.5,
    rangeKm: { ground: 1.486, space: 1.486 },
    ammoPerTon: 600,
    traits: ["anti-missile", "ballistic"],
  },
  {
    id: "infantry-rifle",
    domain: "infantry",
    name: "Infantry Rifle",
    ap: 2,
    damage: 1,
    mass: 0.1,
    rangeKm: { ground: 1 },
    traits: ["ballistic"],
  },
  {
    id: "psi-rifle",
    domain: "infantry",
    name: "Psionic Rifle",
    ap: 3,
    damage: 1,
    mass: 0.2,
    rangeKm: { ground: 1 },
    battery: 1,
    traits: ["energy", "psionic", "stun"],
  },
  {
    id: "naval-laser",
    domain: "naval",
    name: "Naval Laser",
    ap: 16,
    damage: 8,
    mass: 2000,
    rangeKm: { space: 300000 },
    battery: 10,
    traits: ["energy", "capital"],
  },
  {
    id: "spinal-cannon",
    domain: "naval",
    name: "Spinal Cannon",
    ap: 20,
    damage: 12,
    mass: 20000,
    rangeKm: { space: 300000 },
    traits: ["capital"],
  },
  {
    id: "capital-missile",
    domain: "naval",
    name: "Capital Missile",
    ap: 15,
    damage: 6,
    cluster: 3,
    mass: 50,
    rangeKm: { space: 100000 },
    ammoPerTon: 1,
    traits: ["missile", "capital"],
  },
  {
    id: "point-defense",
    domain: "naval",
    name: "Point Defence",
    ap: 8,
    damage: 2,
    mass: 10,
    rangeKm: { space: 1000 },
    traits: ["anti-missile", "ballistic"],
  },
  {
    id: "space-mine",
    domain: "naval",
    name: "Space Mine",
    ap: 15,
    damage: 6,
    mass: 2,
    // Laid as a hex marker in space; it never fires as a direct weapon.
    rangeKm: {},
    ammoPerTon: 5,
    traits: ["mine", "area", "capital"],
  },

  // Infantry support weapons. The story shows assault rifles, portable rocket launchers, an infantry-sized laser
  // and a flechette pistol (ch. 55, 24083, 29572); the machine gun, marksman rifle, shotgun and mortars are
  // extrapolated from current real-world equipment at the rifle's scale. See docs/…/07-equipment.md §7.
  {
    id: "squad-automatic",
    domain: "infantry",
    name: "Squad Automatic Weapon",
    ap: 2,
    damage: 1,
    mass: 0.02,
    rangeKm: { ground: 0.8 },
    ammoPerTon: 200,
    traits: ["ballistic", "suppression"],
  },
  {
    id: "heavy-machine-gun",
    domain: "infantry",
    name: "Heavy Machine Gun",
    ap: 3,
    damage: 1,
    mass: 0.04,
    rangeKm: { ground: 1.8 },
    ammoPerTon: 120,
    traits: ["ballistic", "suppression"],
  },
  {
    id: "marksman-rifle",
    domain: "infantry",
    name: "Marksman Rifle",
    ap: 2,
    damage: 1,
    mass: 0.015,
    rangeKm: { ground: 1.5 },
    ammoPerTon: 300,
    traits: ["ballistic"],
  },
  {
    id: "combat-shotgun",
    domain: "infantry",
    name: "Combat Shotgun",
    ap: 1,
    damage: 1,
    mass: 0.01,
    rangeKm: { ground: 0.1 },
    ammoPerTon: 400,
    traits: ["ballistic", "anti-personnel"],
  },
  {
    id: "flechette-pistol",
    domain: "infantry",
    name: "Flechette Pistol",
    ap: 1,
    damage: 1,
    mass: 0.005,
    rangeKm: { ground: 0.2 },
    ammoPerTon: 600,
    traits: ["ballistic"],
  },
  {
    id: "man-portable-missile",
    domain: "infantry",
    name: "Man-Portable Missile",
    ap: 6,
    damage: 2,
    cluster: 2,
    mass: 0.03,
    rangeKm: { ground: 2 },
    minRangeKm: 0.1,
    ammoPerTon: 8,
    traits: ["missile"],
  },
  {
    id: "ground-mine",
    domain: "infantry",
    name: "Ground Mine",
    ap: 4,
    damage: 2,
    mass: 0.02,
    // A mine is laid, not fired: the empty range table keeps it out of direct-fire selection.
    rangeKm: {},
    ammoPerTon: 50,
    traits: ["mine", "area", "anti-personnel"],
  },

  // Mortars and artillery. The 127 mm is the Culverin's Broadleaf gun (workbook); the 60/81/120 mm and 155 mm are
  // extrapolated from current equipment. All are indirect and carry a minimum range, and the artillery pieces may
  // fire an off-table barrage. See `support.ts` for the barrage procedure.
  {
    id: "mortar-60mm",
    domain: "infantry",
    name: "60mm Mortar",
    ap: 3,
    damage: 1,
    mass: 0.05,
    rangeKm: { ground: 2.5 },
    minRangeKm: 0.2,
    ammoPerTon: 200,
    traits: ["ballistic", "indirect", "area"],
  },
  {
    id: "mortar-81mm",
    domain: "infantry",
    name: "81mm Mortar",
    ap: 4,
    damage: 2,
    mass: 0.15,
    rangeKm: { ground: 5.6 },
    minRangeKm: 0.2,
    ammoPerTon: 80,
    traits: ["ballistic", "indirect", "area"],
  },
  {
    id: "mortar-120mm",
    domain: "infantry",
    name: "120mm Mortar",
    ap: 6,
    damage: 3,
    mass: 0.4,
    rangeKm: { ground: 7.2 },
    minRangeKm: 0.5,
    ammoPerTon: 40,
    traits: ["ballistic", "indirect", "area"],
  },
  {
    id: "field-gun-127mm",
    domain: "ground",
    name: "127mm Artillery Gun",
    ap: 8,
    damage: 4,
    mass: 4,
    rangeKm: { ground: 18 },
    minRangeKm: 1,
    ammoPerTon: 24,
    traits: ["ballistic", "indirect", "artillery", "area"],
  },
  {
    id: "howitzer-155mm",
    domain: "ground",
    name: "155mm Howitzer",
    ap: 10,
    damage: 5,
    mass: 8,
    rangeKm: { ground: 30 },
    minRangeKm: 2,
    ammoPerTon: 12,
    traits: ["ballistic", "indirect", "artillery", "area"],
  },
  {
    id: "rocket-artillery",
    domain: "ground",
    name: "Rocket Artillery",
    ap: 11,
    damage: 4,
    cluster: 4,
    mass: 12,
    rangeKm: { ground: 40 },
    minRangeKm: 5,
    ammoPerTon: 2,
    traits: ["missile", "indirect", "artillery", "area"],
  },

  // Mech gear the story and workbook name but the catalogue lacked.
  {
    id: "co-4-laser-rifle",
    domain: "ground",
    name: "CO-4 Laser Rifle",
    ap: 5,
    damage: 2,
    mass: 4,
    rangeKm: { ground: 12 },
    battery: 2,
    traits: ["energy"],
  },
  {
    // Workbook, F-3 Janissary: "CrCoNi Alloy War-Club — Weight: 5 tons". Ours said 3 t, which undercharged the
    // standard machine by two tonnes.
    id: "war-club",
    domain: "ground",
    name: "War Club",
    ap: 6,
    damage: 2,
    mass: 5,
    rangeKm: { ground: 0.05 },
  },
  {
    id: "crow-foot-rockets",
    domain: "ground",
    name: "Crow's Foot Rockets",
    ap: 4,
    damage: 1,
    mass: 0.5,
    rangeKm: { ground: 36 },
    ammoPerTon: 10,
    traits: ["missile", "mine"],
  },
  {
    id: "heavy-ion-rifle",
    domain: "ground",
    name: "Heavy Ion Rifle",
    ap: 9,
    damage: 3,
    mass: 7,
    rangeKm: { ground: 10, space: 10 },
    battery: 3,
    traits: ["energy", "ion"],
  },
  {
    // Workbook, F-1 Myrmidon: "Arm Mounted LB-1 Laser Cannon — 4 tons". Range is ours: the sheet does not give one,
    // and a cannon on an assault 'Mech is a medium-laser-class weapon.
    id: "lb-1-laser-cannon",
    domain: "ground",
    name: "LB-1 Laser Cannon",
    ap: 6,
    damage: 2,
    mass: 4,
    rangeKm: { ground: 12, space: 18 },
    battery: 2,
    traits: ["energy"],
  },
  {
    // Workbook, F-4 Erinyes: "Arm Mounted Colby Medium Laser — 4 tons".
    id: "colby-medium-laser",
    domain: "ground",
    name: "Colby Medium Laser",
    ap: 5,
    damage: 2,
    mass: 4,
    rangeKm: { ground: 12, space: 18 },
    battery: 2,
    traits: ["energy"],
  },
  {
    // Workbook, Revenant Wolf: "4x 127mm Broadleaf Arms Artillery Guns — 3 tons each, 24 kilometers, 20 rounds each
    // (0.5 tons)".
    id: "artillery-127mm",
    domain: "ground",
    name: "127 mm Artillery Gun",
    ap: 8,
    damage: 4,
    mass: 3,
    rangeKm: { ground: 24 },
    // Minimum range is ours: the sheet gives the 24 km maximum and 20 rounds a gun, not a floor. An artillery piece
    // cannot shoot at its own feet.
    minRangeKm: 1,
    ammoPerTon: 40,
    traits: ["ballistic", "indirect", "area"],
  },
  {
    // Workbook, F-1 Myrmidon: "AFX 127mm Rifle — 3.5 tons" handheld.
    id: "afx-127mm-rifle",
    domain: "ground",
    name: "AFX 127 mm Rifle",
    ap: 8,
    damage: 4,
    mass: 3.5,
    rangeKm: { ground: 18 },
    ammoPerTon: 40,
    traits: ["ballistic"],
  },
  {
    // Workbook, FS-3RA Asura: "Arm Mounted Integrated Heavy Prototype Ultrashort Pulse Laser — 9 tons".
    id: "pulse-laser-heavy",
    domain: "ground",
    name: "Prototype Ultrashort Pulse Laser",
    ap: 8,
    damage: 3,
    mass: 9,
    rangeKm: { ground: 15, space: 20 },
    battery: 4,
    traits: ["energy"],
  },
  {
    // Workbook, P-3 Riptide and AS-3 Leviathan: "2x Arm Mounted Integrated Plasma Cannons — 8 tons".
    id: "plasma-cannon",
    domain: "ground",
    name: "Plasma Cannon",
    ap: 8,
    damage: 3,
    mass: 8,
    rangeKm: { ground: 3, space: 4 },
    battery: 5,
    traits: ["energy"],
  },
  {
    // Workbook, P-3 Riptide: "12x Subsurface Anti-Air Missiles — 7 missiles to a ton, 40 kilometers".
    id: "subsurface-aa-missiles",
    domain: "ground",
    name: "Subsurface Anti-Air Missiles",
    ap: 7,
    damage: 2,
    cluster: 2,
    mass: 1,
    rangeKm: { ground: 40 },
    ammoPerTon: 7,
    traits: ["missile", "anti-air"],
  },
  {
    id: "bladestorm-missile",
    domain: "ground",
    name: "Bladestorm Missile",
    ap: 14,
    damage: 6,
    cluster: 3,
    mass: 3,
    rangeKm: { ground: 8, space: 8000 },
    ammoPerTon: 4,
    traits: ["missile", "area", "capital"],
  },
];

export const ARMOUR_TYPES: readonly ArmourType[] = [
  { id: "light", domain: "ground", name: "Light Armour", massPerAv: 0.15, maxAv: 12 },
  { id: "medium", domain: "ground", name: "Medium Armour", massPerAv: 0.2, maxAv: 16 },
  { id: "heavy", domain: "ground", name: "Heavy Armour", massPerAv: 0.25, maxAv: 20 },
  // RSiNC ceramic plate: the Lady Ren's white and gold armour, with a graphene artificial-muscle layer beneath.
  { id: "rsinc", domain: "ground", name: "RSiNC Ceramic", massPerAv: 0.22, maxAv: 15 },
  // Workbook, R-3 Outrider: "Adaptive Camouflage Armor". Light plate that changes its signature.
  { id: "adaptive-camo", domain: "ground", name: "Adaptive Camouflage", massPerAv: 0.18, maxAv: 12 },
  // Workbook, F-1 Myrmidon: "Neo-Chobham Armour" — Singularity composite, heavier than RSiNC.
  { id: "neo-chobham", domain: "ground", name: "Neo-Chobham Armour", massPerAv: 0.3, maxAv: 16 },
  // Workbook, F-4 Erinyes: "4th Generation RSiNC w/ Ablative Coating".
  { id: "rsinc-ablative", domain: "ground", name: "RSiNC with Ablative Coating", massPerAv: 0.28, maxAv: 18 },
  // Workbook, P-3 Riptide: "Hull: 8cm thick High Yield Steel Alloy" — a submersible's pressure hull.
  { id: "steel-hull", domain: "ground", name: "High-Yield Steel Hull", massPerAv: 0.35, maxAv: 20 },
  {
    id: "ablative",
    domain: "ground",
    name: "Ablative Armour",
    massPerAv: 0.25,
    maxAv: 18,
  },
  { id: "warship", domain: "naval", name: "Warship Armour", massPerAv: 500, maxAv: 30 },
];

// Each class mounts its own gear. The split is a column on the one table, not a second copy of it: the
// shortlists below are filtered once at load, and the builder reads whichever one matches the unit's class.
const GROUND_WEAPONS: readonly Weapon[] = WEAPONS.filter(
  (weapon) => weapon.domain === "ground",
);
const INFANTRY_WEAPONS: readonly Weapon[] = WEAPONS.filter(
  (weapon) => weapon.domain === "infantry",
);
const NAVAL_WEAPONS: readonly Weapon[] = WEAPONS.filter(
  (weapon) => weapon.domain === "naval",
);
/** A spacecraft fires the naval guns and the ground weapons with a space range; a war club reaches nothing there. */
const SPACE_WEAPONS: readonly Weapon[] = WEAPONS.filter(
  (weapon) => weapon.domain !== "infantry" && weapon.rangeKm.space !== undefined,
);
const SPACE_GROUND_WEAPONS: readonly Weapon[] = SPACE_WEAPONS.filter(
  (weapon) => weapon.domain === "ground",
);

export interface WeaponSection {
  readonly label: string;
  readonly weapons: readonly Weapon[];
}

const GROUND_SECTIONS: readonly WeaponSection[] = [
  { label: "Ground weapons", weapons: GROUND_WEAPONS },
];
const INFANTRY_SECTIONS: readonly WeaponSection[] = [
  { label: "Infantry weapons", weapons: INFANTRY_WEAPONS },
];
const SPACE_SECTIONS: readonly WeaponSection[] = [
  { label: "Space-capable ground weapons", weapons: SPACE_GROUND_WEAPONS },
  { label: "Naval weapons", weapons: NAVAL_WEAPONS },
];

/** The equipment list for a class, in the sections the builder prints. */
export const weaponSectionsFor = (
  unitClass: UnitClass,
): readonly WeaponSection[] => {
  if (unitClass === "spacecraft") return SPACE_SECTIONS;
  if (unitClass === "infantry") return INFANTRY_SECTIONS;
  return GROUND_SECTIONS;
};

const GROUND_WEAPON_IDS: ReadonlySet<string> = new Set(
  GROUND_WEAPONS.map((weapon) => weapon.id),
);
const INFANTRY_WEAPON_IDS: ReadonlySet<string> = new Set(
  INFANTRY_WEAPONS.map((weapon) => weapon.id),
);
const SPACE_WEAPON_IDS: ReadonlySet<string> = new Set(
  SPACE_WEAPONS.map((weapon) => weapon.id),
);

export const canCarryWeapon = (
  unitClass: UnitClass,
  weaponId: string,
): boolean =>
  (unitClass === "spacecraft"
    ? SPACE_WEAPON_IDS
    : unitClass === "infantry"
      ? INFANTRY_WEAPON_IDS
      : GROUND_WEAPON_IDS
  ).has(weaponId);

const GROUND_ARMOUR: readonly ArmourType[] = ARMOUR_TYPES.filter(
  (armour) => armour.domain === "ground",
);
const NAVAL_ARMOUR: readonly ArmourType[] = ARMOUR_TYPES.filter(
  (armour) => armour.domain === "naval",
);

export interface ArmourSection {
  readonly label: string;
  readonly armour: readonly ArmourType[];
}

const GROUND_ARMOUR_SECTIONS: readonly ArmourSection[] = [
  { label: "Ground armour", armour: GROUND_ARMOUR },
];
const SPACE_ARMOUR_SECTIONS: readonly ArmourSection[] = [
  { label: "Ground and small-craft armour", armour: GROUND_ARMOUR },
  { label: "Naval armour", armour: NAVAL_ARMOUR },
];

/** Ground plate fits every class; a spacecraft may also take warship armour. */
export const armourSectionsFor = (
  unitClass: UnitClass,
): readonly ArmourSection[] =>
  unitClass === "spacecraft" ? SPACE_ARMOUR_SECTIONS : GROUND_ARMOUR_SECTIONS;

export const armourTypesFor = (
  unitClass: UnitClass,
): readonly ArmourType[] =>
  unitClass === "spacecraft" ? ARMOUR_TYPES : GROUND_ARMOUR;

// The catalogue is fixed, and the builder asks for a weapon by id inside loops over every mount, so the ids are
// indexed once at load rather than scanned per lookup.
const WEAPONS_BY_ID: ReadonlyMap<string, Weapon> = new Map(
  WEAPONS.map((weapon) => [weapon.id, weapon]),
);

/**
 * Systems that are fitted rather than fired. The workbook gives each one a weight and a battery draw, so they cost
 * tonnage like any other part.
 */
export const EQUIPMENT: readonly Equipment[] = [
  {
    // Workbook, F-3 Janissary refit and FS-3RA Asura: "IMT Plasma Shield Generator — Weight: 2 tons, Range: 15 meter
    // bubble centered on the generator, Battery Drain: 5% per blast wave negated". Cassie's refit replaces the
    // standard flamethrower with it.
    id: "plasma-shield-generator",
    name: "IMT Plasma Shield Generator",
    mass: 2,
    effect:
      "Negates one blast wave per 5% of battery spent: a near-miss missile or artillery burst inside a 15 m bubble does no damage to the unit, and the referee charges the battery.",
    extension: "fitted-equipment",
  },
  {
    // Workbook, FS-2 Black Harrier: "2x Lasadyn Laser Designators — 1 ton each, 27 kilometer guidance range".
    id: "laser-designator",
    name: "Lasadyn Laser Designator",
    mass: 1,
    effect: "Designates a target inside 27 km for laser-guided missiles; the designating unit may not fire that turn.",
    extension: "fitted-equipment",
  },
  {
    // Workbook, R-3 Outrider: the sensor suite the story leans on (chs. 68, 135).
    id: "recon-suite",
    name: "Recon Sensor Suite",
    mass: 1,
    effect: "Finds 'Mechs and vehicles eight to nine kilometres out, and identifies a hidden unit at four.",
    extension: "fitted-equipment",
  },
  {
    // Ch. 113: thrusters for a short hop, with their own fuel counter. Two thrust points and one tonne, so the hop is
    // paid for rather than assumed.
    id: "drop-pack",
    name: "Low-Altitude Drop Pack",
    mass: 1,
    effect:
      "Gives the mech two thrust points for a single hop; it burns its own fuel counter and cannot be re-lit in the same battle once empty.",
    extension: "fitted-equipment",
  },
  {
    // Ch. 127: Astra Labs' fourth-generation metallic-hydrogen vectoring thrusters, lighter and denser than a drop pack.
    id: "astralabs-thrusters",
    name: "Astra Labs 4th-Gen Thrusters",
    mass: 2,
    effect:
      "Three thrust points, usable in space or for a jump; fuel is metallic hydrogen, so it costs half the tonnes for the same delta-v as a standard vectoring mount.",
    extension: "fitted-equipment",
  },
];

const EQUIPMENT_BY_ID: ReadonlyMap<string, Equipment> = new Map(
  EQUIPMENT.map((item) => [item.id, item]),
);

export const equipmentById = (id: string): Equipment | undefined => EQUIPMENT_BY_ID.get(id);
const ARMOUR_BY_ID: ReadonlyMap<string, ArmourType> = new Map(
  ARMOUR_TYPES.map((armour) => [armour.id, armour]),
);

export const weaponById = (id: string): Weapon | undefined =>
  WEAPONS_BY_ID.get(id);
export const armourTypeById = (id: string): ArmourType | undefined =>
  ARMOUR_BY_ID.get(id);

// The optional modules a table has switched on. Everything below is additive: the unfiltered lists stay as they are
// for the rules maths and the tests, and a caller that cares about a table's choices asks for the filtered view.
export const weaponsFor = (ruleset?: Ruleset): readonly Weapon[] =>
  availableUnder(WEAPONS, ruleset);
export const equipmentFor = (ruleset?: Ruleset): readonly Equipment[] =>
  availableUnder(EQUIPMENT, ruleset);
export const armourTypesAvailable = (ruleset?: Ruleset): readonly ArmourType[] =>
  availableUnder(ARMOUR_TYPES, ruleset);
