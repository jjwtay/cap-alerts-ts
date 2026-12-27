import { getTagName, type XmlAdapter } from "@xmlez/adapter";

import type { Feed, FeedEntry, FeedReport, ParseFeedOptions } from "../types.js";
import { type Format, formatOf } from "./formats.js";
import { alertIn } from "./inline-alert.js";
import { type Node, nodeOf, textIn } from "./nodes.js";
import { NotAFeedError } from "./not-a-feed.js";

function entryOf(
  node: Node,
  { idOf, updatedOf, linkOf }: Format,
  adapter: XmlAdapter,
  onReport: (report: FeedReport) => void,
): FeedEntry {
  const [id, title, updated] = [idOf(node), textIn(node, "title"), updatedOf(node)];
  const [link, alert] = [linkOf(node), alertIn(node, adapter, onReport)];
  if (link === undefined && alert === undefined) {
    onReport({ path: "", message: "has no link and no alert" });
  }
  return {
    ...(id !== undefined && { id }),
    ...(title !== undefined && { title }),
    ...(updated !== undefined && { updated }),
    ...(link !== undefined && { link }),
    ...(alert && { alert }),
  };
}

/**
 * Reads a feed in which an agency lists its alerts, as Atom or RSS 2.0. Most feeds have a link to each
 * alert, and some have the alert itself. It does not get the alerts that are linked.
 *
 * @param xml - The feed.
 * @param adapter - Parses the XML, such as `domParserAdapter` from `@xmlez/adapter-domparser`.
 * @param options - Who is told of what is wrong; see {@link ParseFeedOptions}.
 * @returns The feed. An alert in it is as `parseAlert` of `@cap-alerts-ts/parser` gives it.
 * @throws {@link NotAFeedError} when the document is something else, and what the adapter throws when
 * `xml` is not well-formed. An alert that cannot be read does not throw: its entry has none.
 *
 * @example
 * ```ts
 * import { parseFeed } from "@cap-alerts-ts/feed";
 * import { domParserAdapter } from "@xmlez/adapter-domparser";
 *
 * const { entries } = parseFeed(xml, domParserAdapter);
 * // Each alert once, also when it has an entry for each area.
 * const links = new Set(entries.flatMap(({ link }) => link ?? []));
 * ```
 */
export function parseFeed(
  xml: string,
  adapter: XmlAdapter,
  { onReport = () => {} }: ParseFeedOptions = {},
): Feed {
  const [element] = adapter.parse(xml);
  const format = formatOf(nodeOf(element));
  if (format === undefined) {
    throw new NotAFeedError(getTagName(element));
  }
  const { head, entries } = format;
  const [title, updated] = [textIn(head, "title"), format.updatedOf(head)];
  return {
    ...(title !== undefined && { title }),
    ...(updated !== undefined && { updated }),
    entries: entries.map((entry, index) =>
      entryOf(entry, format, adapter, ({ path, message }) =>
        onReport({ path: `entries[${index}]${path}`, message }),
      ),
    ),
  };
}
