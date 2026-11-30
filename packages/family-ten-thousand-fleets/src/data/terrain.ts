// Terrain and lighting are data, not rules maths: a map tile is a terrain type, a star class, and a time of day.
// Cover is the modifier added to the attacker's target number; moveCost is the movement points one hex costs.
// Most stars are not yellow, so the default light on a table is a red or orange dwarf, not a Sol-like G star.
import type { Environment } from "../rules/types";

export type TerrainId =
  | "urban"
  | "rural"
  | "countryside"
  | "industrial"
  | "hilly"
  | "woody"
  | "mountainous"
  | "shallow-water"
  | "deep-water"
  | "open-space"
  | "debris-field"
  | "asteroid-field"
  | "nebula"
  | "planet-ring"
  | "gravity-well";

export interface TerrainType {
  readonly id: TerrainId;
  readonly name: string;
  readonly environment: Environment;
  /** Added to the attacker's target number. 0 is open ground. */
  readonly cover: number;
  /** Movement points one hex of this terrain costs. */
  readonly moveCost: number;
  readonly blocksLineOfSight: boolean;
  readonly notes: string;
}

export const TERRAIN: readonly TerrainType[] = [
  {
    id: "urban",
    name: "Urban",
    environment: "ground",
    cover: 2,
    moveCost: 1,
    blocksLineOfSight: true,
    notes:
      "Buildings give hard cover and break sight lines; rubble is rough ground.",
  },
  {
    id: "rural",
    name: "Rural",
    environment: "ground",
    cover: 1,
    moveCost: 1,
    blocksLineOfSight: false,
    notes:
      "Fields, hedges and outbuildings: light cover, open lanes between them.",
  },
  {
    id: "countryside",
    name: "Countryside",
    environment: "ground",
    cover: 0,
    moveCost: 1,
    blocksLineOfSight: false,
    notes:
      "Open farmland and moor: the fast lane, with almost nothing to hide behind.",
  },
  {
    id: "industrial",
    name: "Industrial",
    environment: "ground",
    cover: 2,
    moveCost: 2,
    blocksLineOfSight: true,
    notes:
      "Tanks, gantries and pipework: cover for infantry, rough ground for vehicles.",
  },
  {
    id: "hilly",
    name: "Hilly",
    environment: "ground",
    cover: 1,
    moveCost: 2,
    blocksLineOfSight: true,
    notes:
      "Crest lines give hull-down cover and sight lines over the low ground.",
  },
  {
    id: "woody",
    name: "Woody",
    environment: "ground",
    cover: 2,
    moveCost: 2,
    blocksLineOfSight: true,
    notes:
      "Trees block sight at range and slow everything; infantry move best here.",
  },
  {
    id: "mountainous",
    name: "Mountainous",
    environment: "ground",
    cover: 2,
    moveCost: 3,
    blocksLineOfSight: true,
    notes:
      "Passes and ridges: the slowest ground, and the best cover on the map.",
  },
  {
    id: "shallow-water",
    name: "Shallow water",
    environment: "ground",
    cover: 0,
    moveCost: 2,
    blocksLineOfSight: false,
    notes: "Crossable by 'Mechs and vehicles; infantry are exposed and slow.",
  },
  {
    id: "deep-water",
    name: "Deep water",
    environment: "ground",
    cover: 0,
    moveCost: 4,
    blocksLineOfSight: false,
    notes:
      "Impassable to most ground units; a map edge or a bridge decides the battle.",
  },
  {
    id: "open-space",
    name: "Open space",
    environment: "space",
    cover: 0,
    moveCost: 1,
    blocksLineOfSight: false,
    notes: "No cover; range and thrust decide everything.",
  },
  {
    id: "debris-field",
    name: "Debris field",
    environment: "space",
    cover: 1,
    moveCost: 1,
    blocksLineOfSight: false,
    notes:
      "Light cover against sensors and missiles; a Piloting check at high thrust.",
  },
  {
    id: "asteroid-field",
    name: "Asteroid field",
    environment: "space",
    cover: 2,
    moveCost: 2,
    blocksLineOfSight: true,
    notes: "Hard cover and collision risk; the classic ambush ground.",
  },
  {
    id: "nebula",
    name: "Nebula",
    environment: "space",
    cover: 2,
    moveCost: 1,
    blocksLineOfSight: true,
    notes:
      "Blocks sensors beyond Short; no lock, no long-range fire without a scout.",
  },
  {
    id: "planet-ring",
    name: "Planetary ring",
    environment: "space",
    cover: 1,
    moveCost: 2,
    blocksLineOfSight: true,
    notes:
      "A flat plane of ice and rock: cover from above and below, none along the ring.",
  },
  {
    id: "gravity-well",
    name: "Gravity well",
    environment: "space",
    cover: 0,
    moveCost: 2,
    blocksLineOfSight: false,
    notes:
      "Thrust is spent holding orbit; a failed Piloting check drops a unit a band.",
  },
];

