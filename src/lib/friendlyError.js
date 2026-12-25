// Turns whatever went wrong into a sentence a customer can act on. Server codes
// ("no_vendors_nearby"), technical errors and status numbers never reach the screen.

const GENERIC = 'Something went wrong. Please try again in a moment.';
const LOGIN   = 'Please log in again to continue.';

// Codes and developer-worded messages, by exact text (lower case).
const TEXT = {
  // Can we deliver this cart?
  no_vendors_nearby: 'Sorry, no store is open near this address right now. Please try another address or check back later.',
  no_vendors_available: 'Sorry, no store near you can take this order right now. Please try again later.',
  some_products_unavailable: 'Some items in your cart are not available today. Please remove them and try again.',
  items_unavailable_nearby: 'Some items in your cart are not available at stores near this address right now.',
  'some products are not available today': 'Some items in your cart are not available today. Please remove them and try again.',

  // Developer wording
  'validation failed': 'Some details are missing or incorrect. Please check them and try again.',
  'invalid json body': GENERIC,
  'route not found': GENERIC,
  'not allowed': 'You do not have access to this.',
  'otp not found or expired': 'This OTP has expired. Please request a new one.',
  'transaction not found': 'We could not find this payment.',
};

const CANCEL_REASONS = {
  customer_cancelled: 'You cancelled this order.',
  no_vendor_response: 'No store accepted the order in time.',
  no_vendors_available: 'No store near you could take the order.',
  vendor_rejected_no_coverage: 'The store could not fulfil the order.',
  no_rider_available: 'No delivery partner was available.',
  payment_not_completed: 'The payment was not completed.',
  replaced_by_new_order: 'You placed a new order instead.',
};

// "no_vendors_nearby", "VALIDATION_ERROR", "ECONNREFUSED": one word, no sentence.
const looksLikeCode = (s) => /^[\w.:-]+$/.test(s) && (/[_:]/.test(s) || s === s.toUpperCase());

/** A message or code from the server, as customer text. '' when there is nothing fit to show. */
export function friendlyText(text) {
  const s = typeof text === 'string' ? text.trim() : '';
  if (!s) return '';
  const known = TEXT[s.toLowerCase()] || CANCEL_REASONS[s.toLowerCase()];
  if (known) return known;
  return looksLikeCode(s) ? '' : s;
}

/** What to show for an error caught from the API (or thrown by our own code). */
export function friendlyMessage(err, fallback = GENERIC) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You seem to be offline. Please check your internet connection.';
  }
  const status = err?.status;
  if (!status) {
    // fetch() rejects with a TypeError when the server cannot be reached; other
    // built-in errors are bugs. Only a plain Error carries text written for people.
    if (err?.name !== 'Error') return fallback;
    return friendlyText(err.message) || fallback;
  }
  if (status === 401) return LOGIN;
  if (status === 429) return friendlyText(err.payload?.message) || 'Too many attempts. Please wait a minute and try again.';
  if (status >= 500) return fallback;
  return friendlyText(err.payload?.message) || fallback;
}

/** Why an order was cancelled, or '' when the stored reason is not worth showing. */
export const cancelReasonText = (reason) => friendlyText(reason);
