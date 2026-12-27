/** Shared public types of @cap-alerts-ts/symbols. */
import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";

/** What the style of an area depends on. The `AlertProperties` of `@cap-alerts-ts/geojson` are one. */
export interface AlertArea extends Partial<
  Pick<Alert, "status" | "msgType"> &
    Pick<AlertInfo, "event" | "severity" | "urgency" | "certainty" | "responseType">
> {
  /** What the agency adds, by its name. Some give their color here. */
  readonly parameters?: Readonly<Record<string, readonly string[]>>;
}

/**
 * How to draw an area. It is plain data, for the style of any map, and the same as the `AreaStyle` of
 * `@avwx-ts/symbols`.
 */
export interface AreaStyle {
  /** Of the edge and of the filling, as CSS writes it. */
  readonly color: string;
  /** Of the edge, in pixels. */
  readonly width: number;
  /** The lengths of dashes and gaps in pixels, or none for a solid edge. */
  readonly dashes: readonly number[];
  /** From 0 to 1. */
  readonly fillOpacity: number;
  /** A short text for the map. It is the event, in the language of the alert. */
  readonly text: string;
  /** What it says, in English but for the event. */
  readonly label: string;
}

/** How to draw the area of an alert. */
export interface AlertStyle extends AreaStyle {
  /** From 0 to 4. Draw areas with a higher one on top, so that a severe warning is not hidden. */
  readonly rank: number;
}

/** The colors of areas. */
export interface AlertColors {
  /** Of extreme alerts, and of those that the agency calls red. */
  readonly red: string;
  /** Of severe alerts, and of those that the agency calls orange. */
  readonly orange: string;
  /** Of moderate alerts, and of those that the agency calls yellow. */
  readonly yellow: string;
  /** Of minor alerts. */
  readonly blue: string;
  /** Of those that the agency calls green. */
  readonly green: string;
  /** Of an unknown severity, and of what is no warning now, such as a test. */
  readonly gray: string;
}

/** How areas are styled. */
export interface AlertStyleOptions {
  /** The colors that are not the usual ones. */
  readonly colors?: Partial<AlertColors>;
}
