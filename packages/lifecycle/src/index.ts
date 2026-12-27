/**
 * Public API entry point for @cap-alerts-ts/lifecycle. Re-exports only.
 */
export { alertsInForce, statesOf } from "./internal/states.js";
export type { AlertState, LifecycleOptions } from "./types.js";
