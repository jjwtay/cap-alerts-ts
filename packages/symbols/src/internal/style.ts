import type { AlertInfo } from "@cap-alerts-ts/cap12";

import type { AlertArea, AlertColors, AlertStyle, AlertStyleOptions } from "../types.js";
import { agencyColor } from "./agency-color.js";
import { eventOf, labelOf } from "./label.js";
import { noticeOf } from "./notice.js";

const COLORS: AlertColors = {
  red: "#d32f2f",
  orange: "#ef6c00",
  yellow: "#e6b800",
  blue: "#1e88e5",
  green: "#43a047",
  gray: "#757575",
};

interface Level {
  readonly color: keyof AlertColors;
  readonly width: number;
  readonly rank: number;
}

const LEVELS: Readonly<Record<AlertInfo["severity"], Level>> = {
  Extreme: { color: "red", width: 4, rank: 4 },
  Severe: { color: "orange", width: 3, rank: 3 },
  Moderate: { color: "yellow", width: 2, rank: 2 },
  Minor: { color: "blue", width: 2, rank: 1 },
  // It could be a severe one, so it is not at the bottom.
  Unknown: { color: "gray", width: 2, rank: 2 },
};

/**
 * Gives the style of the area of an alert. The color is that of the agency when it gives one, and
 * otherwise that of the severity. The edge has dashes when the event is only possible, as in a watch.
 * What is no warning now, such as a test or a cancellation, is gray without a filling, and its text says
 * so.
 *
 * @param area - What the alert says, such as the properties of a feature of `alertsToGeoJson`.
 * @param options - The colors.
 * @returns The style, as plain data.
 *
 * @example
 * ```ts
 * import { alertStyle } from "@cap-alerts-ts/symbols";
 *
 * const { color, label } = alertStyle({ event: "Snow", severity: "Severe", certainty: "Likely" });
 * color; // "#ef6c00"
 * label; // "Snow, severe, likely"
 * ```
 */
export function alertStyle(area: AlertArea, options: AlertStyleOptions = {}): AlertStyle {
  const colors = { ...COLORS, ...options.colors };
  const [notice, text, label] = [noticeOf(area), eventOf(area), labelOf(area)];
  if (notice !== undefined) {
    return {
      color: colors.gray,
      width: 2,
      dashes: [2, 4],
      fillOpacity: 0,
      text: `${notice.toUpperCase()}\n${text}`,
      label: `${notice}: ${label}`,
      rank: 0,
    };
  }
  const { color, width, rank } = LEVELS[area.severity ?? "Unknown"];
  const isUnsure = area.certainty === "Possible" || area.certainty === "Unlikely";
  return {
    color: agencyColor(area, colors) ?? colors[color],
    width,
    dashes: isUnsure ? [8, 4] : [],
    fillOpacity: isUnsure ? 0.1 : 0.2,
    text,
    label,
    rank,
  };
}
