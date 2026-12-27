import { XmlDataError } from "@xmlez/adapter";

/**
 * Is thrown for a document that is not an alert of CAP 1.2: one of another version, a list of alerts,
 * or anything else. It is an `XmlDataError` of `@xmlez/adapter`.
 */
export class NotCap12Error extends XmlDataError {
  override readonly name = "NotCap12Error";

  /**
   * @param tagName - The root element of the document.
   * @param namespace - Its namespace, which tells the version, or `undefined` when it has none.
   */
  constructor(tagName: string, namespace: string | undefined) {
    super(
      `/${tagName}`,
      `expected an alert of CAP 1.2, got an element ${namespace === undefined ? "without a namespace" : `of ${namespace}`}`,
    );
  }
}
