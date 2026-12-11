/**
 * Two maps of our own, for the first online Classic table. Both are small on purpose: one is a river crossing with a
 * road, the other is a ridge with a wood on either flank. No published map sheet is copied, and the names are ours.
 */
import { TERRAIN, emptyMap, setHex, type HexCoord, type MapFile, type TerrainKind } from "./format";

/** Paints ground over a list of hexes; anything not listed keeps its ground. */
function paint(map: MapFile, hexes: HexCoord[], terrain: TerrainKind, elevation?: number): MapFile {
  return hexes.reduce((next, place) => setHex(next, place.column, place.row, { terrain, ...(elevation === undefined ? {} : { elevation }) }), map);
}

/** A rectangle of hexes, by its corners. */
function area(map: MapFile, fromColumn: number, fromRow: number, toColumn: number, toRow: number): HexCoord[] {
  const hexes: HexCoord[] = [];
  for (let column = fromColumn; column <= toColumn; column += 1) {
    for (let row = fromRow; row <= toRow; row += 1) hexes.push({ column, row });
  }
  return hexes;
}

/** A column of hexes, one per row. */
function column(map: MapFile, at: number): HexCoord[] {
  return area(map, at, 1, at, map.rows);
}

/**
 * The ground a side may start on: any ground a 'Mech can stand on at no more than two movement points, so a zone never
 * begins in water, in a building, or deep in marsh.
 */
function canStart(map: MapFile, place: HexCoord): boolean {
  const hex = map.hexes[(place.row - 1) * map.columns + (place.column - 1)];
  if (hex === undefined) return false;
  const ground = TERRAIN[hex.terrain];
  return !ground.impassable && ground.cost <= 2;
}

/** The starting hexes along a set of columns, from the top of the map to the bottom. */
function startHexes(map: MapFile, columns: number[]): HexCoord[] {
  return columns.flatMap((at) => column(map, at)).filter((place) => canStart(map, place));
}

/** The starting hexes along a set of rows, from the west edge to the east. */
function startRows(map: MapFile, rows: number[]): HexCoord[] {
  return rows
    .flatMap((row) => Array.from({ length: map.columns }, (_, at) => ({ column: at + 1, row })))
    .filter((place) => canStart(map, place));
}

/**
 * Crossing at Halden: a river runs down the middle with one bridge and one ford, a road meets them, and a low hill
 * holds the eastern bank. 12 by 9. Red starts on the west edge, Blue on the east.
 */
export function haldenCrossing(): MapFile {
  let map = emptyMap("Crossing at Halden", 12, 9);
  // The river, three columns wide in places, with a bridge at row 5 and a shallow ford at row 8.
  map = paint(map, area(map, 6, 1, 6, 9), "water");
  map = paint(map, area(map, 7, 1, 7, 4), "water");
  map = paint(map, area(map, 7, 6, 7, 7), "water");
  map = paint(map, area(map, 7, 9, 7, 9), "water");
  map = paint(map, area(map, 8, 2, 8, 3), "depth-1");
  map = paint(map, [{ column: 6, row: 5 }, { column: 7, row: 5 }], "bridge");
  map = paint(map, [{ column: 7, row: 8 }, { column: 8, row: 8 }], "depth-1");
  // The road that crosses the bridge and runs off both edges.
  map = paint(map, area(map, 1, 5, 5, 5), "road");
  map = paint(map, area(map, 8, 5, 12, 5), "road");
  // A low hill on the eastern bank, and woods on both banks.
  map = paint(map, area(map, 10, 2, 11, 3), "rough", 1);
  map = paint(map, [{ column: 10, row: 2 }, { column: 11, row: 2 }], "woods", 1);
  map = paint(map, area(map, 10, 3, 11, 3), "woods", 2);
  map = paint(map, area(map, 2, 1, 3, 2), "woods");
  map = paint(map, area(map, 3, 7, 4, 8), "woods");
  map = paint(map, area(map, 9, 7, 10, 7), "woods");
  // Two farm buildings west of the river, and one east.
  map = paint(map, [{ column: 3, row: 4 }, { column: 4, row: 4 }], "building", 1);
  map = paint(map, [{ column: 9, row: 4 }], "building", 1);
  map = paint(map, [{ column: 4, row: 3 }], "rubble");

  const deploy: MapFile["deploy"] = [
    { name: "Red", hexes: startHexes(map, [1, 2]) },
    { name: "Blue", hexes: startHexes(map, [11, 12]) },
  ];
  return {
    ...map,
    deploy,
    notes:
      "The river is impassable except at the bridge at column 6, row 5 and the ford at column 7, row 8. The hill on the eastern bank is two levels high.",
  };
}

/**
 * Ridge Line: a long ridge runs across the middle, broken by a pass in the centre, with a lake in the south and a
 * road that follows the pass. 16 by 11. Red starts on the north edge, Blue on the south.
 */
