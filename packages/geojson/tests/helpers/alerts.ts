import type { Alert, AlertInfo, AlertInfoArea } from "@cap-alerts-ts/cap12";

export const SQUARE = "50,4 50,5 51,5 51,4 50,4";
export const RING = [
  [4, 50],
  [5, 50],
  [5, 51],
  [4, 51],
  [4, 50],
];

export const infoWith = (area: readonly AlertInfoArea[], rest: Partial<AlertInfo> = {}) =>
  ({
    category: ["Met"],
    event: "Snow",
    urgency: "Expected",
    severity: "Severe",
    certainty: "Likely",
    area,
    ...rest,
  }) satisfies AlertInfo;

export const alertWith = (...info: readonly AlertInfo[]): Alert => ({
  kind: "alert",
  identifier: "a.1",
  sender: "w@example.com",
  sent: "2026-01-01T00:00:00-00:00",
  status: "Actual",
  msgType: "Alert",
  scope: "Public",
  info,
});
