import { describe, expect, it } from "vitest";
import {
  MAP_PLATE,
  formatDeclination,
  formatRightAscension,
  galacticCoordinates,
  galacticPosition,
  mapPoint,
  radialPixels,
  starClassOf,
} from "./astro";

const proxima = { ra: 217.4289, dec: -62.6795, distanceLy: 4.2465 };
const tauCeti = { ra: 26.017, dec: -15.9375, distanceLy: 11.912 };

describe("galactic projection", () => {
  it("puts the Sun at the origin", () => {
    const sol = galacticPosition({ ra: 0, dec: 0, distanceLy: 0 });
    expect(sol).toEqual({ x: 0, y: 0, z: 0 });
    expect(galacticCoordinates({ ra: 0, dec: 0, distanceLy: 0 })).toEqual({ l: 0, b: 0 });
  });

  it("keeps every star at its catalogue distance from the Sun", () => {
    for (const star of [proxima, tauCeti]) {
      const position = galacticPosition(star);
      const radius = Math.hypot(position.x, position.y, position.z);
      expect(radius).toBeCloseTo(star.distanceLy, 6);
    }
  });

  it("gives Proxima Centauri the galactic coordinates the catalogue does", () => {
    // l ≈ 313.94°, b ≈ −1.94° — it sits just south of the plane, well around toward the centre.
    const { l, b } = galacticCoordinates(proxima);
    expect(l).toBeGreaterThan(313);
    expect(l).toBeLessThan(315);
    expect(b).toBeGreaterThan(-2.2);
    expect(b).toBeLessThan(-1.7);
  });

  it("puts Tau Ceti north of the plane and near the same quarter of the sky", () => {
    const { l, b } = galacticCoordinates(tauCeti);
    expect(l).toBeGreaterThan(150);
    expect(l).toBeLessThan(180);
    expect(b).toBeLessThan(0);
    expect(b).toBeGreaterThan(-80);
  });

  it("draws a star at its bearing and at the logarithmic radius for its distance", () => {
    const point = mapPoint(proxima);
    const centreDistance = Math.hypot(point.x - MAP_PLATE.centre, point.y - MAP_PLATE.centre);
    expect(centreDistance).toBeCloseTo(radialPixels(proxima.distanceLy), 6);
    // Bearing is preserved: the drawn direction is the galactic in-plane direction (with the SVG y flipped).
    const drawn = Math.atan2(-(point.y - MAP_PLATE.centre), point.x - MAP_PLATE.centre);
    const inPlane = Math.atan2(galacticPosition(proxima).y, galacticPosition(proxima).x);
    expect(drawn).toBeCloseTo(inPlane, 6);
    // Senja is 1,194 ly out and must still land inside the 1040-unit plate.
    expect(radialPixels(1193.55)).toBeLessThan(MAP_PLATE.size / 2);
    // And the scale keeps the near field legible: 11 ly is hundreds of pixels from Sol, not one.
    expect(radialPixels(11)).toBeGreaterThan(60);
  });
});

describe("star classes", () => {
  it("reads a spectral type as the class the ground game knows", () => {
    expect(starClassOf("G2V")).toBe("g");
    expect(starClassOf("M5.5V")).toBe("m");
    expect(starClassOf("K2V")).toBe("k");
    expect(starClassOf("A1V")).toBe("a");
    expect(starClassOf("F8V")).toBe("f");
    expect(starClassOf("B8III")).toBe("b");
    expect(starClassOf("O9V")).toBe("o");
    expect(starClassOf("dM4")).toBe("m");
    // A white dwarf is not an A star: the D prefix wins, and the ground table has no class for it.
    expect(starClassOf("DA4")).toBe("m");
    expect(starClassOf("")).toBe("m");
  });
});

describe("star coordinates as text", () => {
  it("formats right ascension and declination", () => {
    expect(formatRightAscension(0)).toBe("00h 00m 00s");
    expect(formatRightAscension(217.4289)).toBe("14h 29m 43s");
    expect(formatDeclination(-62.6795)).toBe("−62° 40′ 46″");
    expect(formatDeclination(16.8813)).toBe("+16° 52′ 53″");
  });
});
