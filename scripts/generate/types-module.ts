/** Generates a target's TypeScript types from its schema with `@xmlez/xsd-codegen`. */
import path from "node:path";

import { fastXmlParserAdapter } from "@xmlez/adapter-fast-xml-parser";
import { generateTypesFromXsd } from "@xmlez/xsd-codegen";

import type { GenerateTarget } from "./targets.ts";
import { vendoredSchemaLoader } from "./vendored-schemas.ts";
import { checkWarnings } from "./warnings.ts";

/** The types module of `target`. Throws when its schema has a warning that is not known. */
export async function generateTypesModule(target: GenerateTarget, root: string): Promise<string> {
  const { schema, knownWarnings } = target;
  const { code, diagnostics } = await generateTypesFromXsd(schema, {
    adapter: fastXmlParserAdapter,
    load: vendoredSchemaLoader(path.join(root, "schemas")),
  });
  checkWarnings(schema, diagnostics, knownWarnings);
  return code;
}
