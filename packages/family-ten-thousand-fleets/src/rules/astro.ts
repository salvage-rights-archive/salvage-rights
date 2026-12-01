// The atlas is a map of real space, so the maths that turns a catalogue position into a point on the plate lives
// here rather than in a component. A star's right ascension and declination are rotated into galactic coordinates:
// x points at the galactic centre, y at galactic longitude 90°, z at the north galactic pole. The map looks straight
// down that z axis, which is what "top-down" means at this scale.
import type { StarClassId } from "../data/terrain";

export interface StarFix {
  readonly ra: number;
  readonly dec: number;
  readonly distanceLy: number;
}

/** Light years in galactic cartesian coordinates: x to the centre, y to l = 90°, z to the north galactic pole. */
export interface GalacticPosition {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** J2000 equatorial to galactic rotation, the standard matrix (Hipparcos-era constants). */
const EQ_TO_GAL = [
  [-0.0548755604162154, -0.873437090234885, -0.4838350155487132],
  [0.4941094278755837, -0.4448296299600112, 0.746982244497219],
  [-0.8676661490190047, -0.1980763734312015, 0.4559837761750669],
] as const;

const RAD = Math.PI / 180;

export const galacticPosition = (star: StarFix): GalacticPosition => {
  const ra = star.ra * RAD;
  const dec = star.dec * RAD;
  const equatorial = [
    Math.cos(dec) * Math.cos(ra),
    Math.cos(dec) * Math.sin(ra),
    Math.sin(dec),
  ] as const;
  const [gx, gy, gz] = EQ_TO_GAL;
  // `+ 0` turns a negative zero into a positive one, so a coordinate compares and serialises the way it reads.
  return {
    x: star.distanceLy * (gx[0] * equatorial[0] + gx[1] * equatorial[1] + gx[2] * equatorial[2]) + 0,
    y: star.distanceLy * (gy[0] * equatorial[0] + gy[1] * equatorial[1] + gy[2] * equatorial[2]) + 0,
    z: star.distanceLy * (gz[0] * equatorial[0] + gz[1] * equatorial[1] + gz[2] * equatorial[2]) + 0,
  };
};

/** Galactic longitude and latitude in degrees; longitude runs 0–360, latitude −90 to 90. */
export const galacticCoordinates = (star: StarFix): { l: number; b: number } => {
  const position = galacticPosition(star);
  if (star.distanceLy === 0) return { l: 0, b: 0 };
  const l = (Math.atan2(position.y, position.x) / RAD + 360) % 360;
  const b = Math.asin(position.z / star.distanceLy) / RAD;
  return { l, b };
};

/** The star class a spectral type belongs to, for the ground game's lighting table. */
export const starClassOf = (spectral: string): StarClassId => {
  const trimmed = spectral.trim();
  const letter = (trimmed.startsWith("d") ? trimmed.slice(1) : trimmed).charAt(0).toUpperCase();
  switch (letter) {
    case "O":
      return "o";
    case "B":
      return "b";
    case "A":
      return "a";
    case "F":
      return "f";
    case "G":
      return "g";
    case "K":
      return "k";
    default:
      return "m";
  }
};

/**
 * The plate: a square, one pixel per 1/22 ly, the Sun at the centre. 25 ly of radius fits with a little margin, which
 * is as far as the star table reaches.
 */
export const MAP_PLATE = {
  size: 1040,
  centre: 520,
  /** Pixels per e-fold of distance. */
  scale: 104,
} as const;

/** Where the radial scale starts bending: 10 ly sits at 0.69 e-folds, 1,000 ly at 4.62. */
export const MAP_LOG_ORIGIN_LY = 10;

/**
 * The radial scale is logarithmic, because the charted systems run from Ross 128 at 11 ly to Senja at 1,194 ly. A
 * linear plate would put every near system in one pixel. Bearings stay true; only distance is compressed.
 */
export const radialPixels = (lightYears: number): number =>
  MAP_PLATE.scale * Math.log1p(Math.max(0, lightYears) / MAP_LOG_ORIGIN_LY);

/** Distance rings, in light years. */
export const MAP_RINGS = [10, 30, 100, 300, 1000] as const;

/**
 * Where a star is drawn: its true galactic bearing at the logarithmic radius for its distance, with Sol at the centre.
 * `z` is kept for the card, because a top-down plate cannot show height.
 */
export const mapPoint = (
  star: StarFix,
): { x: number; y: number; z: number; radius: number } => {
  const position = galacticPosition(star);
  const radius = radialPixels(star.distanceLy);
  if (star.distanceLy === 0) {
    return { x: MAP_PLATE.centre, y: MAP_PLATE.centre, z: 0, radius: 0 };
  }
  const angle = Math.atan2(position.y, position.x);
  return {
    x: MAP_PLATE.centre + Math.cos(angle) * radius,
    y: MAP_PLATE.centre - Math.sin(angle) * radius,
    z: position.z,
    radius,
  };
};

/** Right ascension in degrees as hours, minutes and seconds, for the star card. */
export const formatRightAscension = (raDegrees: number): string => {
  const hours = (raDegrees / 15 + 24) % 24;
  const h = Math.floor(hours);
  const minutes = (hours - h) * 60;
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
};

/** Declination in degrees as degrees, arcminutes and arcseconds with a sign. */
export const formatDeclination = (decDegrees: number): string => {
  const sign = decDegrees < 0 ? "−" : "+";
  const absolute = Math.abs(decDegrees);
  const d = Math.floor(absolute);
  const minutes = (absolute - d) * 60;
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return `${sign}${String(d)}° ${String(m).padStart(2, "0")}′ ${String(s).padStart(2, "0")}″`;
};
