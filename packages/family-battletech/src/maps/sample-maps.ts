/**
 * The maps of our own that the Classic table offers. Each is small on purpose. Hills are real levels: the line of sight
 * reads them (maps/fire.ts), a 'Mech climbs at most 2 levels a hex, and a drop of 3 or more is a wall to anything that
 * does not jump. No published map sheet is copied, and the names are ours.
 */
import { TERRAIN, emptyMap, setHex, type HexCoord, type MapFile, type TerrainKind } from "./format";

/** Paints ground over a list of hexes; anything not listed keeps its ground. */
function paint(map: MapFile, hexes: HexCoord[], terrain: TerrainKind, elevation?: number): MapFile {
  return hexes.reduce((next, place) => setHex(next, place.column, place.row, { terrain, ...(elevation === undefined ? {} : { elevation }) }), map);
}

/** Raises or lowers a list of hexes to a level, keeping their ground. */
function lift(map: MapFile, hexes: HexCoord[], elevation: number): MapFile {
  return hexes.reduce((next, place) => setHex(next, place.column, place.row, { elevation }), map);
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
  return !ground.impassable && ground.cost <= 2 && !/water/i.test(ground.label);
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
  // A low hill on the eastern bank: a level-1 shoulder round a two-level crest, and woods on both banks.
  map = lift(map, area(map, 9, 1, 12, 4), 1);
  map = paint(map, area(map, 10, 2, 11, 3), "rough", 2);
  map = paint(map, [{ column: 10, row: 2 }, { column: 11, row: 2 }], "woods", 2);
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
  map = lift(map, [...area(map, 1, 4, 6, 4), ...area(map, 10, 4, 16, 4), ...area(map, 1, 7, 6, 7), ...area(map, 10, 7, 16, 7)], 1);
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
    notes: "The ridge is two levels high with a level-1 slope on each face, and hides a 'Mech on one side from the other. The pass at columns 7 to 9 is the only way through for a vehicle.",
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

/**
 * Tycho Scarp: an airless field of dust and craters, cut by a scarp that is climbed at one break. 16 by 10. Red starts on
 * the west edge, Blue on the east.
 */
export function tychoScarp(): MapFile {
  let map = emptyMap("Tycho Scarp", 16, 10);
  // The plateau east of the scarp stands three levels up; the break climbs it a level at a time.
  map = lift(map, area(map, 10, 1, 16, 10), 3);
  map = paint(map, [{ column: 9, row: 6 }], "rough", 1);
  map = paint(map, [{ column: 10, row: 6 }], "rough", 2);
  // Craters on the open regolith.
  map = paint(map, area(map, 3, 3, 4, 4), "crater");
  map = paint(map, [{ column: 12, row: 2 }, { column: 13, row: 2 }, { column: 12, row: 3 }], "crater", 3);
  map = paint(map, area(map, 6, 7, 7, 8), "crater");
  map = paint(map, [{ column: 13, row: 8 }], "crater", 3);
  // Broken rock at the scarp's foot.
  map = paint(map, area(map, 7, 3, 7, 4), "rough", 1);
  map = paint(map, [{ column: 11, row: 6 }, { column: 10, row: 7 }, { column: 11, row: 7 }], "rough", 3);
  map = paint(map, [{ column: 2, row: 7 }, { column: 3, row: 7 }], "rubble");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2, 3]) },
      { name: "Blue", hexes: startHexes(map, [14, 15, 16]) },
    ],
    notes:
      "An airless field of dust and craters: no water is on this map. The plateau east of column 9 stands three levels above the plain, too high to climb on foot except at the break at column 9, row 6, which climbs one level at a time. A 'Mech on the rim sees over the plain.",
  };
}

/**
 * Grid Nine: three avenues and three cross streets cut a city block into towers, low sheds, a park and rubble.
 * 16 by 12. Red starts on the north edge, Blue on the south.
 */
