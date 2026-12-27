/** Shared public types of @cap-alerts-ts/parser. */
import type { XmlReadReport } from "@xmlez/adapter";

/** The options of {@link parseAlert}. */
export interface ParseOptions {
  /**
   * What happens with content that does not fit the types. `"report"` leaves it out, tells
   * `onReport` and reads on. `"throw"` throws an `XmlDataError` at the first error, and the whole
   * alert is lost.
   *
   * With either, an element that CAP does not have is left out, and a document that is not XML, or
   * lacks something that every alert needs, throws.
   *
   * @defaultValue `"report"`
   */
  readonly errors?: "report" | "throw";
  /**
   * Is called for all that the document has and the result does not, such as the elements that an
   * agency adds, or a value that CAP does not have. An error that it throws stops the parsing.
   *
   * @defaultValue None: such content is left out without a sign.
   */
  readonly onReport?: (report: XmlReadReport) => void;
}
