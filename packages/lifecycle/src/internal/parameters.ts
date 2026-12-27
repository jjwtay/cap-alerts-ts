import type { AlertInfo } from "@cap-alerts-ts/cap12";

/** The values that the agency gives for `name`. */
export const parametersOf = ({ parameter = [] }: AlertInfo, name: string): readonly string[] =>
  parameter.flatMap(({ valueName, value }) => (valueName === name ? [value] : []));