export function gridNine(): MapFile {
  let map = emptyMap("Grid Nine", 16, 12);
  // The streets: three avenues down the map and three cross streets across it.
  for (const at of [4, 9, 14]) map = paint(map, area(map, at, 1, at, 12), "road");
  for (const row of [3, 6, 9]) map = paint(map, area(map, 1, row, 16, row), "road");
  // The blocks: towers at three and four levels, sheds at two.
  map = paint(map, area(map, 1, 1, 3, 2), "building", 3);
  map = paint(map, area(map, 5, 1, 8, 2), "building", 4);
  map = paint(map, area(map, 10, 1, 13, 2), "building", 3);
  map = paint(map, area(map, 15, 1, 16, 2), "building", 2);
  map = paint(map, area(map, 1, 4, 3, 5), "building", 2);
  map = paint(map, area(map, 5, 4, 8, 5), "building", 3);
  map = paint(map, area(map, 10, 4, 13, 5), "building", 3);
  map = paint(map, area(map, 1, 7, 3, 8), "building", 2);
  map = paint(map, area(map, 5, 7, 8, 8), "building", 4);
  map = paint(map, area(map, 10, 7, 13, 8), "building", 2);
  map = paint(map, area(map, 1, 10, 3, 12), "building", 3);
  map = paint(map, area(map, 5, 10, 8, 12), "building", 2);
  map = paint(map, area(map, 10, 10, 13, 12), "building", 3);
  map = paint(map, area(map, 15, 7, 16, 8), "building", 2);
  map = paint(map, area(map, 15, 10, 16, 12), "building", 2);
  // A park, a yard, and the rubble of a block already fought over.
  map = paint(map, area(map, 15, 4, 16, 5), "woods");
  map = paint(map, [{ column: 6, row: 11 }, { column: 7, row: 11 }], "rubble");
  map = paint(map, [{ column: 11, row: 6 }, { column: 12, row: 6 }], "rubble");
  map = paint(map, [{ column: 15, row: 9 }, { column: 16, row: 9 }], "pavement");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startRows(map, [1, 2]) },
      { name: "Blue", hexes: startRows(map, [11, 12]) },
    ],
    notes:
      "A city block: the buildings are three or four levels high and barred to a 'Mech on foot, and the avenues are the only clear run. Rubble in two blocks gives cover.",
  };
}

/**
 * The Drowned Yard: a sea floor under deep water, with a trench across it, a reef head for a crossing and the drowned
 * walls of a yard. 14 by 10. Red starts on the north edge, Blue on the south.
 */
export function drownedYard(): MapFile {
  let map = emptyMap("The Drowned Yard", 14, 10);
  map = paint(map, area(map, 1, 1, 14, 10), "seafloor");
  // The trench, and the reef head that crosses it.
  map = paint(map, area(map, 6, 1, 8, 4), "depth-2");
  map = paint(map, area(map, 6, 6, 8, 10), "depth-2");
  map = paint(map, area(map, 6, 5, 8, 5), "reef");
  // The drowned buildings, and the reef heads around them.
  map = paint(map, [{ column: 2, row: 3 }, { column: 3, row: 3 }, { column: 2, row: 4 }], "rubble");
  map = paint(map, area(map, 10, 6, 11, 7), "rubble");
  map = paint(map, [{ column: 11, row: 2 }], "rubble");
  map = paint(map, area(map, 4, 6, 5, 7), "reef");
  map = paint(map, area(map, 12, 3, 13, 4), "reef");
  map = paint(map, [{ column: 3, row: 7 }, { column: 4, row: 2 }], "reef");
  // Silt in the still water at the corners.
  map = paint(map, area(map, 1, 7, 2, 8), "mud");
  map = paint(map, area(map, 10, 9, 11, 10), "mud");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startRows(map, [1, 2]) },
      { name: "Blue", hexes: startRows(map, [9, 10]) },
    ],
    notes:
      "A sea floor under deep water. The trench is slow going and the reef head at column 7, row 5 is the only crossing that is not. The drowned walls give cover, and the silt is soft ground.",
  };
}

/**
 * Redstone Canyon: a canyon cut three levels deep into a plateau runs from the west edge to the east, with one rock spur
 * that turns the floor and one ramp down each wall. 16 by 10. Red starts on the west edge, Blue on the east.
 */
export function redstoneCanyon(): MapFile {
  let map = emptyMap("Redstone Canyon", 16, 10);
  // The plateau: open ground three levels up, broken rock and scrub on the rims.
  map = lift(map, area(map, 1, 1, 16, 10), 3);
  map = paint(map, area(map, 5, 1, 7, 2), "rough", 3);
  map = paint(map, area(map, 10, 9, 12, 10), "rough", 3);
  map = paint(map, [{ column: 14, row: 1 }, { column: 15, row: 1 }, { column: 2, row: 10 }], "woods", 3);
  // The canyon floor: sand and gravel, with one spur that has to be walked round.
  map = paint(map, area(map, 1, 4, 16, 7), "sand", 0);
  map = paint(map, [{ column: 8, row: 5 }, { column: 8, row: 6 }], "cliff", 3);
  map = paint(map, area(map, 11, 4, 12, 4), "mud", 0);
  map = paint(map, [{ column: 5, row: 7 }, { column: 6, row: 7 }], "rubble", 0);
  map = paint(map, area(map, 4, 4, 5, 4), "rough", 0);
  // A ramp down each wall: from the rim at 3 to a ledge at 1, then the floor.
  map = paint(map, [{ column: 12, row: 3 }], "rough", 1);
  map = paint(map, [{ column: 4, row: 8 }], "rough", 1);
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2]) },
      { name: "Blue", hexes: startHexes(map, [15, 16]) },
    ],
    notes:
      "The canyon floor lies three levels below the plateau, so its walls cannot be climbed on foot, only jumped, except by the ramps at column 12, row 3 and column 4, row 8. A 'Mech on the rim sees down into the canyon and over the rock spur at column 8; on the floor, the spur hides one end from the other.",
  };
}

