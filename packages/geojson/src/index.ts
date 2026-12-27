/**
 * Public API entry point for @cap-alerts-ts/geojson. Re-exports only.
 */
export { alertsToGeoJson } from "./internal/alerts-to-geojson.js";
export type {
  AlertProperties,
  AreaCode,
  Shape,
  ToGeoJsonOptions,
  ToGeoJsonReport,
  Values,
} from "./types.js";
