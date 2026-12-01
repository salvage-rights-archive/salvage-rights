import { describe, expect, it } from "vitest";
import { mapPoint } from "../rules/astro";
import { REAL_STARS, starById } from "./stars";

describe("the star catalogue", () => {
  it("starts at Sol and runs outward", () => {
    expect(REAL_STARS[0]?.id).toBe("sol");
    expect(REAL_STARS[0]?.distanceLy).toBe(0);
    const distances = REAL_STARS.map((star) => star.distanceLy);
    expect([...distances].sort((a, b) => a - b)).toEqual(distances);
  });

  it("has no duplicates and a real position for every star", () => {
    expect(new Set(REAL_STARS.map((star) => star.id)).size).toBe(REAL_STARS.length);
    for (const star of REAL_STARS) {
      expect(Number.isFinite(star.ra)).toBe(true);
      expect(Number.isFinite(star.dec)).toBe(true);
      expect(star.distanceLy).toBeGreaterThanOrEqual(0);
      expect(star.spectral.length).toBeGreaterThan(0);
      if (star.id !== "sol") {
        expect(star.ra).toBeGreaterThanOrEqual(0);
        expect(star.ra).toBeLessThan(360);
        expect(star.dec).toBeGreaterThanOrEqual(-90);
        expect(star.dec).toBeLessThanOrEqual(90);
      }
    }
  });

  it("keeps every star on the plate and inside the rim", () => {
    for (const star of REAL_STARS) {
      const point = mapPoint(star);
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(1040);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(1040);
      // The logarithmic radius puts 1,194 ly at 498 px, inside the 520 px half-plate.
      expect(point.radius, star.name).toBeLessThanOrEqual(520);
    }
  });

  it("includes the named stars the canon systems orbit", () => {
    for (const id of [
      "sol",
      "hyg-70666",
      "teegarden",
      "hyg-8087",
      "hyg-16496",
      "hyg-108526",
      "hyg-32263",
      "hyg-87665",
      "hyg-53879",
      "hyg-92115",
      "hyg-57375",
      "hyg-113687",
      "hyg-57371",
      "hyg-74766",
      "hyg-103879",
      "hyg-49767",
      "hyg-36107",
      "hyg-117960",
      "trappist-1",
      "lhs-1140",
      "k2-72",
      "kepler-1649",
      "kepler-186",
      "kepler-1652",
      "kepler-1229",
      "kepler-296",
      "kepler-62",
      "kepler-442",
      "wolf-1069",
      "toi-700",
      "lp-890-9",
      "toi-715",
      "k2-3",
      "gliese-12",
      "gliese-667",
      "gj-1061",
    ]) {
      expect(starById(id), id).toBeDefined();
    }
  });

  it("names the stars a reader will look for", () => {
    expect(starById("hyg-8087")?.name).toBe("Tau Ceti");
    expect(starById("hyg-16496")?.name).toBe("Epsilon Eridani");
    expect(starById("hyg-108526")?.name).toBe("Epsilon Indi");
    expect(starById("teegarden")?.spectral).toBe("M7V");
  });
});
