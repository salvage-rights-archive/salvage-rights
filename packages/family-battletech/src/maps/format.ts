/**
 * A Classic BattleTech map, as a file.
 *
 * A map is a rectangle of flat-topped hexes: `columns` across, `rows` down, and every odd column pushed down half a
 * hex, so the hexes meet edge to edge. A hex is named the way a table says it out loud: "column 4, row 7", counting
 * from 1. The hex maths lives here, with the map it serves, because this package may not read another family's rules.
 *
 * The file is compact. `hexes` holds one entry per hex, read row by row from the top, and an entry is a terrain token
 * ("woods") or a token with an elevation ("woods:2"). A note lives apart, keyed "column,row", so a hex that says
 * "Mech wreck" does not need a third field in the token. `parseMapFile` reads that form and also the object form the
 * app keeps in memory, so `JSON.stringify(map)` can be read straight back.
 */

export type TerrainKind =
  | "clear"
  | "road"
  | "pavement"
  | "bridge"
  | "woods"
  | "rough"
  | "mud"
  | "sand"
  | "snow"
  | "ice"
  | "rubble"
  | "building"
  | "water"
  | "depth-1"
  | "depth-2"
  | "crater"
  | "cliff"
  | "cave"
  | "seafloor"
  | "reef";

export interface TerrainRule {
  /** The name the board and the page show. */
  label: string;
  /** The colour the hex is filled with. */
  fill: string;
  /** Movement points a 'Mech on foot spends to enter the hex. Ignored when the hex is impassable. */
  cost: number;
  /** True when a 'Mech on foot may not enter the hex at all. */
  impassable: boolean;
  /** The cover a unit standing in the hex has: 0 none, 1 partial, 2 heavy. */
  cover: 0 | 1 | 2;
}

/**
 * The ground of a Classic map. The costs and cover are the board's reading, kept in one table so the board and a
 * later movement engine cannot drift apart: shallow water is entered slowly, deep water and buildings are barred to a
 * 'Mech on foot, and woods and rubble give cover.
 */
export const TERRAIN: Record<TerrainKind, TerrainRule> = {
  clear: { label: "Clear", fill: "#d9d3b8", cost: 1, impassable: false, cover: 0 },
  road: { label: "Road", fill: "#a49a8e", cost: 1, impassable: false, cover: 0 },
  pavement: { label: "Pavement", fill: "#b0aaa0", cost: 1, impassable: false, cover: 0 },
  bridge: { label: "Bridge", fill: "#94897c", cost: 1, impassable: false, cover: 0 },
  woods: { label: "Woods", fill: "#7d9a63", cost: 2, impassable: false, cover: 1 },
  rough: { label: "Rough", fill: "#c0ad84", cost: 2, impassable: false, cover: 0 },
  mud: { label: "Mud", fill: "#8f785d", cost: 3, impassable: false, cover: 0 },
  sand: { label: "Sand", fill: "#e2d4a8", cost: 1, impassable: false, cover: 0 },
  snow: { label: "Snow", fill: "#eef1f2", cost: 2, impassable: false, cover: 0 },
  ice: { label: "Ice", fill: "#d2e6ec", cost: 2, impassable: false, cover: 0 },
  rubble: { label: "Rubble", fill: "#ab9b8c", cost: 2, impassable: false, cover: 1 },
  building: { label: "Building", fill: "#7a7d8a", cost: 1, impassable: true, cover: 2 },
  water: { label: "Water", fill: "#74a5c8", cost: 0, impassable: true, cover: 0 },
  // Water costs the base 1 MP plus +1 at Depth 1 and +3 at Depth 2 or more (Movement Cost Table, p. 52); the depth is a
  // level change, which the move counts on its own (pp. 48-49), so it is not in these costs.
  "depth-1": { label: "Shallow water", fill: "#5789af", cost: 2, impassable: false, cover: 1 },
  "depth-2": { label: "Deep water", fill: "#3f6d92", cost: 4, impassable: false, cover: 1 },
  // Ground for the maps away from a temperate field: airless rock, a city's height, a sea floor, a canyon wall and a cave.
  crater: { label: "Crater", fill: "#b9b1a4", cost: 2, impassable: false, cover: 1 },
  cliff: { label: "Cliff", fill: "#5f574c", cost: 0, impassable: true, cover: 2 },
  cave: { label: "Cave floor", fill: "#9a948a", cost: 1, impassable: false, cover: 2 },
  seafloor: { label: "Sea floor", fill: "#7d8f94", cost: 2, impassable: false, cover: 0 },
  reef: { label: "Reef", fill: "#6f8f7a", cost: 3, impassable: false, cover: 1 },
};