export function ridgeLine(): MapFile {
  let map = emptyMap("Ridge Line", 16, 11);
  // The ridge, with the pass left open at columns 7 to 9.
  map = paint(map, area(map, 1, 5, 6, 6), "rough", 2);
  map = paint(map, area(map, 10, 5, 16, 6), "rough", 2);
  map = paint(map, area(map, 1, 6, 5, 6), "woods", 2);
  map = paint(map, area(map, 11, 6, 15, 6), "woods", 2);
  map = paint(map, area(map, 2, 5, 4, 5), "woods", 3);
  map = paint(map, area(map, 7, 5, 9, 6), "clear");
  // The pass, and the road through it from edge to edge.
  map = paint(map, area(map, 8, 1, 8, 5), "road");
  map = paint(map, area(map, 8, 6, 8, 11), "road");
  // A lake in the south-west, and a stream feeding it.
  map = paint(map, area(map, 2, 9, 5, 10), "water");
  map = paint(map, area(map, 3, 8, 4, 9), "depth-1");
  map = paint(map, area(map, 1, 10, 2, 10), "depth-2");
  map = paint(map, area(map, 6, 9, 6, 10), "mud");
  // Fields and a farm in the north, sand in the far east.
  map = paint(map, area(map, 11, 2, 13, 3), "building", 1);
  map = paint(map, area(map, 12, 2, 13, 3), "pavement");
  map = paint(map, area(map, 14, 8, 16, 10), "sand");
  map = paint(map, area(map, 1, 3, 2, 3), "snow");

  const deploy: MapFile["deploy"] = [
    { name: "Red", hexes: startHexes(map, [1, 2, 3]).filter((place) => place.row <= 3) },
    { name: "Blue", hexes: startHexes(map, [1, 2, 3]).filter((place) => place.row >= 10) },
  ];
  // Blue starts at the southern edge, so take the southern columns too.
  const south: HexCoord[] = [];
  for (let at = 1; at <= map.columns; at += 1) south.push(...startHexes(map, [at]).filter((place) => place.row >= 10));
  return {
    ...map,
    deploy: [deploy[0], { name: "Blue", hexes: south }],
    notes: "The ridge is two levels high and gives cover. The pass at columns 7 to 9 is the only way through for a vehicle.",
  };
}

/**
 * Fords of Kess: a broad river down the middle, crossed by a bridge in the north and a muddy ford in the south, with marsh
 * on the west bank and a low hill on the east. 14 by 10. Red starts on the west edge, Blue on the east.
 */
export function fordsOfKess(): MapFile {
  let map = emptyMap("Fords of Kess", 14, 10);
  // The river, kept at one place by a bridge and another by a shallow ford.
  map = paint(map, area(map, 7, 1, 7, 10), "water");
  map = paint(map, area(map, 8, 1, 8, 3), "water");
  map = paint(map, area(map, 8, 5, 8, 7), "water");
  map = paint(map, area(map, 8, 9, 8, 10), "water");
  map = paint(map, [{ column: 7, row: 4 }, { column: 8, row: 4 }], "bridge");
  map = paint(map, [{ column: 7, row: 8 }, { column: 8, row: 8 }], "depth-1");
  // The road that crosses at the bridge and runs off both edges.
  map = paint(map, area(map, 1, 4, 6, 4), "road");
  map = paint(map, area(map, 9, 4, 14, 4), "road");
  // Marsh on the west bank, a low hill on the east.
  map = paint(map, area(map, 5, 2, 6, 3), "mud");
  map = paint(map, area(map, 5, 7, 6, 9), "mud");
  map = paint(map, area(map, 11, 2, 12, 3), "rough", 1);
  map = paint(map, [{ column: 12, row: 2 }, { column: 12, row: 3 }], "woods", 2);
  // Woods at both ends of the field.
  map = paint(map, area(map, 2, 7, 3, 8), "woods");
  map = paint(map, area(map, 11, 7, 12, 8), "woods");
  map = paint(map, area(map, 3, 1, 4, 2), "woods");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2, 3]) },
      { name: "Blue", hexes: startHexes(map, [12, 13, 14]) },
    ],
    notes:
      "The river is impassable except at the bridge at row 4 and the shallow ford at column 7, row 8. The marsh is slow ground, and the hill on the east bank is two levels high.",
  };
}

/**
 * The Ashen Works: a canal cuts an old factory yard in two, crossed by one bridge; long sheds, a paved yard and heaps of
 * rubble give cover. 14 by 11. Red starts on the north edge, Blue on the south.
 */
