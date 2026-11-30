// The starting catalogue. Ratings run 1-20: a light laser is 4, a naval laser 16, a spinal cannon 20.
// Ranges are real kilometres and deliberately much longer than a BattleTech-style table: 3 km for an
// autocannon, 9 km for a light laser, 370 km for a railgun, 8,000 km for a long-range missile, and a
// light-second (300,000 km) for capital guns.
import type { ArmourType, Weapon } from "./types";

export const WEAPONS: readonly Weapon[] = [
  { id: "light-autocannon", name: "Light Autocannon", rating: 3, damage: 1, mass: 0.5, rangeKm: { ground: 3, space: 3 }, ammoPerTon: 600, traits: ["ballistic"] },
  { id: "light-laser", name: "Light Laser", rating: 4, damage: 1, mass: 2, rangeKm: { ground: 9, space: 15 }, battery: 1, traits: ["energy"] },
  { id: "medium-laser", name: "Medium Laser", rating: 5, damage: 2, mass: 4, rangeKm: { ground: 12, space: 18 }, battery: 1, traits: ["energy"] },
  { id: "heavy-laser", name: "Heavy Laser", rating: 7, damage: 3, mass: 8.5, rangeKm: { ground: 15, space: 20 }, battery: 4, traits: ["energy"] },
  { id: "plasma-accelerator", name: "Plasma Accelerator", rating: 8, damage: 3, mass: 5, rangeKm: { ground: 2, space: 3 }, battery: 5, traits: ["energy"] },
  { id: "railgun", name: "Railgun", rating: 12, damage: 4, mass: 8, rangeKm: { ground: 370, space: 370 }, ammoPerTon: 150, traits: ["ballistic", "capital"] },
  { id: "short-range-missiles", name: "Short-Range Missiles", rating: 6, damage: 2, mass: 1, rangeKm: { ground: 36, space: 36 }, ammoPerTon: 10, traits: ["missile"] },
  { id: "long-range-missiles", name: "Long-Range Missiles", rating: 9, damage: 3, mass: 1, rangeKm: { ground: 8000, space: 8000 }, ammoPerTon: 5, traits: ["missile"] },
  { id: "anti-missile", name: "Anti-Missile Turret", rating: 2, damage: 1, mass: 0.5, rangeKm: { ground: 1.486, space: 1.486 }, ammoPerTon: 600, traits: ["anti-missile", "ballistic"] },
  { id: "infantry-rifle", name: "Infantry Rifle", rating: 2, damage: 1, mass: 0.1, rangeKm: { ground: 1 }, traits: ["ballistic"] },
  { id: "naval-laser", name: "Naval Laser", rating: 16, damage: 8, mass: 2000, rangeKm: { space: 300000 }, battery: 10, traits: ["energy", "capital"] },
  { id: "spinal-cannon", name: "Spinal Cannon", rating: 20, damage: 12, mass: 20000, rangeKm: { space: 300000 }, traits: ["capital"] },
  { id: "capital-missile", name: "Capital Missile", rating: 15, damage: 6, mass: 50, rangeKm: { space: 100000 }, ammoPerTon: 1, traits: ["missile", "capital"] },
  { id: "point-defense", name: "Point Defence", rating: 8, damage: 2, mass: 10, rangeKm: { space: 1000 }, traits: ["anti-missile", "ballistic"] },
];

export const ARMOUR_TYPES: readonly ArmourType[] = [
  { id: "light", name: "Light Armour", massPerRating: 0.15, maxRating: 12 },
  { id: "medium", name: "Medium Armour", massPerRating: 0.2, maxRating: 16 },
  { id: "heavy", name: "Heavy Armour", massPerRating: 0.25, maxRating: 20 },
  { id: "ablative", name: "Ablative Armour", massPerRating: 0.25, maxRating: 18 },
  { id: "warship", name: "Warship Armour", massPerRating: 500, maxRating: 30 },
];

export const weaponById = (id: string): Weapon | undefined => WEAPONS.find((weapon) => weapon.id === id);
export const armourTypeById = (id: string): ArmourType | undefined => ARMOUR_TYPES.find((armour) => armour.id === id);
