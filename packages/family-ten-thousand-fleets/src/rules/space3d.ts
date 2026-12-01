// Space play is three-dimensional, and the map is not. A unit carries an altitude band from zero to six, and the
// vertical distance is measured against that band rather than drawn on the board. One band is half a hex of height,
// so the fleet-action map (100 km a hex) gives 300 km of depth above and below the plane — enough for a dive on a
// carrier without turning the board into a second grid. Climbing costs thrust like any other movement.
import { hexDistance, type Hex } from "./hex";

export const ALTITUDE_MIN = 0;
export const ALTITUDE_MAX = 6;

/** The band a unit sits in, clamped to the table's range. */
export const clampAltitude = (altitude: number): number =>
  Math.max(ALTITUDE_MIN, Math.min(ALTITUDE_MAX, Math.round(altitude)));

export const altitudeLabel = (altitude: number): string => {
  const band = clampAltitude(altitude);
  if (band === ALTITUDE_MIN) return "B0 · the plane";
  if (band === ALTITUDE_MAX) return `B${String(band)} · ceiling`;
  return `B${String(band)} · ${band} band${band === 1 ? "" : "s"} up`;
};

/** The height of one band, in kilometres: half a hex. */
export const verticalKmPerBand = (hexKm: number): number => hexKm / 2;

/** The vertical separation between two altitudes, in kilometres. */
export const verticalKm = (hexKm: number, fromAltitude: number, toAltitude: number): number =>
  Math.abs(clampAltitude(toAltitude) - clampAltitude(fromAltitude)) *
  verticalKmPerBand(hexKm);

/** The range between two units in space: the map distance and the height, combined. */
export const spaceDistanceKm = (
  from: Hex,
  to: Hex,
  hexKm: number,
  fromAltitude = 0,
  toAltitude = 0,
): number =>
  Math.hypot(
    hexDistance(from, to) * hexKm,
    verticalKm(hexKm, fromAltitude, toAltitude),
  );

/** Thrust spent to change band by the given amount: one point per band, in either direction. */
export const climbCost = (fromAltitude: number, toAltitude: number): number =>
  Math.abs(clampAltitude(toAltitude) - clampAltitude(fromAltitude));

/** Whether a shot crosses enough height to count as a dive or a climb. */
export const isVerticalAttack = (fromAltitude = 0, toAltitude = 0): boolean =>
  Math.abs(clampAltitude(toAltitude) - clampAltitude(fromAltitude)) >= 2;
