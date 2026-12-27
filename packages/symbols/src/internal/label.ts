import type { AlertInfo } from "@cap-alerts-ts/cap12";

import type { AlertArea } from "../types.js";

const URGENCIES: Readonly<Partial<Record<AlertInfo["urgency"], string>>> = {
  Immediate: "act now",
  Expected: "expected soon",
  Future: "expected later",
  Past: "past",
};

/** What the alert is about, in its language. The event is empty when the alert lacked it. */
export const eventOf = ({ event }: AlertArea): string => event?.trim() || "Alert";

/** What an area says, in a sentence. */
export function labelOf(area: AlertArea): string {
  const { severity = "Unknown", urgency = "Unknown", certainty = "Unknown" } = area;
  const parts = [
    eventOf(area),
    severity === "Unknown" ? "severity unknown" : severity.toLowerCase(),
    certainty === "Unknown" ? undefined : certainty.toLowerCase(),
    URGENCIES[urgency],
  ];
  return parts.filter((part) => part !== undefined).join(", ");
}
