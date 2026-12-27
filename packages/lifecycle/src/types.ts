/** Shared public types of @cap-alerts-ts/lifecycle. */
import type { Alert } from "@cap-alerts-ts/cap12";

/** The options of `statesOf` and `alertsInForce`. */
export interface LifecycleOptions {
  /**
   * The kinds of alerts that are wanted. Tests and exercises are in the same feeds as real alerts, so
   * be sure to mark them when you show them.
   *
   * @defaultValue `["Actual"]`
   */
  readonly statuses?: readonly Alert["status"][];
}

/** What has become of an alert. */
export type AlertState =
  | {
      /** The alert. What it says in an `info` that is over is left out. */
      readonly alert: Alert;
      /** It counts, also when what it warns of has not begun: see its `onset`. */
      readonly state: "inForce";
    }
  | {
      readonly alert: Alert;
      /** A later message has updated or canceled it. */
      readonly state: "replaced";
      /** The messages that did, the oldest first. Their `msgType` tells which. */
      readonly by: readonly Alert[];
    }
  | {
      readonly alert: Alert;
      /**
       * - `ended`: its time is over, or it gives the all clear.
       * - `notice`: it is a cancellation, or an answer to another message, and warns of nothing.
       * - `otherStatus`: it is a test, or something else that is not in `statuses`.
       */
      readonly state: "ended" | "notice" | "otherStatus";
    };
