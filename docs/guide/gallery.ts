/** What the page about the styles shows, made by `@cap-alerts-ts/symbols` itself. */
import { type AlertArea, type AlertStyle, alertStyle } from "@cap-alerts-ts/symbols";

/** An area with its style, and what is special about it. */
export interface Item {
  readonly code: string;
  readonly style: AlertStyle;
}

const SNOW: AlertArea = {
  event: "Snow",
  severity: "Severe",
  urgency: "Expected",
  certainty: "Likely",
  status: "Actual",
  msgType: "Alert",
};

const itemOf = (code: string, changes: AlertArea): Item => ({
  code,
  style: alertStyle({ ...SNOW, ...changes }),
});

export const severities: readonly Item[] = (
  ["Extreme", "Severe", "Moderate", "Minor", "Unknown"] as const
).map((severity) => itemOf(severity, { severity }));

export const certainties: readonly Item[] = (
  ["Observed", "Likely", "Possible", "Unlikely"] as const
).map((certainty) => itemOf(certainty, { certainty }));

export const agencies: readonly Item[] = [
  "2; yellow; Moderate",
  "3; orange; Severe",
  "4; red; Extreme",
].map((level) => itemOf(level, { severity: "Moderate", parameters: { awareness_level: [level] } }));

export const notices: readonly Item[] = [
  itemOf('status: "Test"', { status: "Test" }),
  itemOf('status: "Exercise"', { status: "Exercise" }),
  itemOf('msgType: "Cancel"', { msgType: "Cancel" }),
  itemOf('responseType: ["AllClear"]', { responseType: ["AllClear"] }),
];
