/** Carts untouched, and finished checkouts and orders placed, longer ago than this are cleared. */
export const DEMO_DATA_DAYS = 30;
/**
 * Rate-limit counters (keyed by IP address) whose last window started longer ago than this are
 * deleted; the longest window, the client-error and demo caps, is a day.
 */
export const RATE_LIMIT_KEEP_MS = 24 * 60 * 60_000;