/** The kinds of ground, in the order a map legend lists them. */
export const TERRAIN_KINDS = Object.keys(TERRAIN) as TerrainKind[];

/** The highest ground a hex may stand at. */
export const MAX_ELEVATION = 10;

export interface HexCoord {
  /** 1 to `columns`. */
  column: number;
  /** 1 to `rows`. */
  row: number;
}

export interface MapHex {
  terrain: TerrainKind;
  /** 0 to `MAX_ELEVATION`; 0 is the map's own level. */
  elevation: number;
  /** A word the table wants beside the hex: "wreck", "objective". */
  note?: string;
}

export interface DeployZone {
  /** "Red", "Blue", or what the scenario calls the side. */
  name: string;
  hexes: HexCoord[];
}

export interface MapFile {
  name: string;
  columns: number;
  rows: number;
  /** `columns × rows` entries, row by row from the top. */
  hexes: MapHex[];
  /** The two sides' starting hexes. */
  deploy: [DeployZone, DeployZone];
  /** What the scenario says about the ground, in a sentence or two. */
  notes: string;
}

/** The colours the board tints a deployment hex with, one per side. */
export const DEPLOY_FILL = ["rgba(178, 58, 38, 0.25)", "rgba(46, 88, 164, 0.25)"] as const;

export const inBounds = (map: MapFile, column: number, row: number): boolean =>
  Number.isInteger(column) && Number.isInteger(row) && column >= 1 && column <= map.columns && row >= 1 && row <= map.rows;

/** Where a hex sits in the flat list. The caller checks `inBounds` first. */
export const hexIndex = (map: MapFile, column: number, row: number): number => (row - 1) * map.columns + (column - 1);

/** The hex at a place, or null when the place is off the map. */
export function hexAt(map: MapFile, column: number, row: number): MapHex | null {
  if (!inBounds(map, column, row)) return null;
  return map.hexes[hexIndex(map, column, row)] ?? null;
}

/** The rule of the hex at a place, or null when the place is off the map. */
export function terrainAt(map: MapFile, column: number, row: number): TerrainRule | null {
  const hex = hexAt(map, column, row);
  return hex === null ? null : TERRAIN[hex.terrain];
}

/** The same map with one hex changed. The map given is never changed. */
export function setHex(map: MapFile, column: number, row: number, patch: Partial<MapHex>): MapFile {
  if (!inBounds(map, column, row)) return map;
  const at = hexIndex(map, column, row);
  const current = map.hexes[at];
  if (current === undefined) return map;
  const next: MapHex = { ...current, ...patch };
  return { ...map, hexes: map.hexes.map((hex, index) => (index === at ? next : hex)) };
}

/** A map of open ground with no deployment yet. */
export function emptyMap(name: string, columns: number, rows: number): MapFile {
  return {
    name,
    columns,
    rows,
    hexes: Array.from({ length: columns * rows }, () => ({ terrain: "clear", elevation: 0 })),
    deploy: [
      { name: "Red", hexes: [] },
      { name: "Blue", hexes: [] },
    ],
    notes: "",
  };
}

/** A flat-topped hex's middle, in drawing units. Odd columns sit half a hex lower, which is how the rows meet. */
export function centreOf(column: number, row: number, size: number): { x: number; y: number } {
  const step = Math.sqrt(3) * size;
  const shift = column % 2 === 1 ? step / 2 : 0;
  return { x: size + 1.5 * size * (column - 1), y: step / 2 + step * (row - 1) + shift };
}

/** The six corners of a flat-topped hex, clockwise from its right corner. */
export function cornersOf(column: number, row: number, size: number): { x: number; y: number }[] {
  const middle = centreOf(column, row, size);
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = (Math.PI / 3) * corner;
    return { x: middle.x + size * Math.cos(angle), y: middle.y + size * Math.sin(angle) };
  });
}

/**
 * The hexes that share an edge with this one. They are found by measuring, not by a table of offsets: a neighbour's
 * middle is one hex width away, so a wrong offset cannot creep in between the odd and even columns.
 */
export function neighbours(map: MapFile, column: number, row: number): HexCoord[] {
  if (!inBounds(map, column, row)) return [];
  const here = centreOf(column, row, 1);
  const reach = Math.sqrt(3) * 1.05;
  const found: HexCoord[] = [];
  for (let dc = -1; dc <= 1; dc += 1) {
    for (let dr = -1; dr <= 1; dr += 1) {
      if (dc === 0 && dr === 0) continue;
      const other = { column: column + dc, row: row + dr };
      if (!inBounds(map, other.column, other.row)) continue;
      const there = centreOf(other.column, other.row, 1);
      if (Math.hypot(there.x - here.x, there.y - here.y) < reach) found.push(other);
    }
  }
  return found;
}

