/** Everything a shop owner might change, in one place. Secrets and addresses come from .env.local. */
export const PRICE = 150;
export const PRICE_TEXT = `₹${PRICE}`;
/** What we promise on the page. The admin page warns when an order waits longer. */
export const CHECK_MINUTES = 60;
/** How long a download link works, and how many times. */
export const LINK_DAYS = 7;
export const LINK_USES = 10;
export const MAX_SHOT_BYTES = 5 * 1024 * 1024;

export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:4320').replace(/\/$/, '');
export const upi = () => ({ id: (process.env.UPI_ID ?? '').trim(), name: (process.env.UPI_NAME ?? 'Yapchop').trim() });
