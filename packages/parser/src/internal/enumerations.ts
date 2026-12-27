import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";

/** Has every value of `T` as a key, which the compiler checks. */
type AllOf<T extends string> = Readonly<Record<T, true>>;

const STATUS: AllOf<Alert["status"]> = {
  Actual: true,
  Exercise: true,
  System: true,
  Test: true,
  Draft: true,
};
const MSG_TYPE: AllOf<Alert["msgType"]> = {
  Alert: true,
  Update: true,
  Cancel: true,
  Ack: true,
  Error: true,
};
const SCOPE: AllOf<Alert["scope"]> = { Public: true, Restricted: true, Private: true };

const CATEGORY: AllOf<AlertInfo["category"][number]> = {
  Geo: true,
  Met: true,
  Safety: true,
  Security: true,
  Rescue: true,
  Fire: true,
  Health: true,
  Env: true,
  Transport: true,
  Infra: true,
  CBRNE: true,
  Other: true,
};
const RESPONSE_TYPE: AllOf<NonNullable<AlertInfo["responseType"]>[number]> = {
  Shelter: true,
  Evacuate: true,
  Prepare: true,
  Execute: true,
  Avoid: true,
  Monitor: true,
  Assess: true,
  AllClear: true,
  None: true,
};
const URGENCY: AllOf<AlertInfo["urgency"]> = {
  Immediate: true,
  Expected: true,
  Future: true,
  Past: true,
  Unknown: true,
};
const SEVERITY: AllOf<AlertInfo["severity"]> = {
  Extreme: true,
  Severe: true,
  Moderate: true,
  Minor: true,
  Unknown: true,
};
const CERTAINTY: AllOf<AlertInfo["certainty"]> = {
  Observed: true,
  Likely: true,
  Possible: true,
  Unlikely: true,
  Unknown: true,
};

const namesOf = (all: Readonly<Record<string, true>>): readonly string[] => Object.keys(all);

/** The values that CAP has for the elements that have a choice of them, by the name of the element. */
export const ENUMERATIONS: ReadonlyMap<string, readonly string[]> = new Map([
  ["status", namesOf(STATUS)],
  ["msgType", namesOf(MSG_TYPE)],
  ["scope", namesOf(SCOPE)],
  ["category", namesOf(CATEGORY)],
  ["responseType", namesOf(RESPONSE_TYPE)],
  ["urgency", namesOf(URGENCY)],
  ["severity", namesOf(SEVERITY)],
  ["certainty", namesOf(CERTAINTY)],
]);
