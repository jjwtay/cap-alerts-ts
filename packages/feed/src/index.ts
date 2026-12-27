/**
 * Public API entry point for @cap-alerts-ts/feed. Re-exports only.
 */
export { NotAFeedError } from "./internal/not-a-feed.js";
export { parseFeed } from "./internal/feed.js";
export type { Feed, FeedEntry, FeedReport, ParseFeedOptions } from "./types.js";