/**
 * Hollow Deep: a cave complex, where every hex that is not cave floor is a wall. Chambers to the west, north and east
 * are joined by two-wide tunnels, and a pool lies in the south gallery. 14 by 12. Red starts on the west edge, Blue on
 * the east.
 */
export function hollowDeep(): MapFile {
  let map = emptyMap("Hollow Deep", 14, 12);
  // Solid rock first, then the chambers and tunnels cut through it.
  map = paint(map, area(map, 1, 1, 14, 12), "cliff", 2);
  // The floor of a cave is at the map's own level; the rock around it stands two levels high.
  map = paint(map, area(map, 1, 5, 2, 8), "cave", 0);
  map = paint(map, area(map, 3, 4, 4, 9), "cave", 0);
  map = paint(map, area(map, 5, 6, 7, 7), "cave", 0);
  map = paint(map, area(map, 6, 2, 8, 5), "cave", 0);
  map = paint(map, area(map, 6, 8, 8, 10), "cave", 0);
  map = paint(map, area(map, 8, 6, 9, 7), "cave", 0);
  map = paint(map, area(map, 9, 3, 11, 8), "cave", 0);
  map = paint(map, area(map, 12, 5, 14, 8), "cave", 0);
  map = paint(map, area(map, 7, 9, 7, 10), "mud");
  map = paint(map, [{ column: 10, row: 4 }, { column: 11, row: 5 }], "rubble");
  map = paint(map, [{ column: 3, row: 5 }, { column: 4, row: 8 }], "rubble");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2]) },
      { name: "Blue", hexes: startHexes(map, [13, 14]) },
    ],
    notes:
      "A cave complex: every hex that is not cave floor is a wall a 'Mech cannot pass. The chambers are joined by tunnels two hexes wide, and a pool lies in the south gallery.",
  };
}

/**
 * Broken Hills: two hills, each with a summit three levels up, stand either side of a shallow creek, with a knoll in the
 * north and woods on the slopes. 16 by 12. Red starts on the west edge, Blue on the east.
 */
export function brokenHills(): MapFile {
  let map = emptyMap("Broken Hills", 16, 12);
  // The western hill: a broad level-1 foot, a level-2 shoulder and a wooded summit at 3.
  map = lift(map, area(map, 3, 2, 7, 6), 1);
  map = lift(map, area(map, 4, 3, 6, 5), 2);
  map = paint(map, [{ column: 5, row: 4 }], "woods", 3);
  map = paint(map, [{ column: 4, row: 3 }, { column: 4, row: 4 }], "rough", 2);
  // The eastern hill, steeper on its west face.
  map = lift(map, area(map, 10, 6, 14, 10), 1);
  map = lift(map, area(map, 11, 7, 13, 9), 2);
  map = paint(map, [{ column: 12, row: 8 }], "rough", 3);
  map = paint(map, area(map, 13, 9, 14, 10), "woods", 1);
  // A knoll in the north, and a low rise in the south-west.
  map = lift(map, area(map, 10, 2, 11, 3), 1);
  map = paint(map, area(map, 3, 10, 4, 11), "rough", 1);
  // The creek between the hills: shallow water with mud at its banks.
  map = paint(map, [{ column: 8, row: 6 }, { column: 8, row: 7 }, { column: 9, row: 8 }, { column: 9, row: 9 }, { column: 9, row: 10 }], "depth-1");
  map = paint(map, [{ column: 8, row: 5 }, { column: 8, row: 8 }, { column: 10, row: 11 }], "mud");
  // Woods on the low ground.
  map = paint(map, area(map, 1, 7, 2, 8), "woods");
  map = paint(map, area(map, 14, 2, 15, 3), "woods");
  map = paint(map, [{ column: 6, row: 9 }, { column: 7, row: 9 }], "woods");
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: startHexes(map, [1, 2]) },
      { name: "Blue", hexes: startHexes(map, [15, 16]) },
    ],
    notes:
      "Two hills with summits three levels up: the western at column 5, row 4 under woods, the eastern at column 12, row 8. Each slope climbs a level a hex, so a 'Mech walks up; a level-2 shoulder hides a 'Mech behind it, and a level-1 rise in front of one gives it partial cover. The creek is shallow water.",
  };
}

/** The maps the app offers while a player has not made one of their own. */
export const SAMPLE_MAPS: MapFile[] = [
  haldenCrossing(),
  ridgeLine(),
  fordsOfKess(),
  ashenWorks(),
  snowlinePass(),
  dustBasin(),
  tychoScarp(),
  gridNine(),
  drownedYard(),
  redstoneCanyon(),
  hollowDeep(),
  brokenHills(),
];
