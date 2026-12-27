/** What is generated: a types module and a parser module for each version of CAP. */

/** A schema to generate types and a parser from. */
export interface GenerateTarget {
  /** What `npm run generate` can be given to generate only this. */
  readonly name: string;
  /** The URL of the schema, which is read from `schemas/`. */
  readonly schema: string;
  /** Where the types are written, relative to the repository root. */
  readonly types: string;
  /** The package that has the types. */
  readonly typesPackage: string;
  /** Where the parser is written, relative to the repository root. */
  readonly parser: string;
  /** The warnings of the schema that are accepted; see `warnings.ts`. */
  readonly knownWarnings: readonly string[];
}

export const TARGETS: readonly GenerateTarget[] = [
  {
    name: "cap12",
    schema: "http://docs.oasis-open.org/emergency/cap/v1.2/CAP-v1.2.xsd",
    types: "packages/cap12/src/generated/cap12.ts",
    typesPackage: "@cap-alerts-ts/cap12",
    parser: "packages/parser/src/generated/cap12.xml.ts",
    knownWarnings: [],
  },
];

/** The targets called `names`, or all of them when there are none. Throws on a name no target has. */
export function selectTargets(names: readonly string[]): readonly GenerateTarget[] {
  const all = TARGETS.map(({ name }) => name);
  const unknown = names.find((name) => !all.includes(name));
  if (unknown !== undefined) {
    throw new Error(`Unknown target "${unknown}": expected one of ${all.join(", ")}`);
  }
  return names.length === 0 ? TARGETS : TARGETS.filter(({ name }) => names.includes(name));
}
