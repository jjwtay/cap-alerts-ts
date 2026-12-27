/**
 * Public API entry point for @cap-alerts-ts/parser. Re-exports only.
 */
export { buildAlert, parseAlert } from "./internal/alert.js";
export { NotCap12Error } from "./internal/not-cap12.js";
export type { ParseOptions } from "./types.js";
