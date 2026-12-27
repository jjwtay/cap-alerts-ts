import type { AlertInfoArea } from "@cap-alerts-ts/cap12";
import type { Position } from "geojson";

import type { AreaCode, Shape, ToGeoJsonOptions } from "../types.js";
import { circleAround } from "./circle.js";
import { numberOf, partsOf, positionOf } from "./coordinates.js";
import { polygonOf } from "./polygons.js";

const METERS = 1000;
const SHOWN = 50;

/** Tells what is wrong with an area. `at` is a path in it, such as `.polygon[0]`. */
export type Report = (message: string, at?: string) => void;

function ringOf(text: string): readonly Position[] | undefined {
  const positions = partsOf(text).map(positionOf);
  const known = positions.filter((position) => position !== undefined);
  return known.length === positions.length ? known : undefined;
}

function circleOf(text: string): readonly Position[] | undefined {
  const [pair = "", size] = partsOf(text);
  const [center, radius = 0] = [positionOf(pair), numberOf(size)];
  return center === undefined || radius <= 0 ? undefined : circleAround(center, radius * METERS);
}

/** Why `text` has no shape, for people. */
function reasonOf(text: string): string {
  const wrong = partsOf(text).find((part) => part.includes(",") && positionOf(part) === undefined);
  return wrong === undefined
    ? `"${text.slice(0, SHOWN)}" has no area`
    : `"${wrong.slice(0, SHOWN)}" is not a position`;
}

/** The shapes of `texts`, each read with `read`. Those that are none are reported. */
function shapesIn(
  texts: readonly string[] | undefined,
  name: "polygon" | "circle",
  read: (text: string) => readonly Position[] | undefined,
  report: Report,
): readonly Shape[] {
  return (texts ?? []).flatMap((text, index) => {
    const ring = read(text);
    const shape = ring && polygonOf([ring]);
    if (shape === undefined) {
      report(`is not a ${name}: ${reasonOf(text)}`, `.${name}[${index}]`);
      return [];
    }
    return [shape];
  });
}

/** `shapes` as one. */
function together(shapes: readonly Shape[]): Shape | undefined {
  const [first, ...others] = shapes;
  if (first === undefined || others.length === 0) {
    return first;
  }
  const coordinates = shapes.flatMap((shape) =>
    shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates,
  );
  return { type: "MultiPolygon", coordinates };
}

/** The shapes that the application has for the codes of an area. */
function shapesOfCodes(
  { geocode = [] }: AlertInfoArea,
  shapeOf: NonNullable<ToGeoJsonOptions["shapeOf"]>,
  report: Report,
): readonly Shape[] {
  const asked = geocode.map(({ valueName, value }) => {
    const code: AreaCode = { kind: valueName, code: value };
    return { ...code, shape: shapeOf(code) };
  });
  const found = asked.filter(({ shape }) => shape !== undefined);
  const kinds = new Set(found.map(({ kind }) => kind));
  // A kind of which none is known is one that the application leaves aside.
  for (const { kind, code, shape } of asked) {
    if (shape === undefined && kinds.has(kind)) {
      report(`has no shape for ${kind} ${code}`);
    }
  }
  return found.flatMap(({ shape }) => (shape === undefined ? [] : [shape]));
}

/** The shape of `area`: its own, or else that of its codes. */
export function shapeOfArea(
  area: AlertInfoArea,
  { shapeOf }: ToGeoJsonOptions,
  report: Report,
): Shape | null {
  const own = [
    ...shapesIn(area.polygon, "polygon", ringOf, report),
    ...shapesIn(area.circle, "circle", circleOf, report),
  ];
  const shapes =
    own.length > 0 || shapeOf === undefined ? own : shapesOfCodes(area, shapeOf, report);
  const shape = together(shapes);
  if (shape === undefined) {
    report("has no shape");
    return null;
  }
  return shape;
}
