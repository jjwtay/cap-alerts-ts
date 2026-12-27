const HAS_ZONE = /(?:Z|[+-]\d\d:?\d\d)$/i;

/**
 * The time that `text` is, in milliseconds, or `undefined`. Without a zone it is the latest one that it
 * can be anywhere, so that no warning ends too early.
 */
export function timeOf(text = ""): number | undefined {
  const written = text.trim();
  const time = Date.parse(HAS_ZONE.test(written) ? written : `${written}-12:00`);
  return Number.isNaN(time) ? undefined : time;
}
