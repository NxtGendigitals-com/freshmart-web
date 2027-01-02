// Payments started in the Khetan Mart app run in this browser, where the customer is
// usually not signed in. We remember which payment came from the app so that the status
// page can send them back there instead of asking the API about it.
const KEY = 'km_app_payment';

export const rememberAppPayment = (txnId) => { try { localStorage.setItem(KEY, txnId); } catch { /* private mode */ } };
export const isAppPayment = (txnId) => {
  try { return Boolean(txnId) && localStorage.getItem(KEY) === txnId; } catch { return false; }
};

/** Only PhonePe's own https pages: this page must not forward to just any address. */
export const isPhonePeUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && /(^|\.)phonepe\.com$/.test(url.hostname);
  } catch { return false; }
};

/** Names the package, so an older app with the same scheme can't answer instead. */
export const appReturnUrl = (orderId, txnId) =>
  `intent://payment/${encodeURIComponent(orderId)}?txnId=${encodeURIComponent(txnId)}#Intent;scheme=zipbasket;package=com.khetanmart.app;end`;
