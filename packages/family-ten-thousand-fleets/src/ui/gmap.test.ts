import { describe, expect, it } from "vitest";
import {
  IDENTITY_VIEW,
  MAX_ZOOM,
  MIN_ZOOM,
  clampZoom,
  fromDrawn,
  globePoint,
  orbitPoint,
  panBy,
  toDrawn,
  zoomAt,
  type View,
} from "./gmap";

describe("map zoom", () => {
  it("keeps the point under the cursor fixed while zooming", () => {
    const view: View = { x: 20, y: -10, k: 1.4 };
    // A plate point p is drawn at p × k + x; the cursor sits on one of those drawn points.
    const drawn = { x: 300, y: 200 };
    const next = zoomAt(view, drawn, 1.5);

    const plate = { x: (drawn.x - view.x) / view.k, y: (drawn.y - view.y) / view.k };
    const after = { x: plate.x * next.k + next.x, y: plate.y * next.k + next.y };
    expect(after.x).toBeCloseTo(drawn.x, 6);
    expect(after.y).toBeCloseTo(drawn.y, 6);
    expect(next.k).toBeCloseTo(2.1, 6);
  });

  it("clamps at both ends and leaves the view alone once it cannot move", () => {
    const far = zoomAt(IDENTITY_VIEW, { x: 300, y: 200 }, 100);
    expect(far.k).toBe(MAX_ZOOM);
    expect(zoomAt(far, { x: 300, y: 200 }, 2)).toBe(far);

    const near = zoomAt(IDENTITY_VIEW, { x: 300, y: 200 }, 0.01);
    expect(near.k).toBe(MIN_ZOOM);
    expect(zoomAt(near, { x: 300, y: 200 }, 0.5)).toBe(near);

    expect(clampZoom(0)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
  });
});

describe("map pan", () => {
  it("moves the plate by the drag, clamped to half its size", () => {
    const plate = { width: 1000, height: 640 };
    expect(panBy(IDENTITY_VIEW, 30, -20, plate)).toEqual({ x: 30, y: -20, k: 1 });
    expect(panBy(IDENTITY_VIEW, 5000, 5000, plate)).toEqual({ x: 500, y: 320, k: 1 });
    expect(panBy(IDENTITY_VIEW, -5000, -5000, plate)).toEqual({ x: -500, y: -320, k: 1 });
  });

  it("converts screen pixels to drawn plate coordinates and back", () => {
    const plate = { width: 1000, height: 640 };
    const element = { left: 100, top: 50, width: 500, height: 320 };
    const drawn = toDrawn({ x: 350, y: 210 }, element, plate);
    expect(drawn).toEqual({ x: 500, y: 320 });
    expect(fromDrawn(drawn, element, plate)).toEqual({ x: 350, y: 210 });
  });
});

describe("charts", () => {
  it("puts each body on its own orbit inside the maximum radius", () => {
    const centre = { x: 380, y: 230 };
    const points = [0, 1, 2, 3].map((index) => orbitPoint(index, 4, centre, 150));
    for (const point of points) {
      expect(point.radius).toBeGreaterThanOrEqual(46);
      expect(point.radius).toBeLessThanOrEqual(150);
      expect(Math.hypot(point.x - centre.x, point.y - centre.y)).toBeLessThanOrEqual(151);
    }
    expect(new Set(points.map((point) => `${String(point.x)},${String(point.y)}`)).size).toBe(4);
  });

  it("projects latitude and longitude onto the body plate", () => {
    const plate = { width: 720, height: 360 };
    expect(globePoint(0, 0, plate)).toEqual({ x: 360, y: 180 });
    expect(globePoint(90, -180, plate)).toEqual({ x: 0, y: 0 });
    expect(globePoint(-90, 180, plate)).toEqual({ x: 720, y: 360 });
  });
});
