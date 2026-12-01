// The atlas is an SVG that the reader moves around, so the maths is kept out of the component and tested: a zoom that
// keeps the point under the cursor fixed, clamping at both ends, a pan that cannot lose the plate, and the little
// orbital layout the system page uses.

export interface View {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}

export const MIN_ZOOM = 0.6;
export const MAX_ZOOM = 6;

export const clampZoom = (k: number): number =>
  Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, k));

export const IDENTITY_VIEW: View = { x: 0, y: 0, k: 1 };

/**
 * Zoom about a point in plate coordinates: the point stays where it is on screen. `factor` above one zooms in.
 * Zooming out past the minimum leaves the view where it was, rather than drifting to a clamped scale somewhere else.
 */
export const zoomAt = (view: View, point: { x: number; y: number }, factor: number): View => {
  const nextK = clampZoom(view.k * factor);
  if (nextK === view.k) return view;
  const ratio = nextK / view.k;
  return {
    x: point.x - (point.x - view.x) * ratio,
    y: point.y - (point.y - view.y) * ratio,
    k: nextK,
  };
};

/** A pan in plate units, with the plate never moved more than half its size from the origin. */
export const panBy = (
  view: View,
  dx: number,
  dy: number,
  plate: { readonly width: number; readonly height: number },
): View => ({
  x: Math.max(-plate.width / 2, Math.min(plate.width / 2, view.x + dx)),
  y: Math.max(-plate.height / 2, Math.min(plate.height / 2, view.y + dy)),
  k: view.k,
});

/**
 * Screen pixels to the plate's drawn coordinates, which is the space `zoomAt` anchors in and `panBy` moves through:
 * a plate point p is drawn at `p × k + x`. Divide by the element's own scale first, so a resized map still anchors
 * under the cursor.
 */
export const toDrawn = (
  client: { readonly x: number; readonly y: number },
  element: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  },
  plate: { readonly width: number; readonly height: number },
): { x: number; y: number } => {
  const scale = element.width / plate.width;
  return {
    x: (client.x - element.left) / scale,
    y: (client.y - element.top) / scale,
  };
};

/** The inverse of `toDrawn`, for tests and for drawing a crosshair back onto the plate. */
export const fromDrawn = (
  point: { readonly x: number; readonly y: number },
  element: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
  },
  plate: { readonly width: number; readonly height: number },
): { x: number; y: number } => {
  const scale = element.width / plate.width;
  return {
    x: element.left + point.x * scale,
    y: element.top + point.y * scale,
  };
};

/**
 * Where a body sits on its system chart: an ellipse around the star, staggered so two bodies with the same orbit do
 * not overlap. `index` is the body's place in the sorted list, `count` the number of bodies.
 */
export const orbitPoint = (
  index: number,
  count: number,
  centre: { readonly x: number; readonly y: number },
  maxRadius: number,
): { x: number; y: number; radius: number } => {
  const radius = 46 + (index / Math.max(1, count)) * (maxRadius - 46);
  const angle = (index * 2 * Math.PI) / Math.max(3, count + 1);
  return {
    x: centre.x + Math.cos(angle) * radius,
    y: centre.y + Math.sin(angle) * radius * 0.62,
    radius,
  };
};

/** Latitude and longitude to a point on the body chart's plate. */
export const globePoint = (
  lat: number,
  lon: number,
  plate: { readonly width: number; readonly height: number },
): { x: number; y: number } => ({
  x: ((lon + 180) / 360) * plate.width,
  y: ((90 - lat) / 180) * plate.height,
});
