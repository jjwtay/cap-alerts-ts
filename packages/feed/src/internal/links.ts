import { attributeOf, childrenNamed, type Node, textIn } from "./nodes.js";

const CAP_TYPE = "application/cap+xml";

/** How sure it is that a link of this type leads to an alert. 0 is that it does not. */
function rankOf(type: string | undefined): number {
  const plain = type?.split(";")[0]?.trim().toLowerCase();
  if (!plain) {
    return 1;
  }
  if (plain === CAP_TYPE) {
    return 3;
  }
  return /^(?:text|application)\/xml$/.test(plain) ? 2 : 0;
}

/** The link of an entry in Atom that is most likely to an alert. */
export function linkInAtom(entry: Node): string | undefined {
  const links = childrenNamed(entry, "link").flatMap((link) => {
    const [href, rel = "alternate"] = [attributeOf(link, "href"), attributeOf(link, "rel")];
    const type = rankOf(attributeOf(link, "type"));
    const rank = rel === "alternate" || type === 3 ? type : 0;
    return href && rank > 0 ? [{ href, rank }] : [];
  });
  return links.toSorted((a, b) => b.rank - a.rank)[0]?.href;
}

/** The link of an item in RSS. */
export function linkInRss(item: Node): string | undefined {
  const [file] = childrenNamed(item, "enclosure").filter(
    (enclosure) => rankOf(attributeOf(enclosure, "type")) === 3,
  );
  const permanent = childrenNamed(item, "guid")
    .filter((guid) => attributeOf(guid, "isPermaLink") !== "false")
    .map(() => textIn(item, "guid"))
    // Many agencies do not say that theirs is not a link.
    .find((guid) => guid !== undefined && /^https?:/i.test(guid));
  return (file && attributeOf(file, "url")) || textIn(item, "link") || permanent;
}
