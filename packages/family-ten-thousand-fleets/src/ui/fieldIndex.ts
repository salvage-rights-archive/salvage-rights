// The far sky is drawn as three stroked paths, which means its 7,500 dots have no DOM nodes to click. A click is
// resolved against a small grid of their plate positions instead, so an uncharted star can still answer for itself
// without turning the map into thousands of elements.

export interface FieldPoint {
  readonly x: number;
  readonly y: number;
}

export const FIELD_CELL = 24;

export interface FieldIndex {
  readonly points: readonly FieldPoint[];
  readonly cells: ReadonlyMap<string, readonly number[]>;
  readonly cell: number;
}

const key = (cx: number, cy: number): string => `${String(cx)},${String(cy)}`;

export const buildFieldIndex = (
  points: readonly FieldPoint[],
  cell: number = FIELD_CELL,
): FieldIndex => {
  const cells = new Map<string, number[]>();
  points.forEach((point, index) => {
    const id = key(Math.floor(point.x / cell), Math.floor(point.y / cell));
    const bucket = cells.get(id);
    if (bucket === undefined) cells.set(id, [index]);
    else bucket.push(index);
  });
  return { points, cells, cell };
};

/**
 * The closest star to a plate point within `maxDistance` plate units, or undefined when the click landed on empty sky.
 * Only the 3×3 cells around the point are searched, so the cost is a handful of comparisons whatever the field size.
 */
export const nearestFieldStar = (
  index: FieldIndex,
  point: FieldPoint,
  maxDistance: number,
): number | undefined => {
  const reach = Math.ceil(maxDistance / index.cell);
  const cx = Math.floor(point.x / index.cell);
  const cy = Math.floor(point.y / index.cell);
  let best: number | undefined;
  let bestDistance = maxDistance;
  for (let dx = -reach; dx <= reach; dx += 1) {
    for (let dy = -reach; dy <= reach; dy += 1) {
      const bucket = index.cells.get(key(cx + dx, cy + dy));
      if (bucket === undefined) continue;
      for (const candidate of bucket) {
        const star = index.points[candidate];
        if (star === undefined) continue;
        const distance = Math.hypot(star.x - point.x, star.y - point.y);
        if (distance <= bestDistance) {
          bestDistance = distance;
          best = candidate;
        }
      }
    }
  }
  return best;
};