/** The width and height the board needs, in drawing units. */
export function boardSize(map: MapFile, size: number): { width: number; height: number } {
  return {
    width: 1.5 * size * map.columns + 0.5 * size,
    height: Math.sqrt(3) * size * map.rows + Math.sqrt(3) * 0.5 * size,
  };
}

/** A readable list of what is wrong with a map. An empty list means the map can be played. */
export function validateMap(map: MapFile): string[] {
  const problems: string[] = [];
  if (map.name.trim() === "") problems.push("The map has no name.");
  if (!Number.isInteger(map.columns) || map.columns < 1 || map.columns > 60) problems.push("The map's width is not a whole number from 1 to 60.");
  if (!Number.isInteger(map.rows) || map.rows < 1 || map.rows > 60) problems.push("The map's height is not a whole number from 1 to 60.");
  if (map.hexes.length !== map.columns * map.rows) {
    problems.push(`The map holds ${String(map.hexes.length)} hexes, but ${String(map.columns)} by ${String(map.rows)} needs ${String(map.columns * map.rows)}.`);
  }
  map.hexes.forEach((hex, at) => {
    const column = (at % map.columns) + 1;
    const row = Math.floor(at / map.columns) + 1;
    if (!Number.isInteger(hex.elevation) || hex.elevation < 0 || hex.elevation > MAX_ELEVATION) {
      problems.push(`Column ${String(column)}, row ${String(row)} stands at ${String(hex.elevation)}, which is not 0 to ${String(MAX_ELEVATION)}.`);
    }
    // A map read from a file can name ground this build does not know, so the table is asked for the kind, not the type.
    const rule: TerrainRule | undefined = (TERRAIN as Partial<Record<string, TerrainRule>>)[hex.terrain];
    if (rule === undefined) {
      problems.push(`Column ${String(column)}, row ${String(row)} has ground this map does not know: ${String(hex.terrain)}.`);
    }
  });

  const zones: DeployZone[] = map.deploy;
  if (zones.length !== 2) problems.push("A map needs two deployment zones.");
  zones.forEach((zone) => {
    if (zone.name.trim() === "") problems.push("A deployment zone has no name.");
    zone.hexes.forEach((place) => {
      if (!inBounds(map, place.column, place.row)) {
        problems.push(`Deployment zone ${zone.name} puts a hex at column ${String(place.column)}, row ${String(place.row)}, which is off the map.`);
        return;
      }
      const ground = terrainAt(map, place.column, place.row);
      if (ground !== null && ground.impassable) {
        problems.push(`Deployment zone ${zone.name} puts a hex on ${ground.label.toLowerCase()} at column ${String(place.column)}, row ${String(place.row)}, which a 'Mech cannot enter.`);
      }
    });
  });
  const first = zones[0];
  const second = zones[1];
  if (first !== undefined && second !== undefined) {
    const taken = new Set(first.hexes.map((place) => `${String(place.column)},${String(place.row)}`));
    second.hexes.forEach((place) => {
      if (taken.has(`${String(place.column)},${String(place.row)}`)) {
        problems.push(`The two deployment zones both use column ${String(place.column)}, row ${String(place.row)}.`);
      }
    });
  }
  return problems;
}

function unreadable(problem: string): never {
  throw new Error(`This map file cannot be read: ${problem}`);
}

function wholeNumber(value: unknown, what: string, low: number, high: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < low || value > high) {
    unreadable(`${what} is not a whole number from ${String(low)} to ${String(high)}.`);
  }
  // The guard above ends the call, so the value here is a number; the cast says so in one place.
  return value as number;
}

function terrainKind(value: unknown, where: string): TerrainKind {
  if (typeof value !== "string" || !(value in TERRAIN)) unreadable(`${where} has ground this map does not know: ${String(value)}.`);
  return value as TerrainKind;
}

function readHex(entry: unknown, at: number, columns: number): MapHex {
  const where = `Column ${String((at % columns) + 1)}, row ${String(Math.floor(at / columns) + 1)}`;
  if (typeof entry === "string") {
    const [token, height] = entry.split(":");
    const terrain = terrainKind(token ?? "", where);
    const elevation = height === undefined ? 0 : wholeNumber(Number(height), `${where}'s elevation`, 0, MAX_ELEVATION);
    return { terrain, elevation };
  }
  if (typeof entry === "object" && entry !== null && !Array.isArray(entry)) {
    const object = entry as Record<string, unknown>;
    const terrain = terrainKind(object.terrain, where);
    const elevation = object.elevation === undefined ? 0 : wholeNumber(object.elevation, `${where}'s elevation`, 0, MAX_ELEVATION);
    const note = typeof object.note === "string" && object.note !== "" ? object.note : undefined;
    return note === undefined ? { terrain, elevation } : { terrain, elevation, note };
  }
  return unreadable(`${where} is not a terrain token or a hex.`);
}

