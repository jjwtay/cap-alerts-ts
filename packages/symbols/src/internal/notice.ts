import type { AlertArea } from "../types.js";

/** What makes an area no warning, such as `Test`, or `undefined` when it is one. */
export function noticeOf({ status, msgType, responseType = [] }: AlertArea): string | undefined {
  if (status !== undefined && status !== "Actual") {
    return status;
  }
  if (msgType === "Cancel") {
    return "Canceled";
  }
  // With something else to do as well, it is still a warning.
  return responseType.length > 0 && responseType.every((type) => type === "AllClear")
    ? "All clear"
    : undefined;
}
