import type { Position } from "geojson";

/** Where the line from `a` to `b` has the longitude `x`. */
export function crossing(a: Position, b: Position, x: number): Position {
  const [ax = 0, ay = 0] = a;
  const [bx = 0, by = 0] = b;
  return [x, ay + ((by - ay) * (x - ax)) / (bx - ax)];
}
