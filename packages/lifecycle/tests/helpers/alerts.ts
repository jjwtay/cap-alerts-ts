import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";

export const infoWith = (rest: Partial<AlertInfo> = {}): AlertInfo => ({
  category: ["Met"],
  event: "Snow",
  urgency: "Expected",
  severity: "Severe",
  certainty: "Likely",
  expires: "2026-01-01T18:00:00+00:00",
  ...rest,
});

/** An alert that is sent at 6 and expires at 18. */
export const alertWith = (identifier: string, rest: Partial<Alert> = {}): Alert => ({
  kind: "alert",
  identifier,
  sender: "w@example.com",
  sent: "2026-01-01T06:00:00+00:00",
  status: "Actual",
  msgType: "Alert",
  scope: "Public",
  info: [infoWith()],
  ...rest,
});

/** A message that is sent at 8, about the alert `identifier` that is sent at 6. */
export const about = (identifier: string, rest: Partial<Alert> = {}): Alert =>
  alertWith("later", {
    sent: "2026-01-01T08:00:00+00:00",
    msgType: "Update",
    references: `w@example.com,${identifier},2026-01-01T06:00:00+00:00`,
    ...rest,
  });
