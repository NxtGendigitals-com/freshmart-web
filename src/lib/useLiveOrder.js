'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getOrder } from './orders';
import { getSocket } from './socket';

/** One order, refetched whenever the server says something about it changed. */
export function useLiveOrder(id) {
  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const call = ++latest.current;
    try {
      const fresh = await getOrder(id);
      if (call === latest.current) setOrder(fresh);
    } catch { /* keep showing what we have */ }
    if (call === latest.current) setLoaded(true);
  }, [id]);

  useEffect(() => {
    let timer = setTimeout(refresh, 0);
    const later = () => { clearTimeout(timer); timer = setTimeout(refresh, 500); };
    const onEvent = (data = {}) => { if (!data.orderId || data.orderId === id) later(); };
    const onVisible = () => { if (document.visibilityState === 'visible') later(); };

    const socket = getSocket();
    socket.on('order:status', onEvent);
    socket.on('order:payment-status', onEvent);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      latest.current += 1; // drop any answer still on its way
      socket.off('order:status', onEvent);
      socket.off('order:payment-status', onEvent);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [id, refresh]);

  // While no store has accepted, poll in case the socket misses it: that is the moment
  // the cancel countdown starts.
  const waiting = Boolean(order?.cancel?.allowed) && order.cancel.secondsLeft == null;
  useEffect(() => {
    if (!waiting) return undefined;
    const iv = setInterval(refresh, 10000);
    return () => clearInterval(iv);
  }, [waiting, refresh]);

  return { order, loaded, refresh };
}
