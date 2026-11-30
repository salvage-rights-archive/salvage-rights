// The starting catalogue. Ratings run 1-20: a light laser is 4, a naval laser 16, a spinal cannon 20.
// Ranges are real kilometres and deliberately much longer than a BattleTech-style table: 3 km for an
// autocannon, 9 km for a light laser, 370 km for a railgun, 8,000 km for a long-range missile, and a
// light-second (300,000 km) for capital guns. The story's own gear has ids here too — see
// docs/ten-thousand-fleets/07-equipment.md for the chapter each was found in.
import type { ArmourType, Weapon } from "./types";

export const WEAPONS: readonly Weapon[] = [
  { id: "light-autocannon", name: "Light Autocannon", rating: 3, damage: 1, mass: 0.5, rangeKm: { ground: 3, space: 3 }, ammoPerTon: 600, traits: ["ballistic"] },
  { id: "rotary-autocannon", name: "30mm Rotary Autocannon", rating: 4, damage: 1, mass: 1.5, rangeKm: { ground: 3, space: 3 }, ammoPerTon: 800, traits: ["ballistic"] },
  { id: "flechette-rifle", name: "Flechette Rifle", rating: 3, damage: 1, mass: 0.15, rangeKm: { ground: 1.2 }, ammoPerTon: 400, traits: ["ballistic"] },
  { id: "light-laser", name: "Light Laser", rating: 4, damage: 1, mass: 2, rangeKm: { ground: 9, space: 15 }, battery: 1, traits: ["energy"] },
  { id: "medium-laser", name: "Medium Laser", rating: 5, damage: 2, mass: 4, rangeKm: { ground: 12, space: 18 }, battery: 1, traits: ["energy"] },
  { id: "flamethrower", name: "Flamethrower", rating: 5, damage: 2, mass: 3, rangeKm: { ground: 0.2 }, battery: 3, traits: ["energy"] },
  { id: "heavy-laser", name: "Heavy Laser", rating: 7, damage: 3, mass: 8.5, rangeKm: { ground: 15, space: 20 }, battery: 4, traits: ["energy"] },
  { id: "organic-lens-laser", name: "Organic-Lens Laser", rating: 6, damage: 2, mass: 6, rangeKm: { ground: 4, space: 6 }, battery: 2, traits: ["energy"] },
  { id: "plasma-accelerator", name: "Plasma Accelerator", rating: 8, damage: 3, mass: 5, rangeKm: { ground: 2, space: 3 }, battery: 5, traits: ["energy"] },
  { id: "plasma-blade", name: "Plasma Blade", rating: 9, damage: 4, mass: 3, rangeKm: { ground: 0.05 }, battery: 2, traits: ["energy"] },
  { id: "ultrasonic-claws", name: "Ultrasonic Claws", rating: 7, damage: 3, mass: 2, rangeKm: { ground: 0.05 }, battery: 2, traits: ["energy"] },
  { id: "railgun", name: "Railgun", rating: 12, damage: 4, mass: 8, rangeKm: { ground: 370, space: 370 }, ammoPerTon: 150, traits: ["ballistic", "capital"] },
  { id: "short-range-missiles", name: "Short-Range Missiles", rating: 6, damage: 2, mass: 1, rangeKm: { ground: 36, space: 36 }, ammoPerTon: 10, traits: ["missile"] },
  { id: "long-range-missiles", name: "Long-Range Missiles", rating: 9, damage: 3, mass: 1, rangeKm: { ground: 8000, space: 8000 }, ammoPerTon: 5, traits: ["missile"] },
  { id: "anti-missile", name: "Anti-Missile Turret", rating: 2, damage: 1, mass: 0.5, rangeKm: { ground: 1.486, space: 1.486 }, ammoPerTon: 600, traits: ["anti-missile", "ballistic"] },
  { id: "infantry-rifle", name: "Infantry Rifle", rating: 2, damage: 1, mass: 0.1, rangeKm: { ground: 1 }, traits: ["ballistic"] },
  { id: "psi-rifle", name: "Psionic Rifle", rating: 3, damage: 1, mass: 0.2, rangeKm: { ground: 1 }, battery: 1, traits: ["energy", "psionic", "stun"] },
  { id: "naval-laser", name: "Naval Laser", rating: 16, damage: 8, mass: 2000, rangeKm: { space: 300000 }, battery: 10, traits: ["energy", "capital"] },
  { id: "spinal-cannon", name: "Spinal Cannon", rating: 20, damage: 12, mass: 20000, rangeKm: { space: 300000 }, traits: ["capital"] },
  { id: "capital-missile", name: "Capital Missile", rating: 15, damage: 6, mass: 50, rangeKm: { space: 100000 }, ammoPerTon: 1, traits: ["missile", "capital"] },
  { id: "point-defense", name: "Point Defence", rating: 8, damage: 2, mass: 10, rangeKm: { space: 1000 }, traits: ["anti-missile", "ballistic"] },

  // Infantry support weapons. The story shows assault rifles, portable rocket launchers, an infantry-sized laser
  // and a flechette pistol (ch. 55, 24083, 29572); the machine gun, marksman rifle, shotgun and mortars are
  // extrapolated from current real-world equipment at the rifle's scale. See docs/…/07-equipment.md §7.
  { id: "squad-automatic", name: "Squad Automatic Weapon", rating: 2, damage: 1, mass: 0.02, rangeKm: { ground: 0.8 }, ammoPerTon: 200, traits: ["ballistic", "suppression"] },
  { id: "heavy-machine-gun", name: "Heavy Machine Gun", rating: 3, damage: 1, mass: 0.04, rangeKm: { ground: 1.8 }, ammoPerTon: 120, traits: ["ballistic", "suppression"] },
  { id: "marksman-rifle", name: "Marksman Rifle", rating: 2, damage: 1, mass: 0.015, rangeKm: { ground: 1.5 }, ammoPerTon: 300, traits: ["ballistic"] },
  { id: "combat-shotgun", name: "Combat Shotgun", rating: 1, damage: 1, mass: 0.01, rangeKm: { ground: 0.1 }, ammoPerTon: 400, traits: ["ballistic", "anti-personnel"] },
  { id: "flechette-pistol", name: "Flechette Pistol", rating: 1, damage: 1, mass: 0.005, rangeKm: { ground: 0.2 }, ammoPerTon: 600, traits: ["ballistic"] },
  { id: "man-portable-missile", name: "Man-Portable Missile", rating: 6, damage: 2, mass: 0.03, rangeKm: { ground: 2 }, minRangeKm: 0.1, ammoPerTon: 8, traits: ["missile"] },

  // Mortars and artillery. The 127 mm is the Culverin's Broadleaf gun (workbook); the 60/81/120 mm and 155 mm are
  // extrapolated from current equipment. All are indirect and carry a minimum range, and the artillery pieces may
  // fire an off-table barrage. See `support.ts` for the barrage procedure.
  { id: "mortar-60mm", name: "60mm Mortar", rating: 3, damage: 1, mass: 0.05, rangeKm: { ground: 2.5 }, minRangeKm: 0.2, ammoPerTon: 200, traits: ["ballistic", "indirect", "area"] },
  { id: "mortar-81mm", name: "81mm Mortar", rating: 4, damage: 2, mass: 0.15, rangeKm: { ground: 5.6 }, minRangeKm: 0.2, ammoPerTon: 80, traits: ["ballistic", "indirect", "area"] },
  { id: "mortar-120mm", name: "120mm Mortar", rating: 6, damage: 3, mass: 0.4, rangeKm: { ground: 7.2 }, minRangeKm: 0.5, ammoPerTon: 40, traits: ["ballistic", "indirect", "area"] },
  { id: "field-gun-127mm", name: "127mm Artillery Gun", rating: 8, damage: 4, mass: 4, rangeKm: { ground: 18 }, minRangeKm: 1, ammoPerTon: 24, traits: ["ballistic", "indirect", "artillery", "area"] },
  { id: "howitzer-155mm", name: "155mm Howitzer", rating: 10, damage: 5, mass: 8, rangeKm: { ground: 30 }, minRangeKm: 2, ammoPerTon: 12, traits: ["ballistic", "indirect", "artillery", "area"] },
  { id: "rocket-artillery", name: "Rocket Artillery", rating: 11, damage: 4, mass: 12, rangeKm: { ground: 40 }, minRangeKm: 5, ammoPerTon: 2, traits: ["missile", "indirect", "artillery", "area"] },

  // Mech gear the story and workbook name but the catalogue lacked.
  { id: "co-4-laser-rifle", name: "CO-4 Laser Rifle", rating: 5, damage: 2, mass: 4, rangeKm: { ground: 12 }, battery: 2, traits: ["energy"] },
  { id: "war-club", name: "War Club", rating: 6, damage: 2, mass: 3, rangeKm: { ground: 0.05 } },
  { id: "crow-foot-rockets", name: "Crow's Foot Rockets", rating: 4, damage: 1, mass: 0.5, rangeKm: { ground: 36 }, ammoPerTon: 10, traits: ["missile", "mine"] },
  { id: "heavy-ion-rifle", name: "Heavy Ion Rifle", rating: 9, damage: 3, mass: 7, rangeKm: { ground: 10, space: 10 }, battery: 3, traits: ["energy", "ion"] },
  { id: "bladestorm-missile", name: "Bladestorm Missile", rating: 14, damage: 6, mass: 3, rangeKm: { ground: 8, space: 8000 }, ammoPerTon: 4, traits: ["missile", "area", "capital"] },
];

export const ARMOUR_TYPES: readonly ArmourType[] = [
  { id: "light", name: "Light Armour", massPerRating: 0.15, maxRating: 12 },
  { id: "medium", name: "Medium Armour", massPerRating: 0.2, maxRating: 16 },
  { id: "heavy", name: "Heavy Armour", massPerRating: 0.25, maxRating: 20 },
  // RSiNC ceramic plate: the Lady Ren's white and gold armour, with a graphene artificial-muscle layer beneath.
  { id: "rsinc", name: "RSiNC Ceramic", massPerRating: 0.22, maxRating: 15 },
  { id: "ablative", name: "Ablative Armour", massPerRating: 0.25, maxRating: 18 },
  { id: "warship", name: "Warship Armour", massPerRating: 500, maxRating: 30 },
];

export const weaponById = (id: string): Weapon | undefined => WEAPONS.find((weapon) => weapon.id === id);
export const armourTypeById = (id: string): ArmourType | undefined => ARMOUR_TYPES.find((armour) => armour.id === id);
