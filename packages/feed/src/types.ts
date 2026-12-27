/** Shared public types of @cap-alerts-ts/feed. */
import type { Alert } from "@cap-alerts-ts/cap12";

/** An entry of a feed. It stands for an alert, or for one area of an alert. */
export interface FeedEntry {
  /** What the feed calls the entry. It is often not the `identifier` of the alert. */
  readonly id?: string;
  readonly title?: string;
  /**
   * When the entry was changed, or published in RSS, as it is written: `new Date(updated)` reads the
   * forms of both. Some agencies write each new alert to the same link, and only this tells.
   */
  readonly updated?: string;
  /** Where the alert is. Several entries can have the same link. */
  readonly link?: string;
  /** The alert, from the few feeds that have it in the entry. */
  readonly alert?: Alert;
}

/** A list of alerts. */
export interface Feed {
  readonly title?: string;
  /** When the feed was changed, as it is written. */
  readonly updated?: string;
  /** The entries, in the order of the feed. There are none when nothing is in force. */
  readonly entries: readonly FeedEntry[];
}

/** Something in a feed that is not in the result, or not as it was. */
export interface FeedReport {
  /** Where it is, such as `entries[0]` or `entries[0]/alert/info[0]/severity`. */
  readonly path: string;
  /** What is wrong with it, for people. */
  readonly message: string;
}

/** The options of `parseFeed`. */
export interface ParseFeedOptions {
  /**
   * Is called for each entry without a link or an alert, and for what is wrong in an alert.
   *
   * @defaultValue None: such things are left out without a sign.
   */
  readonly onReport?: (report: FeedReport) => void;
}