export function ashenWorks(): MapFile {
  let map = emptyMap("The Ashen Works", 14, 11);
  // The canal, and the one bridge over it.
  map = paint(map, area(map, 6, 5, 6, 11), "water");
  map = paint(map, [{ column: 6, row: 5 }], "bridge");
  // The road along the north side of the works and over the bridge.
  map = paint(map, area(map, 1, 5, 5, 5), "road");
  map = paint(map, area(map, 7, 5, 14, 5), "road");
  // Long sheds, a yard between them, and the heaps the works left behind.
  map = paint(map, area(map, 2, 2, 3, 4), "building", 1);
  map = paint(map, area(map, 9, 2, 10, 3), "building", 1);
  map = paint(map, area(map, 11, 7, 12, 8), "building", 1);
  map = paint(map, area(map, 6, 3, 8, 4), "pavement");
  map = paint(map, area(map, 3, 6, 5, 7), "pavement");
  map = paint(map, area(map, 1, 8, 2, 9), "rubble");
  map = paint(map, area(map, 8, 8, 9, 9), "rubble");
  map = paint(map, area(map, 4, 9, 5, 10), "rubble");
  // Scrub along the edges.
  map = paint(map, area(map, 12, 1, 13, 2), "woods");
  map = paint(map, area(map, 1, 6, 2, 7), "woods");
  map = paint(map, area(map, 13, 9, 14, 10), "woods");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startRows(map, [1, 2]) },
      { name: "Blue", hexes: startRows(map, [10, 11]) },
    ],
    notes:
      "The canal splits the works and is impassable except at the bridge at column 6, row 5. The sheds are barred to a 'Mech on foot, and the rubble gives cover.",
  };
}

/**
 * Snowline Pass: a ridge runs down the middle under deep snow, with one low pass; a frozen stream borders the west and
 * pines hold the corners. 14 by 10. Red starts on the west edge, Blue on the east.
 */
export function snowlinePass(): MapFile {
  let map = emptyMap("Snowline Pass", 14, 10);
  // The high shoulders of the ridge, and the pass between them.
  map = paint(map, area(map, 7, 1, 8, 4), "rough", 3);
  map = paint(map, area(map, 7, 7, 8, 9), "rough", 3);
  map = paint(map, area(map, 7, 5, 8, 6), "snow", 1);
  map = paint(map, area(map, 6, 3, 6, 4), "snow", 2);
  map = paint(map, area(map, 9, 7, 9, 8), "snow", 2);
  // Snowfields at the north and south, and the frozen stream.
  map = paint(map, area(map, 1, 1, 6, 2), "snow");
  map = paint(map, area(map, 1, 9, 6, 10), "snow");
  map = paint(map, area(map, 3, 1, 3, 10), "ice");
  // A road that reaches the pass from both sides.
  map = paint(map, area(map, 1, 5, 6, 5), "road");
  map = paint(map, area(map, 9, 5, 14, 5), "road");
  // Pines on the sheltered ground, and broken rock below the pass.
  map = paint(map, area(map, 10, 1, 11, 2), "woods", 1);
  map = paint(map, area(map, 12, 8, 13, 9), "woods");
  map = paint(map, [{ column: 4, row: 7 }, { column: 5, row: 7 }], "rubble");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2]) },
      { name: "Blue", hexes: startHexes(map, [13, 14]) },
    ],
    notes:
      "The pass at column 7, row 5 is the only way through the ridge: it is one level high and deep in snow. The high shoulders stand at three levels. The ice along the western stream is slow going.",
  };
}

/**
 * Dust Basin: a salt lake lies in the middle of a cracked plain, with a low mesa in the north and heaps of broken rock.
 * 16 by 9. Red starts on the west edge, Blue on the east.
 */
export function dustBasin(): MapFile {
  let map = emptyMap("Dust Basin", 16, 9);
  // The salt lake: shallow at its rim, deep in the middle.
  map = paint(map, area(map, 8, 5, 12, 7), "depth-1");
  map = paint(map, area(map, 9, 5, 11, 6), "depth-2");
  // The mesa in the north, and the road that runs under it.
  map = paint(map, area(map, 3, 3, 5, 4), "rough", 2);
  map = paint(map, [{ column: 4, row: 3 }, { column: 5, row: 3 }], "rubble", 2);
  map = paint(map, area(map, 1, 4, 2, 4), "road");
  map = paint(map, area(map, 13, 4, 16, 4), "road");
  // Sand along both edges and salt crust around the lake.
  map = paint(map, area(map, 1, 1, 16, 2), "sand");
  map = paint(map, area(map, 1, 8, 16, 9), "sand");
  map = paint(map, area(map, 6, 6, 7, 7), "mud");
  map = paint(map, area(map, 13, 6, 14, 7), "mud");
  map = paint(map, [{ column: 2, row: 6 }, { column: 3, row: 6 }], "rubble");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2]) },
      { name: "Blue", hexes: startHexes(map, [15, 16]) },
    ],
    notes:
      "The salt lake in the middle is slow: shallow water at its rim and deep in the middle. The mesa in the north stands two levels high, and the salt crust around the lake is soft ground.",
  };
}

/** The maps the app offers while a player has not made one of their own. */
export const SAMPLE_MAPS: MapFile[] = [haldenCrossing(), ridgeLine(), fordsOfKess(), ashenWorks(), snowlinePass(), dustBasin()];
