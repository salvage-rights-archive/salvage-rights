// Hex geometry for the battle board. The map uses odd-r offset coordinates: columns run west to east, rows
// north to south, and every odd row is shifted half a hex east. The maths converts to cube coordinates so
// distance and neighbours are exact; the UI only needs the pixel helpers at the bottom.
export interface Hex {
  readonly col: number;
  readonly row: number;
}

export const hexKey = (hex: Hex): string => `${String(hex.col)},${String(hex.row)}`;

export const sameHex = (a: Hex, b: Hex): boolean =>
  a.col === b.col && a.row === b.row;

/** Odd-r offset directions. Even and odd rows have different north/south neighbours. */
const EVEN_NEIGHBOURS: readonly Hex[] = [
  { col: 1, row: 0 },
  { col: 0, row: -1 },
  { col: -1, row: -1 },
  { col: -1, row: 0 },
  { col: -1, row: 1 },
  { col: 0, row: 1 },
];

const ODD_NEIGHBOURS: readonly Hex[] = [
  { col: 1, row: 0 },
  { col: 1, row: -1 },
  { col: 0, row: -1 },
  { col: -1, row: 0 },
  { col: 0, row: 1 },
  { col: 1, row: 1 },
];

export const neighbours = (hex: Hex): readonly Hex[] => {
  const directions = hex.row % 2 === 0 ? EVEN_NEIGHBOURS : ODD_NEIGHBOURS;
  return directions.map((direction) => ({
    col: hex.col + direction.col,
    row: hex.row + direction.row,
  }));
};

const cube = (hex: Hex): { x: number; y: number; z: number } => {
  const x = hex.col - (hex.row - (hex.row & 1)) / 2;
  const z = hex.row;
  return { x, y: -x - z, z };
};

export const hexDistance = (a: Hex, b: Hex): number => {
  const first = cube(a);
  const second = cube(b);
  return Math.max(
    Math.abs(first.x - second.x),
    Math.abs(first.y - second.y),
    Math.abs(first.z - second.z),
  );
};

/** Pixel centre for a pointy-top hex. `size` is the centre-to-corner radius. */
export const hexToPixel = (
  hex: Hex,
  size: number,
): { x: number; y: number } => ({
  x: size * Math.sqrt(3) * (hex.col + 0.5 * (hex.row & 1)) + size * Math.sqrt(3) * 0.5,
  y: size * 1.5 * hex.row + size,
});

/** The points of a pointy-top hex, relative to its centre. */
export const hexCorners = (size: number): readonly { x: number; y: number }[] =>
  Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index - 30);
    return { x: size * Math.cos(angle), y: size * Math.sin(angle) };
  });

export const hexCornersAt = (
  hex: Hex,
  size: number,
): readonly { x: number; y: number }[] => {
  const centre = hexToPixel(hex, size);
  return hexCorners(size).map((point) => ({
    x: centre.x + point.x,
    y: centre.y + point.y,
  }));
};

/** A compact label for a table's notes: A1, B3, and so on. */
export const hexLabel = (hex: Hex): string =>
  `${String.fromCharCode(65 + Math.max(0, Math.min(25, hex.col)))}${String(hex.row + 1)}`;

/** Every hex in a rectangular odd-r map, row by row. */
export const gridHexes = (
  columns: number,
  rows: number,
): readonly Hex[] => {
  const made: Hex[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) made.push({ col, row });
  }
  return made;
};
