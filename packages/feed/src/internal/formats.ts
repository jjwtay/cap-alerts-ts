import { linkInAtom, linkInRss } from "./links.js";
import { childrenNamed, type Node, textIn } from "./nodes.js";

/** What differs between the kinds of feeds. */
export interface Format {
  /** The element that has the title of the feed. */
  readonly head: Node;
  readonly entries: readonly Node[];
  readonly idOf: (entry: Node) => string | undefined;
  readonly updatedOf: (node: Node) => string | undefined;
  readonly linkOf: (entry: Node) => string | undefined;
}

/** The kind of feed that `root` is, or `undefined` when it is none. */
export function formatOf(root: Node): Format | undefined {
  if (root.name === "feed" && root.namespace === "http://www.w3.org/2005/Atom") {
    return {
      head: root,
      entries: childrenNamed(root, "entry"),
      idOf: (entry) => textIn(entry, "id"),
      updatedOf: (node) => textIn(node, "updated", "published"),
      linkOf: linkInAtom,
    };
  }
  const [channel] = root.name === "rss" ? childrenNamed(root, "channel") : [];
  return (
    channel && {
      head: channel,
      entries: childrenNamed(channel, "item"),
      idOf: (item) => textIn(item, "guid"),
      updatedOf: (node) => textIn(node, "lastBuildDate", "pubDate"),
      linkOf: linkInRss,
    }
  );
}
