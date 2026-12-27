import type { Alert } from "@cap-alerts-ts/cap12";
import { parseAlert } from "@cap-alerts-ts/parser";
import { type XmlAdapter, XmlDataError } from "@xmlez/adapter";

import type { FeedReport } from "../types.js";
import { childrenOf, type Node, standaloneOf } from "./nodes.js";

const ANY_CAP = "urn:oasis:names:tc:emergency:cap:";

/** The first alert in `node`, of any version of CAP. */
function alertNodeIn(node: Node): Node | undefined {
  for (const child of childrenOf(node)) {
    const found =
      child.name === "alert" && child.namespace.startsWith(ANY_CAP) ? child : alertNodeIn(child);
    if (found !== undefined) {
      return found;
    }
  }
  return undefined;
}

/** The alert in `entry`, or `undefined` when it has none, or one that cannot be read. */
export function alertIn(
  entry: Node,
  { serialize }: XmlAdapter,
  onReport: (report: FeedReport) => void,
): Alert | undefined {
  const node = alertNodeIn(entry);
  if (node === undefined) {
    return undefined;
  }
  // The alert is parsed already, as a part of the feed.
  const parsed: XmlAdapter = { parse: () => [standaloneOf(node)], serialize };
  try {
    return parseAlert("", parsed, { onReport });
  } catch (error) {
    if (!(error instanceof XmlDataError)) {
      throw error;
    }
    onReport({ path: "/alert", message: `cannot be read: ${error.message}` });
    return undefined;
  }
}
