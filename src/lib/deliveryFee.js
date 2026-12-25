'use client';

import { useEffect, useState } from 'react';
import { api } from './api';

/**
 * Delivery fee for a subtotal, from the same admin-managed settings the server
 * charges with. `null` until they have loaded, so a wrong fee is never shown.
 */
export function useDeliveryFee(subtotal) {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    let cancelled = false;
    api.get('/api/delivery-config/customer')
      .then((c) => { if (!cancelled) setConfig(c); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  if (!config) return null;
  return subtotal >= config.freeDeliveryThreshold ? 0 : config.deliveryFee;
}

/** ₹ amount: whole rupees as is, otherwise with paise. */
export const rupees = (n) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
