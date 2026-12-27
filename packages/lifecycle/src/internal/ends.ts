import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";

import { parametersOf } from "./parameters.js";
import { timeOf } from "./times.js";

/** Has the end of the event, while `expires` is when the next message is due. */
const EVENT_END = "eventEndingTime";

function isOver(info: AlertInfo, at: number): boolean {
  const { responseType = [], expires } = info;
  if (responseType.length > 0 && responseType.every((type) => type === "AllClear")) {
    return true;
  }
  const [eventEnd] = parametersOf(info, EVENT_END);
  const end = timeOf(eventEnd) ?? timeOf(expires);
  return end !== undefined && end <= at;
}

/** `alert` with what is not over at `at`, or `undefined` when all of it is. */
export function remainderOf(alert: Alert, at: number): Alert | undefined {
  const { info = [] } = alert;
  const left = info.filter((each) => !isOver(each, at));
  if (left.length === info.length) {
    return alert;
  }
  return left.length === 0 ? undefined : { ...alert, info: left };
}
