import type { Alert } from "@cap-alerts-ts/cap12";

import type { AlertState, LifecycleOptions } from "../types.js";
import { remainderOf } from "./ends.js";
import { replacementsIn } from "./replacements.js";

/**
 * Tells what has become of each alert at a time. An update or a cancellation counts as soon as it is
 * among `alerts`, whatever `at` is. For a time in the past, give the alerts that were sent by then.
 *
 * @param alerts - The alerts, in any order, as `parseAlert` of `@cap-alerts-ts/parser` gives them.
 * Without the message that replaced an alert, the alert is in force until its end.
 * @param at - The time, such as `new Date()`.
 * @param options - Which kinds of alerts are wanted; see {@link LifecycleOptions}.
 * @returns The state of each alert, in the order of `alerts`.
 * @throws `RangeError` when `at` is an invalid date.
 *
 * @example
 * ```ts
 * import { statesOf } from "@cap-alerts-ts/lifecycle";
 *
 * for (const { alert, ...rest } of statesOf(alerts, new Date())) {
 *   if (rest.state === "replaced") {
 *     console.log(alert.identifier, rest.by.map(({ msgType }) => msgType)); // "a.1", ["Update"]
 *   }
 * }
 * ```
 */
export function statesOf(
  alerts: readonly Alert[],
  at: Date,
  { statuses = ["Actual"] }: LifecycleOptions = {},
): readonly AlertState[] {
  const time = at.getTime();
  if (Number.isNaN(time)) {
    throw new RangeError("at is an invalid date");
  }
  const replacementsOf = replacementsIn(alerts);
  return alerts.map((alert) => {
    if (!statuses.includes(alert.status)) {
      return { alert, state: "otherStatus" };
    }
    if (alert.msgType !== "Alert" && alert.msgType !== "Update") {
      return { alert, state: "notice" };
    }
    const by = replacementsOf(alert);
    if (by.length > 0) {
      return { alert, state: "replaced", by };
    }
    const remainder = remainderOf(alert, time);
    return remainder === undefined
      ? { alert, state: "ended" }
      : { alert: remainder, state: "inForce" };
  });
}

/**
 * Gives the alerts that are in force at a time: those that are real, not over, and not replaced by a
 * later message. Those of which the event has not begun are among them. It is {@link statesOf} for when
 * the others do not matter.
 *
 * @param alerts - The alerts, in any order. Give the updates and cancellations too.
 * @param at - The time, such as `new Date()`.
 * @param options - Which kinds of alerts are wanted; see {@link LifecycleOptions}.
 * @returns The alerts, in the order of `alerts`, without what they say in an `info` that is over.
 * @throws `RangeError` when `at` is an invalid date.
 *
 * @example
 * ```ts
 * import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
 * import { alertsInForce } from "@cap-alerts-ts/lifecycle";
 *
 * const { features } = alertsToGeoJson(alertsInForce(alerts, new Date()));
 * ```
 */
export function alertsInForce(
  alerts: readonly Alert[],
  at: Date,
  options?: LifecycleOptions,
): readonly Alert[] {
  return statesOf(alerts, at, options).flatMap(({ alert, state }) =>
    state === "inForce" ? [alert] : [],
  );
}
