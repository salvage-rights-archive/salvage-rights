// Hex geometry for buildings. A building's hexes are kept as MegaMek writes them: cube coordinates "x.0,y.0,z.0" (the file's "coords" block and its "Level N <hex> Equipment"
// blocks). Hexes are flat-topped like the game map's; side 0 is north and the sides go clockwise. Pure; nothing here throws on a string it cannot read.

export interface Axial {
  q: number;
  r: number;
}

/** Neighbour offsets by side: north, north-east, south-east, south, south-west, north-west. */
const SIDES: readonly Axial[] = [
  { q: 0, r: -1 },
  { q: 1, r: -1 },
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
];

/** The cube coordinates of a hex, written as MegaMek does ("0.0,0.0,0.0"). */
export function formatHex(a: Axial): string {
  const num = (n: number): string => (Object.is(n, -0) || n === 0 ? "0.0" : n.toFixed(1));
  return `${num(a.q)},${num(-a.q - a.r)},${num(a.r)}`;
}

/** Reads "x,y,z" as cube coordinates; undefined where it is not three numbers that sum to zero. */
export function parseHex(text: string): Axial | undefined {
  const parts = text.split(",").map((p) => Number(p.trim()));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return undefined;
  const [x = 0, y = 0, z = 0] = parts;
  if (Math.abs(x + y + z) > 1e-9) return undefined;
  return { q: x, r: z };
}

/** The hex on a side of another, written the same way. */
export function neighbour(hex: string, side: number): string | undefined {
  const a = parseHex(hex);
  const d = SIDES[((side % 6) + 6) % 6];
  return a && d ? formatHex({ q: a.q + d.q, r: a.r + d.r }) : undefined;
}

/** Whether two hex strings name the same hex (spelling aside). */
export const sameHex = (a: string, b: string): boolean => {
  const x = parseHex(a);
  const y = parseHex(b);
  return x !== undefined && y !== undefined ? x.q === y.q && x.r === y.r : a === b;
};

/** The hexes of the building that touch the given one. */
export function adjacentIn(hex: string, hexes: readonly string[]): string[] {
  const out: string[] = [];
  for (let side = 0; side < 6; side += 1) {
    const n = neighbour(hex, side);
    const found = n === undefined ? undefined : hexes.find((h) => sameHex(h, n));
    if (found !== undefined) out.push(found);
  }
  return out;
}

/** The sides of a hex that face outward: where the next hex is not part of the building (TO:AR p. 136, doors go on an outer hexside). */
export function outerSides(hex: string, hexes: readonly string[]): number[] {
  const out: number[] = [];
  for (let side = 0; side < 6; side += 1) {
    const n = neighbour(hex, side);
    if (n === undefined || !hexes.some((h) => sameHex(h, n))) out.push(side);
  }
  return out;
}

/** Whether every hex touches another, so the building is one piece. A single hex is. */
export function connected(hexes: readonly string[]): boolean {
  const first = hexes[0];
  if (first === undefined) return true;
  const seen = new Set<string>([first]);
  const queue = [first];
  while (queue.length > 0) {
    const here = queue.pop();
    if (here === undefined) break;
    for (const n of adjacentIn(here, hexes)) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return seen.size === hexes.length;
}

/** The hexes written without repeats, in order. */
export const uniqueHexes = (hexes: readonly string[]): string[] => hexes.filter((h, i) => hexes.findIndex((x) => sameHex(x, h)) === i);

/** The centre of a hex in drawing units for a hex of the given radius (flat-topped). */
export function hexCentre(hex: string, size: number): { x: number; y: number } {
  const a = parseHex(hex) ?? { q: 0, r: 0 };
  return { x: 1.5 * size * a.q, y: Math.sqrt(3) * size * (a.r + a.q / 2) };
}

/** The six corners of a flat-topped hex of the given radius, as an SVG points string. */
export function hexPoints(cx: number, cy: number, size: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i;
    return `${(cx + size * Math.cos(angle)).toFixed(1)},${(cy + size * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

/** Every hex within `radius` of the origin, for a picker: nearest the centre first. */
export function hexDisc(radius: number): string[] {
  const out: Axial[] = [];
  for (let q = -radius; q <= radius; q += 1) for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r += 1) out.push({ q, r });
  out.sort((a, b) => Math.abs(a.q) + Math.abs(a.r) + Math.abs(a.q + a.r) - (Math.abs(b.q) + Math.abs(b.r) + Math.abs(b.q + b.r)) || a.q - b.q || a.r - b.r);
  return out.map(formatHex);
}

/** The hex at `centre` and every hex within `radius` of it, the centre first. */
export function discAround(centre: string, radius: number): string[] {
  const c = parseHex(centre);
  if (c === undefined) return [centre];
  return hexDisc(radius).map((h) => {
    const a = parseHex(h);
    return a === undefined ? h : formatHex({ q: c.q + a.q, r: c.r + a.r });
  });
}

/** `count` hexes in a straight line from `start` going out through `side`, the start first; undefined where a step leaves the map. */
export function lineFrom(start: string, side: number, count: number): string[] | undefined {
  const out = [start];
  for (let i = 1; i < count; i += 1) {
    const next = neighbour(out[i - 1] ?? start, side);
    if (next === undefined) return undefined;
    out.push(next);
  }
  return out;
}

/** Whether the hexes are consecutive in one straight line (in any order). */
export function inLine(hexes: readonly string[]): boolean {
  if (hexes.length < 2) return true;
  return hexes.some((start) => [0, 1, 2, 3, 4, 5].some((side) => {
    const line = lineFrom(start, side, hexes.length);
    return line !== undefined && line.every((h) => hexes.some((x) => sameHex(x, h)));
  }));
}

/** The hexes of a compact shape of `count` hexes around the origin (a new building's default). */
export const compactShape = (count: number): string[] => hexDisc(Math.max(1, Math.ceil(Math.sqrt(Math.max(1, count))))).slice(0, Math.max(1, count));

/** Moves every hex so the first is the origin (as MegaMek's own files have it); `shift` maps a hex string of the record to its new spelling. */
export function toOrigin(hexes: readonly string[]): (hex: string) => string {
  const origin = parseHex(hexes[0] ?? "");
  return (hex) => {
    const a = parseHex(hex);
    return origin && a ? formatHex({ q: a.q - origin.q, r: a.r - origin.r }) : hex;
  };
}
