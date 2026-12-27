import type { Alert } from "@cap-alerts-ts/cap12";
import { getAttributes, getTagName, type XmlAdapter, type XmlDocument } from "@xmlez/adapter";

import { buildAlert as writeAlert, parseAlert as readAlert } from "../generated/cap12.xml.js";
import type { ParseOptions } from "../types.js";
import { mended } from "./mended.js";
import { NotCap12Error } from "./not-cap12.js";
import { readOptions } from "./read-options.js";

const CAP = "urn:oasis:names:tc:emergency:cap:1.2";

/** Throws when `document` is something else than an alert of CAP 1.2. */
function checkRoot([root]: XmlDocument): void {
  const tagName = getTagName(root);
  const [local, prefix] = tagName.split(":").toReversed();
  const namespace = getAttributes(root)[prefix === undefined ? "xmlns" : `xmlns:${prefix}`];
  if (local !== "alert" || namespace !== CAP) {
    throw new NotCap12Error(tagName, namespace);
  }
}

/**
 * Parses an alert of CAP 1.2. The order of its elements does not matter, since some agencies have
 * another one than the standard.
 *
 * A warning is not lost for a small mistake, unless `errors` is `"throw"`. A value with other capitals
 * or spaces is read as the one of CAP that is meant. An urgency, severity or certainty that is missing
 * or not one of CAP is `Unknown`, and a missing `event` or `areaDesc` is empty. Each is reported.
 *
 * @param xml - The `<alert>` document.
 * @param adapter - Parses the XML, such as `domParserAdapter` from `@xmlez/adapter-domparser`.
 * @param options - What happens with content that cannot be read; see {@link ParseOptions}.
 * @returns The alert, typed by `@cap-alerts-ts/cap12`. Its times are as they are written.
 * @throws {@link NotCap12Error} when the document is something else, or of another version;
 * `XmlDataError` from `@xmlez/adapter` when the alert lacks something that every alert needs, and with
 * `errors: "throw"` also when content does not fit the types; and what the adapter throws when `xml` is
 * not well-formed.
 *
 * @example
 * ```ts
 * import { parseAlert } from "@cap-alerts-ts/parser";
 * import { domParserAdapter } from "@xmlez/adapter-domparser";
 *
 * const { status, info = [] } = parseAlert(xml, domParserAdapter);
 * info.map(({ event, severity }) => `${event}: ${severity}`); // ["Snow: Severe"]
 * ```
 */
export function parseAlert(xml: string, adapter: XmlAdapter, options?: ParseOptions): Alert {
  const written = adapter.parse(xml);
  checkRoot(written);
  const { errors, onReport = () => {} } = options ?? {};
  const document = errors === "throw" ? written : mended(written, onReport);
  // The generated parser parses the XML itself; with this adapter, not a second time.
  const parsed: XmlAdapter = {
    parse: () => document,
    serialize: (serialized) => adapter.serialize(serialized),
  };
  return readAlert(xml, parsed, readOptions(options));
}

/**
 * Writes an alert as XML, without prefixes. A signature in it is kept, but does not fit the new text.
 *
 * @param alert - The alert, typed by `@cap-alerts-ts/cap12`. It is not checked against the standard.
 * @param adapter - Serializes the XML, such as `domParserAdapter` from `@xmlez/adapter-domparser`.
 * @returns The XML, without an XML declaration.
 */
export function buildAlert(alert: Alert, adapter: XmlAdapter): string {
  return writeAlert(alert, adapter, { prefixes: { [CAP]: "" } });
}
