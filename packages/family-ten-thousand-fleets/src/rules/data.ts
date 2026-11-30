// One worked unit per class, built with the same budget the player uses. These are examples, not a canon
// army list: they show what a light mech, a fire-support mech, a zero-G mech, an APC, a VTOL, a marine
// squad, and a carrier look like under the rules.
import { buildUnit } from "./construction";
import type { UnitDesign } from "./types";

export const SAMPLE_UNITS: readonly UnitDesign[] = [
  buildUnit({
    id: "t3-tyro",
    name: "T-3 Tyro",
    class: "mech",
    mass: 35,
    speedKph: 14.8,
    armourTypeId: "light",
    armour: { front: 5, side: 4, rear: 3 },
    weapons: [
      { weaponId: "light-autocannon", count: 2 },
      { weaponId: "light-laser", count: 2 },
    ],
    batteries: 4,
  }),
  buildUnit({
    id: "a3-culverin",
    name: "A-3 Culverin",
    class: "mech",
    mass: 70,
    speedKph: 11.8,
    armourTypeId: "medium",
    armour: { front: 9, side: 7, rear: 5 },
    weapons: [
      { weaponId: "railgun", count: 1 },
      { weaponId: "short-range-missiles", count: 1 },
      { weaponId: "anti-missile", count: 1 },
    ],
    batteries: 7,
  }),
  buildUnit({
    id: "fs3-kestrel",
    name: "FS-3 Kestrel",
    class: "mech",
    mass: 80,
    zeroG: true,
    thrust: 4,
    armourTypeId: "ablative",
    armour: { front: 7, side: 6, rear: 4 },
    weapons: [
      { weaponId: "heavy-laser", count: 2 },
      { weaponId: "short-range-missiles", count: 2 },
      { weaponId: "anti-missile", count: 1 },
    ],
    batteries: 8,
    fuelTons: 8,
  }),
  buildUnit({
    id: "pronghorn",
    name: "Pronghorn APC",
    class: "vehicle",
    mass: 20,
    speedKph: 72,
    armourTypeId: "light",
    armour: { front: 3, side: 2, rear: 2 },
    weapons: [{ weaponId: "light-autocannon", count: 1 }],
    transport: 12,
    crew: 3,
  }),
  buildUnit({
    id: "saker",
    name: "Saker VTOL",
    class: "air",
    mass: 8,
    speedKph: 300,
    armourTypeId: "light",
    armour: { front: 2, side: 1, rear: 1 },
    weapons: [{ weaponId: "light-laser", count: 1 }],
    transport: 6,
  }),
  buildUnit({
    id: "marine-squad",
    name: "Marine Squad",
    class: "infantry",
    mass: 6,
    speedKph: 1,
    armourTypeId: "light",
    armour: { front: 2, side: 2, rear: 1 },
    weapons: [{ weaponId: "infantry-rifle", count: 3 }],
    transport: 1,
  }),
  buildUnit({
    id: "assault-shuttle",
    name: "Assault Shuttle",
    class: "spacecraft",
    mass: 100,
    thrust: 6,
    armourTypeId: "medium",
    armour: { front: 6, side: 4, rear: 3 },
    weapons: [
      { weaponId: "light-laser", count: 1 },
      { weaponId: "point-defense", count: 1 },
    ],
    fuelTons: 10,
    crew: 4,
    transport: 12,
  }),
  buildUnit({
    id: "iss-carrier",
    name: "ISS Carrier",
    class: "spacecraft",
    mass: 100000,
    thrust: 2,
    armourTypeId: "warship",
    armour: { front: 16, side: 12, rear: 8 },
    weapons: [
      { weaponId: "naval-laser", count: 2 },
      { weaponId: "capital-missile", count: 4 },
      { weaponId: "point-defense", count: 8 },
    ],
    crew: 800,
    transport: 12,
  }),
];

export const sampleUnitById = (id: string): UnitDesign | undefined =>
  SAMPLE_UNITS.find((unit) => unit.id === id);
