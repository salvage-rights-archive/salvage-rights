/**
 * The worlds of the Succession Wars table: eighteen well-known Inner Sphere worlds, five Great Houses, and the
 * lanes between them. Our own small map, not a copy of any published board. The lanes are two-way, and every
 * world can be reached from every other.
 */

export type HouseId = "davion" | "steiner" | "kurita" | "marik" | "liao";

export interface House {
  id: HouseId;
  name: string;
  realm: string;
}

export const HOUSES: readonly House[] = [
  { id: "davion", name: "House Davion", realm: "Federated Suns" },
  { id: "steiner", name: "House Steiner", realm: "Lyran Commonwealth" },
  { id: "kurita", name: "House Kurita", realm: "Draconis Combine" },
  { id: "marik", name: "House Marik", realm: "Free Worlds League" },
  { id: "liao", name: "House Liao", realm: "Capellan Confederation" },
];

export interface World {
  id: string;
  name: string;
  /** The House that holds the world at the start. */
  house: HouseId;
  /** How hard the world is to take: 1 to 5 at the start, and the table raises it with reinforcements. */
  defence: number;
  /** The worlds joined to this one by a lane. Each lane is listed at both ends. */
  lanes: readonly string[];
}

export const WORLDS: readonly World[] = [
  { id: "new-avalon", name: "New Avalon", house: "davion", defence: 5, lanes: ["kathil", "robinson", "sirius"] },
  { id: "kathil", name: "Kathil", house: "davion", defence: 2, lanes: ["new-avalon", "new-syrtis", "capella"] },
  { id: "new-syrtis", name: "New Syrtis", house: "davion", defence: 3, lanes: ["kathil", "robinson"] },
  { id: "robinson", name: "Robinson", house: "davion", defence: 3, lanes: ["new-avalon", "new-syrtis", "benjamin"] },
  { id: "tharkad", name: "Tharkad", house: "steiner", defence: 5, lanes: ["donegal", "hesperus"] },
  { id: "hesperus", name: "Hesperus II", house: "steiner", defence: 4, lanes: ["tharkad", "donegal", "tamar", "sirius"] },
  { id: "donegal", name: "Donegal", house: "steiner", defence: 3, lanes: ["tharkad", "hesperus", "tamar"] },
  { id: "tamar", name: "Tamar", house: "steiner", defence: 3, lanes: ["donegal", "hesperus", "vega"] },
  { id: "luthien", name: "Luthien", house: "kurita", defence: 5, lanes: ["benjamin", "galedon"] },
  { id: "benjamin", name: "Benjamin", house: "kurita", defence: 3, lanes: ["luthien", "galedon", "vega", "robinson"] },
  { id: "galedon", name: "Galedon", house: "kurita", defence: 3, lanes: ["luthien", "benjamin"] },
  { id: "vega", name: "Vega", house: "kurita", defence: 2, lanes: ["benjamin", "tamar"] },
  { id: "atreus", name: "Atreus", house: "marik", defence: 5, lanes: ["oriente", "regulus", "sirius"] },
  { id: "oriente", name: "Oriente", house: "marik", defence: 3, lanes: ["atreus", "regulus", "sian", "capella"] },
  { id: "regulus", name: "Regulus", house: "marik", defence: 3, lanes: ["atreus", "oriente", "sirius"] },
  { id: "sirius", name: "Sirius", house: "marik", defence: 2, lanes: ["atreus", "regulus", "hesperus", "new-avalon"] },
  { id: "sian", name: "Sian", house: "liao", defence: 5, lanes: ["capella", "oriente"] },
  { id: "capella", name: "Capella", house: "liao", defence: 2, lanes: ["sian", "kathil", "oriente"] },
];

/** The two Houses the table plays: seat 0 takes the first, seat 1 the second. */
export const CONTESTED: readonly [HouseId, HouseId] = ["davion", "kurita"];

export function houseById(id: HouseId): House {
  const house = HOUSES.find((row) => row.id === id);
  if (house === undefined) throw new Error(`no such House: ${id}`);
  return house;
}

export function worldById(id: string): World | undefined {
  return WORLDS.find((world) => world.id === id);
}

/** The ids of the worlds joined to this one; none for an id the map does not have. */
export function lanedWorlds(id: string): readonly string[] {
  return worldById(id)?.lanes ?? [];
}
