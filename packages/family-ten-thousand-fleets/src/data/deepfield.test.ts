import { describe, expect, it } from "vitest";
import { DEEP_FIELD } from "./deepfield";
import { MAP_PLATE, mapPoint } from "../rules/astro";

const BANDS = [
  { toLy: 100, maxMagnitude: 9 },
  { toLy: 200, maxMagnitude: 7.5 },
  { toLy: 400, maxMagnitude: 6.5 },
  { toLy: 700, maxMagnitude: 5.9 },
  { toLy: 1200, maxMagnitude: 5.5 },
] as const;

const quads = (): { ra: number; dec: number; ly: number; mag: number }[] => {
  const out = [];
  for (let index = 0; index + 3 < DEEP_FIELD.length; index += 4) {
    out.push({
      ra: DEEP_FIELD[index] ?? Number.NaN,
      dec: DEEP_FIELD[index + 1] ?? Number.NaN,
      ly: DEEP_FIELD[index + 2] ?? Number.NaN,
      mag: DEEP_FIELD[index + 3] ?? Number.NaN,
    });
  }
  return out;
};

describe("the deep field", () => {
  it("is a flat list of complete quads, big enough to fill the plate", () => {
    expect(DEEP_FIELD.length % 4).toBe(0);
    expect(DEEP_FIELD.length / 4).toBeGreaterThan(5000);
  });

  it("holds only real coordinates past the 55 ly catalogue and inside the 1,200 ly plate", () => {
    for (const star of quads()) {
      expect(star.ra).toBeGreaterThanOrEqual(0);
      expect(star.ra).toBeLessThan(360);
      expect(star.dec).toBeGreaterThanOrEqual(-90);
      expect(star.dec).toBeLessThanOrEqual(90);
      expect(star.ly).toBeGreaterThan(55);
      expect(star.ly).toBeLessThanOrEqual(1200);
    }
  });

  it("keeps each distance band to its brightness limit, so the density reads evenly", () => {
    for (const star of quads()) {
      const band = BANDS.find((entry) => star.ly <= entry.toLy);
      expect(band, String(star.ly)).toBeDefined();
      expect(star.mag, `mag ${String(star.mag)} at ${String(star.ly)} ly`).toBeLessThanOrEqual(
        band?.maxMagnitude ?? 0,
      );
    }
  });

  it("projects every star inside the plate", () => {
    for (const star of quads()) {
      const point = mapPoint({ ra: star.ra, dec: star.dec, distanceLy: star.ly });
      expect(point.radius).toBeLessThanOrEqual(MAP_PLATE.size / 2);
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(MAP_PLATE.size);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(MAP_PLATE.size);
    }
  });
});