function readPlace(entry: unknown, where: string): HexCoord {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) unreadable(`${where} is not a hex.`);
  const object = entry as Record<string, unknown>;
  return {
    column: wholeNumber(object.column, `${where}'s column`, 1, 60),
    row: wholeNumber(object.row, `${where}'s row`, 1, 60),
  };
}

function readZone(entry: unknown, which: string): DeployZone {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) unreadable(`deployment zone ${which} is not a zone.`);
  const object = entry as Record<string, unknown>;
  const name = typeof object.name === "string" && object.name.trim() !== "" ? object.name.trim() : unreadable(`deployment zone ${which} has no name.`);
  if (!Array.isArray(object.hexes)) unreadable(`deployment zone ${name} has no list of hexes.`);
  return { name, hexes: object.hexes.map((place) => readPlace(place, `a hex of deployment zone ${name}`)) };
}

/** Reads a map file. A bad file is refused with one sentence that says what is wrong. */
export function parseMapFile(json: unknown): MapFile {
  if (typeof json !== "object" || json === null || Array.isArray(json)) unreadable("it is not an object.");
  const raw = json as Record<string, unknown>;
  const name = typeof raw.name === "string" && raw.name.trim() !== "" ? raw.name.trim() : unreadable("it has no name.");
  const columns = wholeNumber(raw.columns, "The width", 1, 60);
  const rows = wholeNumber(raw.rows, "The height", 1, 60);
  if (!Array.isArray(raw.hexes)) unreadable("it has no list of hexes.");
  if (raw.hexes.length !== columns * rows) {
    unreadable(`it holds ${String(raw.hexes.length)} hexes, but ${String(columns)} by ${String(rows)} needs ${String(columns * rows)}.`);
  }
  const hexes = raw.hexes.map((entry, at) => readHex(entry, at, columns));
  // The notes are kept apart from the tokens, so read them back onto their hexes.
  const hexNotes = raw.hexNotes;
  if (hexNotes !== undefined) {
    if (typeof hexNotes !== "object" || hexNotes === null || Array.isArray(hexNotes)) unreadable("its hex notes are not a list.");
    for (const [key, text] of Object.entries(hexNotes as Record<string, unknown>)) {
      const [column = 0, row = 0] = key.split(",").map(Number);
      if (typeof text !== "string" || !Number.isInteger(column) || !Number.isInteger(row)) unreadable(`the note "${key}" is not a note.`);
      if (column < 1 || column > columns || row < 1 || row > rows) unreadable(`the note "${key}" is off the map.`);
      const at = (row - 1) * columns + (column - 1);
      const hex = hexes[at];
      if (hex !== undefined) hexes[at] = { ...hex, note: text };
    }
  }
  if (!Array.isArray(raw.deploy) || raw.deploy.length !== 2) unreadable("it does not name two deployment zones.");
  const deploy: [DeployZone, DeployZone] = [readZone(raw.deploy[0], "one"), readZone(raw.deploy[1], "two")];
  const notes = typeof raw.notes === "string" ? raw.notes : "";
  const map: MapFile = { name, columns, rows, hexes, deploy, notes };
  const problems = validateMap(map);
  if (problems.length > 0) unreadable(`${problems[0] ?? "it breaks a rule of the map."}${problems.length > 1 ? ` (and ${String(problems.length - 1)} more)` : ""}`);
  return map;
}

/** The file form of a map: the compact tokens a person can edit, and the notes kept apart. */
export function toMapFileJson(map: MapFile): unknown {
  const notes: Record<string, string> = {};
  map.hexes.forEach((hex, at) => {
    if (hex.note === undefined) return;
    notes[`${String((at % map.columns) + 1)},${String(Math.floor(at / map.columns) + 1)}`] = hex.note;
  });
  return {
    name: map.name,
    columns: map.columns,
    rows: map.rows,
    hexes: map.hexes.map((hex) => (hex.elevation === 0 ? hex.terrain : `${hex.terrain}:${String(hex.elevation)}`)),
    deploy: map.deploy.map((zone) => ({ name: zone.name, hexes: zone.hexes.map((place) => ({ ...place })) })),
    notes: map.notes,
    hexNotes: notes,
  };
}
