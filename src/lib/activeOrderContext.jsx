'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from './api';
import { getSocket } from './socket';
import { deriveStatus, TERMINAL_STATUSES } from './orderStatus';

/**
 * Global active-order engine — the web mirror of the app's `activeOrderContext`.
 * It keeps the current live order in sync app-wide (source of truth =
 * `/api/orders/active`), tracks the delivery OTP / cancel window / rider
 * location over socket, self-heals via foreground revalidation + a short poll
 * while "finding", and surfaces a global "couldn't place / cancelled" popup —
 * including the case where the tab was closed during the finding window.
 */
const ActiveOrderContext = createContext({
  activeOrder: null,
  loading: false,
  refresh: async () => null,
  deliveryOtp: null,
  cancelDeadline: null,
  riderLocation: null,
});

export const useActiveOrder = () => useContext(ActiveOrderContext);

const SHOWN_CANCEL_KEY = 'fm_last_cancel_shown';

export function ActiveOrderProvider({ children }) {
  const token = useSelector((s) => s.auth.accessToken);

  const [activeOrder, setActiveOrder]     = useState(null);
  const [loading, setLoading]             = useState(false);
  const [deliveryOtp, setDeliveryOtp]     = useState(null);
  const [cancelDeadline, setCancelDeadline] = useState(null);
  const [riderLocation, setRiderLocation] = useState(null);
  const [cancelledMsg, setCancelledMsg]   = useState('');
  const [cancelledId, setCancelledId]     = useState(null);

  const orderIdRef      = useRef(null);
  const activeOrderRef  = useRef(null);
  const lastRefreshRef  = useRef(0);
  const debounceRef     = useRef(null);
  useEffect(() => { activeOrderRef.current = activeOrder; }, [activeOrder]);

  const fetchActive = useCallback(async () => {
    try {
      const data = await api.get('/api/orders/active');
      return data?.order ?? null;
    } catch { return null; }
  }, []);

  // Join the tracking room for the newest active order (and leave the old one).
  const syncRoom = useCallback((order) => {
    const socket = getSocket();
    const nextId = order?._id ?? null;
    if (nextId && nextId !== orderIdRef.current) {
      if (orderIdRef.current) socket.emit('leave:order', { orderId: orderIdRef.current });
      socket.emit('join:order', { orderId: nextId });
      orderIdRef.current = nextId;
    }
    if (!nextId) orderIdRef.current = null;
  }, []);

  // Hard-throttled refetch so a re-render/event storm can never hit
  // /orders/active more than once / 2s.
  const refresh = useCallback(async () => {
    const now = Date.now();
    if (now - lastRefreshRef.current < 2000) return activeOrderRef.current;
    lastRefreshRef.current = now;
    const order = await fetchActive();
    setActiveOrder(order);
    syncRoom(order);
    return order;
  }, [fetchActive, syncRoom]);

  const refreshDebounced = useCallback(() => {
    if (debounceRef.current) return;
    debounceRef.current = setTimeout(() => { debounceRef.current = null; refresh(); }, 800);
  }, [refresh]);

  // If the newest order was auto-cancelled (no store/rider accepted) very
  // recently and we haven't already shown it, surface the "try again" popup.
  // Covers the tab being closed during the finding window.
  const checkMissedAutoCancel = useCallback(async () => {
    try {
      const data = await api.get('/api/orders?limit=1');
      const orders = Array.isArray(data) ? data : (data?.orders ?? data?.data ?? []);
      const latest = orders?.[0];
      if (!latest || latest.status !== 'cancelled') return;
      if (!['no_vendor_response', 'no_rider_available'].includes(latest.cancelReason)) return;
      const ageMs = Date.now() - new Date(latest.createdAt).getTime();
      if (ageMs > 10 * 60 * 1000) return; // only very recent cancellations
      if (localStorage.getItem(SHOWN_CANCEL_KEY) === latest._id) return;
      setCancelledId(latest._id);
      setCancelledMsg(
        latest.cancelReason === 'no_vendor_response'
          ? 'No store accepted your order in time. Please try again in a few minutes.'
          : 'No delivery partner was available in time. Please try again in a few minutes.',
      );
      localStorage.setItem(SHOWN_CANCEL_KEY, latest._id);
    } catch { /* non-fatal */ }
  }, []);

  const revalidate = useCallback(async () => {
    const order = await refresh();
    if (!order) checkMissedAutoCancel();
  }, [refresh, checkMissedAutoCancel]);

  // Fetch the persisted delivery OTP for the active order (survives reload).
  const fetchOtp = useCallback(async (orderId) => {
    if (!orderId) return;
    try {
      const data = await api.get('/api/delivery/customer/active-otps');
      const otp = data?.otps?.[orderId]?.deliveryOtp;
      if (otp) setDeliveryOtp(otp);
    } catch { /* OTP will also arrive via socket */ }
  }, []);

  /* ── Socket wiring — (re)runs on auth change ───────────────────────────── */
  useEffect(() => {
    if (!token) {
      setActiveOrder(null); setDeliveryOtp(null); setCancelDeadline(null); setRiderLocation(null);
      orderIdRef.current = null;
      return;
    }
    let mounted = true;
    const socket = getSocket();

    setLoading(true);
    (async () => {
      const order = await fetchActive();
      if (!mounted) return;
      setActiveOrder(order);
      syncRoom(order);
      if (order) fetchOtp(order._id);
      else checkMissedAutoCancel();
    })().finally(() => { if (mounted) setLoading(false); });

    const onConfirmed = () => { if (mounted) refresh(); };

    const onStatus = (data = {}) => {
      if (!mounted) return;
      if (data.cancelDeadline) setCancelDeadline(data.cancelDeadline);
      // Sub-order-level events carry subOrderId — don't treat as parent status.
      if (data.subOrderId) { refreshDebounced(); return; }
      if (TERMINAL_STATUSES.has(data.status)) {
        if (data.status !== 'delivered') {
          setCancelledId(data.orderId || orderIdRef.current);
          setCancelledMsg(data.message || '');
        }
        setActiveOrder(null); setDeliveryOtp(null); setCancelDeadline(null); setRiderLocation(null);
        orderIdRef.current = null;
      } else {
        setActiveOrder((prev) => (prev ? { ...prev, status: data.status } : prev));
        refreshDebounced();
      }
    };

    const onOtp = ({ otp } = {}) => { if (mounted && otp) setDeliveryOtp(otp); };
    const onRider = ({ lat, lng } = {}) => {
      if (mounted && lat != null && lng != null) setRiderLocation({ lat, lng });
    };

    socket.on('order:confirmed',    onConfirmed);
    socket.on('order:status',       onStatus);
    socket.on('order:delivery-otp', onOtp);
    socket.on('rider:location',     onRider);

    return () => {
      mounted = false;
      if (debounceRef.current) { clearTimeout(debounceRef.current); debounceRef.current = null; }
      socket.off('order:confirmed',    onConfirmed);
      socket.off('order:status',       onStatus);
      socket.off('order:delivery-otp', onOtp);
      socket.off('rider:location',     onRider);
    };
  }, [token, fetchActive, syncRoom, fetchOtp, refresh, refreshDebounced, checkMissedAutoCancel]);

  // Re-validate whenever the tab returns to the foreground — covers an order
  // cancelled while the tab was hidden and the socket event was missed.
  useEffect(() => {
    if (!token) return;
    const onVisible = () => { if (document.visibilityState === 'visible') revalidate(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [token, revalidate]);

  // While still "finding", poll so the strip self-heals within ~15s even if the
  // terminal socket event is missed. Stops once assigned/terminal.
  const derived = activeOrder ? deriveStatus(activeOrder) : null;
  const isFinding = derived === 'finding_vendor' || derived === 'finding_rider';
  useEffect(() => {
    if (!token || !isFinding) return;
    const iv = setInterval(() => revalidate(), 15000);
    return () => clearInterval(iv);
  }, [token, isFinding, revalidate]);

  const dismissCancel = () => { setCancelledId(null); setCancelledMsg(''); };
  const isTryAgain = /try again/i.test(cancelledMsg);
  const cancelledShort = (cancelledId || '').slice(-6).toUpperCase();

  const value = useMemo(
    () => ({ activeOrder, loading, refresh, deliveryOtp, cancelDeadline, riderLocation }),
    [activeOrder, loading, refresh, deliveryOtp, cancelDeadline, riderLocation],
  );

  return (
    <ActiveOrderContext.Provider value={value}>
      {children}

      {/* ── Global real-time order-cancelled / couldn't-place popup ── */}
      {cancelledId && (
        <div className="fixed inset-0 z-[100] bg-black/55 grid place-items-center px-8" onClick={dismissCancel}>
          <div className="bg-white rounded-[24px] p-7 w-full max-w-[360px] text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-[72px] h-[72px] rounded-full bg-[#D32F2F] grid place-items-center mx-auto mb-4 text-white text-[34px] font-extrabold">✕</div>
            <h2 className="text-[22px] font-extrabold text-[#D32F2F] mb-2.5">{isTryAgain ? "Couldn't place order" : 'Order Cancelled'}</h2>
            <p className="text-[14px] text-ink-3 leading-[1.5] mb-6">
              {cancelledMsg || `Your order #${cancelledShort} has been cancelled.`}
            </p>
            <button onClick={dismissCancel} className="w-full h-12 rounded-[14px] bg-[#D32F2F] text-white! font-bold text-[15px]">OK</button>
          </div>
        </div>
      )}
    </ActiveOrderContext.Provider>
  );
}
