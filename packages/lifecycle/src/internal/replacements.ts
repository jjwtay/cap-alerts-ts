import type { Alert } from "@cap-alerts-ts/cap12";

import { parametersOf } from "./parameters.js";
import { timeOf } from "./times.js";

/** Has references to alerts that had expired. The National Weather Service gives them apart. */
const EXPIRED_REFERENCES = "expiredReferences";

/** What `alert` is found by. A test never replaces a real alert, so the status is a part of it. */
const keyOf = ({ status }: Alert, sender: string, identifier: string): string =>
  JSON.stringify([status, sender, identifier]);

/** The keys of the alerts that `message` replaces. */
function replacedBy(message: Alert): ReadonlySet<string> {
  const { msgType, references = "", info = [] } = message;
  if (msgType === "Ack" || msgType === "Error") {
    return new Set();
  }
  const texts = [
    ...(msgType === "Alert" ? [] : [references]),
    ...info.flatMap((each) => parametersOf(each, EXPIRED_REFERENCES)),
  ];
  const keys = texts
    .flatMap((text) => text.split(/\s+/))
    .flatMap((reference) => {
      // The time is not compared: some agencies have another one there than in the alert.
      const parts = /^([^,]+),(.+),[^,]*$/.exec(reference);
      return parts?.[1] && parts[2] ? [keyOf(message, parts[1], parts[2])] : [];
    });
  return new Set(keys);
}

const sentOf = ({ sent }: Alert): number => timeOf(sent) ?? 0;

/** Whether `a` and `b` are the same message, which can be in several feeds. */
const isSame = (a: Alert, b: Alert): boolean =>
  a.sender === b.sender && a.identifier === b.identifier && sentOf(a) === sentOf(b);

/** Gives the messages of `alerts` that replace an alert, the oldest first. */
export function replacementsIn(alerts: readonly Alert[]): (alert: Alert) => readonly Alert[] {
  const byKey = new Map<string, Alert[]>();
  for (const message of alerts.toSorted((a, b) => sentOf(a) - sentOf(b))) {
    for (const key of replacedBy(message)) {
      const messages = byKey.get(key);
      if (messages === undefined) {
        byKey.set(key, [message]);
      } else {
        messages.push(message);
      }
    }
  }
  return (alert) =>
    (byKey.get(keyOf(alert, alert.sender, alert.identifier)) ?? []).filter(
      (message) => !isSame(message, alert) && sentOf(message) >= sentOf(alert),
    );
}
