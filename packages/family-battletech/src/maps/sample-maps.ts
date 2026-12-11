/**
 * Two maps of our own, for the first online Classic table. Both are small on purpose: one is a river crossing with a
 * road, the other is a ridge with a wood on either flank. No published map sheet is copied, and the names are ours.
 */
import { emptyMap, setHex, type HexCoord, type MapFile, type TerrainKind } from "./format";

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

/** The ground a side may start on: clear or road only, so no zone begins on water or in a building. */
function startHexes(map: MapFile, columns: number[]): HexCoord[] {
  const allowed = (place: HexCoord): boolean => {
    const hex = map.hexes[(place.row - 1) * map.columns + (place.column - 1)];
    return hex !== undefined && (hex.terrain === "clear" || hex.terrain === "road");
  };
  return columns.flatMap((at) => column(map, at)).filter(allowed);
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

/** The maps the app offers while a player has not made one of their own. */
export const SAMPLE_MAPS: MapFile[] = [haldenCrossing(), ridgeLine()];
