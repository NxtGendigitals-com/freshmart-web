// Shared order-status vocabulary — the web mirror of the mobile app's
// `activeOrderContext.tsx`. One source of truth for the order PROCESS so the
// checkout finding flow, the active-order strip, the track page and the order
// detail all label and derive statuses identically.

// Statuses that mean an order is still live (shown in the active-order strip).
export const ACTIVE_STATUSES = new Set([
  'stock_check', 'confirmed', 'awaiting_payment', 'vendor_accepted', 'vendor_confirmed',
  'rider_assigned', 'on_the_way', 'partially_delivered',
]);

// Statuses that end an order. `no_vendor_response` / `no_rider_available` arrive
// just before the generic `cancelled`, carrying a friendly message/reason.
export const TERMINAL_STATUSES = new Set([
  'cancelled', 'failed', 'delivered', 'no_vendor_response', 'no_rider_available',
]);

/** Human label for a (derived) status. */
export function statusLabel(status) {
  switch (status) {
    case 'stock_check':         return 'Checking availability';
    case 'finding_vendor':      return 'Sending your order to a store…';
    case 'confirmed':           return 'Sending your order to a store…';
    case 'awaiting_payment':    return 'Awaiting payment';
    case 'finding_rider':       return 'Finding a delivery partner…';
    case 'vendor_accepted':     return 'Finding a delivery partner…';
    case 'vendor_confirmed':    return 'Finding a delivery partner…';
    case 'rider_assigned':      return 'Rider heading to store';
    case 'on_the_way':          return 'Order picked up — on the way!';
    case 'partially_delivered': return 'Partially delivered';
    case 'delivered':           return 'Delivered';
    case 'cancelled':           return 'Cancelled';
    case 'failed':              return 'Could not be completed';
    default:                    return 'Order in progress';
  }
}

/**
 * Derive a granular DISPLAY status from persisted order data. The parent order
 * stays at 'confirmed' throughout the finding phase, so we inspect `stage` and
 * the sub-order to tell "finding a store" vs "finding a rider" vs "rider
 * assigned" vs "on the way". Mirrors `deriveStatus` in the app.
 */
export function deriveStatus(order) {
  if (!order) return null;
  const s = order.status;
  if (['cancelled', 'failed', 'delivered', 'on_the_way', 'partially_delivered'].includes(s)) return s;
  // Prefer the authoritative persisted stage set by the backend during routing.
  if (order.stage === 'finding_vendor') return 'finding_vendor';
  if (order.stage === 'finding_rider')  return 'finding_rider';
  if (order.stage === 'assigned')       return 'rider_assigned';
  // Fallback for older orders without a stage — infer from the sub-order.
  const sub = order.subOrders?.[0];
  if (s === 'rider_assigned' || sub?.riderId || sub?.status === 'rider_assigned') return 'rider_assigned';
  if (sub?.status === 'picked') return 'on_the_way';
  if (s === 'vendor_confirmed' || s === 'vendor_accepted' || sub?.status === 'vendor_accepted') return 'finding_rider';
  return 'finding_vendor';
}

/** Convenience: derive + label an active order in one call. */
export function orderStatusLabel(order) {
  return statusLabel(deriveStatus(order));
}

/**
 * Customer-facing timeline steps derived from the real order/sub-order status.
 * `progress` = index of the current step. Shared by the track + order-detail
 * pages so both render the same 4-step timeline.
 */
export const STEP_DEFS = [
  { k: 'placed',    l: 'Order placed' },
  { k: 'confirmed', l: 'Confirmed' },
  { k: 'on_way',    l: 'Out for delivery' },
  { k: 'delivered', l: 'Delivered' },
];

/** Map a derived status to a 0..3 progress index for the STEP_DEFS timeline. */
export function stepProgress(order) {
  if (!order) return 0;
  if (['cancelled', 'failed'].includes(order.status)) return 0;
  if (order.status === 'delivered') return 3;
  const derived = deriveStatus(order);
  switch (derived) {
    case 'on_the_way':
    case 'partially_delivered':
    case 'rider_assigned':
      return 2;
    case 'finding_rider':
    case 'confirmed':
    case 'vendor_accepted':
    case 'vendor_confirmed':
      return 1;
    default:
      return 0;
  }
}
