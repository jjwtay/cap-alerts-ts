import type { Position } from "geojson";

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

/** A number as CAP writes it, or `undefined`. */
export const numberOf = (text = ""): number | undefined =>
  NUMBER.test(text) ? Number(text) : undefined;

/** The position that `pair` is, in which the latitude comes first. */
export function positionOf(pair: string): Position | undefined {
  const [y, x, ...others] = pair.split(",").map(numberOf);
  return y === undefined ||
    x === undefined ||
    others.length > 0 ||
    Math.abs(y) > 90 ||
    Math.abs(x) > 360
    ? undefined
    : [x, y];
}

/** The parts of `text` between spaces. */
export const partsOf = (text: string): readonly string[] =>
  text.split(/\s+/).filter((part) => part !== "");