export const terrainById = (id: string): TerrainType | undefined =>
  TERRAIN.find((terrain) => terrain.id === id);

export const terrainFor = (environment: Environment): readonly TerrainType[] =>
  TERRAIN.filter((terrain) => terrain.environment === environment);

/** Spectral classes, commonest first. Share is the rough fraction of main-sequence stars of that class. */
export type StarClassId = "m" | "k" | "g" | "f" | "a" | "b" | "o";

export interface StarClass {
  readonly id: StarClassId;
  readonly name: string;
  readonly colour: string;
  readonly share: number;
  readonly light: string;
}

export const STAR_CLASSES: readonly StarClass[] = [
  {
    id: "m",
    name: "M — red dwarf",
    colour: "#c1442e",
    share: 0.765,
    light:
      "Dim red-orange; long shadows, muted colour, poor visibility at range.",
  },
  {
    id: "k",
    name: "K — orange dwarf",
    colour: "#e08a3c",
    share: 0.121,
    light: "Warm orange; the usual 'habitable' light in the setting.",
  },
  {
    id: "g",
    name: "G — yellow dwarf",
    colour: "#f2d16b",
    share: 0.076,
    light: "The familiar yellow-white light; uncommon, not the default.",
  },
  {
    id: "f",
    name: "F — white",
    colour: "#f5f2e6",
    share: 0.03,
    light: "Bright white; hard shadows and glare.",
  },
  {
    id: "a",
    name: "A — blue-white",
    colour: "#cfe0ff",
    share: 0.006,
    light: "Cold blue-white; very bright.",
  },
  {
    id: "b",
    name: "B — blue",
    colour: "#9fc4ff",
    share: 0.0013,
    light: "Harsh blue; short-lived and rare.",
  },
  {
    id: "o",
    name: "O — blue",
    colour: "#7ea8ff",
    share: 0.00003,
    light: "Rare blue giant; blinding at close range.",
  },
];

export const DEFAULT_STAR: StarClassId = "m";

export const starClassById = (id: string): StarClass | undefined =>
  STAR_CLASSES.find((star) => star.id === id);

/** A map tile is terrain plus the star that lights it; the digital map uses the same pair to colour the scene. */
export interface MapTile {
  readonly id: string;
  readonly terrainId: TerrainId;
  readonly starClass: StarClassId;
  readonly timeOfDay: "day" | "dusk" | "night";
}

export const tileLight = (
  star: StarClassId,
  timeOfDay: MapTile["timeOfDay"],
): string => {
  const found = starClassById(star);
  if (timeOfDay === "night")
    return "Night: visibility drops one band unless the unit has sensors or illumination.";
  if (timeOfDay === "dusk")
    return `Dusk under a ${found?.name ?? star} sun: cover counts one higher for the defender.`;
  return found?.light ?? "Unlisted star class.";
};
