import type { Position } from "geojson";

/** The degrees around the earth. */
export const TURN = 360;

/**
 * `positions` with longitudes that do not jump at the antimeridian, but go on past 180 or -180. Two
 * positions are never more than half a turn apart.
 */
export function unwrapped(positions: readonly Position[]): readonly Position[] {
  let previous: number | undefined;
  return positions.map(([x = 0, y = 0]) => {
    const longitude = previous === undefined ? x : x - TURN * Math.round((x - previous) / TURN);
    previous = longitude;
    return [longitude, y];
  });
}

/**
 * How many turns the parts of the earth, each from -180 to 180, are away that `positions` are in.
 * What only touches a part is not in it, unless it has no width.
 */
export function turnsOf(positions: readonly Position[]): readonly number[] {
  const longitudes = positions.map(([x = 0]) => x);
  const first = Math.floor((Math.min(...longitudes) + TURN / 2) / TURN);
  const last = Math.max(first, Math.ceil((Math.max(...longitudes) - TURN / 2) / TURN));
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}
