import type { Position } from "geojson";

const EARTH_RADIUS_M = 6_371_008.8;
const DEGREE = Math.PI / 180;
/** How many sides are drawn for a circle. */
const SIDES = 72;
/** A side of the longitudes along a pole. They are less than half a turn, so that their way is clear. */
const POLE_STEPS = [180, 90, 0, -90, -180];
/** How near a circle comes to the second pole, in degrees. */
const NEAR = 0.01;

/** Where one is after `distance` from the latitude `y` toward `bearing`, all in degrees, relative to the start. */
function away(y: number, distance: number, bearing: number): readonly [east: number, y: number] {
  const [sinY, cosY] = [Math.sin(y * DEGREE), Math.cos(y * DEGREE)];
  const [sinD, cosD] = [Math.sin(distance * DEGREE), Math.cos(distance * DEGREE)];
  const sine = Math.max(-1, Math.min(1, sinY * cosD + cosY * sinD * Math.cos(bearing * DEGREE)));
  const east = Math.atan2(Math.sin(bearing * DEGREE) * sinD * cosY, cosD - sinY * sine);
  return [east / DEGREE, Math.asin(sine) / DEGREE];
}

/**
 * The positions of a circle around `center` on the earth as a sphere, whose longitudes do not jump. A
 * circle with a pole in it, such as the side of the day, goes along the pole too. One with both poles,
 * which half of the earth and a bit more can have near an equinox, ends just before the second.
 */
export function circleAround([x = 0, y = 0]: Position, radiusM: number): readonly Position[] {
  const pole = y < 0 ? -1 : 1;
  const radius = Math.min(radiusM / EARTH_RADIUS_M / DEGREE, 90 + Math.abs(y) - NEAR);
  if (radius <= 90 - Math.abs(y)) {
    return Array.from({ length: SIDES }, (_, index) => {
      const [east, latitude] = away(y, radius, (index * 360) / SIDES);
      return [x + east, latitude];
    });
  }
  // It starts and ends on the other side of the pole: at 180 degrees when it is the north pole, and at
  // -180 when it is the south pole.
  const start = pole === 1 ? 0 : 180;
  const [, beyond] = away(y, radius, start);
  return [
    [x + pole * 180, beyond],
    ...Array.from({ length: SIDES - 1 }, (_, index): Position => {
      const [east, latitude] = away(y, radius, start + ((index + 1) * 360) / SIDES);
      return [x + east, latitude];
    }),
    [x - pole * 180, beyond],
    ...POLE_STEPS.map((east): Position => [x - pole * east, pole * 90]),
  ];
}
