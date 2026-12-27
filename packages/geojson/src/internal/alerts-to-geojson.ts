import type { Alert } from "@cap-alerts-ts/cap12";
import type { Feature, FeatureCollection } from "geojson";

import type { AlertProperties, Shape, ToGeoJsonOptions } from "../types.js";
import { shapeOfArea } from "./area-shape.js";
import { inOneLanguage, type PlacedInfo } from "./languages.js";
import { propertiesOf } from "./properties.js";

type AlertFeature = Feature<Shape | null, AlertProperties>;

/** The features of one information of `alert`: one for each area, or one without a geometry. */
function featuresOf(
  alert: Alert,
  { info, index }: PlacedInfo,
  path: string,
  options: ToGeoJsonOptions,
): readonly AlertFeature[] {
  const areas = info.area?.length ? info.area : [undefined];
  return areas.map((area, place) => {
    const at = `${path}.info[${index}]${area === undefined ? "" : `.area[${place}]`}`;
    const report = (message: string, part = ""): void =>
      options.onReport?.({ path: `${at}${part}`, message });
    if (area === undefined) {
      report("has no area");
    }
    return {
      type: "Feature",
      // The first three are how other alerts refer to this one.
      id: `${alert.sender},${alert.identifier},${alert.sent}#${index}.${place}`,
      geometry: area === undefined ? null : shapeOfArea(area, options, report),
      properties: propertiesOf(alert, info, area),
    };
  });
}

/**
 * Converts alerts to GeoJSON: a feature for each area, with what the alert says about it. An alert says
 * most things once in each of its languages; the features have one language.
 *
 * It converts all alerts that it is given, also tests, cancellations and those that are over: the
 * `status`, `msgType` and `expires` of a feature tell.
 *
 * @param alerts - The alerts, as `parseAlert` of `@cap-alerts-ts/parser` gives them.
 * @param options - The languages, and the shapes of areas that only have a code; see
 * {@link ToGeoJsonOptions}.
 * @returns The features. One without a shape has `null` as its geometry, and is reported.
 *
 * @example
 * ```ts
 * import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
 *
 * const { features } = alertsToGeoJson(alerts, {
 *   languages: ["en"],
 *   shapeOf: ({ kind, code }) => (kind === "UGC" ? zones.get(code) : undefined),
 *   onReport: ({ path, message }) => console.warn(path, message),
 * });
 * ```
 */
export function alertsToGeoJson(
  alerts: readonly Alert[],
  options: ToGeoJsonOptions = {},
): FeatureCollection<Shape | null, AlertProperties> {
  return {
    type: "FeatureCollection",
    features: alerts.flatMap((alert, index) =>
      inOneLanguage(alert.info ?? [], options.languages ?? []).flatMap((info) =>
        featuresOf(alert, info, `alerts[${index}]`, options),
      ),
    ),
  };
}
