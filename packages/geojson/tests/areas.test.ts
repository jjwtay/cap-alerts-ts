import type { AlertInfoArea } from "@cap-alerts-ts/cap12";
import type { MultiPolygon, Polygon } from "geojson";
import { describe, expect, it } from "vitest";

import { alertsToGeoJson, type AreaCode, type ToGeoJsonOptions } from "../src/index.js";
import { alertWith, infoWith, RING, SQUARE } from "./helpers/alerts.js";

function convert(area: Partial<AlertInfoArea>, options: ToGeoJsonOptions = {}) {
  const reports: string[] = [];
  const onReport = ({ path, message }: { path: string; message: string }) =>
    reports.push(`${path}: ${message}`);
  const alert = alertWith(infoWith([{ areaDesc: "Hills", ...area }]));
  const { features } = alertsToGeoJson([alert], { onReport, ...options });
  return { geometry: features[0]?.geometry, count: features.length, reports };
}
const code = (valueName: string, value: string) => ({ valueName, value });
const shape = (ring: number[][] = RING): Polygon => ({ type: "Polygon", coordinates: [ring] });

describe("the polygons of an area", () => {
  it("have the longitude first", () => {
    expect(convert({ polygon: [SQUARE] })).toEqual({ geometry: shape(), count: 1, reports: [] });
  });

  it("are counterclockwise, and closed when they are not", () => {
    expect(convert({ polygon: ["50,4 51,4 51,5 50,5"] }).geometry).toEqual(shape());
  });

  it("are one geometry when there are several", () => {
    const { geometry } = convert({ polygon: [SQUARE, "10,4 10,5 11,5 10,4"] });
    expect(geometry?.type).toBe("MultiPolygon");
    expect(geometry?.coordinates).toHaveLength(2);
  });

  it("are split at the antimeridian", () => {
    const { geometry } = convert({ polygon: ["50,179 50,-179 51,-179 51,179 50,179"] });
    expect(geometry?.type).toBe("MultiPolygon");
    const longitudes = (geometry as MultiPolygon).coordinates.flat(2).map(([x = 0]) => Math.abs(x));
    expect(Math.min(...longitudes)).toBe(179);
  });

  it.each(["", "50,4 51,5", "50,4 x,5 51,5 50,4", "50,4 95,5 51,5 50,4", "50,4 50,5 50,6 50,4"])(
    "are reported and left out when they are none: %s",
    (polygon) => {
      const { geometry, reports } = convert({ polygon: [polygon, SQUARE] });
      expect(geometry).toEqual(shape());
      expect(reports).toHaveLength(1);
      expect(reports[0]).toMatch(/^alerts\[0\]\.info\[0\]\.area\[0\]\.polygon\[0\]: /);
    },
  );
});

describe("a polygon with something else in it", () => {
  it("is reported with what that is", () => {
    // As an agency writes several polygons in one, with the brackets of another format.
    expect(convert({ polygon: ["50,4 50,5) (51,5 51,4 50,4"] }).reports[0]).toMatch(
      /polygon\[0\]: is not a polygon: "50,5\)" is not a position$/,
    );
  });
});

describe("the circles of an area", () => {
  it("are polygons around their center, with a radius in kilometers", () => {
    const { geometry, reports } = convert({ circle: ["0,10 111.195"] });
    const ring = geometry?.type === "Polygon" ? (geometry.coordinates[0] ?? []) : [];
    expect(Math.max(...ring.map(([x = 0]) => x))).toBeCloseTo(11, 2);
    expect(Math.min(...ring.map(([, y = 0]) => y))).toBeCloseTo(-1, 2);
    expect(reports).toEqual([]);
  });

  it.each(["0,10 0", "0,10", "0,10 -5", "0,10 x"])("are reported without a size: %s", (circle) => {
    const { geometry, reports } = convert({ circle: [circle] });
    expect(geometry).toBeNull();
    expect(reports[0]).toMatch(/\.circle\[0\]: /);
  });
});

const neverAsked = () => {
  throw new Error("asked");
};

describe("an area without a shape", () => {
  const geocode = [code("SAME", "1"), code("UGC", "A"), code("UGC", "B"), code("UGC", "C")];

  it("is a feature without a geometry, and is reported", () => {
    expect(convert({ geocode })).toEqual({
      geometry: null,
      count: 1,
      reports: ["alerts[0].info[0].area[0]: has no shape"],
    });
  });

  it("can have those of its codes", () => {
    const asked: AreaCode[] = [];
    const far = [
      [10, 1],
      [11, 1],
      [11, 2],
      [10, 1],
    ];
    const shapes = new Map<string, Polygon | MultiPolygon>([
      ["A", shape()],
      ["B", { type: "MultiPolygon", coordinates: [[far], [RING]] }],
    ]);
    const shapeOf = (each: AreaCode) => {
      asked.push(each);
      return each.kind === "UGC" ? shapes.get(each.code) : undefined;
    };
    const { geometry, reports } = convert({ geocode }, { shapeOf });
    expect(asked[0]).toEqual({ kind: "SAME", code: "1" });
    expect(geometry).toEqual({ type: "MultiPolygon", coordinates: [[RING], [far], [RING]] });
    // One of a kind that the function knows, and not one that it leaves aside.
    expect(reports).toEqual(["alerts[0].info[0].area[0]: has no shape for UGC C"]);
  });

  it("does not ask for codes when the alert has a shape", () => {
    expect(convert({ geocode, polygon: [SQUARE] }, { shapeOf: neverAsked }).geometry).toEqual(
      shape(),
    );
  });
});
