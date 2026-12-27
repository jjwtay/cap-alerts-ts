import { XmlDataError } from "@xmlez/adapter";

/**
 * Is thrown for a document that is neither Atom nor RSS 2.0, such as a web page or a single alert. It is
 * an `XmlDataError` of `@xmlez/adapter`.
 */
export class NotAFeedError extends XmlDataError {
  override readonly name = "NotAFeedError";

  /** @param tagName - The root element of the document. */
  constructor(tagName: string) {
    super(`/${tagName}`, "expected a feed, as Atom or RSS 2.0");
  }
}
